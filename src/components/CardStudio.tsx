import { useRef, useState, type ChangeEvent } from 'react';
import {
  Bookmark,
  Check,
  Download,
  Loader2,
  Printer,
  RotateCcw,
  Share2,
  Trash2,
  Upload,
  Wand2,
  X,
} from 'lucide-react';
import {
  ACCENT_SWATCHES,
  CARD_BACKGROUNDS,
  CARD_TEMPLATES,
  INK_SWATCHES,
} from '../data/catalog';
import type {
  AISuggestion,
  CardAlign,
  CardAspectRatio,
  CardData,
  CardFontStyle,
  CardFrame,
  CardLayoutVariant,
  FoilEffect,
  SavedCard,
} from '../types/card';
import { encodeCardShareUrl, exportCardToPng } from '../utils/exportCard';
import { CardPreview } from './CardPreview';

type StudioTab = 'ai' | 'content' | 'design' | 'saved';

interface CardStudioProps {
  card: CardData;
  initialTab?: StudioTab;
  savedCards: SavedCard[];
  isSharedPreview?: boolean;
  onDismissSharedBanner?: () => void;
  onChangeCard: (next: CardData) => void;
  onSaveCard: (card: CardData) => void;
  onDeleteSaved: (id: string) => void;
  onLoadSaved: (card: SavedCard) => void;
  onNotify: (message: string, kind?: 'success' | 'error') => void;
}

const OCCASION_OPTIONS: CardData['occasion'][] = [
  'Wedding',
  'Sorry & Apology',
  'Invitations',
  'Birthday',
  'Anniversary',
  'Thank You',
  'Congratulations',
  'Festivals & Farewell',
];

const TONE_OPTIONS = [
  'Heartfelt',
  'Poetic',
  'Formal',
  'Sincere & Apologetic',
  'Warm & Festive',
  'Playful',
];

const LENGTH_OPTIONS = ['Short & Sweet', 'Balanced', 'Detailed'];

const LANGUAGE_OPTIONS = [
  'English',
  'Hindi (Roman)',
  'Hinglish',
  'Gujarati',
  'French',
  'Spanish',
];

