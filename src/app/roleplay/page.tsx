'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { Menu } from 'lucide-react';
import { getSettings } from '@/services/storage';
import { speakSentence, stopCurrentAudio } from '@/services/tts';
import { TTSSettings } from '@/types';
import {
  RoleplaySession,
  RoleplayMessage,
  RoleplayAssessment,
  GenerateScenarioResponse,
  ContinueRoleplayResponse,
  RegenerateSuggestionsResponse,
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
  deleteFromHistory,
  parseUserRequest,
  extractPlainText,
  generateId,
} from '@/components/roleplay';

export default function RoleplayPage() {
  // State
  const [session, setSession] = useState<RoleplaySession>(createEmptySession);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [inputText, setInputText] = useState('');
  const [apiKey, setApiKey] = useState<string | null>(null);
  const [expandedAssessments, setExpandedAssessments] = useState<Set<string>>(new Set());
  const [objectiveToast, setObjectiveToast] = useState<string | null>(null);
  
  // TTS state
  const [ttsSettings, setTtsSettings] = useState<TTSSettings | null>(null);
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [isSpeaking, setIsSpeaking] = useState(false);
  
  // Voice input state
  const [isListening, setIsListening] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  const [silenceCountdown, setSilenceCountdown] = useState<number | null>(null);
  const [pendingAutoSubmit, setPendingAutoSubmit] = useState(false);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const silenceTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const finalTranscriptRef = useRef<string>('');
  const autoSubmitEnabledRef = useRef(true);
  const handleSendRef = useRef<(() => void) | null>(null);
  
  // Sidebar state
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Refs
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Constants for silence detection
  const SILENCE_TIMEOUT_MS = 2000; // 2 seconds - industry standard for conversation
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
    
    if (!transcript.trim() || !autoSubmitEnabledRef.current) return;
    
    finalTranscriptRef.current = transcript;
    let remaining = SILENCE_TIMEOUT_MS;
    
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
          recognitionRef.current.stop();
        }
        setIsListening(false);
        // Trigger auto-submit via state
        setPendingAutoSubmit(true);
      }
    }, SILENCE_TIMEOUT_MS);
  }, [clearSilenceTimeout]);

  // Check for Speech Recognition support
  useEffect(() => {
    const SpeechRecognitionAPI = window.SpeechRecognition || window.webkitSpeechRecognition;
    setSpeechSupported(!!SpeechRecognitionAPI);
    
    if (SpeechRecognitionAPI) {
      const recognition = new SpeechRecognitionAPI();
      recognition.continuous = true; // Keep listening for multiple phrases
      recognition.interimResults = true;
      recognition.lang = 'en-US';
      
      recognition.onresult = (event: SpeechRecognitionEvent) => {
        const results = event.results;
        let interimTranscript = '';
        let finalTranscript = '';
        
        for (let i = 0; i < results.length; i++) {
          const transcript = results[i][0].transcript;
          if (results[i].isFinal) {
            finalTranscript += transcript;
          } else {
            interimTranscript += transcript;
          }
        }
        
        const fullTranscript = finalTranscript + interimTranscript;
        setInputText(fullTranscript);
        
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
        // Start countdown if we have text
        if (finalTranscriptRef.current.trim() || inputRef.current?.value.trim()) {
          startSilenceTimeout(finalTranscriptRef.current || inputRef.current?.value || '');
        }
      };
      
      recognition.onerror = () => {
        setIsListening(false);
        clearSilenceTimeout();
      };
      
      recognition.onend = () => {
        setIsListening(false);
        clearSilenceTimeout();
      };
      
      recognitionRef.current = recognition;
    }
    
    return () => {
      clearSilenceTimeout();
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }
    };
  }, [startSilenceTimeout, clearSilenceTimeout]);

  // Load settings and session on mount
  useEffect(() => {
    const init = async () => {
      try {
        const settings = await getSettings();
        setApiKey(settings.geminiApiKey || null);
        setTtsSettings(settings.tts);
      } catch {
        console.error('Failed to load settings');
      }

      const saved = loadSession();
      if (saved && saved.scenario) {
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
    if (session.scenario) {
      saveSessionWithId(session);
    }
  }, [session]);

  // Cleanup
  useEffect(() => {
    return () => {
      stopCurrentAudio();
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

  // Toggle voice input
  const toggleListening = useCallback(() => {
    if (!recognitionRef.current) return;
    
    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      try {
        recognitionRef.current.start();
        setIsListening(true);
        setInputText('');
      } catch {
        setError('Could not start voice recognition. Please try again.');
      }
    }
  }, [isListening]);

  // Speak AI message (and auto-start mic when done)
  const speakMessage = useCallback(async (text: string) => {
    if (!ttsSettings || isSpeaking) return;
    
    const plainText = extractPlainText(text);
    if (!plainText) return;
    
    setIsSpeaking(true);
    
    // Start mic function using refs to avoid stale closure
    const startMicAfterSpeaking = () => {
      if (speechSupported && recognitionRef.current) {
        try {
          recognitionRef.current.start();
          setIsListening(true);
          setInputText('');
        } catch {
          // Ignore if already listening
        }
      }
    };
    
    try {
      await speakSentence(plainText, ttsSettings);
    } catch {
      console.error('TTS error');
    } finally {
      setIsSpeaking(false);
      
      // Always start mic after speaking (or attempting to speak)
      // Small delay to ensure audio has fully stopped
      setTimeout(startMicAfterSpeaking, 300);
    }
  }, [ttsSettings, isSpeaking, speechSupported]);

  // Stop speaking
  const stopSpeaking = useCallback(() => {
    stopCurrentAudio();
    setIsSpeaking(false);
  }, []);

  // Start listening after AI response (for continuous conversation)
  const startListeningAfterAI = useCallback(() => {
    if (!speechSupported || !recognitionRef.current || isListening) return;
    
    // Small delay to let any TTS start first, then start mic
    const delay = autoSpeak && ttsSettings ? 500 : 100;
    
    setTimeout(() => {
      // Only start if we're not already speaking or listening
      if (!isSpeaking && !isListening && recognitionRef.current) {
        try {
          recognitionRef.current.start();
          setIsListening(true);
          setInputText('');
        } catch {
          // Ignore if already listening or other error
        }
      }
    }, delay);
  }, [speechSupported, isListening, autoSpeak, ttsSettings, isSpeaking]);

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
  const handleSend = useCallback(async () => {
    const text = inputText.trim();
    if (!text || isLoading) return;

    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
    }

    setError(null);
    setIsLoading(true);
    setInputText('');

    if (!session.scenario) {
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
          // No TTS, start listening immediately
          startListeningAfterAI();
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to start roleplay');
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

        const response = await callAPI({
          action: 'continueRoleplayAndAssess',
          mode: session.mode,
          targetLevel: session.targetLevel,
          scenario: session.scenario,
          conversationHistory,
          lastUserMessage: text,
          completedObjectiveIds: session.completedObjectiveIds || [],
        });

        const data: ContinueRoleplayResponse = await response.json();

        const assessmentId = generateId();
        const assessment: RoleplayAssessment = {
          id: assessmentId,
          messageId: userMessage.id,
          estimatedCEFR: data.assessment.estimatedCEFR,
          estimatedIELTS: data.assessment.estimatedIELTS,
          levelJustification: data.assessment.levelJustification,
          strengths: data.assessment.strengths,
          issues: data.assessment.issues,
          quickFixes: data.assessment.quickFixes,
          improvedAnswerOneLevelUp: data.assessment.improvedAnswerOneLevelUp,
          whyThisIsHigher: data.assessment.whyThisIsHigher,
        };

        const aiMessage: RoleplayMessage = {
          id: generateId(),
          role: 'ai',
          content: data.aiMessage,
          timestamp: Date.now(),
        };

        // Handle objective completion
        const newCompletedIds = [...(session.completedObjectiveIds || [])];
        if (data.objectiveCompleted) {
          newCompletedIds.push(data.objectiveCompleted.id);
          // Show toast notification
          setObjectiveToast(data.objectiveCompleted.description);
          setTimeout(() => setObjectiveToast(null), 3000);
        }

        // Handle new objectives when user continues after completion
        const updatedScenario = data.newObjectives && data.newObjectives.length > 0 && session.scenario
          ? {
              ...session.scenario,
              objectives: [...session.scenario.objectives, ...data.newObjectives],
            }
          : session.scenario;

        setSession(prev => ({
          ...prev,
          messages: prev.messages.map(m =>
            m.id === userMessage.id ? { ...m, assessmentId } : m
          ).concat(aiMessage),
          assessments: [...prev.assessments, assessment],
          suggestions: data.suggestions,
          completedObjectiveIds: newCompletedIds,
          allObjectivesCompleted: data.allObjectivesCompleted || false,
          scenario: updatedScenario,
          updatedAt: Date.now(),
        }));

        setExpandedAssessments(prev => new Set(prev).add(assessmentId));

        if (autoSpeak && ttsSettings) {
          speakMessage(data.aiMessage);
        } else {
          // No TTS, start listening immediately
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
      }
    }
  }, [inputText, isLoading, isListening, session, callAPI, autoSpeak, ttsSettings, speakMessage, startListeningAfterAI]);

  // Keep handleSendRef updated for auto-submit
  useEffect(() => {
    handleSendRef.current = handleSend;
  }, [handleSend]);

  // Handle quick prompt click
  const handleQuickPrompt = useCallback((prompt: string) => {
    setInputText(prompt);
    inputRef.current?.focus();
  }, []);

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

  // Load history item
  const handleLoadHistory = useCallback((item: HistoryItem) => {
    const loaded = loadSessionFromHistory(item.id);
    if (loaded) {
      setSession(loaded);
      setSidebarOpen(false);
    }
  }, []);

  // Delete history item
  const handleDeleteHistory = useCallback((id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    deleteFromHistory(id);
    setHistory(loadHistory());
    
    // If deleting the current session, reset to empty
    if (session.id === id) {
      stopSpeaking();
      setSession(createEmptySession());
      setExpandedAssessments(new Set());
      setError(null);
      setInputText('');
      localStorage.removeItem(STORAGE_KEY);
    }
  }, [session.id, stopSpeaking]);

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

  // Toggle auto speak
  const handleToggleAutoSpeak = useCallback(() => {
    if (isSpeaking) stopSpeaking();
    setAutoSpeak(prev => !prev);
  }, [isSpeaking, stopSpeaking]);

  // =============================================================================
  // RENDER - Full width layout that breaks out of default container
  // =============================================================================
  return (
    <div className="fixed inset-0 top-[64px] md:top-[64px] flex bg-gray-950">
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

        {session.messages.length === 0 ? (
          <>
            {/* Mobile menu button */}
            <button
              onClick={() => setSidebarOpen(true)}
              className="fixed top-20 md:top-14 left-4 z-30 p-2 bg-gray-800 rounded-lg text-gray-400 hover:text-white lg:hidden"
            >
              <Menu size={20} />
            </button>

            <WelcomeScreen
              apiKey={apiKey}
              inputText={inputText}
              onInputChange={setInputText}
              onSend={handleSend}
              isLoading={isLoading}
              isListening={isListening}
              speechSupported={speechSupported}
              onToggleListening={toggleListening}
              onQuickPrompt={handleQuickPrompt}
              error={error}
              inputRef={inputRef}
            />
          </>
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
            onInputChange={setInputText}
            onSend={handleSend}
            onToggleListening={toggleListening}
            onToggleAssessment={toggleAssessment}
            onSuggestionClick={handleSuggestionClick}
            onRegenerateSuggestions={handleRegenerateSuggestions}
            onSpeak={speakMessage}
            onStopSpeaking={stopSpeaking}
            onToggleAutoSpeak={handleToggleAutoSpeak}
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
