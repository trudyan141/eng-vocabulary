import { DictationHistoryItem } from '@/types/dictation';
import { Plus, X, CheckCircle, Circle, Trash2 } from 'lucide-react';

interface HistorySidebarProps {
  isOpen: boolean;
  onClose: () => void;
  history: DictationHistoryItem[];
  currentSessionId: string | null;
  onNewSession: () => void;
  onLoadSession: (item: DictationHistoryItem) => void;
  onDeleteSession: (e: React.MouseEvent, id: string) => void;
  onToggleComplete: (e: React.MouseEvent, item: DictationHistoryItem) => void;
}

export default function HistorySidebar({
  isOpen,
  onClose,
  history,
  currentSessionId,
  onNewSession,
  onLoadSession,
  onDeleteSession,
  onToggleComplete
}: HistorySidebarProps) {

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'A1':
      case 'A2':
      case 'Beginner': 
        return 'bg-green-600';
      case 'B1':
      case 'B2':
      case 'Intermediate': 
        return 'bg-yellow-600';
      case 'C1':
      case 'C2':
      case 'Advanced': 
        return 'bg-red-600';
      default: 
        return 'bg-gray-600';
    }
  };

  return (
    <>
      <div className={`fixed inset-y-0 left-0 z-50 w-72 bg-surface border-r border-line transform transition-transform duration-300 ${
        isOpen ? 'translate-x-0 visible' : '-translate-x-full invisible lg:visible'
      } lg:relative lg:translate-x-0`}>
        <div className="flex flex-col h-full p-4">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-ink">History</h2>
            <button data-intent="secondary"
              onClick={onClose}
              aria-label="Close history"
              className="lg:hidden p-1 text-muted hover:text-ink"
            >
              <X size={20} />
            </button>
          </div>
          
          <hr className="border-line mb-4" />
          
          <button data-intent="primary"
            onClick={onNewSession}
            className="w-full mb-4 py-3 px-4 bg-blue-600 hover:bg-blue-500 text-on-accent rounded-xl font-medium flex items-center justify-center gap-2 transition-colors"
          >
            <Plus size={20} />
            New Dictation
          </button>

          <hr className="border-line mb-4" />

          <div className="flex-1 overflow-y-auto space-y-2">
            {history.map((item) => {
              const isComplete = item.progress === 100;
              return (
                <div key={item.id} className="relative group">
                  <button data-intent="secondary"
                    onClick={() => onLoadSession(item)}
                    className={`w-full p-3 pr-10 text-left rounded-xl border transition-colors ${
                      currentSessionId === item.id
                        ? 'bg-blue-500/20 border-blue-500/50'
                        : 'bg-panel/50 border-line hover:bg-panel'
                    }`}
                  >
                    <p className="text-sm text-ink font-medium truncate">{item.title}</p>
                    <div className="flex items-center gap-2 mt-1 text-xs text-muted">
                      <span className={`px-1.5 py-0.5 rounded text-ink ${getLevelColor(item.level)}`}>
                        {item.level}
                      </span>
                      <span>{item.duration} min</span>
                    </div>
                    {item.progress > 0 && (
                      <>
                        <div className="mt-2 w-full h-1 bg-hover rounded-full overflow-hidden">
                          <div 
                            className={`h-full transition-all duration-300 ${isComplete ? 'bg-green-500' : 'bg-blue-500'}`}
                            style={{ width: `${item.progress}%` }}
                          />
                        </div>
                        <div className={`mt-0.5 text-[10px] text-right ${isComplete ? 'text-success' : 'text-accent'}`}>
                          {item.progress}%
                        </div>
                      </>
                    )}
                  </button>
                  
                  <button data-intent="secondary"
                    onClick={(e) => onToggleComplete(e, item)}
                    className={`absolute right-2 top-2 p-1.5 rounded-full transition-all ${
                      isComplete 
                        ? 'text-green-500 hover:bg-green-500/10' 
                        : 'text-subtle hover:text-muted hover:bg-panel'
                    }`}
                  >
                    {isComplete ? <CheckCircle size={16} /> : <Circle size={16} />}
                  </button>

                  <button data-intent="danger" aria-label="Xóa buổi này" title="Xóa buổi này"
                    onClick={(e) => onDeleteSession(e, item.id)}
                    className="absolute right-2 bottom-2 p-1.5 text-muted hover:text-danger hover:bg-red-500/10 rounded-lg opacity-0 group-hover:opacity-100 transition-all"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              );
            })}
            {history.length === 0 && (
              <p className="text-center text-muted text-sm py-4">No history yet</p>
            )}
          </div>
        </div>
      </div>

      {/* Overlay for mobile */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}
    </>
  );
}
