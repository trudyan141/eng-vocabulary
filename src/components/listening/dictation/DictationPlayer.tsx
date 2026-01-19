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
    <div className="bg-gray-900 rounded-xl overflow-hidden border border-gray-800 h-fit">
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
      
      <div className="p-4 border-t border-gray-800">
        <div className="flex items-center justify-center gap-4">
          <button 
            onClick={onPrev} 
            disabled={currentIndex === 0} 
            className="p-2 hover:bg-gray-800 rounded-lg disabled:opacity-50 text-gray-400 hover:text-white"
          >
            <ChevronLeft size={20} />
          </button>
          
          <span className="text-gray-300 font-medium">
            {currentIndex + 1} / {segments.length}
          </span>
          
          <button 
            onClick={onNext} 
            disabled={currentIndex === segments.length - 1} 
            className="p-2 hover:bg-gray-800 rounded-lg disabled:opacity-50 text-gray-400 hover:text-white"
          >
            <ChevronRight size={20} />
          </button>
        </div>
      </div>
    </div>
  );
}
