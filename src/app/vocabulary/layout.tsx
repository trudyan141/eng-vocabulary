import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Vocabulary | matgoc-voca - Học Từ Vựng Tiếng Anh Miễn Phí",
  description: "Học và ôn từ vựng tiếng Anh miễn phí với Flashcard thông minh. Spaced repetition giúp nhớ lâu. Tra từ điển có IPA, nghĩa tiếng Việt, ví dụ. Dành cho người mất gốc.",
  keywords: [
    "học từ vựng tiếng anh miễn phí",
    "flashcard tiếng anh",
    "spaced repetition",
    "tra từ điển tiếng anh",
    "vocabulary app free",
    "ôn từ vựng IELTS",
    "học từ mới mỗi ngày",
  ],
  openGraph: {
    title: "Vocabulary 📚 | matgoc-voca",
    description: "Học từ vựng tiếng Anh với Flashcard thông minh - 100% miễn phí!",
  },
};

export default function VocabularyLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
