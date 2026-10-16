import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, History, Loader2, AlertCircle, X, Settings } from 'lucide-react';
import Link from 'next/link';

interface NewSessionViewProps {
  onLoadVideo: (url: string) => Promise<void>;
  onOpenSidebar: () => void;
  isLoading: boolean;
  error: string | null;
  hasApiKey: boolean;
}

export default function NewSessionView({
  onLoadVideo,
  onOpenSidebar,
  isLoading,
  error,
  hasApiKey
}: NewSessionViewProps) {
  const router = useRouter();
  const [url, setUrl] = useState('');

  const handleLoad = () => {
    if (url.trim()) {
      void onLoadVideo(url); // Parent loadVideo owns loading/error state.
    }
  };

  const handleExampleClick = (exampleUrl: string) => {
    setUrl(exampleUrl);
    // Optional: auto load when clicking example?
    // onLoadVideo(exampleUrl);
  };

  return (
    <div className="flex-1 flex flex-col pt-4 overflow-y-auto">
      <div className="px-4 pb-2 flex items-center gap-2">
        <button data-intent="secondary" aria-label="Back to listening" onClick={() => router.push('/listening')} className="p-2 text-muted hover:text-ink transition-colors">
          <ArrowLeft size={24} />
        </button>
        <button data-intent="secondary" aria-label="History" onClick={onOpenSidebar} className="p-2 text-muted hover:text-ink transition-colors lg:hidden">
          <History size={24} />
        </button>
      </div>

      <div className="flex-1 flex flex-col items-center pt-8 md:pt-16 px-5 py-8">
        <div className="w-full max-w-2xl">
          <div className="text-center mb-8">
            <h1 className="text-3xl md:text-4xl font-bold text-ink mb-2">Daily Dictation</h1>
            <p className="text-muted max-w-md mx-auto">
              Paste a YouTube URL with captions to practice listening and typing.
            </p>
          </div>

          <div className="relative mb-6">
            <input
              type="url"
              aria-label="YouTube video URL"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="Paste YouTube URL here..."
              className="w-full p-4 pr-32 bg-panel border border-line rounded-xl text-ink placeholder-subtle focus:outline-none focus:border-blue-500"
              onKeyDown={(e) => e.key === 'Enter' && handleLoad()}
            />
            <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
              {url && (
                <button data-intent="secondary"
                  onClick={() => setUrl('')}
                  className="p-2 text-muted hover:text-ink transition-colors"
                  title="Clear"
                >
                  <X size={18} />
                </button>
              )}
              <button data-intent="primary"
                onClick={handleLoad}
                disabled={isLoading || !url.trim()}
                className="px-4 py-2 bg-blue-600 text-on-accent rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-blue-500 transition-colors flex items-center gap-2"
              >
                {isLoading ? <Loader2 className="animate-spin" size={18} /> : null}
                Load
              </button>
            </div>
          </div>

          {error && (
            <div className="p-4 bg-red-500/20 border border-red-500/30 rounded-xl text-danger flex items-center gap-2 mb-6">
              <AlertCircle size={20} />
              {error}
            </div>
          )}

          {/* API Key Warning */}
          {!hasApiKey && (
            <div className="p-4 bg-amber-500/20 border border-amber-500/30 rounded-xl mb-6">
              <div className="flex items-start gap-3">
                <Settings size={20} className="text-warning flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-warning font-medium">Need help fetching captions?</p>
                  <p className="text-warning text-sm mt-1">
                    If automatic captions are unavailable, you can configure your Supadata key.
                  </p>
                  <Link 
                    href="/settings#supadata-settings" 
                    className="inline-flex items-center gap-1 mt-2 text-sm text-warning hover:text-warning font-medium"
                  >
                    Go to Settings →
                  </Link>
                </div>
              </div>
            </div>
          )}

          {isLoading && (
            <div className="text-center py-8">
              <Loader2 className="animate-spin mx-auto mb-4 text-accent" size={40} />
              <p className="text-muted">Loading transcript...</p>
            </div>
          )}

          {/* Example Videos */}
          {!isLoading && (
            <div className="mt-8">
              <h2 className="text-sm font-medium text-muted mb-4">Try these examples:</h2>
              <div className="grid sm:grid-cols-2 gap-3">
                {[
                  { title: '🌬️ Master the Art of Wild Whistling', url: 'https://www.youtube.com/watch?v=1543c87HRjo', level: 'Advanced' },
                  { title: '🎨 The Art of Balancing Stones', url: 'https://www.youtube.com/watch?v=UqU19dR0bFE', level: 'Beginner' },
                ].map((example, idx) => (
                  <button data-intent="secondary"
                    key={idx}
                    onClick={() => handleExampleClick(example.url)}
                    className="p-3 bg-panel hover:bg-hover border border-line rounded-lg text-left transition-colors group"
                  >
                    <p className="text-ink font-medium text-sm group-hover:text-accent">{example.title}</p>
                    <span className={`text-xs px-2 py-0.5 rounded mt-1 inline-block ${
                      example.level === 'Beginner' ? 'bg-green-600/20 text-success' :
                      example.level === 'Intermediate' ? 'bg-yellow-600/20 text-warning' :
                      'bg-red-600/20 text-danger'
                    }`}>
                      {example.level}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
