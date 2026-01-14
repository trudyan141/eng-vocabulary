'use client';

import { useRouter } from 'next/navigation';
import Card, { CardTitle, CardContent } from '@/components/ui/Card';
import { ipaData } from '@/data/ipa-data';
import { ArrowLeft } from 'lucide-react';

export default function IpaPronunciationPage() {
  const router = useRouter();

   const getCategoryBorderColor = (id: string) => {
    switch (id) {
      case 'monophthongs': return '#22c55e'; // green-500
      case 'diphthongs': return '#06b6d4'; // cyan-500
      case 'consonants': return '#f97316'; // orange-500
      default: return '#6b7280';
    }
  };

  const getSoundColorClass = (categoryId: string) => {
     switch (categoryId) {
      case 'monophthongs': return 'text-green-500 border-green-500/50 hover:bg-green-500/10';
      case 'diphthongs': return 'text-cyan-500 border-cyan-500/50 hover:bg-cyan-500/10';
      case 'consonants': return 'text-orange-500 border-orange-500/50 hover:bg-orange-500/10';
      default: return 'text-gray-500 border-gray-500/50 hover:bg-gray-500/10';
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 p-4 md:p-8">
      <div className="max-w-2xl mx-auto space-y-8">
        <header className="flex items-center space-x-4 mb-4">
          <button 
            onClick={() => router.back()}
            className="p-2 hover:bg-gray-800 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-6 h-6 text-white" />
          </button>
          <div>
            <h1 className="text-xl font-bold text-white">IPA Pronunciation</h1>
            <p className="text-gray-400 text-sm">Learn and practice IPA pronunciation</p>
          </div>
        </header>

        <div className="grid gap-6">
           <div className="space-y-6">
             {ipaData.map((category) => (
               <Card
                  key={category.id}
                  className="group relative overflow-hidden border-t-4 bg-gray-900 border-x-0 border-b-0 rounded-none md:rounded-2xl md:border"
                  style={{ borderTopColor: getCategoryBorderColor(category.id) }}
               >
                 <div 
                    className="flex justify-between items-start mb-2 cursor-pointer"
                    onClick={() => router.push(`/speaking/ipa-pronounciation/${category.id}`)}
                 >
                   <div>
                      <CardTitle className="text-lg font-bold">{category.title}</CardTitle>
                      <CardContent className="text-sm text-gray-400 p-0 mt-1">
                          {category.description}
                      </CardContent>
                   </div>
                   <span 
                      className="w-8 h-8 flex items-center justify-center rounded-full text-xs font-bold"
                      style={{ backgroundColor: getCategoryBorderColor(category.id), color: 'black' }}
                   >
                      {category.sounds.length}
                   </span>
                 </div>
                 
                 {/* Preview Grid */}
                 <div className="flex flex-wrap gap-2 my-4">
                    {category.sounds.slice(0, 12).map(sound => (
                      <div
                         key={sound.id}
                         onClick={(e) => {
                           e.stopPropagation();
                           router.push(`/speaking/ipa-pronounciation/${category.id}/${sound.id}`);
                         }}
                         className={`
                           w-10 h-10 md:w-12 md:h-12 rounded-lg border flex flex-col items-center justify-center cursor-pointer transition-all
                           bg-gray-800/50 backdrop-blur-sm
                           ${getSoundColorClass(category.id)}
                         `}
                      >
                        <span className="text-base md:text-lg font-bold">{sound.symbol}</span>
                      </div>
                    ))}
                    {category.sounds.length > 12 && (
                       <div className="w-10 h-10 md:w-12 md:h-12 flex items-center justify-center text-xs text-gray-500 font-medium border border-gray-800 rounded-lg">
                         +{category.sounds.length - 12}
                       </div>
                    )}
                 </div>
                 
                 <div 
                    className="flex items-center text-sm font-medium transition-colors cursor-pointer hover:underline" 
                    style={{ color: getCategoryBorderColor(category.id) }}
                    onClick={() => router.push(`/speaking/ipa-pronounciation/${category.id}`)}
                 >
                    View all sounds <ArrowLeft className="w-4 h-4 ml-1 rotate-180" />
                 </div>
               </Card>
             ))}
           </div>
        </div>
      </div>
    </div>
  );
}
