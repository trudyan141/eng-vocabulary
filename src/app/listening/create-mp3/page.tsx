import type { Metadata } from 'next';
import InterviewMp3Workspace from '@/components/listening/interview-mp3/InterviewMp3Workspace';

export const metadata: Metadata = {
  title: 'Interview MP3 | Listening Practice',
  description: 'Create and download English interview practice MP3s.',
};

export default function CreateMp3Page() {
  return <InterviewMp3Workspace />;
}
