import { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { CARD_TEMPLATES, OCCASION_CATEGORIES, STYLE_TAGS } from '../data/catalog';
import type { CardData, CardStyleTag, OccasionCategory } from '../types/card';
import { CardPreview } from './CardPreview';

interface GalleryPageProps {
  onSelectTemplate: (template: CardData) => void;
  onOpenChatbot: () => void;
}

const PAGE_SIZE = 24;

export function GalleryPage({ onSelectTemplate, onOpenChatbot }: GalleryPageProps) {
  const [occasion, setOccasion] = useState<OccasionCategory>('All');
  const [styleTag, setStyleTag] = useState<CardStyleTag>('All Styles');
  const [query, setQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CARD_TEMPLATES.filter((c) => {
      if (occasion !== 'All' && c.occasion !== occasion) return false;
      if (styleTag !== 'All Styles' && c.styleTag !== styleTag) return false;
      if (q) {
        const hay = `${c.title} ${c.occasion} ${c.styleTag ?? ''} ${c.headline} ${c.eyebrow}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [occasion, styleTag, query]);

  const displayed = filtered.slice(0, visibleCount);

  return (
    <main className="mx-auto max-w-7xl px-6 py-12 lg:px-10 lg:py-16">
      <div className="flex flex-col justify-between gap-6 border-b border-[#E5DFD7] pb-8 md:flex-row md:items-end dark:border-[#262321]">
        <div>
          <p className="mb-2 text-xs font-medium tracking-[0.16em] text-[#8A283A] uppercase dark:text-[#D67385]">
            Complete Collection · <span className="tabular-nums">{CARD_TEMPLATES.length}</span> Unique Designs
          </p>
          <h1 className="font-display text-4xl font-medium tracking-tight text-[#171514] sm:text-5xl dark:text-[#F5F1EC]">
            Eye-catching cards for every celebration
          </h1>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7D756D]" />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
              placeholder="Search styles, occasions..."
              aria-label="Search card designs"
              className="w-full rounded-md border border-[#DCD5CC] bg-white py-2.5 pl-9 pr-8 text-sm text-[#171514] placeholder:text-[#968F88] focus:border-[#8A283A] focus:outline-none sm:w-64 dark:border-[#322D2A] dark:bg-[#171514] dark:text-[#F3EFEA] dark:focus:border-[#D67385]"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer text-[#7D756D] hover:text-[#171514] dark:hover:text-[#F3EFEA]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={onOpenChatbot}
            className="shrink-0 cursor-pointer whitespace-nowrap rounded-md bg-[#8A283A] px-4 py-2.5 text-sm font-medium text-[#FDFBF9] transition-colors hover:bg-[#701F2E] dark:bg-[#C95C71] dark:text-[#120B0C] dark:hover:bg-[#D97285]"
          >
            Ask AI Designer
          </button>
        </div>
      </div>

      {/* Occasion Tabs */}
      <div className="mt-6 flex items-center gap-1.5 overflow-x-auto pb-2" role="tablist" aria-label="Filter by occasion">
        {OCCASION_CATEGORIES.map((cat) => {
          const active = occasion === cat;
          const count = cat === 'All' ? CARD_TEMPLATES.length : CARD_TEMPLATES.filter((c) => c.occasion === cat).length;
          return (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                setOccasion(cat);
                setVisibleCount(PAGE_SIZE);
              }}
              className={`shrink-0 cursor-pointer whitespace-nowrap rounded-md px-3.5 py-2 text-xs font-medium tabular-nums transition-colors ${
                active
                  ? 'bg-[#171514] text-[#F7F5F2] dark:bg-[#F3EFEA] dark:text-[#12100F]'
                  : 'border border-[#E2DBD2] bg-white text-[#524B46] hover:border-[#BDB3A7] dark:border-[#2C2826] dark:bg-[#171514] dark:text-[#B1AAA2]'
              }`}
            >
              {cat} ({count})
            </button>
          );
        })}
      </div>

      {/* Style Filter Row */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-4 border-b border-[#E5DFD7] pb-5 dark:border-[#262321]">
        <div className="flex flex-wrap items-center gap-1.5">
          {STYLE_TAGS.map((tag) => {
            const active = styleTag === tag;
            return (
              <button
                key={tag}
                type="button"
                onClick={() => {
                  setStyleTag(tag);
                  setVisibleCount(PAGE_SIZE);
                }}
                className={`cursor-pointer whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? 'bg-[#8A283A] text-white dark:bg-[#D67385] dark:text-[#120B0C]'
                    : 'bg-[#ECE7E0] text-[#4E4742] hover:bg-[#E1DAD0] dark:bg-[#1F1C1A] dark:text-[#B5AEA6] dark:hover:bg-[#2A2623]'
                }`}
              >
                {tag}
              </button>
            );
          })}
        </div>
        <p className="text-xs text-[#6B645D] tabular-nums dark:text-[#9D968E]">
          Showing {displayed.length} of {filtered.length} designs
        </p>
      </div>

      {/* Grid */}
      {displayed.length === 0 ? (
        <div className="my-16 rounded-lg border border-dashed border-[#D6CEC3] px-6 py-16 text-center dark:border-[#322D2A]">
          <p className="font-display text-2xl text-[#171514] dark:text-[#F3EFEA]">
            No matching designs found
          </p>
          <p className="mt-2 text-sm text-[#6B645D] dark:text-[#9D968E]">
            Try clearing filters or describe your exact idea to the AI Design Chatbot.
          </p>
          <button
            type="button"
            onClick={() => {
              setOccasion('All');
              setStyleTag('All Styles');
              setQuery('');
            }}
            className="mt-5 cursor-pointer rounded-md border border-[#DCD5CC] px-4 py-2 text-xs font-medium text-[#171514] hover:border-[#8A283A] dark:border-[#322D2A] dark:text-[#F3EFEA]"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="mt-10 grid gap-x-6 gap-y-11 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {displayed.map((card) => (
            <article key={card.id} className="group flex flex-col">
              <button
                type="button"
                onClick={() => onSelectTemplate(card)}
                className="cursor-pointer overflow-hidden rounded-md border border-[#DFD8CF] bg-[#EAE4DC] text-left shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8A283A] dark:border-[#2C2825] dark:bg-[#191715] dark:focus-visible:outline-[#D67385]"
              >
                <CardPreview card={card} compact />
              </button>
              <div className="mt-3.5 flex items-baseline justify-between gap-2">
                <div className="min-w-0">
                  <h2 className="truncate font-display text-xl font-medium text-[#171514] dark:text-[#F3EFEA]">
                    {card.title}
                  </h2>
                  <p className="mt-0.5 text-xs text-[#6B645D] dark:text-[#9C958D]">
                    {card.occasion}
                    {card.styleTag && (
                      <>
                        <span className="mx-1.5" aria-hidden="true">·</span>
                        {card.styleTag}
                      </>
                    )}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectTemplate(card)}
                  className="shrink-0 cursor-pointer whitespace-nowrap text-xs font-medium text-[#8A283A] hover:underline hover:underline-offset-4 dark:text-[#D67385]"
                >
                  Edit
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Load More / Show All */}
      {visibleCount < filtered.length && (
        <div className="mt-14 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
            className="cursor-pointer rounded-md bg-[#171514] px-6 py-3 text-sm font-medium text-[#F7F5F2] transition-colors hover:bg-[#322C28] dark:bg-[#F3EFEA] dark:text-[#12100F] dark:hover:bg-[#DED7CE]"
          >
            Load More Designs ({filtered.length - visibleCount} remaining)
          </button>
          <button
            type="button"
            onClick={() => setVisibleCount(filtered.length)}
            className="cursor-pointer rounded-md border border-[#DCD5CC] px-6 py-3 text-sm font-medium text-[#171514] transition-colors hover:bg-[#ECE7E0] dark:border-[#322D2A] dark:text-[#F3EFEA] dark:hover:bg-[#1E1B19]"
          >
            Show All {filtered.length}
          </button>
        </div>
      )}
    </main>
  );
}
