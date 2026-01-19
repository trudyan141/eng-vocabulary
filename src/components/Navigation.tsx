'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BookOpen, MessageCircle, Settings, Library, Search, Headphones } from 'lucide-react';

const navItems = [
  { href: '/vocabulary', label: 'Vocabulary', icon: Library },
  { href: '/reading', label: 'Reading', icon: BookOpen },
  { href: '/listening', label: 'Listening', icon: Headphones },
  { href: '/', label: 'Search', icon: Search, isCenter: true }, // Center prominent button
  { href: '/speaking', label: 'Speaking', icon: MessageCircle },
  { href: '/settings', label: 'Settings', icon: Settings },
];

export default function Navigation() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-gray-900/95 backdrop-blur-sm border-t border-gray-800 md:top-0 md:bottom-auto md:border-t-0 md:border-b z-50">
      <div className="max-w-4xl mx-auto px-2 md:px-4">
        <div className="flex items-center justify-between md:justify-start md:gap-6 h-16">
          {/* Logo - only on desktop */}
          <Link href="/" className="hidden md:flex items-center gap-2 mr-6 hover:opacity-80 transition-opacity">
            <img 
              src="/logo.png" 
              alt="CoachMyEnglish" 
              className="w-8 h-8 rounded-full object-cover"
            />
            <span className="font-semibold text-white">CoachMyEnglish</span>
          </Link>

          {navItems.map(({ href, label, icon: Icon }) => {
            const isActive = pathname === href || (href !== '/' && pathname?.startsWith(href));
            return (
              <Link
                key={href}
                href={href}
                className={`flex flex-col md:flex-row items-center gap-0.5 md:gap-2 px-2 md:px-3 py-2 rounded-lg transition-all duration-200 ${
                  isActive
                    ? 'text-violet-400 bg-violet-500/10'
                    : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800/50'
                } ${label === 'Search' ? 'md:hidden' : ''}`}
              >
                <Icon size={18} className={`md:w-5 md:h-5 ${isActive ? 'text-violet-400' : ''}`} />
                <span className="text-[10px] md:text-sm font-medium">{label}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
