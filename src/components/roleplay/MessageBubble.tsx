'use client';

import { ChevronDown, ChevronUp, Volume2, VolumeX, Sparkles } from 'lucide-react';
import { RoleplayMessage, RoleplayAssessment, RoleplayMode, CEFRLevel, IELTSBand } from '@/types/roleplay';
import { getNextCEFRLevel, getTwoStepsCEFRLevel, calculateFinalScore } from './utils';

interface MessageBubbleProps {
  message: RoleplayMessage;
  assessment?: RoleplayAssessment;
  onRetry?: () => void;
  targetLevel?: CEFRLevel | IELTSBand;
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
  targetLevel,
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
            targetLevel={targetLevel} // Pass target level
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
  targetLevel?: CEFRLevel | IELTSBand;
  onToggle: () => void;
}

function AssessmentCard({ assessment, isExpanded, mode, targetLevel, onToggle }: AssessmentCardProps) {
  // Calculate total score for this turn
  const totalScore = targetLevel ? calculateFinalScore(
    mode, 
    targetLevel, 
    assessment.detailedBreakdown?.pronunciationLevel || assessment.estimatedCEFR || 1, 
    assessment.detailedBreakdown?.vocabularyLevel || assessment.estimatedCEFR || 1, 
    assessment.detailedBreakdown?.phrasesLevel || assessment.estimatedCEFR || 1
  ) : 0;

  return (
    <div className="w-full bg-gray-800/60 border border-gray-700/50 rounded-xl overflow-hidden">
      <button
        onClick={onToggle}
        className="w-full px-4 py-3 flex items-center justify-between hover:bg-gray-700/30 transition-colors"
      >
        <div className="flex items-center gap-3">
          <span className="text-sm font-medium text-gray-300">Assessment</span>
          <div className="flex gap-2">
            <span className={`px-2 py-0.5 rounded text-xs font-bold ${
              mode === 'CEFR'
                ? 'bg-blue-500/20 text-blue-400'
                : 'bg-green-500/20 text-green-400'
            }`}>
              {mode === 'CEFR'
                ? assessment.estimatedCEFR
                : `Band ${assessment.estimatedIELTS}`}
            </span>
            {/* Show Total Score if available */}
            {totalScore > 0 && (
               <span className="px-2 py-0.5 rounded text-xs font-bold bg-purple-500/20 text-purple-400">
                 {totalScore}/100
               </span>
            )}
          </div>
        </div>
        {isExpanded ? <ChevronUp size={16} className="text-gray-400" /> : <ChevronDown size={16} className="text-gray-400" />}
      </button>

      {isExpanded && (
        <div className="px-4 pb-4 space-y-3 border-t border-gray-700/50">
          
          {/* Detailed Breakdown */}
          {assessment.detailedBreakdown && (
            <div className="pt-3 grid gap-3 border-b border-gray-700/50 pb-3">
               <BreakdownItem 
                 label="Pronunciation" 
                 level={assessment.detailedBreakdown.pronunciationLevel} 
                 notes={assessment.detailedBreakdown.pronunciationNotes} 
                 mode={mode}
                 targetLevel={targetLevel}
               />
               <BreakdownItem 
                 label="Vocabulary" 
                 level={assessment.detailedBreakdown.vocabularyLevel} 
                 notes={assessment.detailedBreakdown.vocabularyNotes} 
                 mode={mode}
                 targetLevel={targetLevel}
               />
               <BreakdownItem 
                 label="Phrases" 
                 level={assessment.detailedBreakdown.phrasesLevel} 
                 notes={assessment.detailedBreakdown.phrasesNotes} 
                 mode={mode}
                 targetLevel={targetLevel}
               />
            </div>
          )}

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

            {/* Two Levels Up Response */}
            {assessment.improvedAnswerTwoLevelsUp && (
              <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-3">
                <div className="flex items-center gap-2 mb-2 text-amber-300">
                  <Sparkles size={14} />
                  <span className="text-xs font-bold uppercase tracking-wider">
                    Response at {getTwoStepsCEFRLevel(assessment.estimatedCEFR || 'A1')} level
                  </span>
                </div>
                <p className="italic text-gray-300">&quot;{assessment.improvedAnswerTwoLevelsUp}&quot;</p>
              </div>
            )}

            {/* Native Response */}
            {assessment.improvedAnswerNative && (
              <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-lg p-3">
                <div className="flex items-center gap-2 mb-2 text-emerald-300">
                  <Sparkles size={14} />
                  <span className="text-xs font-bold uppercase tracking-wider">
                    Native Level Response
                  </span>
                </div>
                <p className="italic text-gray-300">&quot;{assessment.improvedAnswerNative}&quot;</p>
              </div>
            )}

        </div>
      )}
    </div>
  );
}

function BreakdownItem({ 
  label, level, notes, mode, targetLevel 
}: { 
  label: string, 
  level: string | number, 
  notes: string, 
  mode: RoleplayMode,
  targetLevel?: CEFRLevel | IELTSBand 
}) {
  const getLevelColor = (lvl: string | number) => {
    // Return gray if no level or "not applicable"
    if (!lvl || lvl === 'Not applicable') return 'text-gray-500';

    if (mode === 'CEFR' && targetLevel) {
       const CEFR_MAP: Record<string, number> = { 'A1': 1, 'A2': 2, 'B1': 3, 'B2': 4, 'C1': 5, 'C2': 6 };
       const targetNum = CEFR_MAP[targetLevel as string] || 0;
       const actualNum = CEFR_MAP[lvl as string] || 0;
       
       if (actualNum === 0 || targetNum === 0) return 'text-gray-400'; // Unknown

       const diff = actualNum - targetNum;
       if (diff >= 0) return 'text-green-400'; // Equal or better
       if (diff === -1) return 'text-yellow-400'; // 1 Level below
       return 'text-red-400'; // 2+ Levels below
    }

    // Default or IELTS fallback (simple logic for now or implement band comparison)
    if (typeof lvl === 'number') {
       if (targetLevel && typeof targetLevel === 'number') {
          const diff = lvl - targetLevel;
          if (diff >= 0) return 'text-green-400';
          if (diff >= -0.5) return 'text-yellow-400'; // 0.5 below
          return 'text-red-400';
       }
       // Absolute fallback
       if (lvl >= 7.0) return 'text-green-400';
       if (lvl >= 5.0) return 'text-yellow-400';
       return 'text-red-400';
    }
    
    // Fallback absolute CEFR usage if no targetLevel passed
    const safeLvl = (lvl || '').toString().toUpperCase();
    if (['C1', 'C2', 'B2'].some(l => safeLvl.includes(l))) return 'text-green-400';
    if (['B1', 'A2'].some(l => safeLvl.includes(l))) return 'text-yellow-400';
    return 'text-red-400'; 
  };

  return (
    <div className="bg-gray-900/50 p-2 rounded-lg">
      <div className="flex items-center justify-between mb-1">
        <span className="text-xs font-semibold text-gray-300">{label}</span>
        <span className={`text-xs font-bold ${getLevelColor(level)}`}>
          {mode === 'CEFR' ? level : `Band ${level}`}
        </span>
      </div>
      {notes && <p className="text-xs text-gray-400">{notes}</p>}
    </div>
  );
}
