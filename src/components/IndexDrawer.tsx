import { X } from 'lucide-react';
import { CREATOR_INFO, type PageRoute } from '../types/card';

export interface IndexNavItem {
  id: PageRoute;
  num: string;
  title: string;
  subtitle: string;
}

export const INDEX_NAV_ITEMS: IndexNavItem[] = [
  {
    id: 'home',
    num: '01',
    title: 'Home Atelier',
    subtitle: 'Editorial showcase & highlights',
  },
  {
    id: 'gallery',
    num: '02',
    title: '108 Card Designs',
    subtitle: 'Weddings, apologies, invites, birthdays & festivals',
  },
  {
    id: 'videos',
    num: '03',
    title: 'Video Invitations',
    subtitle: 'Animated multi-scene wedding & celebration films',
  },
  {
    id: 'rituals',
    num: '04',
    title: 'Wedding Rituals',
    subtitle: 'Indian states & international ceremony traditions',
  },
  {
    id: 'chatbot',
    num: '05',
    title: 'AI Design Chatbot',
    subtitle: 'Describe your idea & receive a live custom card',
  },
  {
    id: 'studio',
    num: '06',
    title: 'Card Studio',
    subtitle: 'Customize artwork, foil, frames, seals & export PNG',
  },
  {
    id: 'guides',
    num: '07',
    title: 'Guides',
    subtitle: 'Wording etiquette, printing tips & ritual notes',
  },
  {
    id: 'about',
    num: '08',
    title: 'About Us',
    subtitle: `Built by ${CREATOR_INFO.name}`,
  },
  {
    id: 'privacy',
    num: '09',
    title: 'Privacy Policy',
    subtitle: 'How drafts & AI requests are handled',
  },
  {
    id: 'terms',
    num: '10',
    title: 'Terms of Service',
    subtitle: 'Usage guidelines for personal & event cards',
  },
];

interface IndexDrawerProps {
  open: boolean;
  activePage: PageRoute;
  onClose: () => void;
  onSelectPage: (page: PageRoute) => void;
}

export function IndexDrawer({ open, activePage, onClose, onSelectPage }: IndexDrawerProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex" role="dialog" aria-modal="true" aria-label="Site Index">
      {/* Backdrop */}
      <button
        type="button"
        onClick={onClose}
        aria-label="Close index"
        className="h-full flex-1 cursor-pointer bg-black/55 backdrop-blur-[2px] transition-opacity"
      />

      {/* Index Folio Panel */}
      <div className="flex h-full w-full max-w-md flex-col border-l border-[#3A312A] bg-[#120F0E] text-[#F4EEE6] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#2C2520] px-7 py-6">
          <div>
            <p className="text-[11px] font-medium tracking-[0.22em] text-[#DFB66A] uppercase">
              Table of Contents
            </p>
            <h2 className="mt-1 font-display text-3xl font-medium text-[#FAF4EB]">
              {CREATOR_INFO.brand}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-md border border-[#3B322B] text-[#E6DDD1] transition-colors hover:border-[#DFB66A] hover:text-[#DFB66A]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="studio-scroll flex-1 overflow-y-auto px-5 py-6">
          <ul className="divide-y divide-[#25201C]">
            {INDEX_NAV_ITEMS.map((item) => {
              const active = activePage === item.id;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => onSelectPage(item.id)}
                    className={`group flex w-full cursor-pointer items-baseline gap-4 px-3 py-4 text-left transition-colors hover:bg-[#1E1916] ${
                      active ? 'bg-[#1D1614]' : ''
                    }`}
                  >
                    <span className="font-display tabular-nums text-lg font-medium text-[#DFB66A]">
                      {item.num}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p
                        className={`font-display text-2xl font-medium transition-transform duration-200 group-hover:translate-x-1 ${
                          active ? 'text-[#F3DEA2]' : 'text-[#F4EEE6]'
                        }`}
                      >
                        {item.title}
                      </p>
                      <p className="mt-0.5 text-xs text-[#9E9489]">{item.subtitle}</p>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="border-t border-[#2C2520] px-7 py-5 text-xs text-[#9E9489]">
          <p className="font-medium text-[#E8DFD2]">{CREATOR_INFO.name}</p>
          <p className="mt-0.5">{CREATOR_INFO.email}</p>
        </div>
      </div>
    </div>
  );
}

interface DoorTransitionProps {
  phase: 'idle' | 'closing' | 'opening';
  label?: string;
}

export function DoorTransition({ phase, label }: DoorTransitionProps) {
  if (phase === 'idle') return null;

  return (
    <div
      className="pointer-events-none fixed inset-0 z-[90] flex overflow-hidden"
      style={{ perspective: '1600px' }}
      aria-hidden="true"
    >
      <div
        className={`relative h-full w-1/2 border-r border-[#C9A35B]/55 bg-[#120E0D] ${
          phase === 'closing' ? 'door-close-left' : 'door-open-left'
        }`}
        style={{
          backgroundImage:
            'radial-gradient(ellipse at 100% 50%, rgba(138, 40, 58, 0.4) 0%, #120E0D 70%)',
          backfaceVisibility: 'hidden',
        }}
      >
        <div className="absolute inset-8 border border-[#C9A35B]/25" />
      </div>
      <div
        className={`relative h-full w-1/2 border-l border-[#C9A35B]/55 bg-[#120E0D] ${
          phase === 'closing' ? 'door-close-right' : 'door-open-right'
        }`}
        style={{
          backgroundImage:
            'radial-gradient(ellipse at 0% 50%, rgba(138, 40, 58, 0.4) 0%, #120E0D 70%)',
          backfaceVisibility: 'hidden',
        }}
      >
        <div className="absolute inset-8 border border-[#C9A35B]/25" />
      </div>

      {phase === 'closing' && label && (
        <div className="absolute inset-0 flex items-center justify-center">
          <p className="font-display text-3xl font-medium tracking-wide foil-text-gold">
            {label}
          </p>
        </div>
      )}
    </div>
  );
}
