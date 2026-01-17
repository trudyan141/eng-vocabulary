'use client';

import { useRouter } from 'next/navigation';
import Card, { CardTitle, CardContent } from '@/components/ui/Card';
import { Newspaper, BookOpen, ChevronRight } from 'lucide-react';

export default function ReadingPage() {
  const router = useRouter();

  const features = [
    {
      title: "Today's News",
      description: 'Read English news from Vietnam to improve your reading skills',
      icon: <Newspaper className="w-8 h-8 text-blue-500" />,
      color: 'bg-blue-500/10 text-blue-500',
      borderColor: '#3b82f6',
      href: '/reading/today-news',
      badge: 'Daily updates'
    },
    {
      title: 'Practice Reading & Listening',
      description: 'AI-generated stories with vocabulary suited to your level (CEFR A1-C2)',
      icon: <BookOpen className="w-8 h-8 text-emerald-500" />,
      color: 'bg-emerald-500/10 text-emerald-500',
      borderColor: '#10b981',
      href: '/reading/practice-reading',
      badge: 'AI Powered'
    }
  ];

  return (
    <div className="min-h-screen bg-gray-950 p-4 md:p-8">
      <div className="max-w-2xl mx-auto space-y-8">
        <header className="flex items-center space-x-4 mb-8">
          <div className="p-3 bg-gray-800 rounded-xl">
            <BookOpen className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white">Reading</h1>
        </header>

        <div className="grid gap-4">
          {features.map((feature) => (
            <Card
              key={feature.title}
              className="group relative overflow-hidden border-l-4"
              style={{ borderLeftColor: feature.borderColor }}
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
                      {feature.badge}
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
