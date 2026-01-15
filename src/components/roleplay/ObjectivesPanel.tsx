'use client';

import { Check, Target, ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';
import { RoleplayObjective } from '@/types/roleplay';

interface ObjectivesPanelProps {
  objectives: RoleplayObjective[];
  completedIds: string[];
  onToggleExpand?: () => void;
  isExpanded?: boolean;
  currentQuestionIndex?: number;
}

export default function ObjectivesPanel({
  objectives,
  completedIds,
  onToggleExpand,
  isExpanded = true,
  currentQuestionIndex,
}: ObjectivesPanelProps) {
  const [localExpanded, setLocalExpanded] = useState(isExpanded);
  const expanded = onToggleExpand ? isExpanded : localExpanded;
  const toggle = onToggleExpand || (() => setLocalExpanded(!localExpanded));

  const completedCount = completedIds.length;
  // If currentQuestionIndex is provided, use it to calculate progress roughly or just rely on completedIds
  // For Custom Q&A, completedIds might not be used, instead we rely on index? 
  // actually let's stick to completedIds for progress bar consistency, 
  // but use currentQuestionIndex for highlighting ACTIVE item.
  
  const totalCount = objectives.length;
  const progress = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;

  return (
    <div className="bg-gray-800/60 border border-gray-700/50 rounded-xl overflow-hidden">
      {/* Header - always visible */}
      <button
        onClick={toggle}
        className="w-full px-4 py-3 flex items-center justify-between hover:bg-gray-700/30 transition-colors"
      >
        <div className="flex items-center gap-3">
          <Target size={16} className="text-violet-400" />
          <span className="font-medium text-white text-sm">Objectives</span>
          <span className="text-xs px-2 py-0.5 bg-violet-500/20 text-violet-400 rounded-full">
            {completedCount}/{totalCount}
          </span>
        </div>
        <div className="flex items-center gap-3">
          {/* Progress bar */}
          <div className="w-20 h-1.5 bg-gray-700 rounded-full overflow-hidden hidden sm:block">
            <div 
              className="h-full bg-gradient-to-r from-violet-500 to-green-500 transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
          {expanded ? (
            <ChevronUp size={16} className="text-gray-400" />
          ) : (
            <ChevronDown size={16} className="text-gray-400" />
          )}
        </div>
      </button>

      {/* Expanded content - limited height with scroll */}
      {expanded && (
        <div className="px-4 pb-4 space-y-2 max-h-48 overflow-y-auto">
          {objectives.map((obj, idx) => {
            const isCompleted = completedIds.includes(obj.id) || (currentQuestionIndex !== undefined && idx < currentQuestionIndex);
            const isActive = currentQuestionIndex === idx;
            
            return (
              <div
                key={obj.id}
                className={`flex items-start gap-3 p-2 rounded-lg transition-all ${
                  isActive 
                    ? 'bg-violet-500/10 border border-violet-500/50'
                    : isCompleted 
                      ? 'bg-green-500/10 border border-green-500/30' 
                      : 'bg-gray-700/30 border border-transparent'
                }`}
              >
                {/* Checkbox */}
                <div className={`flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center ${
                  isCompleted 
                    ? 'bg-green-500 text-white' 
                    : 'border-2 border-gray-500'
                }`}>
                  {isCompleted && <Check size={12} strokeWidth={3} />}
                </div>
                
                {/* Content */}
                <div className="flex-1 min-w-0">
                  <p className={`text-sm ${
                    isCompleted ? 'text-green-300 line-through' : 'text-white'
                  }`}>
                    {idx + 1}. {obj.description}
                  </p>
                  {obj.hint && !isCompleted && (
                    <p className="text-xs text-gray-500 mt-0.5">
                      💡 {obj.hint}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
