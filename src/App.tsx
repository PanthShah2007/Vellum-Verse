import { useCallback, useEffect, useState } from 'react';
import { MessageSquare, X } from 'lucide-react';
import { CardStudio } from './components/CardStudio';
import { ChatbotPanel } from './components/ChatbotPanel';
import { GalleryPage } from './components/GalleryPage';
import { Header } from './components/Header';
import { DoorTransition, INDEX_NAV_ITEMS, IndexDrawer } from './components/IndexDrawer';
import { GridFooter, InfoPage } from './components/InfoPages';
import { LandingPage } from './components/LandingPage';
import { LoadingCurtain } from './components/LoadingCurtain';
import { RitualsPage } from './components/RitualsPage';
import { VideoStudioPage } from './components/VideoStudioPage';
import { CARD_TEMPLATES } from './data/catalog';
import type { CardData, PageRoute, SavedCard } from './types/card';
import { decodeSharedCardFromHash } from './utils/exportCard';

const THEME_STORAGE_KEY = 'vellum-verse-theme';
const SAVED_CARDS_KEY = 'vellum-verse-saved-cards';

function loadInitialTheme(): 'light' | 'dark' {
  try {
    const stored = localStorage.getItem(THEME_STORAGE_KEY);
    if (stored === 'dark' || stored === 'light') return stored;
  } catch {
    // ignore storage errors
  }
  return 'dark';
}

