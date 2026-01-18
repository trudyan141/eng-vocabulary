import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Daily Reading Practice | matgoc-voca - Luyện Đọc Tiếng Anh Với AI",
  description: "Luyện đọc tiếng Anh từ các website yêu thích và học từ vựng với AI. Tạo story theo level CEFR A1-C2. Highlight từ vựng quan trọng. 100% miễn phí cho người học tiếng Anh.",
  keywords: [
    "luyện đọc tiếng anh",
    "học từ vựng tiếng anh",
    "reading practice english",
    "AI reading stories",
    "CEFR reading practice",
    "daily reading practice",
    "vocabulary highlight",
    "học tiếng anh online",
  ],
  openGraph: {
    title: "Daily Reading Practice 📖 | matgoc-voca",
    description: "Luyện đọc tiếng Anh từ các website yêu thích và học từ vựng với AI hoàn toàn miễn phí!",
  },
};

export default function ReadingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
