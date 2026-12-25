import { ArrowRight, Sparkles } from 'lucide-react';
import { CARD_TEMPLATES } from '../data/catalog';
import type { CardData } from '../types/card';

interface ChatbotPanelProps {
  onOpenCardInStudio: (card: CardData) => void;
  onNotify: (msg: string, kind?: 'success' | 'error') => void;
  compactDrawer?: boolean;
}

export function ChatbotPanel({
  onOpenCardInStudio,
  compactDrawer = false,
}: ChatbotPanelProps) {
  return (
    <div
      className={
        compactDrawer
          ? 'flex h-full flex-col items-center justify-center p-8 text-center'
          : 'mx-auto flex min-h-[calc(100vh-14rem)] max-w-4xl flex-col items-center justify-center px-6 py-20 text-center lg:px-10'
      }
    >
      <div className="w-full max-w-lg rounded-lg border border-[#E2DBD2] bg-white px-8 py-12 shadow-sm sm:px-12 sm:py-16 dark:border-[#2C2825] dark:bg-[#171514]">
        <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-full border border-[#E5D7C6] bg-[#FAF4EC] text-[#8A283A] dark:border-[#3A2D26] dark:bg-[#23191B] dark:text-[#E28394]">
          <Sparkles className="h-6 w-6" />
        </div>

        <p className="mb-3 text-xs font-medium tracking-[0.18em] text-[#8A283A] uppercase dark:text-[#D67385]">
          AI Design Concierge
        </p>

        <h1
          className={`font-display font-medium tracking-tight text-[#171514] dark:text-[#F5F1EC] ${
            compactDrawer ? 'text-3xl leading-tight' : 'text-4xl leading-tight sm:text-5xl'
          }`}
        >
          Coming soon to create your ideas
        </h1>

        <div
          className="mx-auto my-6 flex items-center justify-center gap-2"
          aria-hidden="true"
        >
          <span className="h-px w-10 bg-[#D8C7B2] dark:bg-[#3A312B]" />
          <span className="h-1.5 w-1.5 rotate-45 bg-[#8A283A] dark:bg-[#D67385]" />
          <span className="h-px w-10 bg-[#D8C7B2] dark:bg-[#3A312B]" />
        </div>

        <p className="mx-auto max-w-sm text-sm leading-relaxed text-[#5C554F] dark:text-[#ABA49C]">
          Our personal AI card designer is on its way to turn your stories, occasions, and
          favorite places into bespoke stationery. Until then, explore our curated studio
          templates.
        </p>

        <button
          type="button"
          onClick={() => onOpenCardInStudio({ ...CARD_TEMPLATES[0] })}
          className="mt-8 inline-flex cursor-pointer items-center justify-center gap-2 rounded-md bg-[#8A283A] px-6 py-3 text-sm font-medium text-[#FDFBF9] transition-colors hover:bg-[#701F2E] dark:bg-[#C95C71] dark:text-[#120B0C] dark:hover:bg-[#D97285]"
        >
          Open Card Studio
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
