import IeltsDashboard from '@/components/ielts/IeltsDashboard';
import '@/components/ielts/ielts.css';
import '@/components/toeic/toeic.css';

export const metadata = {
  title: 'Luyện thi IELTS Online | CoachMyEnglish',
  description: 'Hệ thống học 4 kỹ năng IELTS Academic và thi thử Computer-Delivered IELTS.',
};

export default function IeltsHubPage() {
  return <IeltsDashboard />;
}
