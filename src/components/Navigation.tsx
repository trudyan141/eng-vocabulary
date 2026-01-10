'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Search, BookOpen, Layers, Newspaper, Settings } from 'lucide-react';

const navItems = [
  { href: '/', label: 'Search', icon: Search },
  { href: '/my-words', label: 'My Words', icon: BookOpen },
  { href: '/flashcards', label: 'Flashcards', icon: Layers },
  { href: '/news', label: 'News', icon: Newspaper },
  { href: '/settings', label: 'Settings', icon: Settings },
];

export default function Navigation() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-gray-900/95 backdrop-blur-sm border-t border-gray-800 md:top-0 md:bottom-auto md:border-t-0 md:border-b z-50">
      <div className="max-w-4xl mx-auto px-4">
        <div className="flex items-center justify-around md:justify-start md:gap-8 h-16">
          {/* Logo - only on desktop */}
          <div className="hidden md:flex items-center gap-2 mr-8">
            <img 
              src="/logo.jpg" 
              alt="matgoc-voca" 
              className="w-8 h-8 rounded-full object-cover"
            />
            <span className="font-semibold text-white">matgoc-voca</span>
          </div>

          {navItems.map(({ href, label, icon: Icon }) => {
            const isActive = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className={`flex flex-col md:flex-row items-center gap-1 md:gap-2 px-3 py-2 rounded-lg transition-all duration-200 ${
                  isActive
                    ? 'text-violet-400 bg-violet-500/10'
                    : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800/50'
                }`}
              >
                <Icon size={20} className={isActive ? 'text-violet-400' : ''} />
                <span className="text-xs md:text-sm font-medium">{label}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
