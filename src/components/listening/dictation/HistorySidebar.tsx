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
      <div className={`fixed inset-y-0 left-0 z-50 w-72 bg-gray-900 border-r border-gray-800 transform transition-transform duration-300 ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      } lg:relative lg:translate-x-0`}>
        <div className="flex flex-col h-full p-4">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-white">History</h2>
            <button
              onClick={onClose}
              className="lg:hidden p-1 text-gray-400 hover:text-white"
            >
              <X size={20} />
            </button>
          </div>
          
          <hr className="border-gray-800 mb-4" />
          
          <button
            onClick={onNewSession}
            className="w-full mb-4 py-3 px-4 bg-violet-600 hover:bg-violet-500 text-white rounded-xl font-medium flex items-center justify-center gap-2 transition-colors"
          >
            <Plus size={20} />
            New Dictation
          </button>

          <hr className="border-gray-800 mb-4" />

          <div className="flex-1 overflow-y-auto space-y-2">
            {history.map((item) => {
              const isComplete = item.progress === 100;
              return (
                <div key={item.id} className="relative group">
                  <button
                    onClick={() => onLoadSession(item)}
                    className={`w-full p-3 pr-10 text-left rounded-xl border transition-colors ${
                      currentSessionId === item.id
                        ? 'bg-violet-500/20 border-violet-500/50'
                        : 'bg-gray-800/50 border-gray-700 hover:bg-gray-800'
                    }`}
                  >
                    <p className="text-sm text-white font-medium truncate">{item.title}</p>
                    <div className="flex items-center gap-2 mt-1 text-xs text-gray-400">
                      <span className={`px-1.5 py-0.5 rounded text-white ${getLevelColor(item.level)}`}>
                        {item.level}
                      </span>
                      <span>{item.duration} min</span>
                    </div>
                    {item.progress > 0 && (
                      <>
                        <div className="mt-2 w-full h-1 bg-gray-700 rounded-full overflow-hidden">
                          <div 
                            className={`h-full transition-all duration-300 ${isComplete ? 'bg-green-500' : 'bg-violet-500'}`}
                            style={{ width: `${item.progress}%` }}
                          />
                        </div>
                        <div className={`mt-0.5 text-[10px] text-right ${isComplete ? 'text-green-400' : 'text-violet-400'}`}>
                          {item.progress}%
                        </div>
                      </>
                    )}
                  </button>
                  
                  <button
                    onClick={(e) => onToggleComplete(e, item)}
                    className={`absolute right-2 top-2 p-1.5 rounded-full transition-all ${
                      isComplete 
                        ? 'text-green-500 hover:bg-green-500/10' 
                        : 'text-gray-600 hover:text-gray-400 hover:bg-gray-800'
                    }`}
                  >
                    {isComplete ? <CheckCircle size={16} /> : <Circle size={16} />}
                  </button>

                  <button
                    onClick={(e) => onDeleteSession(e, item.id)}
                    className="absolute right-2 bottom-2 p-1.5 text-gray-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg opacity-0 group-hover:opacity-100 transition-all"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              );
            })}
            {history.length === 0 && (
              <p className="text-center text-gray-500 text-sm py-4">No history yet</p>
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
