import PageHeader from '@/components/PageHeader';
import FeatureLink from '@/components/FeatureLink';
import { AudioLines, MessagesSquare } from 'lucide-react';

export default function Page() {
  return <div className="page-enter">
    <PageHeader title="Speaking" description="Find your words. Build the confidence to use them." />
    <div className="grid gap-5 md:grid-cols-2">
      <FeatureLink href="/speaking/roleplay?new=1" title="Your speaking coach" description="Practice a real-life scenario, share your opinion, or bring your own interview questions." icon={MessagesSquare} label="CEFR & IELTS · Three practice modes" tone="blue" />
      <FeatureLink href="/speaking/shadowing" title="Shadowing · Nói theo mẫu" description="Tạo chủ đề, nghe và nói bám theo giọng mẫu rồi nghe lại chính mình." icon={AudioLines} label="Theo chủ đề & lộ trình" tone="teal" />
      <FeatureLink href="/speaking/ipa-pronounciation" title="Pronunciation studio" description="Explore English sounds, hear examples, and try saying them yourself." icon={AudioLines} label="44 sounds · Listen & repeat" tone="teal" />
    </div>
  </div>;
}
