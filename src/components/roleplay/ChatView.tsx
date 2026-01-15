'use client';

import { useRouter } from 'next/navigation';
import { MessageCircle, Menu, Plus, Volume2, VolumeX, Loader2, ArrowLeft } from 'lucide-react';
import { RoleplaySession, RoleplayMessage, RoleplayAssessment } from '@/types/roleplay';
import MessageBubble from './MessageBubble';
import ChatInput from './ChatInput';
import ObjectivesPanel from './ObjectivesPanel';
import { getAssessment } from './utils';

interface ChatViewProps {
  session: RoleplaySession;
  messages: RoleplayMessage[];
  assessments: RoleplayAssessment[];
  expandedAssessments: Set<string>;
  suggestions: string[];
  inputText: string;
  error: string | null;
  isLoading: boolean;
  isRegenerating: boolean;
  isListening: boolean;
  speechSupported: boolean;
  isSpeaking: boolean;
  autoSpeak: boolean;
  onInputChange: (value: string) => void;
  onSend: () => void;
  onToggleListening: () => void;
  onToggleAssessment: (id: string) => void;
  onSuggestionClick: (suggestion: string) => void;
  onRegenerateSuggestions: () => void;
  onSpeak: (content: string) => void;
  onStopSpeaking: () => void;
  onToggleAutoSpeak: () => void;
  onNewSession: () => void;
  onOpenSidebar: () => void;
  messagesEndRef: React.RefObject<HTMLDivElement | null>;
  inputRef: React.RefObject<HTMLTextAreaElement | null>;
  silenceCountdown?: number | null;
}

export default function ChatView({
  session,
  messages,
  assessments,
  expandedAssessments,
  suggestions,
  inputText,
  error,
  isLoading,
  isRegenerating,
  isListening,
  speechSupported,
  isSpeaking,
  autoSpeak,
  onInputChange,
  onSend,
  onToggleListening,
  onToggleAssessment,
  onSuggestionClick,
  onRegenerateSuggestions,
  onSpeak,
  onStopSpeaking,
  onToggleAutoSpeak,
  onNewSession,
  onOpenSidebar,
  messagesEndRef,
  inputRef,
  silenceCountdown,
}: ChatViewProps) {
  const router = useRouter();
  const isWaitingForUser = messages.length > 0 &&
    messages[messages.length - 1].role === 'ai' &&
    !isLoading;

  return (
    <div className="flex-1 flex flex-col h-full min-h-0 overflow-hidden">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-gray-950/95 backdrop-blur-sm border-b border-gray-800/50">
        <div className="px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={onNewSession}
              className="p-1 text-gray-400 hover:text-white transition-colors"
              title="Back to Speaking"
            >
              <ArrowLeft size={20} />
            </button>
            <button
              onClick={onOpenSidebar}
              className="p-1 text-gray-400 hover:text-white lg:hidden"
            >
              <Menu size={20} />
            </button>
            <MessageCircle className="text-violet-400 hidden sm:block" size={20} />
            <span className="font-medium text-white truncate max-w-[120px] sm:max-w-none">
              {session.scenario?.title || session.opinionQuestion?.topic || 'Speaking Practice'}
            </span>
            {session.speakingType !== 'custom_qa' && (
              <span className="px-2 py-0.5 bg-violet-500/20 text-violet-400 rounded text-xs font-medium">
                {session.mode} {session.targetLevel}
              </span>
            )}
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={onToggleAutoSpeak}
              className={`p-2 rounded-lg transition-colors ${
                autoSpeak 
                  ? 'bg-green-500/20 text-green-400' 
                  : 'bg-gray-800 text-gray-400'
              }`}
              title={autoSpeak ? 'Auto-speak ON' : 'Auto-speak OFF'}
            >
              {autoSpeak ? <Volume2 size={18} /> : <VolumeX size={18} />}
            </button>
            <button
              onClick={onNewSession}
              className="flex items-center gap-2 px-3 py-2 bg-gray-800 hover:bg-gray-700 text-gray-300 hover:text-white rounded-lg transition-colors text-sm"
            >
              <Plus size={16} />
              <span className="hidden sm:inline">New</span>
            </button>
          </div>
        </div>
      </div>

      {/* Objectives Panel - collapsed by default on mobile */}
      {(session.scenario?.objectives && session.scenario.objectives.length > 0) || (session.customQuestions && session.customQuestions.length > 0) ? (
        <div className="px-4 pt-2 flex-shrink-0">
          <div className="max-w-4xl mx-auto">
            <ObjectivesPanel
              objectives={session.scenario?.objectives || session.customQuestions?.map(q => ({ id: q, description: q, text: q, completed: false, hint: '' })) || []}
              completedIds={session.completedObjectiveIds || []}
              currentQuestionIndex={session.currentQuestionIndex} // Need to update ObjectivesPanel to support this highlighting
              isExpanded={false}
            />
          </div>
        </div>
      ) : null}

      {/* Messages */}
      <div className="flex-1 min-h-0 overflow-y-auto pb-56 md:pb-48">
        <div className="max-w-4xl mx-auto px-4 py-4 space-y-4">
          {messages.map((message) => {
            const assessment = getAssessment(message.assessmentId, assessments);
            const isExpanded = message.assessmentId ? expandedAssessments.has(message.assessmentId) : false;

            return (
              <MessageBubble
                key={message.id}
                message={message}
                assessment={assessment}
                isExpanded={isExpanded}
                mode={session.mode}
                targetLevel={session.targetLevel}
                isSpeaking={isSpeaking}
                onToggleAssessment={onToggleAssessment}
                onSpeak={onSpeak}
                onStopSpeaking={onStopSpeaking}
              />
            );
          })}

          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-gray-800 text-gray-400 px-4 py-3 rounded-2xl rounded-bl-md flex items-center gap-2">
                <Loader2 className="animate-spin" size={16} />
                Thinking...
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Bottom Panel */}
      <div className="fixed bottom-16 md:bottom-0 left-0 right-0 lg:left-72 bg-gray-950/95 backdrop-blur-sm border-t border-gray-800/50">
        <div className="max-w-4xl mx-auto px-4 py-3">
          <ChatInput
            inputText={inputText}
            onInputChange={onInputChange}
            onSend={onSend}
            isLoading={isLoading}
            isListening={isListening}
            speechSupported={speechSupported}
            onToggleListening={onToggleListening}
            inputRef={inputRef}
            suggestions={suggestions}
            isWaitingForUser={isWaitingForUser}
            isRegenerating={isRegenerating}
            onSuggestionClick={onSuggestionClick}
            onRegenerateSuggestions={onRegenerateSuggestions}
            error={error}
            silenceCountdown={silenceCountdown}
          />
        </div>
      </div>
    </div>
  );
}
