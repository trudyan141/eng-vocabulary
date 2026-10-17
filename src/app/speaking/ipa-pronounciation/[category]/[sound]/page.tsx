'use client';

import { useRouter, useParams } from 'next/navigation';
import { ipaData } from '@/data/ipa-data';
import { ArrowLeft, Play, Volume2 } from 'lucide-react';
import { useSettings } from '@/hooks/useSettings';
import { speakSentence } from '@/services/tts';
import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import IPAPracticeModal from '@/components/speaking/IPAPracticeModal';
import {toast} from 'sonner';
import { useIPAScores } from '@/hooks/useIPAScores';

const ReactPlayer = dynamic(() => import('react-player'), { ssr: false });

export default function SoundPage() {
  const router = useRouter();
  const params = useParams();
  const soundId = params?.sound as string;
  
  // Flatten data to find the sound
  let sound = null;
  let categoryId = '';
  
  for (const cat of ipaData) {
    const s = cat.sounds.find(s => s.id === soundId);
    if (s) {
      sound = s;
      categoryId = cat.id;
      break;
    }
  }

  const { settings } = useSettings();
  const [isPlaying, setIsPlaying] = useState<string | null>(null);
  const [isMounted, setIsMounted] = useState(false);
  
  // Modal State
  const [selectedExample, setSelectedExample] = useState<string | null>(null);
  const { scores, saveScore } = useIPAScores();

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!sound) {
    return <div className="text-ink p-8">Sound not found</div>;
  }

  const handleSpeak = async (text: string, id: string) => {
    if (isPlaying) return;
    
    setIsPlaying(id);
    try {
      await speakSentence(text, settings.tts);
    } catch (e) {
      console.error('TTS error', e);
    } finally {
      setIsPlaying(null);
    }
  };

  const getThemeColor = (id: string) => {
     switch (id) {
      case 'monophthongs': return 'text-green-500';
      case 'diphthongs': return 'text-cyan-500';
      case 'consonants': return 'text-orange-500';
      default: return 'text-muted';
    }
  };

  const getProgressColor = (score: number) => {
    if (score >= 81) return 'bg-green-500';
    if (score >= 51) return 'bg-orange-500';
    return 'bg-red-500';
  };

  return (
    <div className="min-h-screen bg-background p-4 md:p-8 pb-32">
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Header */}
        <header className="flex items-center space-x-4">
          <button data-intent="secondary"
            onClick={() => router.back()}
            className="p-2 hover:bg-panel rounded-lg transition-colors"
          >
            <ArrowLeft className="w-6 h-6 text-ink" />
          </button>
           <h1 className="text-xl font-bold text-ink capitalize">/{sound.symbol}/</h1>
        </header>

        {/* Video Section */}
        <div className="rounded-2xl overflow-hidden bg-black aspect-video relative">
          {sound.youtubeUrl && isMounted ? (
            <ReactPlayer
              src={sound.youtubeUrl}
              width="100%"
              height="100%"
              controls
              playing={false}
            />
          ) : (
             <div className="w-full h-full flex items-center justify-center text-muted">
               {isMounted ? 'No video available' : 'Loading...'}
             </div>
          )}
        </div>

        {/* Play Sound Section */}
        <div className="bg-surface rounded-2xl p-6 flex flex-col items-center justify-center space-y-4">
           <span className="text-xl text-muted font-mono">/{sound.symbol}/</span>
           <button data-intent="secondary"
             onClick={() => handleSpeak(sound!.ttsValue || sound!.symbol, 'main')}
             className="w-16 h-16 rounded-full bg-pink-500 flex items-center justify-center hover:bg-pink-600 transition-colors shadow-lg shadow-pink-500/20"
           >
             <Play className="w-8 h-8 text-ink fill-current" />
           </button>
           
           <div className="flex items-center space-x-3 mt-4 w-full">
              <span className={`text-5xl font-bold ${getThemeColor(categoryId)}`}>{sound.symbol}</span>
              <div className={`p-2 rounded-full ${getThemeColor(categoryId).replace('text-', 'bg-').replace('500', '500/20')}`}>
                 <Volume2 className={`w-6 h-6 ${getThemeColor(categoryId)}`} />
              </div>
              <span className="text-muted italic capitalize">{categoryId}</span>
           </div>
           
           <div className="w-full pt-4 border-t border-line">
             <h3 className="text-lg font-semibold text-accent mb-2">How to pronounce</h3>
             <p className="text-secondary leading-relaxed mb-4">
               {sound.description}
             </p>
             {sound.descriptionVi && (
               <p className="text-accent/90 leading-relaxed italic border-t border-line pt-4 mt-2">
                 {sound.descriptionVi}
               </p>
             )}
           </div>
        </div>

        {/* Example Words */}
        <div>
          <h3 className="text-lg font-semibold text-ink mb-4">Example words</h3>
          <p className="text-sm text-muted mb-4">Tap on any word to practice</p>
          
          <div className="grid grid-cols-2 gap-4">
            {sound.examples.map((example, index) => {
              const exampleKey = `${soundId}-${example.word}`;
              const scoreData = scores[exampleKey];
              const score = scoreData ? scoreData.score : 0;
              const hasScore = !!scoreData;

              return (
                <button data-intent="secondary"
                  key={index}
                  onClick={() => setSelectedExample(example.word)}
                  className={`
                    p-4 rounded-xl border border-line bg-surface/50 text-left transition-all
                    hover:border-pink-500 hover:bg-surface
                    relative overflow-hidden group
                  `}
                >
                  <div className="font-bold text-ink text-lg mb-1">{example.word}</div>
                  <div className="text-muted font-mono text-sm">{example.transcription}</div>
                  <div className="absolute top-4 right-4 text-pink-500 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Volume2 className="w-5 h-5" />
                  </div>
                  
                  {/* Progress Bar */}
                  <div className="mt-4 h-1.5 w-full bg-panel rounded-full overflow-hidden">
                    {hasScore && (
                      <div 
                        className={`h-full ${getProgressColor(score)} transition-all duration-500`} 
                        style={{ width: `${score}%` }}
                      ></div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Practice Modal */}
      {selectedExample && sound && (
        <IPAPracticeModal
          sound={sound}
          targetWord={selectedExample}
          isOpen={!!selectedExample}
          onClose={() => setSelectedExample(null)}
          onSaveScore={async (score) => {
             if (sound && selectedExample) {
               const attempt=crypto.randomUUID();try{await saveScore(`${sound.id}-${selectedExample}`,score,attempt);await saveScore(sound.id,score,attempt)}catch{toast.error('Chưa lưu được lần luyện. Hãy thử lại.')}
             }
          }}
          currentScore={0} // Not really used in modal logic
        />
      )}
    </div>
  );
}
