import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Listening Practice | English Vocabulary',
  description: 'Practice your English listening skills with daily dictation and YouTube videos.',
};

export default function ListeningLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
