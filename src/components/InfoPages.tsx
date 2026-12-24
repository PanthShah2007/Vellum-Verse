import { Check, Copy, Github, Linkedin, Mail } from 'lucide-react';
import { useState } from 'react';
import { CREATOR_INFO, type PageRoute } from '../types/card';

interface GridFooterProps {
  onNavigatePage: (page: PageRoute) => void;
}

export function GridFooter({ onNavigatePage }: GridFooterProps) {
  return (
    <footer className="footer-grid-bg border-t border-[#DFD8CF] bg-[#F1EDE8] text-[#171514] transition-colors dark:border-[#1E2326] dark:bg-[#0B0D0F] dark:text-[#F3EFEA]">
      <div className="mx-auto max-w-7xl px-6 py-12 text-center lg:px-10">
        <p className="text-sm font-medium text-[#5A534E] dark:text-[#98A4AE]">
          © 2026 {CREATOR_INFO.brand}. All rights reserved.
        </p>

        <nav
          aria-label="Footer"
          className="mt-6 flex flex-wrap items-center justify-center gap-x-9 gap-y-3 text-sm font-medium"
        >
          {(
            [
              { id: 'guides', label: 'Guides' },
              { id: 'about', label: 'About Us' },
              { id: 'privacy', label: 'Privacy Policy' },
              { id: 'terms', label: 'Terms of Service' },
            ] as { id: PageRoute; label: string }[]
          ).map((link) => (
            <button
              key={link.id}
              type="button"
              onClick={() => onNavigatePage(link.id)}
              className="cursor-pointer whitespace-nowrap text-[#0F766E] transition-colors hover:text-[#115E59] hover:underline hover:underline-offset-4 dark:text-[#3CD2B8] dark:hover:text-[#7CE7D4]"
            >
              {link.label}
            </button>
          ))}
        </nav>

        <p className="mt-6 text-xs text-[#6B645D] dark:text-[#6E7A84]">
          Crafted by {CREATOR_INFO.name} ·{' '}
          <a
            href={`mailto:${CREATOR_INFO.email}`}
            className="hover:underline hover:underline-offset-4"
          >
            {CREATOR_INFO.email}
          </a>
        </p>
      </div>
    </footer>
  );
}

interface InfoPageProps {
  page: 'guides' | 'about' | 'privacy' | 'terms';
  onNavigatePage: (page: PageRoute) => void;
}

