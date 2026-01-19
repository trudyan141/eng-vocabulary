import { Coffee } from "lucide-react";

export default function SiteFooter() {
  return (
    <footer className="w-full text-center py-4 pb-24 md:pb-4 text-xs text-gray-600 flex flex-col items-center gap-2">
      <p>© 2025 trudyan141. All rights reserved.</p>
      <a
        href="https://buymeacoffee.com/trudyan141"
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#FFDD00] text-black font-medium rounded-lg hover:bg-[#FFDD00]/90 transition-colors text-xs"
      >
        <Coffee size={14} />
        <span>Buy me a coffee</span>
      </a>
    </footer>
  );
}
