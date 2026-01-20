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
      onLoadVideo(url);
    }
  };

  const handleExampleClick = (exampleUrl: string) => {
    setUrl(exampleUrl);
    // Optional: auto load when clicking example?
    // onLoadVideo(exampleUrl);
  };

  return (
    <div className="flex-1 flex flex-col pt-4">
      <div className="px-4 pb-2 flex items-center gap-2">
        <button onClick={() => router.push('/listening')} className="p-2 text-gray-400 hover:text-white transition-colors">
          <ArrowLeft size={24} />
        </button>
        <button onClick={onOpenSidebar} className="p-2 text-gray-400 hover:text-white transition-colors lg:hidden">
          <History size={24} />
        </button>
      </div>

      <div className="flex-1 flex flex-col items-center pt-20 px-4 py-8">
        <div className="w-full max-w-2xl">
          <div className="text-center mb-8">
            <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">Daily Dictation</h1>
            <p className="text-gray-400 max-w-md mx-auto">
              Paste a YouTube URL with captions to practice listening and typing.
            </p>
          </div>

          <div className="relative mb-6">
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="Paste YouTube URL here..."
              className="w-full p-4 pr-32 bg-gray-800 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-violet-500"
              onKeyDown={(e) => e.key === 'Enter' && handleLoad()}
            />
            <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
              {url && (
                <button
                  onClick={() => setUrl('')}
                  className="p-2 text-gray-400 hover:text-white transition-colors"
                  title="Clear"
                >
                  <X size={18} />
                </button>
              )}
              <button
                onClick={handleLoad}
                disabled={isLoading || !url.trim()}
                className="px-4 py-2 bg-violet-600 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-violet-500 transition-colors flex items-center gap-2"
              >
                {isLoading ? <Loader2 className="animate-spin" size={18} /> : null}
                Load
              </button>
            </div>
          </div>

          {error && (
            <div className="p-4 bg-red-500/20 border border-red-500/30 rounded-xl text-red-400 flex items-center gap-2 mb-6">
              <AlertCircle size={20} />
              {error}
            </div>
          )}

          {/* API Key Warning */}
          {!hasApiKey && (
            <div className="p-4 bg-amber-500/20 border border-amber-500/30 rounded-xl mb-6">
              <div className="flex items-start gap-3">
                <Settings size={20} className="text-amber-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-amber-300 font-medium">Supadata API Key Required</p>
                  <p className="text-amber-200/70 text-sm mt-1">
                    Add your free Supadata API key to fetch YouTube transcripts reliably.
                  </p>
                  <Link 
                    href="/settings#supadata-settings" 
                    className="inline-flex items-center gap-1 mt-2 text-sm text-amber-400 hover:text-amber-300 font-medium"
                  >
                    Go to Settings →
                  </Link>
                </div>
              </div>
            </div>
          )}

          {isLoading && (
            <div className="text-center py-8">
              <Loader2 className="animate-spin mx-auto mb-4 text-violet-400" size={40} />
              <p className="text-gray-400">Loading transcript...</p>
            </div>
          )}

          {/* Example Videos */}
          {!isLoading && (
            <div className="mt-8">
              <h3 className="text-sm font-medium text-gray-400 mb-4">Try these examples:</h3>
              <div className="grid sm:grid-cols-2 gap-3">
                {[
                  { title: '🌬️ Master the Art of Wild Whistling', url: 'https://www.youtube.com/watch?v=1543c87HRjo', level: 'Advanced' },
                  { title: '🎨 The Art of Balancing Stones', url: 'https://www.youtube.com/watch?v=UqU19dR0bFE', level: 'Beginner' },
                ].map((example, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleExampleClick(example.url)}
                    className="p-3 bg-gray-800 hover:bg-gray-700 border border-gray-700 rounded-lg text-left transition-colors group"
                  >
                    <p className="text-white font-medium text-sm group-hover:text-violet-300">{example.title}</p>
                    <span className={`text-xs px-2 py-0.5 rounded mt-1 inline-block ${
                      example.level === 'Beginner' ? 'bg-green-600/20 text-green-400' :
                      example.level === 'Intermediate' ? 'bg-yellow-600/20 text-yellow-400' :
                      'bg-red-600/20 text-red-400'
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
