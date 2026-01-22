'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useSettings } from '@/hooks/useSettings';
// Service imports can be reduced since ArticleReader handles TTS
import { stopCurrentAudio } from '@/services/tts'; 
import { 
  GeneratedStory, 
  ReadingHistoryItem,
  ReadingMode,
} from '@/types/reading';
import { 
  Send, Loader2, Plus, 
  X, Trash2, CheckCircle, Circle, MessageSquare, BookOpen, ArrowLeft, History
} from 'lucide-react';
import Link from 'next/link';
import ArticleReader from '@/components/reading/ArticleReader';

// IndexedDB storage key
const READING_STORAGE_KEY = 'reading_stories';

// Load history from localStorage
function loadHistory(): ReadingHistoryItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const stored = localStorage.getItem(READING_STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

// Save story to history
function saveToHistory(story: GeneratedStory): void {
  if (typeof window === 'undefined') return;
  try {
    const existing = loadHistory();
    const historyItem: ReadingHistoryItem = {
      id: story.id,
      title: story.title,
      cefrLevel: story.cefrLevel,
      duration: story.duration,
      createdAt: story.createdAt,
      progress: 0,
      mode: story.mode || 'story', // Include mode tag
    };
    
    // Check if updating existing item to preserve progress and read status
    const existingItem = existing.find(h => h.id === story.id);
    if (existingItem) {
        historyItem.progress = existingItem.progress || 0;
        historyItem.isRead = existingItem.isRead || false;
    }

    const updated = [historyItem, ...existing.filter(h => h.id !== story.id)].slice(0, 50);
    localStorage.setItem(READING_STORAGE_KEY, JSON.stringify(updated));
    
    // Also save full story
    localStorage.setItem(`story_${story.id}`, JSON.stringify(story));
  } catch (e) {
    console.error('Failed to save reading history:', e);
  }
}

// Load full story by ID
function loadStoryById(id: string): GeneratedStory | null {
  if (typeof window === 'undefined') return null;
  try {
    const stored = localStorage.getItem(`story_${id}`);
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
}

// Delete story
function deleteStory(id: string): ReadingHistoryItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const existing = loadHistory();
    const updated = existing.filter(h => h.id !== id);
    localStorage.setItem(READING_STORAGE_KEY, JSON.stringify(updated));
    localStorage.removeItem(`story_${id}`);
    return updated;
  } catch {
    return [];
  }
}

// Suggested prompts - organized by mode
const SUGGESTED_STORY_PROMPTS = [
  '📚 Self-help story 5 min B1',
  '🌍 World travel A2 3 min',
  '🔬 Science article B2',
  '📖 Random story for me',
  '💼 Business English C1',
];

const SUGGESTED_CONVERSATION_PROMPTS = [
  '☕ Coffee shop chat A2 3 min',
  '🏢 Job interview B2 5 min',
  '✈️ Airport check-in A1 2 min',
  '🛒 Shopping conversation B1',
  '🎓 Study group discussion C1',
];

