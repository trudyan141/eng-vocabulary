'use client';

import { useRouter, useParams } from 'next/navigation';
import { ipaData } from '@/data/ipa-data';
import { ArrowLeft } from 'lucide-react';
import React from 'react';
import { useIPAScores } from '@/hooks/useIPAScores';

export default function CategoryPage() {
  const router = useRouter();
  const params = useParams();
  
  // Safe access to params with fallback
  const categoryId = params?.category as string;
  const category = ipaData.find(c => c.id === categoryId);

  // Modal State
// const [selectedSound, setSelectedSound] = useState<IpaSound | null>(null); // logic moved to SoundPage
  const { scores } = useIPAScores();

  if (!category) {
    return <div className="text-ink p-8">Category not found</div>;
  }

  const getThemeColor = (id: string) => {
     switch (id) {
      case 'monophthongs': return 'text-green-500 border-green-500/50 hover:bg-green-500/10';
      case 'diphthongs': return 'text-cyan-500 border-cyan-500/50 hover:bg-cyan-500/10';
      case 'consonants': return 'text-orange-500 border-orange-500/50 hover:bg-orange-500/10';
      default: return 'text-muted border-gray-500/50 hover:bg-gray-500/10';
    }
  };

  const getProgressColor = (score: number) => {
    if (score >= 81) return 'bg-green-500';
    if (score >= 51) return 'bg-orange-500';
    return 'bg-red-500';
  };

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-2xl mx-auto space-y-8">
        <header className="flex items-center space-x-4 mb-8">
          <button data-intent="secondary"
            onClick={() => router.back()}
            className="p-2 hover:bg-panel rounded-lg transition-colors"
          >
             <ArrowLeft className="w-6 h-6 text-ink" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-ink capitalize">{category.title}</h1>
            <p className="text-muted text-sm">{category.sounds.length} sounds</p>
          </div>
        </header>

        <div className="grid grid-cols-3 min-[400px]:grid-cols-4 sm:grid-cols-5 gap-3">
          {category.sounds.map((sound) => {
            const scoreData = scores[sound.id];
            const score = scoreData ? scoreData.score : 0;
            const hasScore = !!scoreData;

            return (
              <div
                key={sound.id}
                onClick={() => router.push(`/speaking/ipa-pronounciation/${categoryId}/${sound.id}`)}
                className={`
                  relative py-3 px-1 rounded-xl border flex flex-col items-center justify-center cursor-pointer transition-all overflow-hidden
                  bg-surface/50 backdrop-blur-sm group
                  ${getThemeColor(categoryId)}
                `}
              >
                <div className="flex flex-col items-center mb-1">
                  <span className="text-2xl font-bold mb-1">{sound.symbol}</span>
                  <span className="text-xs text-muted truncate w-full text-center">{sound.name}</span>
                </div>
                
                {/* Progress Bar */}
                <div className="absolute bottom-0 left-0 right-0 h-1 bg-panel">
                  {hasScore && (
                    <div 
                      className={`h-full ${getProgressColor(score)} transition-all duration-500`} 
                      style={{ width: `${score}%` }}
                    />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Practice Modal Removed from here, moved to SoundPage */}
    </div>
  );
}
