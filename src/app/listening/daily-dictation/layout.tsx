import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Daily Dictation | Listening Practice',
  description: 'Practice English dictation with YouTube videos. Improve your listening and typing skills.',
};

export default function DailyDictationLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
