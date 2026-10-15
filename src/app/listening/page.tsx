import PageHeader from '@/components/PageHeader';
import FeatureLink from '@/components/FeatureLink';
import { Headphones } from 'lucide-react';

export default function Page() {
  return <div className="page-enter">
    <PageHeader title="Listening" description="Slow it down. Listen again. Catch every word." />
    <div className="grid gap-5 md:grid-cols-2">
      <FeatureLink href="/listening/daily-dictation" title="Daily dictation" description="Turn a YouTube video into bite-sized listening practice. Type what you hear and keep your progress." icon={Headphones} label="YouTube · Learn sentence by sentence" tone="teal" />
    </div>
  </div>;
}