function loadSavedCards(): SavedCard[] {
  try {
    const raw = localStorage.getItem(SAVED_CARDS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [showIntro, setShowIntro] = useState(true);
  const [theme, setTheme] = useState<'light' | 'dark'>(loadInitialTheme);
  const [activePage, setActivePage] = useState<PageRoute>('home');
  const [indexOpen, setIndexOpen] = useState(false);
  const [doorPhase, setDoorPhase] = useState<'idle' | 'closing' | 'opening'>('idle');
  const [doorLabel, setDoorLabel] = useState<string>('');
  const [chatDrawerOpen, setChatDrawerOpen] = useState(false);

  const [studioInitialTab, setStudioInitialTab] = useState<'ai' | 'content' | 'design' | 'saved'>('ai');
  const [currentCard, setCurrentCard] = useState<CardData>(() => ({ ...CARD_TEMPLATES[0] }));
  const [savedCards, setSavedCards] = useState<SavedCard[]>(loadSavedCards);
  const [isSharedPreview, setIsSharedPreview] = useState(false);
  const [toast, setToast] = useState<{ message: string; kind: 'success' | 'error' } | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  useEffect(() => {
    const shared = decodeSharedCardFromHash();
    if (shared) {
      setCurrentCard(shared);
      setActivePage('studio');
      setStudioInitialTab('content');
      setIsSharedPreview(true);
      setShowIntro(false);
    }
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const notify = (message: string, kind: 'success' | 'error' = 'success') => {
    setToast({ message, kind });
  };

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  /** Dramatic 3D door-opening / page-turn navigation across pages */
  const navigateWithDoor = useCallback(
    (page: PageRoute, opts?: { card?: CardData; tab?: 'ai' | 'content' | 'design' }) => {
      setIndexOpen(false);
      setChatDrawerOpen(false);

      const label = INDEX_NAV_ITEMS.find((i) => i.id === page)?.title || 'Vellum & Verse';
      setDoorLabel(label);
      setDoorPhase('closing');

      window.setTimeout(() => {
        if (opts?.card) setCurrentCard({ ...opts.card });
        if (opts?.tab) setStudioInitialTab(opts.tab);
        if (page === 'studio' && opts?.card) setIsSharedPreview(false);
        setActivePage(page);
        window.scrollTo({ top: 0 });
        setDoorPhase('opening');
        window.setTimeout(() => {
          setDoorPhase('idle');
        }, 900);
      }, 360);
    },
    []
  );

  const persistSaved = (next: SavedCard[]) => {
    setSavedCards(next);
    try {
      localStorage.setItem(SAVED_CARDS_KEY, JSON.stringify(next));
    } catch {
      notify('Browser storage is full. Try removing an older draft with a large photo.', 'error');
    }
  };

  const handleSaveCard = (card: CardData) => {
    const entry: SavedCard = {
      ...card,
      id: `draft-${Date.now()}`,
      savedAt: new Date().toISOString(),
    };
    persistSaved([entry, ...savedCards].slice(0, 24));
    notify(`Saved "${card.title || card.headline}" to drafts.`, 'success');
  };

  const handleDeleteSaved = (id: string) => {
    persistSaved(savedCards.filter((item) => item.id !== id));
    notify('Draft removed.', 'success');
  };

  const handleLoadSaved = (card: SavedCard) => {
    setCurrentCard({ ...card });
    notify(`Loaded "${card.title || card.headline}".`, 'success');
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F7F5F2] text-[#171514] transition-colors duration-200 dark:bg-[#0F0E0D] dark:text-[#F3EFEA]">
      {showIntro && <LoadingCurtain onComplete={() => setShowIntro(false)} />}

      <DoorTransition phase={doorPhase} label={doorLabel} />

      <IndexDrawer
        open={indexOpen}
        activePage={activePage}
        onClose={() => setIndexOpen(false)}
        onSelectPage={(page) => navigateWithDoor(page)}
      />

      <Header
        theme={theme}
        onToggleTheme={toggleTheme}
        activePage={activePage}
        onNavigatePage={(page) => navigateWithDoor(page)}
        onOpenIndex={() => setIndexOpen(true)}
      />

      <div className="flex-1">
        {activePage === 'home' && (
          <LandingPage
            theme={theme}
            onNavigatePage={(page) => navigateWithDoor(page)}
            onSelectTemplate={(tpl, openAi) =>
              navigateWithDoor('studio', { card: tpl, tab: openAi ? 'ai' : 'design' })
            }
          />
        )}

        {activePage === 'gallery' && (
          <GalleryPage
            onSelectTemplate={(tpl) =>
              navigateWithDoor('studio', { card: tpl, tab: 'content' })
            }
            onOpenChatbot={() => navigateWithDoor('chatbot')}
          />
        )}

        {activePage === 'videos' && <VideoStudioPage onNotify={notify} />}

        {activePage === 'rituals' && (
          <RitualsPage
            onCreateRitualCard={(card) =>
              navigateWithDoor('studio', { card, tab: 'content' })
            }
          />
        )}

        {activePage === 'chatbot' && (
          <ChatbotPanel
            onOpenCardInStudio={(card) =>
              navigateWithDoor('studio', { card, tab: 'content' })
            }
            onNotify={notify}
          />
        )}

        {activePage === 'studio' && (
          <CardStudio
            key={`${studioInitialTab}-${currentCard.id}`}
            card={currentCard}
            initialTab={studioInitialTab}
            savedCards={savedCards}
            isSharedPreview={isSharedPreview}
            onDismissSharedBanner={() => setIsSharedPreview(false)}
            onChangeCard={setCurrentCard}
            onSaveCard={handleSaveCard}
            onDeleteSaved={handleDeleteSaved}
            onLoadSaved={handleLoadSaved}
            onNotify={notify}
          />
        )}

        {(activePage === 'guides' ||
          activePage === 'about' ||
          activePage === 'privacy' ||
          activePage === 'terms') && (
          <InfoPage page={activePage} onNavigatePage={(p) => navigateWithDoor(p)} />
        )}
      </div>

      <GridFooter onNavigatePage={(page) => navigateWithDoor(page)} />

      {/* Floating AI Design Chatbot Launcher (hidden on chatbot page) */}
      {activePage !== 'chatbot' && !chatDrawerOpen && (
        <button
          type="button"
          onClick={() => setChatDrawerOpen(true)}
          aria-label="Open AI Design Chatbot"
          className="fixed bottom-6 right-6 z-40 inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#8A283A] px-5 py-3 text-xs font-medium text-[#FDFBF9] shadow-xl transition-transform hover:scale-[1.03] hover:bg-[#701F2E] dark:bg-[#C95C71] dark:text-[#120B0C] dark:hover:bg-[#D97285]"
        >
          <MessageSquare className="h-4 w-4" />
          <span>AI Card Concierge</span>
        </button>
      )}

      {/* Quick AI Chatbot Side Drawer */}
      {chatDrawerOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label="AI Design Chatbot"
        >
          <div className="flex h-full w-full max-w-md flex-col border-l border-[#DDD6CD] bg-[#FAF8F5] shadow-2xl dark:border-[#2C2825] dark:bg-[#131211]">
            <div className="flex items-center justify-between border-b border-[#E5DFD7] px-5 py-4 dark:border-[#262321]">
              <div>
                <p className="font-display text-xl font-medium text-[#171514] dark:text-[#F3EFEA]">
                  AI Card Concierge
                </p>
                <p className="text-xs text-[#6B645D] dark:text-[#9D968E]">
                  Describe your idea to preview a custom design
                </p>
              </div>
              <button
                type="button"
                onClick={() => setChatDrawerOpen(false)}
                aria-label="Close chat drawer"
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-md border border-[#DCD5CC] text-[#2A2522] hover:bg-[#ECE7E0] dark:border-[#322D2A] dark:text-[#F3EFEA] dark:hover:bg-[#1F1C1A]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 overflow-hidden">
              <ChatbotPanel
                compactDrawer
                onOpenCardInStudio={(card) =>
                  navigateWithDoor('studio', { card, tab: 'content' })
                }
                onNotify={notify}
              />
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-6 left-1/2 z-[110] -translate-x-1/2 rounded-md border px-5 py-2.5 text-xs font-medium shadow-lg transition-all ${
            toast.kind === 'error'
              ? 'border-[#C87D85] bg-[#FDF1F2] text-[#7A1E28] dark:border-[#6F3339] dark:bg-[#2B1518] dark:text-[#F2C0C6]'
              : 'border-[#D5CEC4] bg-[#171514] text-[#F7F5F2] dark:border-[#3A3531] dark:bg-[#F3EFEA] dark:text-[#141211]'
          }`}
        >
          {toast.message}
        </div>
      )}
    </div>
  );
}
