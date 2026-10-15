import PageHeader from '@/components/PageHeader';
import FeatureLink from '@/components/FeatureLink';
import { BookOpen, Newspaper } from 'lucide-react';

export default function Page() {
  return <div className="page-enter">
    <PageHeader title="Reading" description="Get comfortable with real English, one paragraph at a time." />
    <div className="grid gap-5 md:grid-cols-2">
      <FeatureLink href="/reading/today-news" title="Read the news" description="Bring your favorite sources. Listen, look up words, and build your vocabulary." icon={Newspaper} label="Real-world English" tone="blue" />
      <FeatureLink href="/reading/practice-reading" title="Read at your level" description="Create a story or conversation suited to your level, then listen and practice." icon={BookOpen} label="A1–C2 · Stories & conversations" tone="teal" />
    </div>
  </div>;
}
