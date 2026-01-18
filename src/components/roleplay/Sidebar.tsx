'use client';

import { Plus, X, Clock, Trash2 } from 'lucide-react';
import { CircularProgress } from '@/components/ui/CircularProgress';
import { HistoryItem, formatTimeAgo } from './utils';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  history: HistoryItem[];
  currentSessionId: string;
  onNewSession: () => void;
  onLoadHistory: (item: HistoryItem) => void;
  onDeleteHistory: (id: string, e: React.MouseEvent) => void;
}

export default function Sidebar({
  isOpen,
  onClose,
  history,
  currentSessionId,
  onNewSession,
  onLoadHistory,
  onDeleteHistory,
}: SidebarProps) {
  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}
      
      {/* Sidebar */}
      <aside className={`fixed top-0 left-0 h-full w-72 bg-gray-900 border-r border-gray-800 z-50 transform transition-transform duration-300 ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      } lg:translate-x-0 lg:relative lg:z-auto flex-shrink-0`}>
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="p-4 border-b border-gray-800 flex items-center justify-between">
            <h2 className="font-semibold text-white">History</h2>
            <button
              onClick={onClose}
              className="p-1 text-gray-400 hover:text-white lg:hidden"
            >
              <X size={20} />
            </button>
          </div>
          
          {/* New Chat Button */}
          <div className="p-3">
            <button
              onClick={onNewSession}
              className="w-full flex items-center gap-2 px-4 py-3 bg-violet-600 hover:bg-violet-500 text-white rounded-xl transition-colors"
            >
              <Plus size={18} />
              New Speaking
            </button>
          </div>
          
          {/* History List */}
          <div className="flex-1 overflow-y-auto p-3 space-y-2">
            {history.length === 0 ? (
              <p className="text-sm text-gray-500 text-center py-4">
                No conversations yet
              </p>
            ) : (
              history.map(item => (
                <div
                  key={item.id}
                  onClick={() => onLoadHistory(item)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      onLoadHistory(item);
                    }
                  }}
                  className={`w-full text-left p-3 rounded-lg transition-colors group cursor-pointer ${
                    currentSessionId === item.id
                      ? 'bg-violet-500/20 border border-violet-500/50'
                      : 'bg-gray-800/50 hover:bg-gray-800 border border-transparent'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm" title={item.speakingType === 'opinions' ? 'Opinions' : item.speakingType === 'custom_qa' ? 'Custom Q&A' : 'Role Play'}>
                          {item.speakingType === 'opinions' ? '💬' : item.speakingType === 'custom_qa' ? '📝' : '🎭'}
                        </span>
                        <p className="text-sm font-medium text-white truncate flex-1">
                          {item.title}
                        </p>
                        {item.score !== undefined && (
                          <div className="shrink-0 ml-1">
                            <CircularProgress value={item.score} size={30} strokeWidth={3} />
                          </div>
                        )}
                      </div>
                      <div className="flex items-center gap-2 mt-1 ml-6">
                        {item.speakingType !== 'custom_qa' && (
                          <span className="text-xs px-1.5 py-0.5 bg-gray-700 text-gray-300 rounded">
                            {item.mode} {item.level}
                          </span>
                        )}
                        <span className="text-xs text-gray-500 flex items-center gap-1">
                          <Clock size={10} />
                          {formatTimeAgo(item.createdAt)}
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={(e) => onDeleteHistory(item.id, e)}
                      className="p-1 text-gray-500 hover:text-red-400 opacity-100 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </aside>
    </>
  );
}
