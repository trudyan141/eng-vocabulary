import YouTube, { YouTubePlayer, YouTubeEvent } from 'react-youtube';
import { useEffect } from 'react';

interface DictationPlayerProps {
  videoId: string;
  onPlayerReady: (event: YouTubeEvent) => void;
  playerRef: React.MutableRefObject<YouTubePlayer | null>;
}

export default function DictationPlayer({
  videoId,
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
    <div className="dictation-video">
      <div className="dictation-video-frame"><YouTube
        videoId={videoId}
        onReady={onPlayerReady}
        opts={{
          width: '100%',
          height: '100%',
          playerVars: { autoplay: 0, modestbranding: 1, rel: 0 },
        }}
        className="w-full"
      /></div>
      

    </div>
  );
}
