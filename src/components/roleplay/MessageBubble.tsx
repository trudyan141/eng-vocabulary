'use client';

import { ChevronDown, ChevronUp, Volume2, VolumeX } from 'lucide-react';
import { RoleplayMessage, RoleplayAssessment, RoleplayMode, CEFRLevel } from '@/types/roleplay';
import { getNextCEFRLevel } from './utils';

interface MessageBubbleProps {
  message: RoleplayMessage;
  assessment?: RoleplayAssessment;
  isExpanded: boolean;
  mode: RoleplayMode;
  isSpeaking: boolean;
  onToggleAssessment: (id: string) => void;
  onSpeak: (content: string) => void;
  onStopSpeaking: () => void;
}

export default function MessageBubble({
  message,
  assessment,
  isExpanded,
  mode,
  isSpeaking,
  onToggleAssessment,
  onSpeak,
  onStopSpeaking,
}: MessageBubbleProps) {
  return (
    <div className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
      <div className={`max-w-[85%] space-y-2 ${message.role === 'user' ? 'items-end' : 'items-start'} flex flex-col`}>
        <div
          className={`px-4 py-3 rounded-2xl ${
            message.role === 'user'
              ? 'bg-violet-600 text-white rounded-br-md'
              : 'bg-gray-800 text-gray-100 rounded-bl-md'
          }`}
        >
          <div className="whitespace-pre-wrap">
            {message.content.split('\n').map((line, i) => {
              if (line.startsWith('**') && line.endsWith('**')) {
                return <p key={i} className="font-bold text-lg mb-2">{line.slice(2, -2)}</p>;
              }
              if (line.startsWith('*') && line.endsWith('*')) {
                return <p key={i} className="italic text-gray-300 mb-2">{line.slice(1, -1)}</p>;
              }
              if (line === '---') {
                return <hr key={i} className="border-gray-600 my-3" />;
              }
              return line ? <p key={i} className="mb-1">{line.replace(/\*\*/g, '')}</p> : <br key={i} />;
            })}
          </div>
          
          {message.role === 'ai' && (
            <button
              onClick={() => isSpeaking ? onStopSpeaking() : onSpeak(message.content)}
              className="mt-2 flex items-center gap-1 text-xs text-gray-400 hover:text-white transition-colors"
            >
              {isSpeaking ? <VolumeX size={14} /> : <Volume2 size={14} />}
              {isSpeaking ? 'Stop' : 'Listen'}
            </button>
          )}
        </div>

        {assessment && (
          <AssessmentCard
            assessment={assessment}
            isExpanded={isExpanded}
            mode={mode}
            onToggle={() => onToggleAssessment(assessment.id)}
          />
        )}
      </div>
    </div>
  );
}

interface AssessmentCardProps {
  assessment: RoleplayAssessment;
  isExpanded: boolean;
  mode: RoleplayMode;
  onToggle: () => void;
}

function AssessmentCard({ assessment, isExpanded, mode, onToggle }: AssessmentCardProps) {
  return (
    <div className="w-full bg-gray-800/60 border border-gray-700/50 rounded-xl overflow-hidden">
      <button
        onClick={onToggle}
        className="w-full px-4 py-3 flex items-center justify-between hover:bg-gray-700/30 transition-colors"
      >
        <div className="flex items-center gap-3">
          <span className="text-sm font-medium text-gray-300">Assessment</span>
          <span className={`px-2 py-0.5 rounded text-xs font-bold ${
            mode === 'CEFR'
              ? 'bg-blue-500/20 text-blue-400'
              : 'bg-green-500/20 text-green-400'
          }`}>
            {mode === 'CEFR'
              ? assessment.estimatedCEFR
              : `Band ${assessment.estimatedIELTS}`}
          </span>
        </div>
        {isExpanded ? <ChevronUp size={16} className="text-gray-400" /> : <ChevronDown size={16} className="text-gray-400" />}
      </button>

      {isExpanded && (
        <div className="px-4 pb-4 space-y-3 border-t border-gray-700/50">
          {assessment.strengths.length > 0 && (
            <div className="pt-3">
              <p className="text-xs font-medium text-green-400 mb-1">✓ Strengths</p>
              <ul className="text-sm text-gray-300 space-y-1">
                {assessment.strengths.map((s, i) => (
                  <li key={i}>• {s}</li>
                ))}
              </ul>
            </div>
          )}

          {assessment.issues.length > 0 && (
            <div>
              <p className="text-xs font-medium text-yellow-400 mb-1">⚠ Areas to Improve</p>
              <ul className="text-sm text-gray-300 space-y-1">
                {assessment.issues.map((s, i) => (
                  <li key={i}>• {s}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="p-3 bg-gradient-to-r from-violet-500/10 to-fuchsia-500/10 border border-violet-500/20 rounded-lg">
            <p className="text-xs font-medium text-violet-400 mb-2">
              ⬆️ Same response at {mode === 'CEFR'
                ? getNextCEFRLevel(assessment.estimatedCEFR as CEFRLevel)
                : `Band ${(assessment.estimatedIELTS || 6) + 0.5}`} level:
            </p>
            <p className="text-sm text-gray-200 italic">
              &ldquo;{assessment.improvedAnswerOneLevelUp}&rdquo;
            </p>
            {assessment.whyThisIsHigher.length > 0 && (
              <div className="mt-2 pt-2 border-t border-violet-500/20">
                <p className="text-xs text-gray-400">Why this is higher:</p>
                <ul className="text-xs text-gray-400 mt-1">
                  {assessment.whyThisIsHigher.map((w, i) => (
                    <li key={i}>• {w}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
