'use client';

import { useRouter } from 'next/navigation';
import Card, { CardTitle, CardContent } from '@/components/ui/Card';
import { BookOpen, Layers, ChevronRight, Library } from 'lucide-react';
import { useWords } from '@/hooks/useWords';

export default function VocabularyPage() {
  const router = useRouter();
  const { words } = useWords();

  const features = [
    {
      title: 'My Vocabulary',
      description: 'Review and manage your personal collection of saved words',
      icon: <BookOpen className="w-8 h-8 text-violet-500" />,
      color: 'bg-violet-500/10 text-violet-500',
      href: '/vocabulary/my-words',
      count: `${words.length} words`
    },
    {
      title: 'Flashcards',
      description: 'Memorize words using spaced repetition flashcards',
      icon: <Layers className="w-8 h-8 text-emerald-500" />,
      color: 'bg-emerald-500/10 text-emerald-500',
      href: '/vocabulary/flashcards',
      count: 'Practice mode'
    }
  ];

  return (
    <div className="min-h-screen bg-gray-950 p-4 md:p-8">
      <div className="max-w-2xl mx-auto space-y-8">
        <header className="flex items-center space-x-4 mb-8">
          <div className="p-3 bg-gray-800 rounded-xl">
             <Library className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white">Vocabulary</h1>
        </header>

        <div className="grid gap-4">
          {features.map((feature) => (
            <Card
              key={feature.title}
              className="group relative overflow-hidden border-l-4 border-l-transparent hover:border-l-current"
              style={{ borderLeftColor: feature.color.includes('violet') ? '#8b5cf6' : '#10b981' }}
              onClick={() => router.push(feature.href)}
              hoverable
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className={`p-4 rounded-xl ${feature.color}`}>
                    {feature.icon}
                  </div>
                  <div>
                    <CardTitle className="mb-1 text-lg">{feature.title}</CardTitle>
                    <CardContent className="text-sm text-gray-400 mb-2">
                       {feature.description}
                    </CardContent>
                    <span className="inline-block px-2 py-1 bg-gray-800 rounded text-xs text-gray-400 font-medium">
                      {feature.count}
                    </span>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-gray-600 group-hover:text-white transition-colors" />
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
