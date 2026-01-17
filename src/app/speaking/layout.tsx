import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Luyện Speaking với AI | matgoc-voca - Học Nói Tiếng Anh Miễn Phí",
  description: "Luyện nói tiếng Anh với AI Roleplay hoàn toàn miễn phí. Học phát âm IPA chuẩn, thực hành hội thoại thực tế với AI. Phù hợp cho người mất gốc, luyện IELTS Speaking.",
  keywords: [
    "luyện speaking tiếng anh miễn phí",
    "học nói tiếng anh với AI",
    "roleplay tiếng anh",
    "học phát âm IPA",
    "luyện IELTS speaking",
    "hội thoại tiếng anh",
    "speaking practice free",
  ],
  openGraph: {
    title: "Luyện Speaking với AI 🎤 | matgoc-voca",
    description: "Thực hành nói tiếng Anh với AI Roleplay miễn phí. IPA, hội thoại thực tế - hoàn toàn FREE!",
  },
};

export default function SpeakingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