export default function PracticeReadingPage() {
  const router = useRouter();
  const [history, setHistory] = useState<ReadingHistoryItem[]>([]);
  const [currentStory, setCurrentStory] = useState<GeneratedStory | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [inputText, setInputText] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [mode, setMode] = useState<ReadingMode>('story');
  
  const { settings } = useSettings();
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Load history on mount
  useEffect(() => {
    setHistory(loadHistory());
  }, []);

  // Generate story
  const handleGenerate = useCallback(async (prompt?: string) => {
    const text = prompt || inputText.trim();
    if (!text && !prompt) return;

    setIsLoading(true);
    setError(null);
    setCurrentStory(null);
    stopCurrentAudio();

    try {
      const response = await fetch('/api/reading/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-gemini-key': settings.geminiApiKey || '',
        },
        body: JSON.stringify({ prompt: text, mode }),
      });

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || 'Failed to generate story');
      }

      const storyWithDate = {
        ...data.story,
        createdAt: new Date().toISOString()
      };

      setCurrentStory(storyWithDate);
      saveToHistory(storyWithDate);
      setHistory(loadHistory());
      setInputText('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate story');
    } finally {
      setIsLoading(false);
    }
  }, [inputText, settings.geminiApiKey, mode]);

  // Load story from history
  const handleLoadStory = useCallback((id: string) => {
    const story = loadStoryById(id);
    if (story) {
      setCurrentStory(story);
      stopCurrentAudio();
      setSidebarOpen(false);
    }
  }, []);

  // New story
  const handleNewStory = useCallback(() => {
    setCurrentStory(null);
    stopCurrentAudio();
    setInputText('');
    setSidebarOpen(false);
  }, []);

  const handleDelete = useCallback((e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (confirm('Delete this story?')) {
      const updated = deleteStory(id);
      setHistory(updated);
      if (currentStory?.id === id) {
        handleNewStory();
      }
    }
  }, [currentStory, handleNewStory]);

  const handleToggleRead = useCallback((e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setHistory(prev => {
      const updated = prev.map(item => {
        if (item.id === id) {
          const isCurrentlyRead = item.progress === 100;
          const newIsRead = !isCurrentlyRead;
          return { 
            ...item, 
            isRead: newIsRead,
            progress: newIsRead ? 100 : 0 
          };
        }
        return item;
      });
      localStorage.setItem(READING_STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  // Update reading progress
  const handleProgressUpdate = useCallback((progress: number) => {
    if (!currentStory) return;
    
    setHistory(prev => {
      const updated = prev.map(item => {
        if (item.id === currentStory.id) {
          // Sync isRead strictly with progress
          const isRead = progress === 100;
          return { ...item, progress, isRead };
        }
        return item;
      });
      localStorage.setItem(READING_STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });
  }, [currentStory]);

  return (
    <div className="fixed inset-0 md:pt-16 flex bg-gray-950">
      {/* Sidebar */}
      <div className={`fixed inset-y-0 left-0 z-50 w-72 bg-gray-900 border-r border-gray-800 transform transition-transform duration-300 ${
        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
      } lg:relative lg:translate-x-0`}>
        <div className="flex flex-col h-full p-4">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-white">History</h2>
            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-1 text-gray-400 hover:text-white"
            >
              <X size={20} />
            </button>
          </div>
          
          {/* Added separators as requested */}
          <hr className="border-gray-800 mb-4" />
          
          <button
            onClick={handleNewStory}
            className="w-full mb-4 py-3 px-4 bg-violet-600 hover:bg-violet-500 text-white rounded-xl font-medium flex items-center justify-center gap-2 transition-colors"
          >
            <Plus size={20} />
            New Reading
          </button>

          <hr className="border-gray-800 mb-4" />

          <div className="flex-1 overflow-y-auto space-y-2">
            {history.map((item) => {
              const isItemRead = item.progress === 100;
              return (
              <div 
                key={item.id}
                className="relative group"
              >
                <button
                  onClick={() => handleLoadStory(item.id)}
                  className={`w-full p-3 pr-10 text-left rounded-xl border transition-colors ${
                    currentStory?.id === item.id
                      ? 'bg-violet-500/20 border-violet-500/50'
                      : 'bg-gray-800/50 border-gray-700 hover:bg-gray-800'
                  }`}
                >
                  <p className="text-sm text-white font-medium truncate">{item.title}</p>
                  <div className="flex items-center gap-2 mt-1 text-xs text-gray-400">
                    <span className={`px-1.5 py-0.5 rounded ${item.mode === 'conversation' ? 'bg-blue-600' : 'bg-gray-700'}`}>
                      {item.mode === 'conversation' ? '💬' : '📖'} {item.cefrLevel}
                    </span>
                    <span>{item.duration} min</span>
                  </div>
                  {/* Progress bar */}
                  {item.progress !== undefined && item.progress > 0 && (
                    <div className="mt-2 w-full h-1 bg-gray-700 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-green-500 transition-all duration-300"
                        style={{ width: `${item.progress}%` }}
                      />
                    </div>
                  )}
                  {item.progress !== undefined && item.progress > 0 && (
                    <div className="mt-0.5 text-[10px] text-green-400 text-right">
                       {item.progress}%
                    </div>
                  )}
                </button>
                
                {/* Mark as Read Toggle - Always visible at top right */}
                <button
                  onClick={(e) => handleToggleRead(e, item.id)}
                  className={`absolute right-2 top-2 p-1.5 rounded-full transition-all ${
                    isItemRead 
                      ? 'text-green-500 hover:bg-green-500/10' 
                      : 'text-gray-600 hover:text-gray-400 hover:bg-gray-800'
                  }`}
                  title={isItemRead ? "Mark as unread" : "Mark as read"}
                >
                  {isItemRead ? <CheckCircle size={16} /> : <Circle size={16} />}
                </button>

                {/* Delete Action - Visible on hover, bottom right */}
                <button
                  onClick={(e) => handleDelete(e, item.id)}
                  className="absolute right-2 bottom-2 p-1.5 text-gray-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg opacity-0 group-hover:opacity-100 transition-all backdrop-blur-sm"
                  title="Delete story"
                >
                  <Trash2 size={14} />
                </button>
              </div>
              );
            })}
            {history.length === 0 && (
              <p className="text-center text-gray-500 text-sm py-4">No stories yet</p>
            )}
          </div>
        </div>
      </div>

      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col h-full relative overflow-y-auto">
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-violet-950/20 via-gray-950 to-gray-950" />
        
        {currentStory ? (
          <ArticleReader 
            title={currentStory.title}
            content={currentStory.content}
            source={`AI Generated • ${currentStory.cefrLevel}${currentStory.mode === 'conversation' ? ' • Conversation' : ''}`}
            author="Gemini AI"
            pubDate={currentStory.createdAt}
            imageUrl={currentStory.imageUrl}
            onBack={() => {
              // Open sidebar on mobile when back is clicked? 
              // Or just return to "New Story" view?
              // The user might expect "Back" to go to list, but we have a sidebar.
              // Let's make "Back" go to the specific "Start New" view (handleNewStory).
              handleNewStory();
            }}
            isLoading={false}
            highlightedWords={currentStory.vocabularyWords?.map(v => v.word) || []}
            vocabulary={currentStory.vocabularyWords}
            onProgressUpdate={handleProgressUpdate}
            mode={currentStory.mode}
            voicePair={currentStory.voicePair}
            conversationLines={currentStory.conversationLines}
            cefrLevel={currentStory.cefrLevel}
          />
        ) : (
          <div className="flex-1 flex flex-col pt-4">
             {/* Header for mobile menu and navigation */}
             <div className="px-4 pb-2 flex items-center gap-2">
                <button
                  onClick={() => router.push('/reading')}
                  className="p-2 text-gray-400 hover:text-white transition-colors"
                  title="Back to Reading"
                >
                  <ArrowLeft size={24} />
                </button>
                <button
                  onClick={() => setSidebarOpen(true)}
                  className="p-2 text-gray-400 hover:text-white transition-colors lg:hidden"
                  title="History"
                >
                  <History size={24} />
                </button>
             </div>

             <div className="flex-1 flex flex-col items-center justify-center px-4 py-8">
              <div className="w-full max-w-2xl">
                <div className="text-center mb-8">
                  <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
                    What would you like to read?
                  </h1>
                  <p className="text-gray-400 max-w-md mx-auto">
                    Describe what you want to read. Include level (A1-C2, IELTS), duration, or topic.
                  </p>
                </div>

                {/* API Key Warning */}
                {!settings.geminiApiKey && (
                  <div className="mb-6 p-4 bg-amber-500/10 border border-amber-500/30 rounded-xl">
                    <div className="flex items-start gap-3">
                      <span className="text-amber-400 text-xl">⚠️</span>
                      <div>
                        <p className="text-amber-300 font-medium">Gemini API Key Required</p>
                        <p className="text-amber-200/70 text-sm mt-1">
                          To generate AI stories, please add your Gemini API key in{' '}
                          <Link href="/settings#gemini-settings" className="underline hover:text-amber-200 font-medium">
                            Settings
                          </Link>.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Mode Selector */}
                <div className="flex justify-center mb-6">
                  <div className="inline-flex bg-gray-800 rounded-lg p-1 gap-1">
                    <button
                      onClick={() => setMode('story')}
                      className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${
                        mode === 'story'
                          ? 'bg-violet-600 text-white'
                          : 'text-gray-400 hover:text-white hover:bg-gray-700'
                      }`}
                    >
                      <BookOpen size={16} />
                      Story
                    </button>
                    <button
                      onClick={() => setMode('conversation')}
                      className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${
                        mode === 'conversation'
                          ? 'bg-violet-600 text-white'
                          : 'text-gray-400 hover:text-white hover:bg-gray-700'
                      }`}
                    >
                      <MessageSquare size={16} />
                      Conversation
                    </button>
                  </div>
                </div>

                {/* Input area */}
                <div className="relative mb-6">
                  <textarea
                    ref={inputRef}
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder="e.g., Give me a 5-minute self-help story at B2 level..."
                    className="w-full p-4 pr-12 bg-gray-800 border border-gray-700 rounded-xl text-white placeholder-gray-500 resize-none focus:outline-none focus:border-violet-500 min-h-[120px]"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleGenerate();
                      }
                    }}
                  />
                  <button
                    onClick={() => handleGenerate()}
                    disabled={isLoading || !inputText.trim() || !settings.geminiApiKey}
                    className="absolute right-3 bottom-3 p-2 bg-violet-600 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-violet-500 transition-colors"
                  >
                    {isLoading ? <Loader2 className="animate-spin" size={20} /> : <Send size={20} />}
                  </button>
                </div>

                {/* Suggested prompts */}
                <div className="flex flex-wrap justify-center gap-2 mb-6">
                  {(mode === 'conversation' ? SUGGESTED_CONVERSATION_PROMPTS : SUGGESTED_STORY_PROMPTS).map((prompt: string, i: number) => (
                    <button
                      key={i}
                      onClick={() => handleGenerate(prompt)}
                      disabled={isLoading || !settings.geminiApiKey}
                      className="px-3 py-2 bg-gray-800 border border-gray-700 rounded-full text-sm text-gray-300 hover:bg-gray-700 hover:border-gray-600 transition-colors disabled:opacity-50"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>

                {/* Error message */}
                {error && (
                  <div className="p-4 bg-red-500/20 border border-red-500/30 rounded-xl text-red-400 text-center">
                    {error}
                  </div>
                )}

                {/* Loading state */}
                {isLoading && (
                  <div className="text-center py-8">
                    <Loader2 className="animate-spin mx-auto mb-4 text-violet-400" size={40} />
                    <p className="text-gray-400">Generating your story...</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
