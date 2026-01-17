'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { X, Volume2, Mic, Square, Info } from 'lucide-react';
import { IpaSound } from '@/data/ipa-data';
import { speakSentence, stopCurrentAudio } from '@/services/tts';
import { useSettings } from '@/hooks/useSettings';

// Define Speech Recognition types locally
interface SpeechRecognitionEvent extends Event {
  results: SpeechRecognitionResultList;
  resultIndex: number;
}

interface SpeechRecognitionResultList {
  length: number;
  item(index: number): SpeechRecognitionResult;
  [index: number]: SpeechRecognitionResult;
}

interface SpeechRecognitionResult {
  isFinal: boolean;
  length: number;
  item(index: number): SpeechRecognitionAlternative;
  [index: number]: SpeechRecognitionAlternative;
}

interface SpeechRecognitionAlternative {
  transcript: string;
  confidence: number;
}

interface SpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start(): void;
  stop(): void;
  abort(): void;
  onstart: (event: Event) => void;
  onresult: (event: SpeechRecognitionEvent) => void;
  onerror: (event: Event) => void;
  onend: (event: Event) => void;
}

interface IPAPracticeModalProps {
  sound: IpaSound;
  targetWord?: string; // Specific word to practice
  isOpen: boolean;
  onClose: () => void;
  onSaveScore: (score: number) => void;
  currentScore?: number;
}

