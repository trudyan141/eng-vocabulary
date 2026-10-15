'use client';
import PageHeader from '@/components/PageHeader';
import FeatureLink from '@/components/FeatureLink';
import { Library, Layers } from 'lucide-react';
import { useWords } from '@/hooks/useWords';

export default function VocabularyPage() {
  const { words, loading } = useWords();
  return <div className="page-enter">
    <PageHeader title="Words worth keeping" description="Your own collection of useful English. Save a word, give it context, and come back to it." />
    <div className="grid gap-5 md:grid-cols-2">
      <FeatureLink href="/vocabulary/my-words" title="My vocabulary" description="All the words you have saved, with pronunciation and examples ready when you need them." icon={Library} label={loading ? 'Loading your collection…' : `${words.length} saved words`} />
      <FeatureLink href="/vocabulary/flashcards" title="A quick review" description="Turn a few spare minutes into practice. Flip a card, recall the meaning, and hear it again." icon={Layers} label="Flashcards · At your pace" tone="teal" />
    </div>
  </div>;
}
