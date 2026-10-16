'use client';

import { ChevronDown, ChevronUp, Volume2, VolumeX, Sparkles } from 'lucide-react';
import { RoleplayMessage, RoleplayAssessment, RoleplayMode, CEFRLevel, IELTSBand } from '@/types/roleplay';
import { getNextCEFRLevel, getTwoStepsCEFRLevel, calculateFinalScore } from './utils';
import { roleplayTextList } from '@/lib/roleplay-response';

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
        {/* For AI: Assessment typically comes first in the flow of "Here is your result", then "Next question" */}
        {message.role === 'ai' && assessment && (
          <AssessmentCard
            assessment={assessment}
            isExpanded={isExpanded}
            mode={mode}
            targetLevel={targetLevel}
            onToggle={() => onToggleAssessment(assessment.id)}
          />
        )}

        {/* Message Content */}
        <div
          className={`px-4 py-3 rounded-2xl ${
            message.role === 'user'
              ? 'bg-blue-600 text-on-accent rounded-br-md'
              : 'bg-panel text-ink rounded-bl-md'
          }`}
        >
          <div className="whitespace-pre-wrap">
            {message.content.split('\n').map((line, i) => {
              if (line.startsWith('**') && line.endsWith('**')) {
                return <p key={i} className="font-bold text-lg mb-2">{line.slice(2, -2)}</p>;
              }
              if (line.startsWith('*') && line.endsWith('*')) {
                return <p key={i} className="italic text-secondary mb-2">{line.slice(1, -1)}</p>;
              }
              if (line === '---') {
                return <hr key={i} className="border-line-strong my-3" />;
              }
              return line ? <p key={i} className="mb-1">{line.replace(/\*\*/g, '')}</p> : <br key={i} />;
            })}
          </div>
          
          {message.role === 'ai' && (
            <button data-intent="secondary"
              onClick={() => isSpeaking ? onStopSpeaking() : onSpeak(message.content)}
              className="mt-2 flex items-center gap-1 text-xs text-muted hover:text-ink transition-colors"
            >
              {isSpeaking ? <VolumeX size={14} /> : <Volume2 size={14} />}
              {isSpeaking ? 'Stop' : 'Listen'}
            </button>
          )}
        </div>

        {/* For User: Assessment usually appears attached to their bubble, or if we want consistent UI, keep it consistent.
            But user request specifically was about the AI's response text being below the assessment.
            Let's keep User assessments below for now (or hide them if not needed, but usually they are on AI side?).
            Actually, the assessment is linked to the USER message but displayed on the AI side often?
            Wait, the logic in Page.tsx assigns assessment to the USER message ID, but the UI might render it differently.
            MessageBubble receives `assessment`. If it's the USER's message bubble, existing logic put it below.
            If it's the AI's message (which contains the "Assessment" text often), it's separate.
            The user said "cai cau chat nay" (this chat sentence) referring to the AI's reply.
            So I swapped only for AI messages above.
            But wait, `assessment` prop is passed to the bubble that OWNS the assessment.
            In `Page.tsx`, we create `newAssessment` and assign `messageId: userMessage.id` (User Message! not AI message).
            BUT we also map: `messages: prev.messages.map(m => (m.id === userMessage.id ...) ? { ...m, assessmentId: ... }`.
            So the AssessmentCard is rendered INSIDE the User's MessageBubble.
            Wait, the screenshot shows the AI bubble (Dark gray) and the Assessment Card below it?
            Actually, looking at the screenshot: The Assessment Card is dark, the "That's a very clear answer" bubble is grayish.
            User messages are Violet.
            So the Assessment Card is appearing alongside the AI response?
            Let's check `RoleplayPage` again.
            Line 660: `assessmentId: session.speakingType === 'opinions' ? newAssessment.id : undefined`.
            In Opinions Mode, the AI message gets the `assessmentId` attached!
            Ah! So in Opinions mode, the Assessment belongs to the AI message.
            So my change to swap valid for `message.role === 'ai'` is correct.
        */}
        {message.role === 'user' && assessment && (
           <AssessmentCard
            assessment={assessment}
            isExpanded={isExpanded}
            mode={mode}
            targetLevel={targetLevel}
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
  const strengths = roleplayTextList(assessment.strengths);
  const issues = roleplayTextList(assessment.issues);
  const whyThisIsHigher = roleplayTextList(assessment.whyThisIsHigher);
  // Calculate total score for this turn
  const totalScore = targetLevel ? calculateFinalScore(
    mode, 
    targetLevel, 
    assessment.detailedBreakdown?.pronunciationLevel || assessment.estimatedCEFR || 1, 
    assessment.detailedBreakdown?.vocabularyLevel || assessment.estimatedCEFR || 1, 
    assessment.detailedBreakdown?.phrasesLevel || assessment.estimatedCEFR || 1
  ) : 0;

  return (
    <div className="w-full bg-panel/60 border border-line/50 rounded-xl overflow-hidden">
      <button data-intent="secondary"
        onClick={onToggle}
        className="w-full px-4 py-3 flex items-center justify-between hover:bg-hover/30 transition-colors"
      >
        <div className="flex items-center gap-3">
          <span className="text-sm font-medium text-secondary">Assessment</span>
          <div className="flex gap-2">
            <span className={`px-2 py-0.5 rounded text-xs font-bold ${
              mode === 'CEFR'
                ? 'bg-blue-500/20 text-accent'
                : 'bg-green-500/20 text-success'
            }`}>
              {mode === 'CEFR'
                ? assessment.estimatedCEFR
                : `Band ${assessment.estimatedIELTS}`}
            </span>
            {/* Show Total Score if available */}
            {totalScore > 0 && (
               <span className="px-2 py-0.5 rounded text-xs font-bold bg-purple-500/20 text-accent">
                 {totalScore}/100
               </span>
            )}
          </div>
        </div>
        {isExpanded ? <ChevronUp size={16} className="text-muted" /> : <ChevronDown size={16} className="text-muted" />}
      </button>

      {isExpanded && (
        <div className="px-4 pb-4 space-y-3 border-t border-line/50">
          
          {/* Detailed Breakdown */}
          {assessment.detailedBreakdown && (
            <div className="pt-3 grid gap-3 border-b border-line/50 pb-3">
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

          {strengths.length > 0 && (
            <div className="pt-3">
              <p className="text-xs font-medium text-success mb-1">✓ Strengths</p>
              <ul className="text-sm text-secondary space-y-1">
                {strengths.map((s, i) => (
                  <li key={i}>• {s}</li>
                ))}
              </ul>
            </div>
          )}

          {issues.length > 0 && (
            <div>
              <p className="text-xs font-medium text-warning mb-1">⚠ Areas to Improve</p>
              <ul className="text-sm text-secondary space-y-1">
                {issues.map((s, i) => (
                  <li key={i}>• {s}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="p-3 bg-gradient-to-r from-blue-500/10 to-teal-500/10 border border-blue-500/20 rounded-lg">
            <p className="text-xs font-medium text-accent mb-2">
              ⬆️ Same response at {mode === 'CEFR'
                ? getNextCEFRLevel(assessment.estimatedCEFR as CEFRLevel)
                : `Band ${(assessment.estimatedIELTS || 6) + 0.5}`} level:
            </p>
            <p className="text-sm text-ink italic">
              &ldquo;{assessment.improvedAnswerOneLevelUp}&rdquo;
            </p>
            {whyThisIsHigher.length > 0 && (
              <div className="mt-2 pt-2 border-t border-blue-500/20">
                <p className="text-xs text-muted">Why this is higher:</p>
                <ul className="text-xs text-muted mt-1">
                  {whyThisIsHigher.map((w, i) => (
                    <li key={i}>• {w}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>

            {/* Two Levels Up Response */}
            {assessment.improvedAnswerTwoLevelsUp && (
              <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-3">
                <div className="flex items-center gap-2 mb-2 text-warning">
                  <Sparkles size={14} />
                  <span className="text-xs font-bold uppercase tracking-wider">
                    Response at {getTwoStepsCEFRLevel(assessment.estimatedCEFR || 'A1')} level
                  </span>
                </div>
                <p className="italic text-secondary">&quot;{assessment.improvedAnswerTwoLevelsUp}&quot;</p>
              </div>
            )}

            {/* Native Response */}
            {assessment.improvedAnswerNative && (
              <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-lg p-3">
                <div className="flex items-center gap-2 mb-2 text-success">
                  <Sparkles size={14} />
                  <span className="text-xs font-bold uppercase tracking-wider">
                    Native Level Response
                  </span>
                </div>
                <p className="italic text-secondary">&quot;{assessment.improvedAnswerNative}&quot;</p>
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
    if (!lvl || lvl === 'Not applicable') return 'text-muted';

    if (mode === 'CEFR' && targetLevel) {
       const CEFR_MAP: Record<string, number> = { 'A1': 1, 'A2': 2, 'B1': 3, 'B2': 4, 'C1': 5, 'C2': 6 };
       const targetNum = CEFR_MAP[targetLevel as string] || 0;
       const actualNum = CEFR_MAP[lvl as string] || 0;
       
       if (actualNum === 0 || targetNum === 0) return 'text-muted'; // Unknown

       const diff = actualNum - targetNum;
       if (diff >= 0) return 'text-success'; // Equal or better
       if (diff === -1) return 'text-warning'; // 1 Level below
       return 'text-danger'; // 2+ Levels below
    }

    // Default or IELTS fallback (simple logic for now or implement band comparison)
    if (typeof lvl === 'number') {
       if (targetLevel && typeof targetLevel === 'number') {
          const diff = lvl - targetLevel;
          if (diff >= 0) return 'text-success';
          if (diff >= -0.5) return 'text-warning'; // 0.5 below
          return 'text-danger';
       }
       // Absolute fallback
       if (lvl >= 7.0) return 'text-success';
       if (lvl >= 5.0) return 'text-warning';
       return 'text-danger';
    }
    
    // Fallback absolute CEFR usage if no targetLevel passed
    const safeLvl = (lvl || '').toString().toUpperCase();
    if (['C1', 'C2', 'B2'].some(l => safeLvl.includes(l))) return 'text-success';
    if (['B1', 'A2'].some(l => safeLvl.includes(l))) return 'text-warning';
    return 'text-danger';
  };

  return (
    <div className="bg-surface/50 p-2 rounded-lg">
      <div className="flex items-center justify-between mb-1">
        <span className="text-xs font-semibold text-secondary">{label}</span>
        <span className={`text-xs font-bold ${getLevelColor(level)}`}>
          {(() => {
             // Check if level is a standard code
             const safeLevel = String(level).toUpperCase();
             const isStandard = /^(A1|A2|B1|B2|C1|C2|BAND\s*[\d.]+)$/.test(safeLevel) || typeof level === 'number';
             
             if (isStandard) {
               return mode === 'CEFR' ? level : `Band ${level}`;
             } else {
               // If it's a description (e.g. "Clear..."), show it + Target Level
               return (
                 <span>
                   {level} 
                   <span className="opacity-70 font-normal ml-1">
                     (Target: {mode === 'CEFR' ? targetLevel : `Band ${targetLevel}`})
                   </span>
                 </span>
               );
             }
          })()}
        </span>
      </div>
      {notes && <p className="text-xs text-muted">{notes}</p>}
    </div>
  );
}