export function InfoPage({ page, onNavigatePage }: InfoPageProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CREATOR_INFO.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // ignore
    }
  };

  if (page === 'guides') {
    return (
      <main className="mx-auto max-w-4xl px-6 py-14 lg:px-10 lg:py-20">
        <p className="mb-2 text-xs font-medium tracking-[0.16em] text-[#8A283A] uppercase dark:text-[#D67385]">
          Editorial Handbook
        </p>
        <h1 className="font-display text-4xl font-medium text-[#171514] sm:text-5xl dark:text-[#F5F1EC]">
          Stationery &amp; Wording Guides
        </h1>
        <p className="mt-4 text-base leading-relaxed text-[#5C554F] dark:text-[#ABA49C]">
          Practical notes on crafting heartfelt apologies, honoring regional wedding etiquette,
          and printing crisp digital invitations.
        </p>

        <div className="mt-12 space-y-10 divide-y divide-[#E5DFD7] dark:divide-[#262321]">
          {[
            {
              title: '01. Wedding Suite Etiquette Across Regions',
              body: 'Include the host families cleanly at the top, followed by the exact ceremony name (e.g., Hast Melap, Anand Karaj, Muhurtham, Nikah, or Rehearsal Dinner), date, time, venue, dress note, and RSVP deadline. Use our Wedding Rituals page to auto-fill authentic regional wording.',
            },
            {
              title: '02. Writing a Sincere Sorry Card',
              body: 'An honest apology avoids defensive phrasing like “sorry if you felt that way.” Acknowledge the exact moment, express genuine care for the relationship, and leave space for the other person to respond when ready. The AI Writer’s Sincere & Apologetic tone keeps messages tender and direct.',
            },
            {
              title: '03. Printing Digital Exports cleanly',
              body: 'Every PNG exported from the studio renders at high print resolution (1200×1680 for 5×7 portrait, 1400×1400 square, 1680×1200 landscape). Select matte 300 gsm cotton or textured linen cardstock for the richest ink depth.',
            },
            {
              title: '04. Choosing High-Contrast Foil & Ink',
              body: 'Pair dark velvet or midnight backgrounds with Warm Ivory ink and Gold or Silver foil headlines. On pale botanical or linen cards, use Charcoal Ink and adjust the Readability Veil slider until every sentence feels effortless to scan.',
            },
          ].map((sec) => (
            <section key={sec.title} className="pt-8 first:pt-0">
              <h2 className="font-display text-2xl font-medium text-[#171514] dark:text-[#F3EFEA]">
                {sec.title}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#5C554F] dark:text-[#B5AEA6]">
                {sec.body}
              </p>
            </section>
          ))}
        </div>

        <button
          type="button"
          onClick={() => onNavigatePage('rituals')}
          className="mt-12 cursor-pointer rounded-md bg-[#8A283A] px-6 py-3 text-sm font-medium text-white hover:bg-[#701F2E] dark:bg-[#C95C71] dark:text-[#120B0C]"
        >
          Explore Wedding Rituals
        </button>
      </main>
    );
  }

  if (page === 'about') {
    return (
      <main className="mx-auto max-w-4xl px-6 py-14 lg:px-10 lg:py-20">
        <p className="mb-2 text-xs font-medium tracking-[0.16em] text-[#8A283A] uppercase dark:text-[#D67385]">
          About Vellum &amp; Verse
        </p>
        <h1 className="font-display text-4xl font-medium text-[#171514] sm:text-5xl dark:text-[#F5F1EC]">
          Created by {CREATOR_INFO.name}
        </h1>
        <p className="mt-5 text-base leading-relaxed text-[#5C554F] dark:text-[#ABA49C]">
          Vellum &amp; Verse brings together more than a hundred bespoke occasion card designs,
          culturally authentic wedding ritual guides from across India and around the world,
          and an AI Design Concierge that turns everyday feelings into keepsake-ready
          stationery.
        </p>

        <div className="mt-10 rounded-lg border border-[#E2DBD2] bg-white p-8 dark:border-[#2B2724] dark:bg-[#171514]">
          <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-center">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-[#8A283A] font-display text-3xl font-medium text-[#FCF8F3] dark:bg-[#C95C71] dark:text-[#120B0C]">
              PS
            </div>
            <div>
              <h2 className="font-display text-3xl font-medium text-[#171514] dark:text-[#F3EFEA]">
                {CREATOR_INFO.name}
              </h2>
              <p className="text-sm text-[#6B645D] dark:text-[#9D968E]">{CREATOR_INFO.role}</p>
              <p className="mt-2 text-sm text-[#5A534E] dark:text-[#B5AEA6]">
                Passionate about building expressive, practical web applications combining crisp
                visual design and intelligent personalization.
              </p>
            </div>
          </div>

          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            <a
              href={CREATOR_INFO.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-md border border-[#DCD5CC] px-4 py-3 text-sm font-medium text-[#171514] hover:border-[#8A283A] hover:text-[#8A283A] dark:border-[#322D2A] dark:text-[#F3EFEA] dark:hover:border-[#D67385] dark:hover:text-[#D67385]"
            >
              <Linkedin className="h-4 w-4" /> LinkedIn
            </a>
            <a
              href={CREATOR_INFO.github}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-md border border-[#DCD5CC] px-4 py-3 text-sm font-medium text-[#171514] hover:border-[#8A283A] hover:text-[#8A283A] dark:border-[#322D2A] dark:text-[#F3EFEA] dark:hover:border-[#D67385] dark:hover:text-[#D67385]"
            >
              <Github className="h-4 w-4" /> GitHub
            </a>
            <a
              href={`mailto:${CREATOR_INFO.email}`}
              className="inline-flex items-center justify-center gap-2 rounded-md bg-[#8A283A] px-4 py-3 text-sm font-medium text-white hover:bg-[#701F2E] dark:bg-[#C95C71] dark:text-[#120B0C]"
            >
              <Mail className="h-4 w-4" /> Email
            </a>
          </div>

          <div className="mt-5 flex items-center gap-3 text-xs text-[#6B645D] dark:text-[#9D968E]">
            <span>{CREATOR_INFO.email}</span>
            <button
              type="button"
              onClick={handleCopyEmail}
              className="inline-flex cursor-pointer items-center gap-1 font-medium text-[#8A283A] hover:underline dark:text-[#D67385]"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copied' : 'Copy email'}
            </button>
          </div>
        </div>
      </main>
    );
  }

  if (page === 'privacy') {
    return (
      <main className="mx-auto max-w-4xl px-6 py-14 lg:px-10 lg:py-20">
        <p className="mb-2 text-xs font-medium tracking-[0.16em] text-[#8A283A] uppercase dark:text-[#D67385]">
          Legal · Updated 2026
        </p>
        <h1 className="font-display text-4xl font-medium text-[#171514] sm:text-5xl dark:text-[#F5F1EC]">
          Privacy Policy
        </h1>
        <div className="mt-8 space-y-6 text-sm leading-relaxed text-[#5C554F] dark:text-[#B5AEA6]">
          <p>
            <strong>Local Drafts &amp; Uploaded Photos:</strong> Saved cards, theme preferences,
            and uploaded background photos remain stored locally inside your own browser
            (`localStorage`). They are never published publicly unless you explicitly share a
            link.
          </p>
          <p>
            <strong>AI Personalization Requests:</strong> When you use the AI Writer or AI Design
            Chatbot, your prompt text is sent solely to generate your requested card wording and
            design suggestions without storing personal conversations permanently.
          </p>
          <p>
            <strong>Contact:</strong> For questions regarding privacy, reach out to{' '}
            <a href={`mailto:${CREATOR_INFO.email}`} className="font-medium underline">
              {CREATOR_INFO.email}
            </a>
            .
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-4xl px-6 py-14 lg:px-10 lg:py-20">
      <p className="mb-2 text-xs font-medium tracking-[0.16em] text-[#8A283A] uppercase dark:text-[#D67385]">
        Legal · Updated 2026
      </p>
      <h1 className="font-display text-4xl font-medium text-[#171514] sm:text-5xl dark:text-[#F5F1EC]">
        Terms of Service
      </h1>
      <div className="mt-8 space-y-6 text-sm leading-relaxed text-[#5C554F] dark:text-[#B5AEA6]">
        <p>
          You are welcome to create, customize, download, print, and share personal wedding
          invitations, apology cards, birthday wishes, and event greetings created with{' '}
          {CREATOR_INFO.brand}.
        </p>
        <p>
          Please ensure any uploaded photographs or wording you include respect the privacy and
          rights of others. AI-generated suggestions are provided to assist your creativity and
          should be reviewed for accuracy (such as event dates, times, and venues) before
          printing or distributing.
        </p>
        <p>
          Questions or feedback may be directed to {CREATOR_INFO.name} at{' '}
          <a href={`mailto:${CREATOR_INFO.email}`} className="font-medium underline">
            {CREATOR_INFO.email}
          </a>
          .
        </p>
      </div>
    </main>
  );
}