export default function IPAPracticeModal({
  sound,
  targetWord,
  isOpen,
  onClose,
  onSaveScore
}: IPAPracticeModalProps) {
  const { settings } = useSettings();
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [analyzedWord, setAnalyzedWord] = useState('');
  const [score, setScore] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<'idle' | 'listening' | 'success' | 'failure' | 'error'>('idle');
  const [feedbackMessage, setFeedbackMessage] = useState('');
  
  // Voice recording states
  const [recordedAudio, setRecordedAudio] = useState<Blob | null>(null);
  const [isPlayingRecording, setIsPlayingRecording] = useState(false);

  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const silenceTimerRef = useRef<NodeJS.Timeout | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const playbackAudioRef = useRef<HTMLAudioElement | null>(null);
  
  const shouldBeListeningRef = useRef(false);
  
  // Track if actual sound was detected by VAD
  const soundDetectedRef = useRef(false);
  
  // Track transcript in ref for access in onend
  const transcriptRef = useRef('');

  // Track if we already analyzed to avoid double scoring
  const hasAnalyzedRef = useRef(false);
  // Determine the word to practice
  const practiceWord = targetWord || sound.examples?.[0]?.word || sound.name;
  
  // Determine transcription
  const example = sound.examples?.find(e => e.word === practiceWord);
  const transcription = example ? example.transcription : `/${sound.symbol}/`;

  // Cleanup speech recognition and stop audio on mount
  useEffect(() => {
    stopCurrentAudio();
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }
      // Cleanup recording resources
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  // Clear recording when modal closes
  useEffect(() => {
    if (!isOpen) {
      // Clean up playback
      if (playbackAudioRef.current) {
        playbackAudioRef.current.pause();
        playbackAudioRef.current = null;
      }
      // Reset recording state via timeout to avoid direct setState in effect
      const timer = setTimeout(() => setRecordedAudio(null), 0);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  // Initialize audio recording
  const startRecording = async () => {
    try {
      // CRITICAL: Stop playback first (mobile needs this!)
      if (playbackAudioRef.current) {
        playbackAudioRef.current.pause();
        playbackAudioRef.current.src = ''; // Release audio resource
        playbackAudioRef.current = null;
      }
      setIsPlayingRecording(false);
      
      // CRITICAL: Cleanup old stream first to avoid conflicts
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach(track => track.stop());
        mediaStreamRef.current = null;
      }
      
      // Stop old recorder if exists
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
      
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;
      
      // Detect supported audio format (iOS doesn't support webm)
      let options: MediaRecorderOptions = {};
      const mimeType = MediaRecorder.isTypeSupported('audio/webm') 
        ? 'audio/webm' 
        : MediaRecorder.isTypeSupported('audio/mp4')
          ? 'audio/mp4'
          : ''; // Let browser choose
      
      if (mimeType) {
        options = { mimeType };
      }
      
      const mediaRecorder = new MediaRecorder(stream, options);
      mediaRecorderRef.current = mediaRecorder;
      recordedChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          recordedChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(recordedChunksRef.current, { 
          type: mimeType || 'audio/webm' 
        });
        setRecordedAudio(blob);
        console.log('[Recording] Saved blob:', blob.type, blob.size, 'bytes');
      };

      mediaRecorder.start();
      console.log('[Recording] Started with format:', mimeType || 'default');
    } catch (error) {
      console.error('[Recording] Error:', error);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
      console.log('[Recording] Stopped');
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach(track => track.stop());
      mediaStreamRef.current = null; // CRITICAL: Clear the ref to allow new stream
    }
  };

  const playRecording = async () => {
    if (!recordedAudio) {
      console.error('[Playback] No recorded audio available');
      return;
    }
    
    try {
      // Stop any existing playback
      if (playbackAudioRef.current) {
        playbackAudioRef.current.pause();
        playbackAudioRef.current = null;
      }

      const audioUrl = URL.createObjectURL(recordedAudio);
      const audio = new Audio(audioUrl);
      playbackAudioRef.current = audio;

      console.log('[Playback] Created audio URL:', audioUrl);
      console.log('[Playback] Audio type:', recordedAudio.type);
      
      // Critical for mobile: Load the audio before playing
      audio.load();
      
      setIsPlayingRecording(true);

      // Handle playback promise (required for mobile browsers)
      const playPromise = audio.play();
      
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            console.log('[Playback] Started successfully');
          })
          .catch((error) => {
            console.error('[Playback] Failed to play:', error);
            setIsPlayingRecording(false);
            alert('Could not play recording. Please try again.');
          });
      }

      audio.onended = () => {
        console.log('[Playback] Ended');
        setIsPlayingRecording(false);
        URL.revokeObjectURL(audioUrl);
        playbackAudioRef.current = null; // CRITICAL: Clear ref to release audio resource
      };

      audio.onerror = (e) => {
        console.error('[Playback] Audio error:', e);
        setIsPlayingRecording(false);
        URL.revokeObjectURL(audioUrl);
        playbackAudioRef.current = null; // CRITICAL: Clear ref on error too
      };
    } catch (error) {
      console.error('[Playback] Exception:', error);
      setIsPlayingRecording(false);
    }
  };

  const analyzePronunciation = useCallback((userTranscript: string) => {
    console.log('Analyzing pronunciation (raw):', userTranscript);
    if (hasAnalyzedRef.current) return;
    hasAnalyzedRef.current = true;

    const target = practiceWord.toLowerCase().trim();
    
    // LAST WORD LOGIC: Use the last recognized word to be lenient with "uhm...", "I said..." etc.
    const cleanTranscript = userTranscript.toLowerCase().replace(/[.,!?]/g, '').trim();
    const words = cleanTranscript.split(/\s+/);
    const input = words[words.length - 1]; // Take the last word
    
    setAnalyzedWord(input); // <--- Store for display
    console.log('[Speech] Analyzed Input:', input);
    
    // Calculate similarity score
    let calculatedScore = calculateSimilarity(target, input);
    
    // Bonus: If the full transcript actually contained the target word perfectly, give full marks
    // This covers cases where "last word" might be a trailing noise but they did say it right earlier
    if (words.includes(target)) {
        calculatedScore = 100;
    } 
    // Bonus for partial substring match if score is low but word is contained
    else if (calculatedScore < 100 && (target.includes(input) || input.includes(target))) {
       calculatedScore = Math.max(calculatedScore, 50);
    }
    
    // Ensure reasonable bounds
    calculatedScore = Math.min(100, Math.max(0, calculatedScore));

    setScore(calculatedScore);
    onSaveScore(calculatedScore);
    
    // Generate detailed feedback
    let msg = '';
    if (calculatedScore >= 100) {
        msg = "Perfect! Your pronunciation is spot on.";
        setFeedback('success');
    } else if (calculatedScore >= 80) {
        msg = "Excellent! You're very close.";
        setFeedback('success');
    } else if (calculatedScore >= 60) {
        msg = `Good try. You said "${input}". Focus on the /${sound.symbol}/ sound.`;
        setFeedback('idle');
    } else {
        msg = `We heard "${input}". Try to emphasize the "${target}" sound clearly.`;
        setFeedback('failure');
    }
    setFeedbackMessage(msg);
  }, [practiceWord, onSaveScore, sound.symbol]);

  // Initialize Speech Recognition on mount/update
  useEffect(() => {
    const SpeechRecognitionAPI = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognitionAPI) return;

    const recognition = new SpeechRecognitionAPI();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    const clearSilenceTimeout = () => {
      if (silenceTimerRef.current) {
        clearTimeout(silenceTimerRef.current);
        silenceTimerRef.current = null;
      }
    };

    recognition.onstart = () => {
      console.log('[Speech] Started');
      setIsListening(true);
      setFeedback('listening');
      setTranscript('');
      setFeedbackMessage('');
      setAnalyzedWord(''); // Reset
      transcriptRef.current = '';
      setScore(null);
      hasAnalyzedRef.current = false;
      soundDetectedRef.current = false;
      clearSilenceTimeout();
      
      // CRITICAL: Clear old recording before starting new one
      setRecordedAudio(null);
      
      // Start recording
      startRecording();
    };

    // Debug VAD Lifecycle
    recognition.onaudiostart = () => console.log('[Speech] Audio Start (onaudiostart)');
    recognition.onsoundstart = () => {
        console.log('[Speech] Sound Detected (onsoundstart)');
        soundDetectedRef.current = true;
    };
    recognition.onspeechend = () => console.log('[Speech] Speech Limit (onspeechend)');
    recognition.onnomatch = () => console.log('[Speech] NO MATCH (onnomatch)');

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      let finalTranscript = '';
      let interimTranscript = '';
      
      // FIX: Loop from 0 to ensure we catch everything even if resultIndex shifts
      for (let i = 0; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        } else {
          interimTranscript += event.results[i][0].transcript;
        }
      }

      const currentText = finalTranscript || interimTranscript;
      console.log('[Speech] Result:', currentText);
      
      if (currentText) {
        setTranscript(currentText);
        transcriptRef.current = currentText;
        
        // ONE-SHOT SNAPPY STRATEGY:
        // We want to stop AS SOON AS the user stops speaking.
        // We don't wait for "Final" because for single words, browsers often keep them as "Interim"
        // waiting for context. 
        // We set a VERY SHORT timer (400ms) on *any* result.
        
        if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);

        silenceTimerRef.current = setTimeout(() => {
           console.log('[Speech] Rapid silence detected (400ms). Stopping to score.');
           if (shouldBeListeningRef.current) {
            // Check for "Ghost Sound" (Sound detected but no text)
            if (soundDetectedRef.current && !transcriptRef.current) {
                 console.log('[Speech] Ghost Sound detected (Audio but no Text). Auto-retrying...');
                 // Optional: visual feedback like "Unclear..." could go here
            }

            // STICKY MIC: User wants to be listening, but browser stopped (noise/timeout).
            // Restart immediately.
            console.log('[Speech] Auto-restarting...');
            setTimeout(() => {
                if (recognitionRef.current && shouldBeListeningRef.current) {
                    recognitionRef.current.stop(); // Stop current session
                    recognitionRef.current.start(); // Start a new one
                }
            }, 50); // Small delay to allow browser to fully stop
           } else {
             // If not supposed to be listening, just stop normally
             if (recognitionRef.current) {
                recognitionRef.current.stop();
             }
           }
        }, 400); 
      }
    };

    recognition.onerror = (event: Event) => {
      const error = (event as any).error;
      console.log('[Speech] Error:', error);
      clearSilenceTimeout();

      if (error === 'no-speech') {
         setFeedback('idle');
      } else if (error === 'network') {
         console.warn('Network error in speech recognition');
      } else if (error === 'not-allowed' || error === 'service-not-allowed') {
         alert('Microphone access denied or blocked.');
      }
      setIsListening(false);
    };

    recognition.onend = () => {
      console.log('[Speech] Ended');
      setIsListening(false);
      setFeedback((prev) => prev === 'listening' ? 'idle' : prev);
      
      // Stop recording
      stopRecording();
      
      if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);

      if (transcriptRef.current && !hasAnalyzedRef.current) {
        analyzePronunciation(transcriptRef.current);
      }
    };

    recognitionRef.current = recognition;

    return () => {
      if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
      recognition.abort();
    };
  }, [analyzePronunciation]);

  const handleListen = async () => {
    try {
        await speakSentence(practiceWord, settings.tts);
    } catch (e) {
        console.error("TTS Error", e);
    }
  };

  const startListening = () => {
    if (!recognitionRef.current) {
      alert('Speech recognition is not supported in this browser.');
      return;
    }
    // FIX: Stop any playing audio (TTS) immediately to prevent ducking or interference
    stopCurrentAudio();
    
    // FIX: Stop playback audio if still playing (prevents mic from getting stuck)
    if (playbackAudioRef.current) {
      playbackAudioRef.current.pause();
      playbackAudioRef.current.src = '';
      playbackAudioRef.current = null;
      setIsPlayingRecording(false);
    }
    
    try {
      recognitionRef.current.start();
    } catch (e) {
      console.error("Failed to start recognition:", e);
    }
  };

  const handleToggleListening = () => {
    if (isListening) {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    } else {
      hasAnalyzedRef.current = false; 
      startListening();
    }
  };

  const getScoreColor = (s: number) => {
    if (s >= 80) return 'text-green-500';
    if (s >= 50) return 'text-orange-500';
    return 'text-red-500';
  };
  
  const getScoreBg = (s: number) => {
     if (s >= 80) return 'bg-green-500';
     if (s >= 50) return 'bg-orange-500';
     return 'bg-red-500';
  };

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 transition-opacity animate-in fade-in"
      onClick={onClose}
    >
      <div 
        className="relative w-full max-w-sm rounded-3xl bg-gray-900 border border-gray-800 p-8 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-gray-400 hover:text-white transition-colors"
        >
          <X size={20} />
        </button>

        {/* Content */}
        <div className="flex flex-col items-center text-center space-y-8">
          
          {/* Header: Word & Transcription */}
          <div className="mt-4">
            <h2 className={`text-4xl font-bold mb-2 ${feedback === 'success' ? 'text-green-500' : 'text-white'}`}>
              {practiceWord}
            </h2>
            <p className="text-xl text-gray-400 italic">{transcription}</p>
          </div>

          {/* Listen Button */}
          <button
            onClick={handleListen}
            className="flex items-center gap-2 px-6 py-3 rounded-xl bg-red-500 hover:bg-red-600 text-white font-medium transition-transform active:scale-95 shadow-lg shadow-red-500/20"
          >
            <Volume2 size={24} />
            <span>Listen</span>
          </button>

          <div className="w-full border-t border-gray-800" />

          {/* Practice Section */}
          <div className="space-y-4 w-full">
            <p className="text-gray-300 font-medium">Your turn to practice</p>
            
            {/* Device Recommendation */}
            <div className="flex items-center justify-center gap-2 text-xs text-gray-400 bg-gray-800/40 py-2 px-3 rounded-lg border border-gray-700/50 mb-2">
                <Info size={14} className="text-blue-400 shrink-0" />
                <span>Use headphones or mobile for better accuracy</span>
            </div>

            <div className="flex justify-center">
                <button
                onClick={handleToggleListening}
                className={`
                    w-20 h-20 rounded-full flex items-center justify-center transition-all duration-300 shadow-xl
                    ${isListening 
                      ? 'bg-red-500 animate-pulse ring-4 ring-red-500/30' 
                      : feedback === 'success' 
                        ? 'bg-green-500 hover:bg-green-400'
                        : feedback === 'error'
                          ? 'bg-red-500/50 hover:bg-red-500/60'
                          : 'bg-emerald-500 hover:bg-emerald-400'
                    }
                `}
                >
                {isListening ? (
                    <Square size={32} fill="currentColor" className="text-white" />
                ) : (
                    <Mic size={32} className="text-white" />
                )}
                </button>
            </div>
            
            {/* Feedback Message / Live Transcript */}
            <div className="min-h-[24px] text-sm px-4">
                 {isListening ? (
                    <span className="text-gray-300 animate-pulse">
                        {transcript || "Listening..."}
                    </span>
                 ) : feedback === 'error' ? (
                     <span className="text-red-400 font-medium">{transcript}</span>
                 ) : (
                    <span className="text-gray-500 h-5 block"></span>
                 )}
            </div>
            
            {/* Result Card */}
            {score !== null && !isListening && (
                <div className="w-full bg-gray-800/50 rounded-2xl p-4 animate-in slide-in-from-bottom-2">
                    {/* We heard with speaker icon */}
                    <div className="flex items-center justify-center gap-2 mb-2">
                        <p className="text-gray-400 text-sm">
                            We heard: <span className="text-white font-medium">&quot;{analyzedWord}&quot;</span>
                        </p>
                        {recordedAudio && (
                            <button
                                onClick={playRecording}
                                className={`
                                    p-1.5 rounded-lg transition-all duration-200
                                    ${isPlayingRecording 
                                        ? 'bg-green-500/20 text-green-400' 
                                        : 'bg-gray-700/50 text-gray-400 hover:bg-gray-700 hover:text-white'
                                    }
                                `}
                                title={isPlayingRecording ? 'Playing...' : 'Listen to your recording'}
                            >
                                <Volume2 size={16} className={isPlayingRecording ? 'animate-pulse' : ''} />
                            </button>
                        )}
                    </div>
                    
                    <div className={`w-24 h-24 mx-auto rounded-full flex flex-col items-center justify-center mb-2 ${getScoreBg(score)} text-white shadow-lg`}>
                        <span className="text-3xl font-bold">{score}%</span>
                    </div>
                    
                    <p className={`font-bold text-lg mb-1 ${getScoreColor(score)}`}>
                        {score >= 80 ? 'Excellent!' : score >= 50 ? 'Good try!' : 'Try again'}
                    </p>
                    
                    <p className="text-gray-300 text-sm mt-2 px-2">
                        {feedbackMessage}
                    </p>
                </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}

// Helper algorithm for string similarity
function levenshteinDistance(a: string, b: string): number {
  const matrix = [];

  for (let i = 0; i <= b.length; i++) {
    matrix[i] = [i];
  }

  for (let j = 0; j <= a.length; j++) {
    matrix[0][j] = j;
  }

  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      if (b.charAt(i - 1) === a.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1, // substitution
          Math.min(
            matrix[i][j - 1] + 1, // insertion
            matrix[i - 1][j] + 1 // deletion
          )
        );
      }
    }
  }

  return matrix[b.length][a.length];
}

function calculateSimilarity(str1: string, str2: string): number {
  const maxLength = Math.max(str1.length, str2.length);
  const s1 = str1?.toLowerCase() || "";
  const s2 = str2?.toLowerCase() || "";
  if (maxLength === 0) return 100;
  
  const distance = levenshteinDistance(s1, s2);
  const similarity = (1 - distance / maxLength) * 100;
  
  return Math.round(similarity);
}
