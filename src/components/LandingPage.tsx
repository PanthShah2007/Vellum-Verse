import { useState } from 'react';
import {
  ArrowRight,
  Check,
  Copy,
  Github,
  Linkedin,
  Mail,
  MessageSquare,
} from 'lucide-react';
import {
  AI_SHOWCASE_PRESETS,
  CARD_TEMPLATES,
  HERO_IMAGE,
  OCCASION_CATEGORIES,
} from '../data/catalog';
import {
  CREATOR_INFO,
  type CardData,
  type OccasionCategory,
  type PageRoute,
} from '../types/card';
import { CardPreview } from './CardPreview';

interface LandingPageProps {
  theme: 'light' | 'dark';
  onNavigatePage: (page: PageRoute) => void;
  onSelectTemplate: (template: CardData, openAiTab?: boolean) => void;
}

export function LandingPage({
  theme,
  onNavigatePage,
  onSelectTemplate,
}: LandingPageProps) {
  const [selectedCategory, setSelectedCategory] = useState<OccasionCategory>('All');
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [heroImgError, setHeroImgError] = useState(false);

  const visibleTemplates = (
    selectedCategory === 'All'
      ? CARD_TEMPLATES
      : CARD_TEMPLATES.filter((t) => t.occasion === selectedCategory)
  ).slice(0, 12);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CREATOR_INFO.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2400);
    } catch {
      // ignore
    }
  };

  return (
    <main>
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-[#E5DFD7] dark:border-[#24201E]">
        <div
          className="pointer-events-none absolute inset-0 opacity-65 dark:opacity-40"
          style={{
            background:
              theme === 'dark'
                ? 'radial-gradient(ellipse at 18% 12%, rgba(138, 40, 58, 0.28), transparent 52%), radial-gradient(ellipse at 85% 80%, rgba(223, 182, 106, 0.14), transparent 48%)'
                : 'radial-gradient(ellipse at 18% 12%, rgba(138, 40, 58, 0.1), transparent 52%), radial-gradient(ellipse at 88% 85%, rgba(198, 161, 91, 0.16), transparent 48%)',
          }}
          aria-hidden="true"
        />

        <div className="relative mx-auto grid max-w-7xl items-stretch gap-12 px-6 py-16 lg:grid-cols-12 lg:gap-14 lg:px-10 lg:py-24">
          {/* Left Copy Column */}
          <div className="flex flex-col justify-center lg:col-span-5">
            <p className="mb-4 text-xs font-medium tracking-[0.16em] text-[#8A283A] uppercase dark:text-[#DFB66A]">
              108 Card Styles · 58 World Backgrounds · 32 Video Invites
            </p>
            <h1
              className="font-display text-[clamp(2.6rem,4.5vw,4.2rem)] font-medium leading-[1.05] tracking-[-0.02em] text-[#171514] dark:text-[#F5F1EC]"
              style={{ textWrap: 'balance' }}
            >
              Timeless cards for every moment that matters
            </h1>
            <p className="mt-6 max-w-[46ch] text-base leading-relaxed text-[#5A534E] dark:text-[#B5AEA6]">
              Discover destination wedding cards with bride &amp; groom portraits, Taj Mahal,
              Santorini, Paris, Banff, Kyoto cherry blossoms, Maldives, Sahara starlight, and
              waterfalls—paired with 32 animated video invitations, 22 regional rituals, and an
              AI Design Chatbot.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={() => onNavigatePage('gallery')}
                className="inline-flex shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-md bg-[#8A283A] px-5 py-3 text-sm font-medium text-[#FDFBF9] transition-colors hover:bg-[#701F2E] dark:bg-[#C95C71] dark:text-[#120B0C] dark:hover:bg-[#D97285]"
              >
                Explore 108 Designs
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigatePage('videos')}
                className="inline-flex shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-md border border-[#8A283A] bg-transparent px-5 py-3 text-sm font-medium text-[#8A283A] transition-colors hover:bg-[#8A283A] hover:text-white dark:border-[#DFB66A] dark:text-[#DFB66A] dark:hover:bg-[#DFB66A] dark:hover:text-[#12100F]"
              >
                32 Video Invitations
              </button>
              <button
                type="button"
                onClick={() => onNavigatePage('chatbot')}
                className="inline-flex shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-md border border-[#DCD5CC] bg-white px-4 py-3 text-sm font-medium text-[#171514] transition-colors hover:border-[#8A283A] hover:text-[#8A283A] dark:border-[#322D2A] dark:bg-[#191715] dark:text-[#F3EFEA] dark:hover:border-[#DFB66A] dark:hover:text-[#DFB66A]"
              >
                <MessageSquare className="h-4 w-4" />
                AI Chatbot
              </button>
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-x-2.5 gap-y-1 border-t border-[#E5DFD7] pt-6 text-xs text-[#6B645D] dark:border-[#292523] dark:text-[#9D968E]">
              <span>Designed &amp; built by</span>
              <button
                type="button"
                onClick={() => onNavigatePage('about')}
                className="cursor-pointer font-medium text-[#171514] underline decoration-[#CFC7BD] underline-offset-4 hover:text-[#8A283A] dark:text-[#F3EFEA] dark:hover:text-[#DFB66A]"
              >
                {CREATOR_INFO.name}
              </button>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => onNavigatePage('rituals')}
                className="cursor-pointer hover:text-[#8A283A] hover:underline hover:underline-offset-4 dark:hover:text-[#DFB66A]"
              >
                22 Regional Rituals
              </button>
              <span aria-hidden="true">·</span>
              <span>PNG Export</span>
            </div>
          </div>

          {/* Right Hero Visual */}
          <div className="lg:col-span-7">
            <div className="relative h-full min-h-[340px] overflow-hidden rounded-lg border border-[#E2DBD2] bg-[#EAE3D9] shadow-lg dark:border-[#2D2825] dark:bg-[#1A1816]">
              {!heroImgError ? (
                <img
                  src={HERO_IMAGE}
                  alt="Handmade cotton wedding and occasion invitation suite flat-lay with pressed botanicals and burgundy wax seal"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgError(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#F2ECE3] to-[#E2D6C7] p-12 text-center dark:from-[#1D1917] dark:to-[#12100F]">
                  <p className="font-display text-3xl italic text-[#6B645D] dark:text-[#B5AEA6]">
                    Vellum &amp; Verse Stationery Collection
                  </p>
                </div>
              )}
              <div
                className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/65 via-black/25 to-transparent"
                aria-hidden="true"
              />
              <div className="absolute inset-x-6 bottom-5 flex items-end justify-between gap-4 text-[#FAF6F1]">
                <p className="text-xs font-medium tracking-wide opacity-95">
                  Wedding Suites · Apology Notes · Gala Invitations · Festivals
                </p>
                <span className="font-display hidden text-sm italic opacity-90 sm:inline">
                  Open the 3-line Index for every chapter
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Curated Showcase Strip (12 Featured of 108) */}
      <section className="py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="flex flex-col justify-between gap-6 border-b border-[#E5DFD7] pb-8 md:flex-row md:items-end dark:border-[#262321]">
            <div>
              <p className="mb-2 text-xs font-medium tracking-[0.16em] text-[#8A283A] uppercase dark:text-[#DFB66A]">
                Featured Gallery · <span className="tabular-nums">{CARD_TEMPLATES.length}</span> Total Designs
              </p>
              <h2
                className="font-display text-3xl font-medium tracking-tight text-[#171514] sm:text-4xl dark:text-[#F5F1EC]"
                style={{ textWrap: 'balance' }}
              >
                Ornate foil, arches &amp; fine-art palettes
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigatePage('gallery')}
              className="inline-flex shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap text-sm font-medium text-[#8A283A] underline underline-offset-8 hover:opacity-80 dark:text-[#DFB66A]"
            >
              Browse All {CARD_TEMPLATES.length} Designs
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          {/* Filter Tabs */}
          <div
            className="mt-7 flex items-center gap-1.5 overflow-x-auto pb-2"
            role="tablist"
            aria-label="Filter featured cards"
          >
            {OCCASION_CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(category)}
                  className={`shrink-0 cursor-pointer whitespace-nowrap rounded-md px-4 py-2 text-xs font-medium transition-colors ${
                    active
                      ? 'bg-[#171514] text-[#F7F5F2] dark:bg-[#F3EFEA] dark:text-[#12100F]'
                      : 'border border-[#E2DBD2] bg-white text-[#524B46] hover:border-[#C5BCB1] dark:border-[#2C2826] dark:bg-[#171514] dark:text-[#B1AAA2]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          <div className="mt-10 grid gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {visibleTemplates.map((template) => (
              <article key={template.id} className="group flex flex-col">
                <button
                  type="button"
                  onClick={() => onSelectTemplate(template, false)}
                  className="cursor-pointer overflow-hidden rounded-md border border-[#E2DBD2] bg-[#ECE7E0] text-left shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl dark:border-[#2B2724] dark:bg-[#191715]"
                >
                  <CardPreview card={template} compact />
                </button>

                <div className="mt-4 flex items-baseline justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="truncate font-display text-xl font-medium text-[#171514] dark:text-[#F3EFEA]">
                      {template.title}
                    </h3>
                    <p className="mt-0.5 text-xs text-[#6B645D] dark:text-[#9C958D]">
                      {template.occasion}
                      {template.styleTag && (
                        <>
                          <span className="mx-1.5" aria-hidden="true">·</span>
                          {template.styleTag}
                        </>
                      )}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectTemplate(template, false)}
                    className="shrink-0 cursor-pointer whitespace-nowrap text-xs font-medium text-[#8A283A] hover:underline hover:underline-offset-4 dark:text-[#DFB66A]"
                  >
                    Customize
                  </button>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-12 text-center">
            <button
              type="button"
              onClick={() => onNavigatePage('gallery')}
              className="cursor-pointer rounded-md bg-[#171514] px-7 py-3 text-sm font-medium text-[#F7F5F2] transition-colors hover:bg-[#332C28] dark:bg-[#F3EFEA] dark:text-[#12100F] dark:hover:bg-[#E1DBD2]"
            >
              View All {CARD_TEMPLATES.length} Card Styles
            </button>
          </div>
        </div>
      </section>

      {/* Regional Wedding Rituals Feature Band */}
      <section className="border-y border-[#E5DFD7] bg-[#F1EDE8] py-20 lg:py-24 dark:border-[#24201E] dark:bg-[#141312]">
        <div className="mx-auto grid max-w-7xl gap-12 px-6 lg:grid-cols-12 lg:items-center lg:px-10">
          <div className="lg:col-span-6">
            <p className="mb-2 text-xs font-medium tracking-[0.16em] text-[#8A283A] uppercase dark:text-[#DFB66A]">
              Cultural Wedding Guides
            </p>
            <h2
              className="font-display text-3xl font-medium tracking-tight text-[#171514] sm:text-4xl dark:text-[#F5F1EC]"
              style={{ textWrap: 'balance' }}
            >
              Rituals tailored to every Indian state &amp; global destination
            </h2>
            <p className="mt-4 max-w-[50ch] text-sm leading-relaxed text-[#5C554F] dark:text-[#ABA49C]">
              Select Gujarat, Maharashtra, Punjab, Rajasthan, Tamil Nadu, Kerala, West Bengal,
              Uttar Pradesh, Karnataka, Telangana &amp; Andhra, Kashmir, Assam—or international
              celebrations across Italy, Japan, the USA, UK, Greece, Mexico, France, South
              Korea, Nigeria, and Lebanon.
            </p>
            <button
              type="button"
              onClick={() => onNavigatePage('rituals')}
              className="mt-8 inline-flex cursor-pointer items-center gap-2 rounded-md bg-[#8A283A] px-6 py-3 text-sm font-medium text-white hover:bg-[#701F2E] dark:bg-[#C95C71] dark:text-[#120B0C]"
            >
              Open Wedding Rituals Explorer
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:col-span-6">
            {['Gujarat', 'Punjab', 'Rajasthan', 'Maharashtra', 'Tamil Nadu', 'West Bengal', 'Italy', 'Japan', 'Greece'].map((place) => (
              <button
                key={place}
                type="button"
                onClick={() => onNavigatePage('rituals')}
                className="cursor-pointer rounded-md border border-[#DDD6CD] bg-white px-4 py-4 text-left transition-colors hover:border-[#8A283A] dark:border-[#2C2825] dark:bg-[#191715] dark:hover:border-[#DFB66A]"
              >
                <p className="font-display text-xl font-medium text-[#171514] dark:text-[#F3EFEA]">
                  {place}
                </p>
                <p className="mt-1 text-xs text-[#6B645D] dark:text-[#9D968E]">View rituals</p>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* AI Concierge Preview */}
      <section className="py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-4">
              <p className="mb-2 text-xs font-medium tracking-[0.16em] text-[#8A283A] uppercase dark:text-[#DFB66A]">
                AI Design Chatbot
              </p>
              <h2 className="font-display text-3xl font-medium tracking-tight text-[#171514] sm:text-4xl dark:text-[#F5F1EC]">
                Describe your idea. Watch it take shape.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#5C554F] dark:text-[#ABA49C]">
                Simply chat about your celebration, preferred colors, or regional rituals. Our
                AI Design Concierge immediately crafts a visual preview card with custom wording
                you can tweak or download.
              </p>
              <button
                type="button"
                onClick={() => onNavigatePage('chatbot')}
                className="mt-8 inline-flex cursor-pointer items-center gap-2 rounded-md border border-[#8A283A] px-5 py-2.5 text-sm font-medium text-[#8A283A] hover:bg-[#8A283A] hover:text-white dark:border-[#DFB66A] dark:text-[#DFB66A] dark:hover:bg-[#DFB66A] dark:hover:text-[#12100F]"
              >
                Start AI Design Chat
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:col-span-8">
              {AI_SHOWCASE_PRESETS.map((preset) => {
                const tpl = CARD_TEMPLATES.find((t) => t.id === preset.templateId) || CARD_TEMPLATES[0];
                return (
                  <button
                    key={preset.headline}
                    type="button"
                    onClick={() => onSelectTemplate(tpl, true)}
                    className="group flex cursor-pointer flex-col justify-between rounded-md border border-[#E2DBD2] bg-white p-6 text-left transition-colors hover:border-[#8A283A] dark:border-[#2A2624] dark:bg-[#171514] dark:hover:border-[#DFB66A]"
                  >
                    <div>
                      <p className="text-xs text-[#6B645D] dark:text-[#9D968E]">
                        {preset.occasion} · {preset.tone}
                      </p>
                      <h3 className="mt-2 font-display text-2xl font-medium text-[#171514] dark:text-[#F3EFEA]">
                        {preset.headline}
                      </h3>
                      <p className="mt-2 font-display text-lg italic leading-snug text-[#4E4742] dark:text-[#C5BEB6]">
                        {preset.excerpt}
                      </p>
                    </div>
                    <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-medium text-[#8A283A] dark:text-[#DFB66A]">
                      Open in Studio
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Creator Card (Panth Shah) */}
      <section className="border-t border-[#E5DFD7] bg-[#F6F3EF] py-16 dark:border-[#24201E] dark:bg-[#131211]">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="grid gap-8 rounded-lg border border-[#DDD6CD] bg-white p-8 md:grid-cols-12 md:items-center md:p-10 dark:border-[#2B2724] dark:bg-[#181615]">
            <div className="flex items-center gap-5 md:col-span-6">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[#8A283A] font-display text-2xl font-medium text-[#FCF8F3] dark:bg-[#C95C71] dark:text-[#120B0C]">
                PS
              </div>
              <div>
                <p className="text-xs font-medium tracking-[0.15em] text-[#8A283A] uppercase dark:text-[#DFB66A]">
                  Creator
                </p>
                <h2 className="font-display text-3xl font-medium text-[#171514] dark:text-[#F3EFEA]">
                  {CREATOR_INFO.name}
                </h2>
                <p className="mt-0.5 text-xs text-[#6B645D] dark:text-[#9D968E]">
                  {CREATOR_INFO.email}
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="ml-2 inline-flex cursor-pointer items-center gap-1 font-medium text-[#8A283A] hover:underline dark:text-[#DFB66A]"
                  >
                    {copiedEmail ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                    {copiedEmail ? 'Copied' : 'Copy'}
                  </button>
                </p>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-3 md:col-span-6">
              <a
                href={CREATOR_INFO.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-md border border-[#DCD5CC] px-4 py-2.5 text-sm font-medium text-[#171514] hover:border-[#8A283A] hover:text-[#8A283A] dark:border-[#322D2A] dark:text-[#F3EFEA] dark:hover:border-[#DFB66A] dark:hover:text-[#DFB66A]"
              >
                <Linkedin className="h-4 w-4" /> LinkedIn
              </a>
              <a
                href={CREATOR_INFO.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-md border border-[#DCD5CC] px-4 py-2.5 text-sm font-medium text-[#171514] hover:border-[#8A283A] hover:text-[#8A283A] dark:border-[#322D2A] dark:text-[#F3EFEA] dark:hover:border-[#DFB66A] dark:hover:text-[#DFB66A]"
              >
                <Github className="h-4 w-4" /> GitHub
              </a>
              <a
                href={`mailto:${CREATOR_INFO.email}`}
                className="inline-flex items-center justify-center gap-2 rounded-md bg-[#8A283A] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#701F2E] dark:bg-[#C95C71] dark:text-[#120B0C]"
              >
                <Mail className="h-4 w-4" /> Email
              </a>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
