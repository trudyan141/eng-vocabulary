'use client';

import { usePathname } from 'next/navigation';
import { Coffee } from "lucide-react";

export default function SiteFooter() {
  const path = usePathname();
  const isExam = path.startsWith('/toeic/') && path.endsWith('/exam');
  if (isExam) return null;

  return (
    <footer className="w-full text-center py-6 pb-28 md:pb-6 text-xs text-subtle flex flex-col items-center gap-2">
      <p>© 2026 trudyan141. All rights reserved.</p>
      <a
        href="https://buymeacoffee.com/trudyan141"
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 px-3 py-1.5 bg-panel text-secondary font-medium rounded-lg hover:bg-hover transition-colors text-xs"
      >
        <Coffee size={14} />
        <span>Buy me a coffee</span>
      </a>
    </footer>
  );
}
