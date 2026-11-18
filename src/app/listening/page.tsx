import PageHeader from '@/components/PageHeader';
import FeatureLink from '@/components/FeatureLink';
import { AudioLines, Headphones } from 'lucide-react';

export default function Page() {
  return <div className="page-enter">
    <PageHeader title="Listening" description="Slow it down. Listen again. Catch every word." />
    <div className="grid gap-5 md:grid-cols-2">
      <FeatureLink href="/listening/daily-dictation" title="Daily dictation" description="Nghe và chép từng câu từ YouTube hoặc bài tạo theo trình độ." icon={Headphones} label="YouTube · Bài nghe theo trình độ" tone="teal" />
      <FeatureLink href="/listening/create-mp3" title="Interview MP3" description="Tạo, nghe thử và tải MP3 cho câu hỏi phỏng vấn hoặc câu trả lời mẫu." icon={AudioLines} label="Edge Neural · Tạo file" tone="teal" />
    </div>
  </div>;
}
