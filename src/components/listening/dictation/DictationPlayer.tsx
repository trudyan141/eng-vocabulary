import YouTube, { YouTubePlayer, YouTubeEvent } from 'react-youtube';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { TranscriptSegment } from '@/types/dictation';
import { useEffect } from 'react';

interface DictationPlayerProps {
  videoId: string;
  segments: TranscriptSegment[];
  currentIndex: number;
  onPrev: () => void;
  onNext: () => void;
  onPlayerReady: (event: YouTubeEvent) => void;
  playerRef: React.MutableRefObject<YouTubePlayer | null>;
}

export default function DictationPlayer({
  videoId,
  segments,
  currentIndex,
  onPrev,
  onNext,
  onPlayerReady,
  playerRef
}: DictationPlayerProps) {
  
  // Pause video when unmounting or changing video
  useEffect(() => {
    const player = playerRef.current;
    return () => {
       if(player) {
         try {
           player.pauseVideo(); 
         } catch {
           // ignore error if player is already destroyed
         }
       }
    }
  }, [videoId, playerRef]);

  return (
    <div className="bg-surface rounded-xl overflow-hidden border border-line h-fit">
      <YouTube
        videoId={videoId}
        onReady={onPlayerReady}
        opts={{
          width: '100%',
          height: '300',
          playerVars: { autoplay: 0, modestbranding: 1, rel: 0 },
        }}
        className="w-full"
      />
      
      <div className="p-4 border-t border-line">
        <div className="flex items-center justify-center gap-4">
          <button data-intent="ghost" aria-label="Đoạn trước"
            onClick={onPrev} 
            disabled={currentIndex === 0} 
            className="p-2 hover:bg-panel rounded-lg disabled:opacity-50 text-muted hover:text-ink"
          >
            <ChevronLeft size={20} />
          </button>
          
          <span className="text-secondary font-medium">
            {currentIndex + 1} / {segments.length}
          </span>
          
          <button data-intent="ghost" aria-label="Đoạn tiếp theo"
            onClick={onNext} 
            disabled={currentIndex === segments.length - 1} 
            className="p-2 hover:bg-panel rounded-lg disabled:opacity-50 text-muted hover:text-ink"
          >
            <ChevronRight size={20} />
          </button>
        </div>
      </div>
    </div>
  );
}
