'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useSettings } from '@/hooks/useSettings';
import { stopCurrentAudio, speakWithEdgeTTS, speakSentence, suspendAudioContext } from '@/services/tts';
import {
  RoleplaySession,
  RoleplayMessage,
  RoleplayAssessment,
  GenerateScenarioResponse,
  ContinueRoleplayResponse,
  RegenerateSuggestionsResponse,
  SpeakingType,
  CEFRLevel,
} from '@/types/roleplay';
import {
  Sidebar,
  WelcomeScreen,
  ChatView,
  HistoryItem,
  SpeechRecognitionEvent,
  SpeechRecognition,
  STORAGE_KEY,
  createEmptySession,
  loadSession,
  loadHistory,
  loadSessionFromHistory,
  saveSessionWithId,
  saveSessionToHistory,
  deleteFromHistory,
  parseUserRequest,
  extractPlainText,
  generateId,
  calculateFinalScore,
} from '@/components/roleplay';

export default function RoleplayPage() {
  // State
  const [session, setSession] = useState<RoleplaySession>(createEmptySession);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [inputText, setInputText] = useState('');
  const [expandedAssessments, setExpandedAssessments] = useState<Set<string>>(new Set());
  const [objectiveToast, setObjectiveToast] = useState<string | null>(null);
  const isListeningRef = useRef(false);
  const recognitionActiveRef = useRef(false); // New safety ref
  const cumulativeTranscriptRef = useRef('');
  const sessionFinalTranscriptRef = useRef('');
  
  const { settings } = useSettings();
  const ttsSettings = settings.tts;
  const roleplaySettings = settings.roleplay;
  const apiKey = settings.geminiApiKey;
  
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [autoSpeak, setAutoSpeak] = useState(true);
  
  // Voice input state
  const [isListening, setIsListening] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  const [silenceCountdown, setSilenceCountdown] = useState<number | null>(null);
  const [pendingAutoSubmit, setPendingAutoSubmit] = useState(false);
  const [speechConfidence, setSpeechConfidence] = useState<number | undefined>(undefined);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const silenceTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const finalTranscriptRef = useRef<string>('');
  const autoSubmitEnabledRef = useRef(true);
  const handleSendRef = useRef<(() => void) | null>(null);
  const autoStartTimerRef = useRef<NodeJS.Timeout | null>(null);
  
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Refs
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Constants for silence detection (legacy)
  const COUNTDOWN_INTERVAL_MS = 100;

  // Clear silence timeout
  const clearSilenceTimeout = useCallback(() => {
    if (silenceTimeoutRef.current) {
      clearTimeout(silenceTimeoutRef.current);
      silenceTimeoutRef.current = null;
    }
    setSilenceCountdown(null);
  }, []);

  // Start silence timeout with countdown
  const startSilenceTimeout = useCallback((transcript: string) => {
    clearSilenceTimeout();
    
    // Check setting: Only detecting silence if Auto-Submit is enabled
    if (!roleplaySettings?.autoSubmit) return;
    
    if (!transcript.trim() || !autoSubmitEnabledRef.current) return;
    
    finalTranscriptRef.current = transcript;
    
    // Use configured duration or default 2s
    const timeoutMs = roleplaySettings?.silenceDuration || 2000;
    let remaining = timeoutMs;
    
    // Update countdown every 100ms
    const countdownInterval = setInterval(() => {
      remaining -= COUNTDOWN_INTERVAL_MS;
      setSilenceCountdown(Math.ceil(remaining / 1000));
      
      if (remaining <= 0) {
        clearInterval(countdownInterval);
      }
    }, COUNTDOWN_INTERVAL_MS);
    
    // Auto-submit after timeout
    silenceTimeoutRef.current = setTimeout(() => {
      clearInterval(countdownInterval);
      setSilenceCountdown(null);
      
      if (finalTranscriptRef.current.trim() && autoSubmitEnabledRef.current) {
        // Stop recognition
        if (recognitionRef.current) {
          isListeningRef.current = false;
          recognitionRef.current.stop();
        }
        setIsListening(false);
        // Trigger auto-submit via state
        setPendingAutoSubmit(true);
      }
    }, timeoutMs);
  }, [clearSilenceTimeout, roleplaySettings]);


  // Check for Speech Recognition support
  useEffect(() => {
    const SpeechRecognitionAPI = window.SpeechRecognition || window.webkitSpeechRecognition;
    setSpeechSupported(!!SpeechRecognitionAPI);
    
    // Check if on mobile (especially Android where 'continuous' is unreliable)
    const isAndroid = /Android/i.test(navigator.userAgent);
    
    if (SpeechRecognitionAPI) {
      const recognition = new SpeechRecognitionAPI();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US'; // Default to en-US
      
      recognition.onresult = (event: SpeechRecognitionEvent) => {
        const results = event.results;
        let interimTranscript = '';
        let finalTranscript = '';
        let totalConfidence = 0;
        let finalSegmentsCount = 0;
        
        for (let i = 0; i < results.length; i++) {
          const transcript = results[i][0].transcript;
          if (results[i].isFinal) {
            finalTranscript += (finalTranscript ? ' ' : '') + transcript;
            totalConfidence += results[i][0].confidence;
            finalSegmentsCount++;
          } else {
            interimTranscript += transcript;
          }
        }
        
        const currentSessionTranscript = (finalTranscript + interimTranscript).trim();
        sessionFinalTranscriptRef.current = finalTranscript.trim();
        
        // Combine history with current session using overlap deduplication
        const prefix = cumulativeTranscriptRef.current;
        let fullTranscript = prefix;
        
        if (currentSessionTranscript) {
          // If the new transcript starts with the end of the history, it's a ghost-loop from restart
          // We check for an overlap of up to 30 characters
          const historyEnd = prefix.trim();
          let overlapFound = false;
          
          if (historyEnd) {
            // Check if current session is already partially in history
            // We check overlaps from longest possible to shortest
            for (let len = Math.min(historyEnd.length, currentSessionTranscript.length); len >= 4; len--) {
              const tail = historyEnd.slice(-len).toLowerCase();
              const head = currentSessionTranscript.slice(0, len).toLowerCase();
              if (tail === head) {
                fullTranscript = prefix + (prefix ? ' ' : '') + currentSessionTranscript.slice(len).trim();
                overlapFound = true;
                break;
              }
            }
          }
          
          if (!overlapFound) {
            fullTranscript = prefix + (prefix ? ' ' : '') + currentSessionTranscript;
          }
        }
        
        setInputText(fullTranscript);

        if (finalSegmentsCount > 0) {
          setSpeechConfidence(totalConfidence / finalSegmentsCount);
        }
        
        // If we have final result, start silence timeout
        if (finalTranscript) {
          startSilenceTimeout(fullTranscript);
        } else if (interimTranscript) {
          // User is still speaking, clear timeout
          clearSilenceTimeout();
        }
      };
      
      // onspeechend fires when user stops speaking
      recognition.onspeechend = () => {
        // On Android, this fires very aggressively. 
        // We prefer to wait for the actual silence defined in settings.
        if (isAndroid) return;

        // Start countdown if we have text
        if (finalTranscriptRef.current.trim() || inputRef.current?.value.trim()) {
          startSilenceTimeout(finalTranscriptRef.current || inputRef.current?.value || '');
        }
      };
      
      recognition.onend = () => {
        // Only stop listening if we're not supposed to be listening anymore
        // We allow auto-restart on all devices to support "Edit & Continue" flow
        // (Aborting recognition updates transcript base, then we restart)
        if (isListeningRef.current) {
          // Update cumulative transcript from current input to ensure we capture everything
          // including manual edits or previous session results
          cumulativeTranscriptRef.current = inputRef.current?.value || '';
          sessionFinalTranscriptRef.current = '';
          
          try {
            // Small delay to prevent rapid-fire restart loops or CPU spikes
            setTimeout(() => {
              if (isListeningRef.current && recognitionRef.current) {
                recognitionRef.current.start();
              }
            }, 100);
          } catch (e) {
            console.error('Failed to restart recognition:', e);
            setIsListening(false);
          }
        } else {
          isListeningRef.current = false;
          // Don't clear cumulative here to avoid flashing/loss if we restart manually
          sessionFinalTranscriptRef.current = '';
          setIsListening(false);
          clearSilenceTimeout();
        }
      };
      recognitionRef.current = recognition;
    }
    
    return () => {
      clearSilenceTimeout();
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }
      if (autoStartTimerRef.current) {
        clearTimeout(autoStartTimerRef.current);
      }
    };
  }, [startSilenceTimeout, clearSilenceTimeout]);

  // Load settings and session on mount
  useEffect(() => {
    const init = async () => {
      const saved = loadSession();
      if (saved && (saved.scenario || saved.opinionQuestion)) {
        setSession(saved);
      }
      
      setHistory(loadHistory());
    };
    init();
  }, []);

  // Auto-scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [session.messages]);

  // Save session on changes
  useEffect(() => {
    if (session.scenario || session.opinionQuestion || (session.customQuestions && session.customQuestions.length > 0)) {
      saveSessionWithId(session);
      saveSessionToHistory(session);
      setHistory(loadHistory());
    }
  }, [session]);

  // Cleanup when leaving Roleplay page
  useEffect(() => {
    return () => {
      stopCurrentAudio();
      // Suspend AudioContext to release audio resources for other components (e.g., IPA Practice mic)
      suspendAudioContext();
    };
  }, []);

  // Auto-submit after silence timeout (triggered by pendingAutoSubmit flag)
  useEffect(() => {
    if (pendingAutoSubmit && inputText.trim() && !isLoading && handleSendRef.current) {
      setPendingAutoSubmit(false);
      handleSendRef.current();
    } else if (pendingAutoSubmit) {
      setPendingAutoSubmit(false);
    }
  }, [pendingAutoSubmit, inputText, isLoading]);

  // Toggle listening
  const toggleListening = useCallback(() => {
    if (!speechSupported || !recognitionRef.current || recognitionActiveRef.current) return;
    
    // Clear any pending auto-start to prevent collision
    if (autoStartTimerRef.current) {
        clearTimeout(autoStartTimerRef.current);
        autoStartTimerRef.current = null;
    }

    if (isListening) {
      try {
        recognitionActiveRef.current = true;
        isListeningRef.current = false;
        // Don't clear cumulative here either
        sessionFinalTranscriptRef.current = '';
        recognitionRef.current.stop();
        setIsListening(false);
        clearSilenceTimeout();
      } catch (err) {
        console.error('Stop error:', err);
      } finally {
        // Stop usually finishes almost instantly, but let's be safe
        setTimeout(() => { recognitionActiveRef.current = false; }, 300);
      }
    } else {
      try {
        recognitionActiveRef.current = true;
        isListeningRef.current = true;
        // Sync cumulative with current input text to support appending after edit
        cumulativeTranscriptRef.current = inputRef.current?.value || '';
        sessionFinalTranscriptRef.current = '';
        recognitionRef.current.start();
        setIsListening(true);
        inputRef.current?.focus();
      } catch (err) {
        console.error('Speech recognition error:', err);
        recognitionActiveRef.current = false;
        // If we fail to start because it's already started (race condition), 
        // we should try to stop it first to reset state
        if (err instanceof DOMException && err.name === 'InvalidStateError') {
             try {
                recognitionRef.current.stop();
             } catch {}
        }
      } finally {
        // Recognition start is usually async, but the object state updates
        setTimeout(() => { recognitionActiveRef.current = false; }, 300);
      }
    }
  }, [isListening, speechSupported, clearSilenceTimeout]);

  // Speak AI message (and auto-start mic when done)
  const speakMessage = useCallback(async (text: string) => {
    // We don't strictly need ttsSettings to be valid for browser, but we might want speed
    if (isSpeaking) return;
    
    // Clear previous timer if exists
    if (autoStartTimerRef.current) {
        clearTimeout(autoStartTimerRef.current);
        autoStartTimerRef.current = null;
    }
    
    const plainText = extractPlainText(text);
    if (!plainText) return;
    
    setIsSpeaking(true);
    
    // Start mic function using refs to avoid stale closure
    const startMicAfterSpeaking = () => {
      // PREVENT COLLISION: If already listening (user clicked manually), don't restart
      if (isListeningRef.current) return;
        
      if (speechSupported && recognitionRef.current) {
        try {
          console.log('[Roleplay] Auto-starting mic after TTS...');
          // Reset everything first
          cumulativeTranscriptRef.current = '';
          sessionFinalTranscriptRef.current = '';
          setInputText('');
          
          isListeningRef.current = true;
          recognitionRef.current.start();
          setIsListening(true);
        } catch (err) {
          console.error('[Roleplay] Failed to auto-start mic:', err);
          // Revert state if start fails so user can click manually
          isListeningRef.current = false;
          setIsListening(false);
        }
      }
    };
    
    try {
      // Use TTS provider from settings
      // For Edge TTS, use Web Audio API (speakWithEdgeTTS) to avoid mic conflicts
      // For other providers (browser, elevenlabs, etc.), use standard speakSentence
      if (ttsSettings?.provider === 'edge') {
        await speakWithEdgeTTS(
          plainText, 
          ttsSettings.selectedVoice || 'en-US-AvaNeural', 
          { speed: ttsSettings.speed || 1.0 }
        );
      } else if (ttsSettings) {
        await speakSentence(plainText, ttsSettings);
      }
    } catch {
      console.error('TTS error');
    } finally {
      setIsSpeaking(false);
      
      // Always start mic after speaking (or attempting to speak)
      // Small delay to ensure audio has fully stopped
      if (session.speakingType !== 'opinions') {
        autoStartTimerRef.current = setTimeout(startMicAfterSpeaking, 300);
      }
    }
  }, [ttsSettings, isSpeaking, speechSupported, session.speakingType]);

  // Stop speaking
  const stopSpeaking = useCallback(() => {
    if (autoStartTimerRef.current) {
        clearTimeout(autoStartTimerRef.current);
        autoStartTimerRef.current = null;
    }
    stopCurrentAudio();
    setIsSpeaking(false);
  }, []);

  // Start listening after AI response (for continuous conversation)
  const startListeningAfterAI = useCallback(() => {
    if (!speechSupported || !recognitionRef.current || isListening) return;
    
    const delay = autoSpeak && ttsSettings ? 500 : 100;
    
    setTimeout(() => {
      if (recognitionRef.current && !isListening) {
        try {
          isListeningRef.current = true;
          recognitionRef.current.start();
          setIsListening(true);
          cumulativeTranscriptRef.current = '';
          sessionFinalTranscriptRef.current = '';
          setInputText('');
        } catch (err) {
          console.error('[Roleplay] Failed to auto-start mic (non-TTS):', err);
          isListeningRef.current = false;
          setIsListening(false);
        }
      }
    }, delay);
  }, [speechSupported, isListening, autoSpeak, ttsSettings]);


  // API call helper
  const callAPI = useCallback(async (body: object): Promise<Response> => {
    if (!apiKey) {
      throw new Error('Please set your Gemini API key in Settings first.');
    }
    const response = await fetch('/api/roleplay', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-gemini-api-key': apiKey,
      },
      body: JSON.stringify(body),
    });
    if (!response.ok) {
      const data = await response.json();
      throw new Error(data.error || 'API request failed');
    }
    return response;
  }, [apiKey]);

  // Handle sending message
  // Use ref to track speakingType for immediate access in async flow
  const speakingTypeRef = useRef<SpeakingType>('roleplay');
  
  const handleSend = useCallback(async () => {
    const text = inputText.trim();
    if (!text || isLoading) return;

    if (isListening && recognitionRef.current) {
      isListeningRef.current = false;
      recognitionRef.current.stop();
      setIsListening(false);
    }

    setError(null);
    setIsLoading(true);
    setInputText('');

    // Get speaking type from ref (set by handleWelcomeSend)
    const currentSpeakingType = speakingTypeRef.current;

    // New session - check speaking type
    if (!session.scenario && !session.opinionQuestion && (!session.customQuestions || session.customQuestions.length === 0)) {
      const { topic, mode, level, objectiveCount, customObjectives } = parseUserRequest(text);

      const userMessage: RoleplayMessage = {
        id: generateId(),
        role: 'user',
        content: text,
        timestamp: Date.now(),
      };

      setSession(prev => ({
        ...prev,
        topic,
        mode,
        targetLevel: level,
        messages: [userMessage],
      }));

      try {
        // Check speaking type from ref (not state, which may not be updated yet)
        if (currentSpeakingType === 'opinions') {
          // Opinions mode - simple Q&A
          const response = await callAPI({
            action: 'generateOpinionQuestion',
            mode,
            targetLevel: level,
            topic,
          });

          const data = await response.json();

          const aiMessage: RoleplayMessage = {
            id: generateId(),
            role: 'ai',
            content: `💬 **Opinion Question**\n\n${data.aiMessage}`,
            timestamp: Date.now(),
          };

          setSession(prev => ({
            ...prev,
            opinionQuestion: {
              question: data.question,
              topic: data.topic,
              followUpQuestions: [],
            },
            messages: [...prev.messages, aiMessage],
            suggestions: data.suggestions,
            updatedAt: Date.now(),
          }));

          setTimeout(() => setHistory(loadHistory()), 100);

          if (autoSpeak && ttsSettings) {
            speakMessage(data.aiMessage);
          } else {
            startListeningAfterAI();
          }
        } else if (currentSpeakingType === 'custom_qa') {
          // Custom Q&A Mode
          // Helper to identify real questions vs headers
          const isLikelyQuestion = (text: string): boolean => {
            const t = text.trim();
            if (t.length === 0) return false;
            // Definitely a question if it ends with ?
            if (t.endsWith('?')) return true;
            
            // Check for question words at start (stripping numbers/bullets/emojis)
            // Regex removes: digits, dots, parens, hyphens, and emoji ranges
            const cleanStart = t.replace(/^[\d\.\)\-\s\u{1F300}-\u{1F9FF}]+/u, '').trim().toLowerCase();
            const questionWords = ['who', 'what', 'where', 'when', 'why', 'how', 'can', 'could', 'would', 'do', 'does', 'did', 'is', 'are', 'was', 'were', 'tell', 'describe', 'explain'];
            
            return questionWords.some(w => cleanStart.startsWith(w));
          };

          const questions = text.split('\n')
            .map(q => q.trim())
            .filter(isLikelyQuestion);
          
          if (questions.length === 0) {
             throw new Error("Please enter at least one question.");
          }

          const firstQuestion = questions[0];
          const aiMessage: RoleplayMessage = {
             id: generateId(),
             role: 'ai',
             content: `📝 **Custom Q&A Session**\n\nI'm ready to interview you.\n\n**Question 1:** ${firstQuestion}`,
             timestamp: Date.now(),
          };

          setSession(prev => ({
            ...prev,
            customQuestions: questions,
            currentQuestionIndex: 0,
            messages: [aiMessage],
            suggestions: ["I'm ready to answer."],
            updatedAt: Date.now(),
          }));
          
          setTimeout(() => setHistory(loadHistory()), 100);

          if (autoSpeak && ttsSettings) {
            speakMessage(`I'm ready to interview you. Question 1: ${firstQuestion}`);
          } else {
            startListeningAfterAI();
          }

        } else {
          // Roleplay mode - scenario with objectives
          const response = await callAPI({
            action: 'generateScenario',
            mode,
            targetLevel: level,
            topic,
            objectiveCount,
            customObjectives,
          });

          const data: GenerateScenarioResponse = await response.json();

          const scenarioIntro = `**${data.scenario.title}**\n\n` +
            `📍 *${data.scenario.context}*\n\n` +
            `You will play as: **${data.scenario.userRole}**\n` +
            `I will play as: **${data.scenario.aiRole}**\n\n` +
            `---\n\n` +
            data.aiMessage;

          const aiMessage: RoleplayMessage = {
            id: generateId(),
            role: 'ai',
            content: scenarioIntro,
            timestamp: Date.now(),
          };

          setSession(prev => ({
            ...prev,
            scenario: data.scenario,
            messages: [...prev.messages, aiMessage],
            suggestions: data.suggestions,
            updatedAt: Date.now(),
          }));

          setTimeout(() => setHistory(loadHistory()), 100);

          if (autoSpeak && ttsSettings) {
            speakMessage(data.aiMessage);
          } else {
            startListeningAfterAI();
          }
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to start speaking practice');
        setSession(prev => ({ ...prev, messages: [] }));
      } finally {
        setIsLoading(false);
      }
    } else {


      const userMessage: RoleplayMessage = {
        id: generateId(),
        role: 'user',
        content: text,
        timestamp: Date.now(),
      };

      setSession(prev => ({
        ...prev,
        messages: [...prev.messages, userMessage],
        suggestions: [],
      }));

      try {
        const conversationHistory = [...session.messages, userMessage].map(m => ({
          role: m.role,
          content: m.content,
        }));

        const aiMsgId = generateId(); // Generate ID early
        let aiMessageContent = '';
        let newAssessment: RoleplayAssessment | undefined;
        let newSuggestions: string[] = [];
        let updatedScenario = session.scenario;
        const newCompletedIds = [...(session.completedObjectiveIds || [])];
        let allObjectivesDone = session.allObjectivesCompleted;
        let finalScore = session.finalScore;

        if (session.speakingType === 'custom_qa' && session.customQuestions) {
          // --- CUSTOM Q&A MODE ---
          const currentIndex = session.currentQuestionIndex || 0;
          const currentQ = session.customQuestions[currentIndex];
          const nextQ = session.customQuestions[currentIndex + 1];

          // Call API
          const response = await callAPI({
             action: 'continueCustomQA',
             mode: session.mode,
             targetLevel: session.targetLevel,
             currentQuestion: currentQ,
             nextQuestion: nextQ,
             conversationHistory,
             lastUserMessage: text,
             speechScore: speechConfidence,
          });

          const data = await response.json();
          aiMessageContent = data.aiMessage; // "Moving to next" or "Review..."
          newSuggestions = data.suggestions || [];

          // Navigation Handling
          if (data.navigation === 'next' && nextQ) {
             // User wants next question.
             // We immediately transition to asking the next question to avoid a double-turn.
             // But the API just returned "Moving to next". 
             // Ideally, we should set the AI message to the Next Question text immediately?
             // Or we let the "Moving to next" play, then WE trigger the next question?
             // Simplest: Replace the AI message with the Next Question text and update state.
             
             const nextIndex = currentIndex + 1;
             const nextQuestionText = session.customQuestions[nextIndex];
             
             aiMessageContent = `📝 **Question ${nextIndex + 1}**\n\n${nextQuestionText}`;
             
             setSession(prev => ({
                ...prev,
                currentQuestionIndex: nextIndex,
                updatedAt: Date.now()
             }));
             
             // Clear assessment since we are moving on
             newAssessment = undefined; 
             
             // Speak the new question
             if (autoSpeak && ttsSettings) {
               // We'll let the standard flow handle speaking 'aiMessageContent'
             }

          } else if (data.navigation === 'retry') {
             // User wants to retry. 
             // Just keep index/state. AI Message is "Okay, try again...".
             newAssessment = undefined; // Clear old assessment to focus on new attempt
          } else {
             // Normal assessment response
             // Logic below handles assessment parsing
             if (data.assessment) {
                newAssessment = {
                  id: generateId(),
                  messageId: aiMsgId,
                  // ... map fields ...
                  estimatedCEFR: data.assessment.estimatedCEFR,
                  estimatedIELTS: data.assessment.estimatedIELTS,
                  levelJustification: data.assessment.levelJustification,
                  strengths: data.assessment.strengths,
                  issues: data.assessment.issues,
                  quickFixes: data.assessment.quickFixes,
                  improvedAnswerOneLevelUp: data.assessment.improvedAnswerOneLevelUp || '',
                  whyThisIsHigher: data.assessment.whyThisIsHigher || [],
                  improvedAnswerTwoLevelsUp: data.assessment.improvedAnswerTwoLevelsUp || '',
                  improvedAnswerNative: data.assessment.improvedAnswerNative || '',
                  detailedBreakdown: {
                    pronunciationLevel: data.assessment.pronunciationLevel,
                    vocabularyLevel: data.assessment.vocabularyLevel,
                    phrasesLevel: data.assessment.phrasesLevel,
                    pronunciationNotes: data.assessment.pronunciationNotes || '',
                    vocabularyNotes: data.assessment.vocabularyNotes || '',
                    phrasesNotes: data.assessment.phrasesNotes || '',
                  }
                };
             }
             
             if (newAssessment) {
                 const turnScore = calculateFinalScore(
                  session.mode,
                  session.targetLevel,
                  data.assessment.pronunciationLevel,
                  data.assessment.vocabularyLevel,
                  data.assessment.phrasesLevel
                );
                finalScore = turnScore; 
             }
             
             // Should we add "Next Question" helper suggestions?
             newSuggestions = ["Next question please", "Try again", "Explain more"];
          }
          
          // No auto-increment here anymore. Navigation handles it.

        } else if (session.speakingType === 'opinions' && session.opinionQuestion) {
          // --- OPINIONS MODE ---
          const response = await callAPI({
            action: 'continueOpinion',
            mode: session.mode,
            targetLevel: session.targetLevel,
            opinionQuestion: session.opinionQuestion,
            conversationHistory,
            lastUserMessage: text,
            speechScore: speechConfidence, // Pass confidence
          });
          
          const data = await response.json();
          aiMessageContent = data.aiMessage;
          newSuggestions = data.suggestions;

          // Create assessment with detailed breakdown
          if (data.assessment) {
            newAssessment = {
              id: generateId(),
              messageId: aiMsgId, // Attach to AI message for Opinions
              estimatedCEFR: data.assessment.estimatedCEFR,
              estimatedIELTS: data.assessment.estimatedIELTS,
              levelJustification: data.assessment.levelJustification,
              strengths: data.assessment.strengths,
              issues: data.assessment.issues,
              quickFixes: data.assessment.quickFixes,
              improvedAnswerOneLevelUp: data.assessment.improvedAnswerOneLevelUp || '',
              whyThisIsHigher: data.assessment.whyThisIsHigher || [],
              improvedAnswerTwoLevelsUp: data.assessment.improvedAnswerTwoLevelsUp || '',
              improvedAnswerNative: data.assessment.improvedAnswerNative || '',
              detailedBreakdown: {
                pronunciationLevel: data.assessment.pronunciationLevel,
                vocabularyLevel: data.assessment.vocabularyLevel,
                phrasesLevel: data.assessment.phrasesLevel,
                pronunciationNotes: data.assessment.pronunciationNotes || 'Good flow.',
                vocabularyNotes: data.assessment.vocabularyNotes || 'Appropriate vocabulary.',
                phrasesNotes: data.assessment.phrasesNotes || 'Clear sentences.',
              }
            };
  
          }
          
          // Calculate score for this turn (Opinions is single turn, but let's keep it consistent if continued)
          if (newAssessment) {
            const turnScore = calculateFinalScore(
              session.mode,
              session.targetLevel,
              data.assessment.pronunciationLevel,
              data.assessment.vocabularyLevel,
              data.assessment.phrasesLevel
            );
            finalScore = turnScore;
          }

        } else {
          // --- ROLEPLAY MODE ---
          const response = await callAPI({
            action: 'continueRoleplayAndAssess',
            mode: session.mode,
            targetLevel: session.targetLevel,
            scenario: session.scenario, // Existing scenario
            conversationHistory,
            lastUserMessage: text,
            completedObjectiveIds: session.completedObjectiveIds || [],
            speechScore: speechConfidence, // Pass confidence
          });

          const data: ContinueRoleplayResponse = await response.json();
          aiMessageContent = data.aiMessage;
          newSuggestions = data.suggestions;
          
          if (data.assessment) {
            newAssessment = {
              id: generateId(),
              messageId: userMessage.id,
              estimatedCEFR: data.assessment.estimatedCEFR,
              estimatedIELTS: data.assessment.estimatedIELTS,
              levelJustification: data.assessment.levelJustification,
              strengths: data.assessment.strengths,
              issues: data.assessment.issues,
              quickFixes: data.assessment.quickFixes,
              improvedAnswerOneLevelUp: data.assessment.improvedAnswerOneLevelUp,
              whyThisIsHigher: data.assessment.whyThisIsHigher,
              improvedAnswerTwoLevelsUp: data.assessment.improvedAnswerTwoLevelsUp,
              improvedAnswerNative: data.assessment.improvedAnswerNative,
              detailedBreakdown: {
                pronunciationLevel: (data.assessment.pronunciationLevel || data.assessment.estimatedCEFR || 'A1') as CEFRLevel | number,
                vocabularyLevel: (data.assessment.vocabularyLevel || data.assessment.estimatedCEFR || 'A1') as CEFRLevel | number,
                phrasesLevel: (data.assessment.phrasesLevel || data.assessment.estimatedCEFR || 'A1') as CEFRLevel | number,
                pronunciationNotes: data.assessment.pronunciationNotes || '',
                vocabularyNotes: data.assessment.vocabularyNotes || '',
                phrasesNotes: data.assessment.phrasesNotes || '',
              }
            };
          }

          // Calculate score for this turn and update session finalScore
          if (newAssessment) {
             const turnScore = calculateFinalScore(
               session.mode,
               session.targetLevel,
               newAssessment.detailedBreakdown?.pronunciationLevel || 0,
               newAssessment.detailedBreakdown?.vocabularyLevel || 0,
               newAssessment.detailedBreakdown?.phrasesLevel || 0
             );
             
             // Average with history
             const oldDetails = session.assessments.map(a => calculateFinalScore(
                session.mode, 
                session.targetLevel, 
                a.detailedBreakdown?.pronunciationLevel || 0,
                a.detailedBreakdown?.vocabularyLevel || 0,
                a.detailedBreakdown?.phrasesLevel || 0
             ));
             const sum = oldDetails.reduce((a, b) => a + b, 0) + turnScore;
             finalScore = Math.round(sum / (oldDetails.length + 1));
          }

          // Handle objectives
          if (data.objectiveCompleted) {
            newCompletedIds.push(data.objectiveCompleted.id);
            setObjectiveToast(data.objectiveCompleted.description);
            setTimeout(() => setObjectiveToast(null), 3000);
          }

          if (data.newObjectives && data.newObjectives.length > 0 && session.scenario) {
            updatedScenario = {
              ...session.scenario,
              objectives: [...session.scenario.objectives, ...data.newObjectives],
            };
          }
          allObjectivesDone = data.allObjectivesCompleted;
        }

        // Common update logic
        const aiMessage: RoleplayMessage = {
          id: aiMsgId,
          role: 'ai',
          content: aiMessageContent,
          timestamp: Date.now(),
          assessmentId: (session.speakingType === 'opinions' && newAssessment) ? newAssessment.id : undefined,
        };

        setSession(prev => ({
          ...prev,
          messages: prev.messages.map(m =>
            (m.id === userMessage.id && session.speakingType !== 'opinions' && newAssessment) ? { ...m, assessmentId: newAssessment.id } : m
          ).concat(aiMessage),
          assessments: newAssessment ? [...prev.assessments, newAssessment] : prev.assessments,
          suggestions: newSuggestions,
          completedObjectiveIds: newCompletedIds,
          allObjectivesCompleted: allObjectivesDone,
          scenario: updatedScenario,
          finalScore: finalScore,
          updatedAt: Date.now(),
        }));

        if (newAssessment) {
          setExpandedAssessments(prev => new Set(prev).add(newAssessment!.id));
        }

        if (autoSpeak && ttsSettings) {
          speakMessage(aiMessageContent);
        } else if (session.speakingType !== 'opinions') {
          startListeningAfterAI();
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to send message');
        setSession(prev => ({
          ...prev,
          messages: prev.messages.filter(m => m.id !== userMessage.id),
        }));
      } finally {
        setIsLoading(false);
        inputRef.current?.focus();
        setSpeechConfidence(undefined);
      }
    }
  }, [inputText, isLoading, isListening, session, callAPI, autoSpeak, ttsSettings, speakMessage, startListeningAfterAI, speechConfidence]);

  // Keep handleSendRef updated for auto-submit
  useEffect(() => {
    handleSendRef.current = handleSend;
  }, [handleSend]);

  // Handle quick prompt click
  const handleQuickPrompt = useCallback((prompt: string, type?: SpeakingType) => {
    setInputText(prompt);
    // If type is provided (from WelcomeScreen), save it to session
    if (type) {
      setSession(prev => ({ ...prev, speakingType: type }));
    }
    inputRef.current?.focus();
  }, []);

  // Handle send from WelcomeScreen with speakingType
  const handleWelcomeSend = useCallback((type: SpeakingType) => {
    // Update ref immediately for handleSend to use
    speakingTypeRef.current = type;
    setSession(prev => ({ ...prev, speakingType: type }));
    handleSend();
  }, [handleSend]);

  // Handle suggestion click
  const handleSuggestionClick = useCallback((suggestion: string) => {
    setInputText(suggestion);
    inputRef.current?.focus();
  }, []);

  // Regenerate suggestions
  const handleRegenerateSuggestions = useCallback(async () => {
    if (isRegenerating || !session.scenario) return;

    const lastAiMessage = session.messages.findLast(m => m.role === 'ai');
    if (!lastAiMessage) return;

    setIsRegenerating(true);
    setError(null);

    try {
      const conversationHistory = session.messages.map(m => ({
        role: m.role,
        content: m.content,
      }));

      const response = await callAPI({
        action: 'regenerateSuggestions',
        mode: session.mode,
        targetLevel: session.targetLevel,
        scenario: session.scenario,
        conversationHistory,
        lastAiMessage: lastAiMessage.content,
      });

      const data: RegenerateSuggestionsResponse = await response.json();

      setSession(prev => ({ ...prev, suggestions: data.suggestions }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to get suggestions');
    } finally {
      setIsRegenerating(false);
    }
  }, [isRegenerating, session, callAPI]);

  // Start new session
  const handleNewSession = useCallback(() => {
    stopSpeaking();
    setSession(createEmptySession());
    setExpandedAssessments(new Set());
    setError(null);
    setInputText('');
    localStorage.removeItem(STORAGE_KEY);
    setSidebarOpen(false);
  }, [stopSpeaking]);

  const handleLoadHistory = useCallback((item: HistoryItem) => {
    const loaded = loadSessionFromHistory(item.id);
    if (loaded) {
      setSession(loaded);
      setSidebarOpen(false);
    }
  }, []);

  const handleDeleteHistory = useCallback((id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    deleteFromHistory(id);
    setHistory(loadHistory());
    if (session.id === id) {
      handleNewSession();
    }
  }, [session.id, handleNewSession]);

  // Handle manual input change during speech recognition
  const handleManualInputChange = useCallback((value: string) => {
    setInputText(value);
    
    // If user edits text while listening, we must reset the recognition context
    // otherwise the browser's speech engine will append new speech to its internal (old) history
    // causing deleted words to reappear.
    if (isListeningRef.current && recognitionRef.current) {
      // Update the base text reference immediately
      cumulativeTranscriptRef.current = value;
      sessionFinalTranscriptRef.current = '';
      
      // Abort current session. 
      // Since isListeningRef is still TRUE, onend() will auto-restart it 
      // with the new cumulativeTranscriptRef as base.
      recognitionRef.current.abort();
    }
  }, []);

  // Toggle assessment expansion
  const toggleAssessment = useCallback((id: string) => {
    setExpandedAssessments(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }, []);

  // =============================================================================
  // RENDER - Full width layout that breaks out of default container
  // =============================================================================
  return (
    <div className="fixed inset-0 md:pt-16 flex bg-gray-950">
      {/* Sidebar */}
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        history={history}
        currentSessionId={session.id}
        onNewSession={handleNewSession}
        onLoadHistory={handleLoadHistory}
        onDeleteHistory={handleDeleteHistory}
      />
      
      {/* Main Content */}
      <div className="flex-1 flex flex-col relative overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-violet-950/20 via-gray-950 to-gray-950" />

        {!session.scenario && !session.opinionQuestion && (!session.customQuestions || session.customQuestions.length === 0) ? (
          <WelcomeScreen
            apiKey={apiKey || null}
            inputText={inputText}
            onInputChange={handleManualInputChange}
            onSend={handleWelcomeSend}
            isLoading={isLoading}
            isListening={isListening}
            speechSupported={speechSupported}
            onToggleListening={toggleListening}
            onQuickPrompt={handleQuickPrompt}
            error={error}
            inputRef={inputRef}
            onOpenSidebar={() => setSidebarOpen(true)}
          />
        ) : (
          <ChatView
            session={session}
            messages={session.messages}
            assessments={session.assessments}
            expandedAssessments={expandedAssessments}
            suggestions={session.suggestions}
            inputText={inputText}
            error={error}
            isLoading={isLoading}
            isRegenerating={isRegenerating}
            isListening={isListening}
            speechSupported={speechSupported}
            isSpeaking={isSpeaking}
            autoSpeak={autoSpeak}
            onInputChange={handleManualInputChange}
            onSend={handleSend}
            onToggleListening={toggleListening}
            onToggleAssessment={toggleAssessment}
            onSuggestionClick={handleSuggestionClick}
            onRegenerateSuggestions={handleRegenerateSuggestions}
            onSpeak={speakMessage}
            onStopSpeaking={stopSpeaking}
            onToggleAutoSpeak={() => setAutoSpeak(!autoSpeak)}
            onNewSession={handleNewSession}
            onOpenSidebar={() => setSidebarOpen(true)}
            messagesEndRef={messagesEndRef}
            inputRef={inputRef}
            silenceCountdown={silenceCountdown}
          />
        )}
      </div>

      {/* Objective Completion Toast */}
      {objectiveToast && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 animate-pulse">
          <div className="bg-green-500 text-white px-6 py-3 rounded-xl shadow-lg flex items-center gap-3">
            <span className="text-xl">✅</span>
            <div>
              <p className="font-semibold text-sm">Objective Completed!</p>
              <p className="text-xs opacity-90">{objectiveToast}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
