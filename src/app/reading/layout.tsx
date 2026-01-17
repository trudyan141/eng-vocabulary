import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Reading Practice | matgoc-voca - Đọc Báo & Luyện Đọc Với AI",
  description: "Đọc tin tức tiếng Anh Vietnam và luyện đọc với AI. Tạo story theo level CEFR A1-C2. Highlight từ vựng quan trọng. 100% miễn phí cho người học tiếng Anh.",
  keywords: [
    "đọc báo tiếng anh",
    "luyện đọc tiếng anh miễn phí",
    "reading practice english",
    "AI reading stories",
    "CEFR reading practice",
    "news english vietnam",
    "vocabulary highlight",
    "học đọc tiếng anh",
  ],
  openGraph: {
    title: "Reading Practice 📖 | matgoc-voca",
    description: "Đọc báo tiếng Anh và luyện đọc với AI hoàn toàn miễn phí!",
  },
};

export default function ReadingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
