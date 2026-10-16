'use client';
import {recordingStartCue,recordingStopCue} from '@/services/recordingFeedback';
import { useState, useRef, useCallback, useEffect, type RefObject } from 'react';
import type { RoleplaySettings } from '@/types';
import type { SpeechRecognitionEvent, SpeechRecognition } from '@/components/roleplay/utils';

export function useSpeechInput(roleplaySettings: RoleplaySettings, inputRef: RefObject<HTMLTextAreaElement | null>, setInputText: (value: string) => void) {
  const isListeningRef = useRef(false);
  const recognitionActiveRef = useRef(false); // New safety ref
  const cumulativeTranscriptRef = useRef('');
  const sessionFinalTranscriptRef = useRef('');
  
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
  
  // Constants for silence detection (legacy)
  const COUNTDOWN_INTERVAL_MS = 200;
  const countdownIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const restartTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Clear silence timeout
  const clearSilenceTimeout = useCallback(() => {
    if (silenceTimeoutRef.current) {
      clearTimeout(silenceTimeoutRef.current);
      silenceTimeoutRef.current = null;
    }
    if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);
    countdownIntervalRef.current = null;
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
    
    countdownIntervalRef.current = countdownInterval;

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
      
      recognition.onerror = () => {
        isListeningRef.current = false;
        setIsListening(false);
        clearSilenceTimeout();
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
            restartTimer.current = setTimeout(() => {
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
      isListeningRef.current = false;
      if (restartTimer.current) clearTimeout(restartTimer.current);
      clearSilenceTimeout();
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }
      if (autoStartTimerRef.current) {
        clearTimeout(autoStartTimerRef.current);
      }
    };
  }, [startSilenceTimeout, clearSilenceTimeout, setInputText, inputRef]);

  // Toggle listening
  const toggleListening = useCallback(async () => {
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
        recordingStopCue();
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
        await recordingStartCue();
        if(!isListeningRef.current)return;
        recognitionRef.current?.start();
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
  }, [speechSupported, isListening, clearSilenceTimeout, inputRef]);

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
  }, [setInputText]);

  return { isListening, setIsListening, speechSupported, silenceCountdown, pendingAutoSubmit,
    setPendingAutoSubmit, speechConfidence, setSpeechConfidence, recognitionRef, isListeningRef, cumulativeTranscriptRef,
    sessionFinalTranscriptRef, autoStartTimerRef, handleSendRef, toggleListening, handleManualInputChange };
}
