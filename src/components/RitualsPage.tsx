import { useState } from 'react';
import { ArrowRight, Globe2, MapPin } from 'lucide-react';
import { getBackgroundById } from '../data/catalog';
import { WEDDING_RITUAL_SETS } from '../data/rituals';
import type { CardData, WeddingRitual } from '../types/card';

interface RitualsPageProps {
  onCreateRitualCard: (card: CardData) => void;
}

export function RitualsPage({ onCreateRitualCard }: RitualsPageProps) {
  const [region, setRegion] = useState<'India' | 'International'>('India');
  const regionSets = WEDDING_RITUAL_SETS.filter((r) => r.region === region);
  const [selectedId, setSelectedId] = useState<string>(regionSets[0].id);

  const activeSet =
    regionSets.find((s) => s.id === selectedId) || regionSets[0];

  const handleSwitchRegion = (next: 'India' | 'International') => {
    setRegion(next);
    const first = WEDDING_RITUAL_SETS.find((s) => s.region === next);
    if (first) setSelectedId(first.id);
  };

  const handleCreateCard = (ritual: WeddingRitual) => {
    const bg = getBackgroundById(ritual.suggestedBgId);
    const card: CardData = {
      id: `ritual-${activeSet.id}-${ritual.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
      title: `${activeSet.name} — ${ritual.name}`,
      occasion: 'Wedding',
      styleTag: region === 'India' ? 'Traditional' : 'Royal',
      backgroundId: bg.id,
      scrimOpacity: bg.defaultScrim,
      inkColor: bg.defaultInk,
      accentColor: bg.defaultAccent,
      foilEffect: ritual.suggestedFoil || 'none',
      frame: ritual.suggestedFrame,
      fontStyle: 'editorial',
      aspectRatio: 'portrait',
      align: 'center',
      eyebrow: `${activeSet.name} · ${ritual.cardEyebrow}`,
      headline: ritual.name,
      recipient: '',
      message: ritual.cardMessage,
      signOff: 'With warmth & blessings,',
      sender: 'The Bride & Groom Families',
      dateText: 'Saturday, 14 November 2026',
      timeText: ritual.timing,
      venueText: 'Heritage Courtyard Pavilion',
      rsvpText: 'Kindly RSVP by 20 October',
      showSeal: true,
      sealText: activeSet.name.slice(0, 2).toUpperCase(),
      textScale: 0.96,
    };
    onCreateRitualCard(card);
  };

  return (
    <main className="mx-auto max-w-7xl px-6 py-12 lg:px-10 lg:py-16">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-6 border-b border-[#E5DFD7] pb-8 md:flex-row md:items-end dark:border-[#262321]">
        <div>
          <p className="mb-2 text-xs font-medium tracking-[0.16em] text-[#8A283A] uppercase dark:text-[#D67385]">
            Cultural Ceremony Guide
          </p>
          <h1
            className="font-display text-4xl font-medium tracking-tight text-[#171514] sm:text-5xl dark:text-[#F5F1EC]"
            style={{ textWrap: 'balance' }}
          >
            Wedding rituals by state &amp; country
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#5C554F] dark:text-[#ABA49C]">
            Select any Indian state or international destination to explore traditional ceremony
            rituals in order—and create a custom invitation card styled specifically for each
            moment.
          </p>
        </div>

        {/* Region Segmented Switch */}
        <div className="flex shrink-0 items-center gap-1 rounded-md bg-[#ECE7E0] p-1 dark:bg-[#1D1B19]">
          <button
            type="button"
            onClick={() => handleSwitchRegion('India')}
            className={`inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded px-4 py-2 text-xs font-medium transition-colors ${
              region === 'India'
                ? 'bg-white text-[#171514] shadow-xs dark:bg-[#322D2A] dark:text-[#F3EFEA]'
                : 'text-[#5C554F] hover:text-[#171514] dark:text-[#A59E96]'
            }`}
          >
            <MapPin className="h-3.5 w-3.5" />
            Indian States (12)
          </button>
          <button
            type="button"
            onClick={() => handleSwitchRegion('International')}
            className={`inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded px-4 py-2 text-xs font-medium transition-colors ${
              region === 'International'
                ? 'bg-white text-[#171514] shadow-xs dark:bg-[#322D2A] dark:text-[#F3EFEA]'
                : 'text-[#5C554F] hover:text-[#171514] dark:text-[#A59E96]'
            }`}
          >
            <Globe2 className="h-3.5 w-3.5" />
            International (10)
          </button>
        </div>
      </div>

      {/* State / Country Selector */}
      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        <aside className="lg:col-span-4">
          <p className="mb-3 text-xs font-medium text-[#6B645D] dark:text-[#9D968E]">
            Choose {region === 'India' ? 'a state' : 'a country'}
          </p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-1">
            {regionSets.map((set) => {
              const active = set.id === activeSet.id;
              return (
                <button
                  key={set.id}
                  type="button"
                  onClick={() => setSelectedId(set.id)}
                  className={`flex cursor-pointer items-center justify-between gap-3 rounded-md border px-4 py-3 text-left transition-colors ${
                    active
                      ? 'border-[#8A283A] bg-[#8A283A] text-[#FDFBF9] dark:border-[#C95C71] dark:bg-[#C95C71] dark:text-[#120B0C]'
                      : 'border-[#E2DBD2] bg-white text-[#231E1B] hover:border-[#BEB4A8] dark:border-[#2C2825] dark:bg-[#171514] dark:text-[#EAE4DC] dark:hover:border-[#49423D]'
                  }`}
                >
                  <span className="truncate text-sm font-medium">{set.name}</span>
                  <span
                    className={`shrink-0 text-xs tabular-nums ${
                      active ? 'opacity-85' : 'text-[#7B736B] dark:text-[#968E86]'
                    }`}
                  >
                    {set.rituals.length}
                  </span>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Active Rituals Timeline */}
        <section className="lg:col-span-8">
          <div
            className="rounded-lg border border-[#E2DBD2] bg-white p-7 sm:p-9 dark:border-[#2B2724] dark:bg-[#171514]"
          >
            <div className="border-b border-[#E5DFD7] pb-6 dark:border-[#282421]">
              <p className="text-xs font-medium tracking-[0.15em] text-[#8A283A] uppercase dark:text-[#D67385]">
                {activeSet.region} Wedding Traditions
              </p>
              <h2 className="mt-1 font-display text-4xl font-medium text-[#171514] dark:text-[#F5F1EC]">
                {activeSet.name}
              </h2>
              <p className="mt-2 text-sm text-[#615B56] dark:text-[#A59E96]">
                {activeSet.subtitle}
              </p>
            </div>

            <div className="mt-6 divide-y divide-[#ECE6DE] dark:divide-[#262220]">
              {activeSet.rituals.map((ritual, idx) => (
                <article
                  key={ritual.name}
                  className="flex flex-col justify-between gap-5 py-6 sm:flex-row sm:items-start"
                >
                  <div className="flex gap-4">
                    <span className="font-display tabular-nums text-2xl font-medium text-[#8A283A] dark:text-[#D67385]">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <div>
                      <p className="text-xs text-[#6B645D] dark:text-[#9D968E]">
                        {ritual.timing}
                      </p>
                      <h3 className="mt-0.5 font-display text-2xl font-medium text-[#171514] dark:text-[#F3EFEA]">
                        {ritual.name}
                      </h3>
                      <p className="mt-2 max-w-[54ch] text-sm leading-relaxed text-[#57504A] dark:text-[#B5AEA6]">
                        {ritual.description}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCreateCard(ritual)}
                    className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 self-start whitespace-nowrap rounded-md border border-[#8A283A] px-4 py-2 text-xs font-medium text-[#8A283A] transition-colors hover:bg-[#8A283A] hover:text-white dark:border-[#D67385] dark:text-[#D67385] dark:hover:bg-[#C95C71] dark:hover:text-[#120B0C]"
                  >
                    Create Ritual Card
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </article>
              ))}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