export function CardStudio({
  card,
  initialTab = 'ai',
  savedCards,
  isSharedPreview = false,
  onDismissSharedBanner,
  onChangeCard,
  onSaveCard,
  onDeleteSaved,
  onLoadSaved,
  onNotify,
}: CardStudioProps) {
  const [activeTab, setActiveTab] = useState<StudioTab>(initialTab);
  const [exporting, setExporting] = useState(false);

  // AI Writer form state
  const [tone, setTone] = useState(
    card.occasion === 'Sorry & Apology'
      ? 'Sincere & Apologetic'
      : card.occasion === 'Wedding'
        ? 'Poetic'
        : 'Heartfelt'
  );
  const [length, setLength] = useState('Balanced');
  const [language, setLanguage] = useState('English');
  const [details, setDetails] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [refiningAction, setRefiningAction] = useState<string | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);
  const [suggestions, setSuggestions] = useState<AISuggestion[]>([]);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const update = <K extends keyof CardData>(key: K, value: CardData[K]) => {
    onChangeCard({ ...card, [key]: value });
  };

  const handleDownloadPng = async () => {
    setExporting(true);
    try {
      await exportCardToPng(card);
      onNotify('High-resolution PNG downloaded.', 'success');
    } catch {
      onNotify('Could not export card image. Please try again.', 'error');
    } finally {
      setExporting(false);
    }
  };

  const handleShareLink = async () => {
    try {
      const url = encodeCardShareUrl(card);
      await navigator.clipboard.writeText(url);
      if (card.customImageUrl?.startsWith('data:')) {
        onNotify('Link copied (uploaded photos stay local to your browser).', 'success');
      } else {
        onNotify('Share link copied to clipboard.', 'success');
      }
    } catch {
      onNotify('Unable to copy link. Please copy the URL from your address bar.', 'error');
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleUploadImage = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      onNotify('Please choose a PNG, JPG, or WebP image file.', 'error');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      onNotify('Please choose an image smaller than 5 MB.', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onChangeCard({
          ...card,
          customImageUrl: reader.result,
          scrimOpacity: Math.max(card.scrimOpacity, 0.35),
          inkColor: '#FAF6F1',
          accentColor: '#DFC086',
        });
        onNotify('Custom background photo applied.', 'success');
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const readJsonSafe = async (res: Response) => {
    const text = await res.text();
    if (!text) return null;
    try {
      return JSON.parse(text) as Record<string, unknown>;
    } catch {
      return null;
    }
  };

  const handleGenerateAI = async () => {
    setAiLoading(true);
    setAiError(null);
    try {
      const res = await fetch('/api/personalize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          occasion: card.occasion,
          recipient: card.recipient || card.headline,
          sender: card.sender,
          tone,
          length,
          language,
          details,
        }),
      });
      const data = await readJsonSafe(res);
      if (!res.ok || !data) {
        throw new Error(
          (typeof data?.error === 'string' && data.error) ||
            (res.status === 404 || res.status === 405
              ? 'The AI writer endpoint (/api/personalize) is not available on this deployment yet. Deploy the /api folder and set GEMINI_API_KEY in Vercel Environment Variables.'
              : 'Could not generate suggestions.')
        );
      }
      setSuggestions(Array.isArray(data.suggestions) ? (data.suggestions as AISuggestion[]) : []);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Unable to reach AI writer.');
    } finally {
      setAiLoading(false);
    }
  };

  const handleRefine = async (action: string) => {
    setRefiningAction(action);
    setAiError(null);
    try {
      const res = await fetch('/api/refine', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          occasion: card.occasion,
          action,
          eyebrow: card.eyebrow,
          headline: card.headline,
          message: card.message,
          signOff: card.signOff,
          language,
        }),
      });
      const data = await readJsonSafe(res);
      if (!res.ok || !data) {
        throw new Error(
          (typeof data?.error === 'string' && data.error) ||
            (res.status === 404 || res.status === 405
              ? 'The AI refine endpoint (/api/refine) is not available on this deployment yet. Deploy the /api folder and set GEMINI_API_KEY in Vercel Environment Variables.'
              : 'Could not refine card text.')
        );
      }
      onChangeCard({
        ...card,
        eyebrow: typeof data.eyebrow === 'string' ? data.eyebrow : card.eyebrow,
        headline: typeof data.headline === 'string' ? data.headline : card.headline,
        message: typeof data.message === 'string' ? data.message : card.message,
        signOff: typeof data.signOff === 'string' ? data.signOff : card.signOff,
      });
      onNotify(`Message updated (${action}).`, 'success');
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Unable to refine wording.');
    } finally {
      setRefiningAction(null);
    }
  };

  const applySuggestion = (s: AISuggestion) => {
    onChangeCard({
      ...card,
      eyebrow: s.eyebrow,
      headline: s.headline,
      message: s.message,
      signOff: s.signOff,
    });
    onNotify(`Applied "${s.label}" draft.`, 'success');
  };

  const handleSelectBackground = (bgId: string) => {
    const bg = CARD_BACKGROUNDS.find((b) => b.id === bgId);
    if (!bg) return;
    onChangeCard({
      ...card,
      backgroundId: bg.id,
      customImageUrl: undefined,
      inkColor: bg.defaultInk,
      accentColor: bg.defaultAccent,
      scrimOpacity: bg.defaultScrim,
    });
  };

  const handleResetTemplate = () => {
    const base = CARD_TEMPLATES.find((t) => t.id === card.id) || CARD_TEMPLATES[0];
    onChangeCard({ ...base });
    onNotify('Card reset to template defaults.', 'success');
  };

  const inputClass =
    'w-full rounded-md border border-[#DCD5CC] bg-white px-3.5 py-2.5 text-sm text-[#171514] placeholder:text-[#968F88] transition-colors focus:border-[#8A283A] focus:outline-none dark:border-[#322D2A] dark:bg-[#141211] dark:text-[#F3EFEA] dark:placeholder:text-[#6F6862] dark:focus:border-[#D67385]';

  const labelClass =
    'mb-1.5 block text-xs font-medium text-[#5A534E] dark:text-[#B5AEA6]';

  return (
    <main className="mx-auto max-w-[1480px] px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
      {isSharedPreview && (
        <div className="mb-6 flex items-center justify-between gap-4 rounded-md border border-[#D8CBB8] bg-[#F1ECE4] px-4 py-3 text-sm text-[#2A241E] dark:border-[#3A322B] dark:bg-[#1D1916] dark:text-[#EAE3DA]">
          <p>
            You are viewing a shared card design. Edit any wording or artwork to make your own version.
          </p>
          {onDismissSharedBanner && (
            <button
              type="button"
              onClick={onDismissSharedBanner}
              aria-label="Dismiss notice"
              className="shrink-0 cursor-pointer rounded p-1 hover:bg-black/5 dark:hover:bg-white/10"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      )}

      {/* Workspace Action Bar */}
      <div className="mb-6 flex flex-col justify-between gap-4 border-b border-[#E5DFD7] pb-5 sm:flex-row sm:items-center dark:border-[#262321]">
        <div className="min-w-0">
          <p className="text-xs text-[#6B645D] dark:text-[#9D968E]">
            {card.occasion}
            <span className="mx-1.5" aria-hidden="true">·</span>
            {card.aspectRatio === 'square'
              ? 'Square 1:1'
              : card.aspectRatio === 'landscape'
                ? 'Landscape 7×5'
                : 'Portrait 5×7'}
          </p>
          <input
            type="text"
            value={card.title}
            onChange={(e) => update('title', e.target.value)}
            aria-label="Card project title"
            className="mt-0.5 w-full max-w-md border-none bg-transparent p-0 font-display text-2xl font-medium text-[#171514] focus:outline-none focus:ring-0 dark:text-[#F5F1EC]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onSaveCard(card)}
            className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md border border-[#DCD5CC] bg-white px-3.5 py-2 text-xs font-medium text-[#2A2522] transition-colors hover:bg-[#F2EEE8] dark:border-[#322D2A] dark:bg-[#191715] dark:text-[#EDE8E1] dark:hover:bg-[#24211E]"
          >
            <Bookmark className="h-3.5 w-3.5" />
            Save Draft
          </button>
          <button
            type="button"
            onClick={handleShareLink}
            className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md border border-[#DCD5CC] bg-white px-3.5 py-2 text-xs font-medium text-[#2A2522] transition-colors hover:bg-[#F2EEE8] dark:border-[#322D2A] dark:bg-[#191715] dark:text-[#EDE8E1] dark:hover:bg-[#24211E]"
          >
            <Share2 className="h-3.5 w-3.5" />
            Share Link
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md border border-[#DCD5CC] bg-white px-3.5 py-2 text-xs font-medium text-[#2A2522] transition-colors hover:bg-[#F2EEE8] dark:border-[#322D2A] dark:bg-[#191715] dark:text-[#EDE8E1] dark:hover:bg-[#24211E]"
          >
            <Printer className="h-3.5 w-3.5" />
            Print
          </button>
          <button
            type="button"
            onClick={handleDownloadPng}
            disabled={exporting}
            className="inline-flex shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-md bg-[#8A283A] px-4 py-2 text-xs font-medium text-[#FDFBF9] transition-colors hover:bg-[#701F2E] disabled:opacity-60 dark:bg-[#C95C71] dark:text-[#120B0C] dark:hover:bg-[#D97285]"
          >
            {exporting ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Download className="h-3.5 w-3.5" />
            )}
            {exporting ? 'Exporting...' : 'Download PNG'}
          </button>
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
        {/* Left: Live Card Stage */}
        <section className="flex flex-col items-center lg:sticky lg:top-24 lg:col-span-7">
          <div className="flex w-full items-center justify-center rounded-lg border border-[#E2DBD2] bg-[#ECE7E0] p-6 sm:p-10 lg:min-h-[640px] dark:border-[#292523] dark:bg-[#151413]">
            <div
              id="printable-card-root"
              className={`w-full shadow-[0_24px_60px_-16px_rgba(23,21,20,0.28)] dark:shadow-[0_24px_60px_-16px_rgba(0,0,0,0.65)] ${
                card.aspectRatio === 'landscape'
                  ? 'max-w-[580px]'
                  : card.aspectRatio === 'square'
                    ? 'max-w-[460px]'
                    : 'max-w-[420px]'
              }`}
            >
              <CardPreview card={card} />
            </div>
          </div>

          <div className="mt-4 flex w-full flex-wrap items-center justify-between gap-3 text-xs text-[#6B645D] dark:text-[#9D968E]">
            <span>
              Live preview · Exports as high-resolution PNG
            </span>
            <button
              type="button"
              onClick={handleResetTemplate}
              className="inline-flex cursor-pointer items-center gap-1 font-medium text-[#5A534E] hover:text-[#171514] dark:text-[#ABA49C] dark:hover:text-[#F3EFEA]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Card
            </button>
          </div>
        </section>

        {/* Right: Inspector Panel */}
        <aside className="rounded-lg border border-[#E2DBD2] bg-[#FAF8F5] lg:col-span-5 dark:border-[#292523] dark:bg-[#171514]">
          {/* Tab Switcher */}
          <div
            className="grid grid-cols-4 border-b border-[#E2DBD2] dark:border-[#292523]"
            role="tablist"
            aria-label="Card studio controls"
          >
            {(
              [
                { id: 'ai', label: 'AI Writer' },
                { id: 'content', label: 'Content' },
                { id: 'design', label: 'Design' },
                { id: 'saved', label: `Saved (${savedCards.length})` },
              ] as const
            ).map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(tab.id)}
                  className={`cursor-pointer whitespace-nowrap border-b-2 px-2 py-3.5 text-xs font-medium transition-colors tabular-nums ${
                    active
                      ? 'border-[#8A283A] bg-white text-[#8A283A] dark:border-[#D67385] dark:bg-[#1E1B19] dark:text-[#D67385]'
                      : 'border-transparent text-[#615B56] hover:text-[#171514] dark:text-[#9D968E] dark:hover:text-[#F3EFEA]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Tab Panel Body */}
          <div className="studio-scroll max-h-[680px] overflow-y-auto p-6">
            {/* AI WRITER TAB */}
            {activeTab === 'ai' && (
              <div className="space-y-5">
                <div>
                  <h2 className="font-display text-2xl font-medium text-[#171514] dark:text-[#F3EFEA]">
                    AI Message Personalization
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-[#6B645D] dark:text-[#9D968E]">
                    Share a few details about the moment and receive three tailored drafts ready
                    to apply to your card.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3.5">
                  <div>
                    <label htmlFor="ai-occasion" className={labelClass}>
                      Occasion
                    </label>
                    <select
                      id="ai-occasion"
                      value={card.occasion}
                      onChange={(e) =>
                        update('occasion', e.target.value as CardData['occasion'])
                      }
                      className={inputClass}
                    >
                      {OCCASION_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="ai-tone" className={labelClass}>
                      Tone
                    </label>
                    <select
                      id="ai-tone"
                      value={tone}
                      onChange={(e) => setTone(e.target.value)}
                      className={inputClass}
                    >
                      {TONE_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="ai-length" className={labelClass}>
                      Length
                    </label>
                    <select
                      id="ai-length"
                      value={length}
                      onChange={(e) => setLength(e.target.value)}
                      className={inputClass}
                    >
                      {LENGTH_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="ai-language" className={labelClass}>
                      Language
                    </label>
                    <select
                      id="ai-language"
                      value={language}
                      onChange={(e) => setLanguage(e.target.value)}
                      className={inputClass}
                    >
                      {LANGUAGE_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3.5">
                  <div>
                    <label htmlFor="ai-recipient" className={labelClass}>
                      Recipient / Honoree
                    </label>
                    <input
                      id="ai-recipient"
                      type="text"
                      value={card.recipient}
                      onChange={(e) => update('recipient', e.target.value)}
                      placeholder="e.g., Dear Maya,"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="ai-sender" className={labelClass}>
                      From
                    </label>
                    <input
                      id="ai-sender"
                      type="text"
                      value={card.sender}
                      onChange={(e) => update('sender', e.target.value)}
                      placeholder="e.g., Panth"
                      className={inputClass}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="ai-details" className={labelClass}>
                    Personal details, memories, or what happened
                  </label>
                  <textarea
                    id="ai-details"
                    rows={3}
                    value={details}
                    onChange={(e) => setDetails(e.target.value)}
                    placeholder="e.g., Mention our college trip to Jaipur, apologize for missing dinner last night, or invite guests to a candlelit rooftop reception..."
                    className={inputClass}
                  />
                </div>

                <button
                  type="button"
                  onClick={handleGenerateAI}
                  disabled={aiLoading}
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-[#8A283A] px-5 py-3 text-sm font-medium text-[#FDFBF9] transition-colors hover:bg-[#701F2E] disabled:opacity-60 dark:bg-[#C95C71] dark:text-[#120B0C] dark:hover:bg-[#D97285]"
                >
                  {aiLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Wand2 className="h-4 w-4" />
                  )}
                  {aiLoading ? 'Writing personalized drafts...' : 'Write 3 Drafts with AI'}
                </button>

                {aiError && (
                  <div
                    role="alert"
                    className="rounded-md border border-[#D4989E] bg-[#FBF0F1] px-4 py-3 text-xs text-[#7E1F2A] dark:border-[#6A3138] dark:bg-[#2A1417] dark:text-[#F0B7BE]"
                  >
                    {aiError}
                  </div>
                )}

                {/* Quick Refine Actions */}
                <div className="border-t border-[#E5DFD7] pt-4 dark:border-[#2A2624]">
                  <p className="mb-2.5 text-xs font-medium text-[#5A534E] dark:text-[#B5AEA6]">
                    Refine current card wording
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {(
                      [
                        { id: 'warmer', label: 'Warmer' },
                        { id: 'shorter', label: 'Shorter' },
                        { id: 'poetic', label: 'More Poetic' },
                        { id: 'formal', label: 'Formal' },
                        { id: 'polish', label: 'Polish' },
                      ] as const
                    ).map((btn) => (
                      <button
                        key={btn.id}
                        type="button"
                        disabled={Boolean(refiningAction)}
                        onClick={() => handleRefine(btn.id)}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#DCD5CC] bg-white px-3 py-1.5 text-xs font-medium text-[#2A2522] transition-colors hover:border-[#8A283A] hover:text-[#8A283A] disabled:opacity-50 dark:border-[#322D2A] dark:bg-[#1E1B19] dark:text-[#E5DFD8] dark:hover:border-[#D67385] dark:hover:text-[#D67385]"
                      >
                        {refiningAction === btn.id && (
                          <Loader2 className="h-3 w-3 animate-spin" />
                        )}
                        {btn.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Generated Drafts */}
                {suggestions.length > 0 && (
                  <div className="space-y-3 border-t border-[#E5DFD7] pt-4 dark:border-[#2A2624]">
                    <p className="text-xs font-medium text-[#5A534E] dark:text-[#B5AEA6]">
                      Generated drafts — select one to apply
                    </p>
                    {suggestions.map((s, idx) => (
                      <div
                        key={`${s.label}-${idx}`}
                        className="rounded-md border border-[#E2DBD2] bg-white p-4 dark:border-[#2F2A27] dark:bg-[#1E1B19]"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-xs font-medium text-[#8A283A] dark:text-[#D67385]">
                              {s.label}
                            </p>
                            <h4 className="mt-1 font-display text-xl font-medium text-[#171514] dark:text-[#F3EFEA]">
                              {s.headline}
                            </h4>
                          </div>
                          <button
                            type="button"
                            onClick={() => applySuggestion(s)}
                            className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-md bg-[#171514] px-3 py-1.5 text-xs font-medium text-[#F7F5F2] transition-colors hover:bg-[#332E2B] dark:bg-[#F3EFEA] dark:text-[#12100F] dark:hover:bg-[#E1DBD2]"
                          >
                            <Check className="h-3 w-3" />
                            Apply
                          </button>
                        </div>
                        <p className="mt-2 text-xs leading-relaxed text-[#524B46] dark:text-[#C0B9B1]">
                          {s.message}
                        </p>
                        <p className="mt-2 font-display text-sm italic text-[#6B645D] dark:text-[#9D968E]">
                          {s.signOff}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* CONTENT TAB */}
            {activeTab === 'content' && (
              <div className="space-y-4">
                <div>
                  <label htmlFor="field-eyebrow" className={labelClass}>
                    Top Line / Eyebrow
                  </label>
                  <input
                    id="field-eyebrow"
                    type="text"
                    value={card.eyebrow}
                    onChange={(e) => update('eyebrow', e.target.value)}
                    placeholder="e.g., Together with their families"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label htmlFor="field-headline" className={labelClass}>
                    Headline / Names
                  </label>
                  <input
                    id="field-headline"
                    type="text"
                    value={card.headline}
                    onChange={(e) => update('headline', e.target.value)}
                    placeholder="e.g., Ananya & Kabir"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label htmlFor="field-recipient" className={labelClass}>
                    Salutation (Optional)
                  </label>
                  <input
                    id="field-recipient"
                    type="text"
                    value={card.recipient}
                    onChange={(e) => update('recipient', e.target.value)}
                    placeholder="e.g., Dearest Riya,"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label htmlFor="field-message" className={labelClass}>
                    Card Message
                  </label>
                  <textarea
                    id="field-message"
                    rows={4}
                    value={card.message}
                    onChange={(e) => update('message', e.target.value)}
                    className={inputClass}
                  />
                </div>

                <div className="grid grid-cols-2 gap-3.5">
                  <div>
                    <label htmlFor="field-signoff" className={labelClass}>
                      Closing Line
                    </label>
                    <input
                      id="field-signoff"
                      type="text"
                      value={card.signOff}
                      onChange={(e) => update('signOff', e.target.value)}
                      placeholder="With love,"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="field-sender" className={labelClass}>
                      Sender Name(s)
                    </label>
                    <input
                      id="field-sender"
                      type="text"
                      value={card.sender}
                      onChange={(e) => update('sender', e.target.value)}
                      placeholder="Panth Shah"
                      className={inputClass}
                    />
                  </div>
                </div>

                <div className="border-t border-[#E5DFD7] pt-4 dark:border-[#2A2624]">
                  <p className="mb-3 text-xs font-medium text-[#5A534E] dark:text-[#B5AEA6]">
                    Event Details (Optional for invitations &amp; weddings)
                  </p>
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                      <input
                        type="text"
                        value={card.dateText}
                        onChange={(e) => update('dateText', e.target.value)}
                        placeholder="Date (e.g., 14 Nov 2026)"
                        aria-label="Event date"
                        className={inputClass}
                      />
                      <input
                        type="text"
                        value={card.timeText}
                        onChange={(e) => update('timeText', e.target.value)}
                        placeholder="Time (e.g., 7:00 PM)"
                        aria-label="Event time"
                        className={inputClass}
                      />
                    </div>
                    <input
                      type="text"
                      value={card.venueText}
                      onChange={(e) => update('venueText', e.target.value)}
                      placeholder="Venue / Location"
                      aria-label="Event venue"
                      className={inputClass}
                    />
                    <input
                      type="text"
                      value={card.rsvpText}
                      onChange={(e) => update('rsvpText', e.target.value)}
                      placeholder="RSVP Note"
                      aria-label="RSVP note"
                      className={inputClass}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* DESIGN TAB */}
            {activeTab === 'design' && (
              <div className="space-y-6">
                {/* Backgrounds */}
                <div>
                  <div className="mb-2.5 flex items-center justify-between">
                    <span className={labelClass + ' mb-0'}>Artwork &amp; Paper</span>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-[#8A283A] hover:underline dark:text-[#D67385]"
                    >
                      <Upload className="h-3 w-3" />
                      Upload photo
                    </button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleUploadImage}
                      className="hidden"
                    />
                  </div>

                  {card.customImageUrl && (
                    <div className="mb-3 flex items-center justify-between rounded-md border border-[#DCD5CC] bg-white px-3 py-2 text-xs dark:border-[#322D2A] dark:bg-[#1E1B19]">
                      <span className="text-[#2A2522] dark:text-[#EDE8E1]">
                        Custom uploaded photo active
                      </span>
                      <button
                        type="button"
                        onClick={() => update('customImageUrl', undefined)}
                        className="cursor-pointer font-medium text-[#8A283A] hover:underline dark:text-[#D67385]"
                      >
                        Remove
                      </button>
                    </div>
                  )}

                  <div className="grid grid-cols-4 gap-2">
                    {CARD_BACKGROUNDS.map((bg) => {
                      const active = !card.customImageUrl && card.backgroundId === bg.id;
                      return (
                        <button
                          key={bg.id}
                          type="button"
                          onClick={() => handleSelectBackground(bg.id)}
                          title={bg.name}
                          className={`group relative aspect-[3/4] cursor-pointer overflow-hidden rounded-sm border-2 transition-transform hover:scale-[1.03] ${
                            active
                              ? 'border-[#8A283A] dark:border-[#D67385]'
                              : 'border-[#E2DBD2] dark:border-[#2E2A27]'
                          }`}
                          style={{ background: bg.kind === 'css' ? bg.css : '#EAE3D9' }}
                        >
                          {bg.kind === 'image' && bg.src && (
                            <img
                              src={bg.src}
                              alt={bg.name}
                              referrerPolicy="no-referrer"
                              className="h-full w-full object-cover"
                              style={{
                                transform: `scale(${bg.zoom ?? 1})`,
                                filter: bg.cssFilter,
                              }}
                            />
                          )}
                          <span className="sr-only">{bg.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Aspect Ratio & Alignment */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className={labelClass}>Format</span>
                    <div className="grid grid-cols-3 gap-1 rounded-md bg-[#EFEBE5] p-1 dark:bg-[#23201E]">
                      {(
                        [
                          { id: 'portrait', label: '5×7' },
                          { id: 'square', label: '1:1' },
                          { id: 'landscape', label: '7×5' },
                        ] as { id: CardAspectRatio; label: string }[]
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => update('aspectRatio', opt.id)}
                          className={`cursor-pointer rounded py-1.5 text-xs font-medium tabular-nums transition-colors ${
                            card.aspectRatio === opt.id
                              ? 'bg-white text-[#171514] shadow-xs dark:bg-[#342F2C] dark:text-[#F3EFEA]'
                              : 'text-[#615B56] hover:text-[#171514] dark:text-[#A59E96]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <span className={labelClass}>Vertical Align</span>
                    <div className="grid grid-cols-3 gap-1 rounded-md bg-[#EFEBE5] p-1 dark:bg-[#23201E]">
                      {(
                        [
                          { id: 'top', label: 'Top' },
                          { id: 'center', label: 'Mid' },
                          { id: 'bottom', label: 'Low' },
                        ] as { id: CardAlign; label: string }[]
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => update('align', opt.id)}
                          className={`cursor-pointer rounded py-1.5 text-xs font-medium transition-colors ${
                            card.align === opt.id
                              ? 'bg-white text-[#171514] shadow-xs dark:bg-[#342F2C] dark:text-[#F3EFEA]'
                              : 'text-[#615B56] hover:text-[#171514] dark:text-[#A59E96]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Card Layout Composition */}
                <div>
                  <span className={labelClass}>Card Layout Style (6 Compositions)</span>
                  <div className="grid grid-cols-3 gap-2">
                    {(
                      [
                        { id: 'sky-top', label: 'Sky Top' },
                        { id: 'bottom-poster', label: 'Poster' },
                        { id: 'glass-card', label: 'Glass Card' },
                        { id: 'editorial-band', label: 'Editorial Band' },
                        { id: 'arch-frame', label: 'Arch Window' },
                        { id: 'classic', label: 'Classic Centered' },
                      ] as { id: CardLayoutVariant; label: string }[]
                    ).map((opt) => {
                      const activeBg = CARD_BACKGROUNDS.find((b) => b.id === card.backgroundId);
                      const currentVariant = card.layoutVariant || (activeBg?.isScenery ? 'sky-top' : 'classic');
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => update('layoutVariant', opt.id)}
                          className={`cursor-pointer rounded-md border px-2 py-2 text-xs font-medium transition-colors ${
                            currentVariant === opt.id
                              ? 'border-[#8A283A] bg-[#F6ECEE] text-[#8A283A] dark:border-[#DFB66A] dark:bg-[#2A2014] dark:text-[#F3DEA2]'
                              : 'border-[#DCD5CC] bg-white text-[#524B46] dark:border-[#322D2A] dark:bg-[#1E1B19] dark:text-[#B5AEA6]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Typography & Frame */}
                <div>
                  <span className={labelClass}>Typography Style</span>
                  <div className="grid grid-cols-3 gap-2">
                    {(
                      [
                        { id: 'editorial', label: 'Editorial Serif' },
                        { id: 'classic-italic', label: 'Classic Italic' },
                        { id: 'modern-sans', label: 'Modern Sans' },
                      ] as { id: CardFontStyle; label: string }[]
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => update('fontStyle', opt.id)}
                        className={`cursor-pointer rounded-md border px-2 py-2 text-xs font-medium transition-colors ${
                          card.fontStyle === opt.id
                            ? 'border-[#8A283A] bg-[#F6ECEE] text-[#8A283A] dark:border-[#D67385] dark:bg-[#2B171B] dark:text-[#F0B7C0]'
                            : 'border-[#DCD5CC] bg-white text-[#524B46] dark:border-[#322D2A] dark:bg-[#1E1B19] dark:text-[#B5AEA6]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <span className={labelClass}>Metallic Foil Headline</span>
                  <div className="grid grid-cols-4 gap-2">
                    {(
                      [
                        { id: 'none', label: 'Ink' },
                        { id: 'gold', label: 'Gold Foil' },
                        { id: 'rose', label: 'Rose Foil' },
                        { id: 'silver', label: 'Silver' },
                      ] as { id: FoilEffect; label: string }[]
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => update('foilEffect', opt.id)}
                        className={`cursor-pointer rounded-md border px-2 py-2 text-xs font-medium transition-colors ${
                          (card.foilEffect || 'none') === opt.id
                            ? 'border-[#8A283A] bg-[#F6ECEE] text-[#8A283A] dark:border-[#DFB66A] dark:bg-[#2A2014] dark:text-[#F3DEA2]'
                            : 'border-[#DCD5CC] bg-white text-[#524B46] dark:border-[#322D2A] dark:bg-[#1E1B19] dark:text-[#B5AEA6]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <span className={labelClass}>Border Frame (12 Ornate Styles)</span>
                  <div className="grid grid-cols-3 gap-2">
                    {(
                      [
                        { id: 'none', label: 'None' },
                        { id: 'hairline', label: 'Hairline' },
                        { id: 'double', label: 'Double' },
                        { id: 'arch', label: 'Arch' },
                        { id: 'jharokha', label: 'Jharokha' },
                        { id: 'mandala', label: 'Mandala' },
                        { id: 'scallop', label: 'Scallop' },
                        { id: 'filigree', label: 'Filigree' },
                        { id: 'celestial', label: 'Celestial' },
                        { id: 'wreath', label: 'Wreath' },
                        { id: 'corners', label: 'Corners' },
                        { id: 'editorial', label: 'Rules' },
                      ] as { id: CardFrame; label: string }[]
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => update('frame', opt.id)}
                        className={`cursor-pointer rounded-md border px-2 py-2 text-xs font-medium transition-colors ${
                          card.frame === opt.id
                            ? 'border-[#8A283A] bg-[#F6ECEE] text-[#8A283A] dark:border-[#D67385] dark:bg-[#2B171B] dark:text-[#F0B7C0]'
                            : 'border-[#DCD5CC] bg-white text-[#524B46] dark:border-[#322D2A] dark:bg-[#1E1B19] dark:text-[#B5AEA6]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Colors */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className={labelClass}>Ink Color</span>
                    <div className="flex flex-wrap items-center gap-2">
                      {INK_SWATCHES.map((s) => (
                        <button
                          key={s.value}
                          type="button"
                          title={s.name}
                          onClick={() => update('inkColor', s.value)}
                          className={`h-7 w-7 cursor-pointer rounded-full border-2 ${
                            card.inkColor.toLowerCase() === s.value.toLowerCase()
                              ? 'border-[#8A283A] dark:border-[#D67385]'
                              : 'border-[#CFC7BD] dark:border-[#3E3834]'
                          }`}
                          style={{ backgroundColor: s.value }}
                          aria-label={`Ink color ${s.name}`}
                        />
                      ))}
                      <input
                        type="color"
                        value={card.inkColor}
                        onChange={(e) => update('inkColor', e.target.value)}
                        aria-label="Custom ink color"
                        className="h-7 w-7 cursor-pointer rounded border border-[#CFC7BD] bg-transparent"
                      />
                    </div>
                  </div>
                  <div>
                    <span className={labelClass}>Accent &amp; Seal</span>
                    <div className="flex flex-wrap items-center gap-2">
                      {ACCENT_SWATCHES.map((s) => (
                        <button
                          key={s.value}
                          type="button"
                          title={s.name}
                          onClick={() => update('accentColor', s.value)}
                          className={`h-7 w-7 cursor-pointer rounded-full border-2 ${
                            card.accentColor.toLowerCase() === s.value.toLowerCase()
                              ? 'border-[#171514] dark:border-[#F3EFEA]'
                              : 'border-[#CFC7BD] dark:border-[#3E3834]'
                          }`}
                          style={{ backgroundColor: s.value }}
                          aria-label={`Accent color ${s.name}`}
                        />
                      ))}
                      <input
                        type="color"
                        value={card.accentColor}
                        onChange={(e) => update('accentColor', e.target.value)}
                        aria-label="Custom accent color"
                        className="h-7 w-7 cursor-pointer rounded border border-[#CFC7BD] bg-transparent"
                      />
                    </div>
                  </div>
                </div>

                {/* Sliders */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="mb-1 flex items-center justify-between text-xs text-[#5A534E] dark:text-[#B5AEA6]">
                      <span>Text Scale</span>
                      <span className="tabular-nums">{Math.round(card.textScale * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min={0.85}
                      max={1.18}
                      step={0.02}
                      value={card.textScale}
                      onChange={(e) => update('textScale', Number(e.target.value))}
                      className="w-full accent-[#8A283A] dark:accent-[#D67385]"
                    />
                  </div>
                  <div>
                    <div className="mb-1 flex items-center justify-between text-xs text-[#5A534E] dark:text-[#B5AEA6]">
                      <span>Readability Veil</span>
                      <span className="tabular-nums">{Math.round(card.scrimOpacity * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={0.7}
                      step={0.02}
                      value={card.scrimOpacity}
                      onChange={(e) => update('scrimOpacity', Number(e.target.value))}
                      className="w-full accent-[#8A283A] dark:accent-[#D67385]"
                    />
                  </div>
                </div>

                {/* Wax Seal Toggle */}
                <div className="flex items-center justify-between gap-4 border-t border-[#E5DFD7] pt-4 dark:border-[#2A2624]">
                  <label className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-[#171514] dark:text-[#F3EFEA]">
                    <input
                      type="checkbox"
                      checked={card.showSeal}
                      onChange={(e) => update('showSeal', e.target.checked)}
                      className="h-4 w-4 accent-[#8A283A] dark:accent-[#D67385]"
                    />
                    Show Monogram Wax Seal
                  </label>
                  {card.showSeal && (
                    <input
                      type="text"
                      maxLength={3}
                      value={card.sealText}
                      onChange={(e) => update('sealText', e.target.value.toUpperCase())}
                      aria-label="Wax seal initials"
                      placeholder="A&K"
                      className="w-20 rounded-md border border-[#DCD5CC] bg-white px-2.5 py-1.5 text-center text-xs font-medium tracking-wider text-[#171514] dark:border-[#322D2A] dark:bg-[#141211] dark:text-[#F3EFEA]"
                    />
                  )}
                </div>
              </div>
            )}

            {/* SAVED DRAFTS TAB */}
            {activeTab === 'saved' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-2xl font-medium text-[#171514] dark:text-[#F3EFEA]">
                    Saved Drafts
                  </h2>
                  <button
                    type="button"
                    onClick={() => onSaveCard(card)}
                    className="cursor-pointer text-xs font-medium text-[#8A283A] hover:underline dark:text-[#D67385]"
                  >
                    + Save current
                  </button>
                </div>

                {savedCards.length === 0 ? (
                  <div className="rounded-md border border-dashed border-[#D6CEC3] px-5 py-10 text-center dark:border-[#342F2C]">
                    <p className="text-sm font-medium text-[#4A433E] dark:text-[#C5BEB6]">
                      No saved drafts yet
                    </p>
                    <p className="mt-1 text-xs text-[#726A63] dark:text-[#968E86]">
                      Click “Save Draft” anytime to keep a copy in this browser.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {savedCards.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center gap-3.5 rounded-md border border-[#E2DBD2] bg-white p-3 dark:border-[#2F2A27] dark:bg-[#1E1B19]"
                      >
                        <div className="w-14 shrink-0 overflow-hidden rounded-sm border border-[#E2DBD2] dark:border-[#342F2C]">
                          <CardPreview card={item} compact />
                        </div>
                        <div className="min-w-0 flex-1">
                          <h3 className="truncate font-display text-lg font-medium text-[#171514] dark:text-[#F3EFEA]">
                            {item.title || item.headline}
                          </h3>
                          <p className="text-xs text-[#6B645D] dark:text-[#9D968E]">
                            {item.occasion}
                            <span className="mx-1.5" aria-hidden="true">·</span>
                            <span className="tabular-nums">
                              {new Date(item.savedAt).toLocaleDateString()}
                            </span>
                          </p>
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onLoadSaved(item)}
                            className="cursor-pointer rounded-md border border-[#DCD5CC] px-3 py-1.5 text-xs font-medium text-[#171514] hover:border-[#8A283A] hover:text-[#8A283A] dark:border-[#3B3531] dark:text-[#F3EFEA] dark:hover:border-[#D67385] dark:hover:text-[#D67385]"
                          >
                            Open
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteSaved(item.id)}
                            aria-label={`Delete ${item.title}`}
                            className="cursor-pointer rounded-md p-1.5 text-[#7B736B] hover:bg-[#F6ECEE] hover:text-[#8A283A] dark:text-[#968E86] dark:hover:bg-[#2F1A1E] dark:hover:text-[#E28A97]"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </aside>
      </div>
    </main>
  );
}
