import { Menu, Moon, Sun } from 'lucide-react';
import { CREATOR_INFO, type PageRoute } from '../types/card';

interface HeaderProps {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  activePage: PageRoute;
  onNavigatePage: (page: PageRoute) => void;
  onOpenIndex: () => void;
}

export function Header({
  theme,
  onToggleTheme,
  activePage,
  onNavigatePage,
  onOpenIndex,
}: HeaderProps) {
  const navItems: { id: PageRoute; label: string }[] = [
    { id: 'gallery', label: '108 Styles' },
    { id: 'videos', label: 'Video Invites' },
    { id: 'rituals', label: 'Wedding Rituals' },
    { id: 'chatbot', label: 'AI Chatbot' },
    { id: 'about', label: 'Creator' },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[#E5DFD7]/90 bg-[#F7F5F2]/92 backdrop-blur-md transition-colors duration-200 dark:border-[#262321] dark:bg-[#0F0E0D]/92">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-10">
        {/* Zone 1: 3-Line Index Menu + Single-line Brand Wordmark */}
        <div className="flex shrink-0 items-center gap-3">
          <button
            type="button"
            onClick={onOpenIndex}
            aria-label="Open page index menu"
            title="Open Index"
            className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-md border border-[#DCD5CC] text-[#171514] transition-colors hover:border-[#8A283A] hover:text-[#8A283A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8A283A] dark:border-[#322D2A] dark:text-[#F3EFEA] dark:hover:border-[#DFB66A] dark:hover:text-[#DFB66A]"
          >
            <Menu className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={() => onNavigatePage('home')}
            className="font-display shrink-0 cursor-pointer whitespace-nowrap text-2xl font-semibold tracking-tight text-[#171514] transition-opacity hover:opacity-80 dark:text-[#F3EFEA]"
          >
            {CREATOR_INFO.brand}
          </button>
        </div>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="Primary"
          className="hidden items-center gap-7 text-sm font-medium text-[#5A534E] md:flex dark:text-[#ABA49C]"
        >
          {navItems.map((item) => {
            const active = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigatePage(item.id)}
                className={`shrink-0 cursor-pointer whitespace-nowrap transition-colors hover:text-[#171514] hover:underline hover:underline-offset-8 dark:hover:text-[#F3EFEA] ${
                  active
                    ? 'font-semibold text-[#8A283A] underline underline-offset-8 dark:text-[#DFB66A]'
                    : ''
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Theme Switch + Primary Action */}
        <div className="flex shrink-0 items-center gap-2.5">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-md border border-[#DCD5CC] text-[#2A2522] transition-colors hover:bg-[#ECE7E0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8A283A] dark:border-[#322D2A] dark:text-[#EDE8E1] dark:hover:bg-[#1E1B19]"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={() => onNavigatePage('studio')}
            className="shrink-0 cursor-pointer whitespace-nowrap rounded-md bg-[#8A283A] px-4 py-2.5 text-sm font-medium text-[#FDFBF9] transition-colors hover:bg-[#701F2E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8A283A] dark:bg-[#C95C71] dark:text-[#120B0C] dark:hover:bg-[#D97285]"
          >
            Create Card
          </button>
        </div>
      </div>
    </header>
  );
}
