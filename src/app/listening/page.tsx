import PageHeader from '@/components/PageHeader';
import FeatureLink from '@/components/FeatureLink';
import { Headphones } from 'lucide-react';

export default function Page() {
  return <div className="page-enter">
    <PageHeader title="Listening" description="Slow it down. Listen again. Catch every word." />
    <div className="grid gap-5 md:grid-cols-2">
      <FeatureLink href="/listening/daily-dictation" title="Daily dictation" description="Nghe và chép từng câu từ YouTube hoặc bài tạo theo trình độ." icon={Headphones} label="YouTube · Bài nghe theo trình độ" tone="teal" />
    </div>
  </div>;
}
