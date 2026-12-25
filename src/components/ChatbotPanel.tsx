import { useRef, useState, type ChangeEvent } from 'react';
import { ArrowRight, Download, ImagePlus, Loader2, RefreshCw, Send, Sparkles } from 'lucide-react';
import { getBackgroundById } from '../data/catalog';
import type { CardData, ChatMessage } from '../types/card';
import { exportCardToPng } from '../utils/exportCard';
import { CardPreview } from './CardPreview';

interface ChatbotPanelProps {
  onOpenCardInStudio: (card: CardData) => void;
  onNotify: (msg: string, kind?: 'success' | 'error') => void;
  compactDrawer?: boolean;
}

const STARTER_IDEAS = [
  'Luxury wedding card with Burj Khalifa Dubai skyline at night',
  'Dreamy anniversary card with a glowing full moon and galaxies',
  'Egyptian Pyramids sunset destination wedding invitation',
  'Niagara Falls twilight mist romantic invitation card',
  'Royal Indian bride and groom card at the Taj Mahal sunrise',
  'Santorini cliffside bride and groom wedding invite with blue sea',
];

async function fetchJsonWithTimeout(
  url: string,
  payload: unknown,
  timeoutMs: number
): Promise<{ ok: boolean; status: number; data: Record<string, unknown> | null; rawError?: string }> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    const text = await res.text();
    let parsed: Record<string, unknown> | null = null;
    if (text) {
      try {
        parsed = JSON.parse(text) as Record<string, unknown>;
      } catch {
        parsed = null;
      }
    }
    return { ok: res.ok, status: res.status, data: parsed };
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      return {
        ok: false,
        status: 504,
        data: null,
        rawError: 'The request took too long to respond. Please tap retry.',
      };
    }
    return {
      ok: false,
      status: 0,
      data: null,
      rawError: err instanceof Error ? err.message : 'Unable to connect to the server.',
    };
  } finally {
    window.clearTimeout(timer);
  }
}

export function ChatbotPanel({
  onOpenCardInStudio,
  onNotify,
  compactDrawer = false,
}: ChatbotPanelProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'Welcome to Vellum & Verse. Describe any occasion, color palette, wedding ritual region, or destination—including Burj Khalifa, Full Moon & Galaxies, Pyramids of Giza, Niagara Falls, Taj Mahal, or Santorini—and I will design a card live right here. You can also upload any photo of your own onto the card.',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  const handlePhotoUpload = (msgId: string, e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      onNotify('Please choose an image file (JPG, PNG, or WebP).', 'error');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      onNotify('Please pick a photo smaller than 10 MB.', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUrl) return;
      setMessages((prev) =>
        prev.map((m) =>
          m.id === msgId && m.recommendedCard
            ? {
                ...m,
                suggestPhotoUpload: false,
                customBackgroundLabel: 'Custom Photo',
                recommendedCard: {
                  ...m.recommendedCard,
                  customImageUrl: dataUrl,
                  scrimOpacity: Math.max(m.recommendedCard.scrimOpacity, 0.28),
                },
              }
            : m
        )
      );
      onNotify('Custom photo applied to your card.', 'success');
    };
    reader.readAsDataURL(file);
  };

  const sendMessage = async (textToSend?: string) => {
    const content = (textToSend ?? input).trim();
    if (!content || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: content,
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setLoading(true);
    window.setTimeout(() => endRef.current?.scrollIntoView({ behavior: 'smooth' }), 60);

    try {
      const result = await fetchJsonWithTimeout(
        '/api/chat',
        {
          message: content,
          history: nextHistory
            .filter((m) => !m.error)
            .slice(-6)
            .map((m) => ({ role: m.role, text: m.text })),
        },
        35_000
      );

      if (!result.ok || !result.data) {
        const fallbackMsg =
          result.status === 404 || result.status === 405
            ? 'The AI API endpoint (/api/chat) is not available on this deployment yet. Make sure the /api folder is deployed and GEMINI_API_KEY is added in Vercel Environment Variables.'
            : result.status >= 500 && !result.data
              ? 'The AI service returned an unexpected server response. Verify GEMINI_API_KEY is set and try again.'
              : 'Unable to generate design right now. Please tap retry.';
        const errMsg =
          (typeof result.data?.error === 'string' && result.data.error) ||
          result.rawError ||
          fallbackMsg;
        throw new Error(errMsg);
      }

      const data = result.data;
      const d = (data.design ?? {}) as Record<string, unknown>;
      const bg = getBackgroundById(typeof d.backgroundId === 'string' ? d.backgroundId : 'burj-khalifa-night');
      const card: CardData = {
        id: `ai-${Date.now()}`,
        title: (typeof d.title === 'string' && d.title) || 'AI Custom Design',
        occasion: ((typeof d.occasion === 'string' && d.occasion) || 'Wedding') as CardData['occasion'],
        layoutVariant: ((typeof d.layoutVariant === 'string' && d.layoutVariant) ||
          (bg.isScenery ? 'sky-top' : 'bottom-poster')) as CardData['layoutVariant'],
        backgroundId: bg.id,
        scrimOpacity: bg.defaultScrim,
        inkColor: (typeof d.inkColor === 'string' && d.inkColor) || bg.defaultInk,
        accentColor: (typeof d.accentColor === 'string' && d.accentColor) || bg.defaultAccent,
        foilEffect: ((typeof d.foilEffect === 'string' && d.foilEffect) || 'gold') as CardData['foilEffect'],
        frame: ((typeof d.frame === 'string' && d.frame) || 'double') as CardData['frame'],
        fontStyle: ((typeof d.fontStyle === 'string' && d.fontStyle) || 'editorial') as CardData['fontStyle'],
        aspectRatio: 'portrait',
        align: 'center',
        eyebrow: typeof d.eyebrow === 'string' ? d.eyebrow : '',
        headline: (typeof d.headline === 'string' && d.headline) || 'Special Celebration',
        recipient: typeof d.recipient === 'string' ? d.recipient : '',
        message: typeof d.message === 'string' ? d.message : '',
        signOff: (typeof d.signOff === 'string' && d.signOff) || 'With love,',
        sender: typeof d.sender === 'string' ? d.sender : '',
        dateText: typeof d.dateText === 'string' ? d.dateText : '',
        timeText: typeof d.timeText === 'string' ? d.timeText : '',
        venueText: typeof d.venueText === 'string' ? d.venueText : '',
        rsvpText: typeof d.rsvpText === 'string' ? d.rsvpText : '',
        showSeal: Boolean(typeof d.sealText === 'string' && d.sealText.trim()),
        sealText: typeof d.sealText === 'string' ? d.sealText : '',
        textScale: 0.96,
      };

      const customLabel =
        typeof data.customBackgroundLabel === 'string' ? data.customBackgroundLabel.trim() : '';

      const replyMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text:
          (typeof data.reply === 'string' && data.reply) ||
          'Here is a bespoke design crafted for your idea.',
        suggestedRituals: Array.isArray(data.suggestedRituals)
          ? data.suggestedRituals.filter((r): r is string => typeof r === 'string' && r.trim().length > 0)
          : undefined,
        recommendedCard: card,
        customBackgroundLabel: customLabel || undefined,
        suggestPhotoUpload: Boolean(data.suggestPhotoUpload),
      };

      setMessages((prev) => [...prev, replyMsg]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'assistant',
          text: err instanceof Error ? err.message : 'Unable to reach AI Design Concierge.',
          retryPrompt: content,
          error: true,
        },
      ]);
    } finally {
      setLoading(false);
      window.setTimeout(() => endRef.current?.scrollIntoView({ behavior: 'smooth' }), 80);
    }
  };

  const handleDownload = async (msgId: string, card: CardData) => {
    setDownloadingId(msgId);
    try {
      await exportCardToPng(card);
      onNotify('Custom AI card downloaded as PNG.', 'success');
    } catch {
      onNotify('Failed to download image.', 'error');
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <div
      className={
        compactDrawer
          ? 'flex h-full flex-col'
          : 'mx-auto flex min-h-[calc(100vh-14rem)] max-w-5xl flex-col px-6 py-12 lg:px-10'
      }
    >
      {!compactDrawer && (
        <div className="mb-8 border-b border-[#E5DFD7] pb-6 dark:border-[#262321]">
          <p className="mb-2 text-xs font-medium tracking-[0.16em] text-[#8A283A] uppercase dark:text-[#D67385]">
            Personal Stationery Concierge
          </p>
          <h1 className="font-display text-4xl font-medium tracking-tight text-[#171514] sm:text-5xl dark:text-[#F5F1EC]">
            AI Design Chatbot
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#5C554F] dark:text-[#ABA49C]">
            Describe any occasion, mood, wedding ritual region, or destination—including Burj
            Khalifa, Full Moon, Pyramids, Niagara Falls, and more—and swap in any photo of your own
            anytime.
          </p>
        </div>
      )}

      {/* Messages */}
      <div
        className={`studio-scroll flex-1 space-y-6 overflow-y-auto ${
          compactDrawer ? 'p-4' : 'pb-6'
        }`}
      >
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div
              className={`max-w-[88%] rounded-lg px-5 py-3.5 text-sm leading-relaxed ${
                msg.role === 'user'
                  ? 'bg-[#8A283A] text-[#FDFBF9] dark:bg-[#C95C71] dark:text-[#120B0C]'
                  : msg.error
                    ? 'border border-[#D4989E] bg-[#FBF0F1] text-[#7E1F2A] dark:border-[#6A3138] dark:bg-[#2A1417] dark:text-[#F0B7BE]'
                    : 'border border-[#E2DBD2] bg-white text-[#221D1A] dark:border-[#2C2825] dark:bg-[#191715] dark:text-[#EFEAE2]'
              }`}
            >
              <p>{msg.text}</p>
              {msg.suggestedRituals && msg.suggestedRituals.length > 0 && (
                <p className="mt-2.5 border-t border-[#ECE6DE] pt-2 text-xs text-[#6B645D] dark:border-[#2A2624] dark:text-[#A59E96]">
                  <span className="font-medium text-[#8A283A] dark:text-[#D67385]">
                    Suggested rituals:{' '}
                  </span>
                  {msg.suggestedRituals.join(' · ')}
                </p>
              )}
              {msg.error && msg.retryPrompt && (
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => sendMessage(msg.retryPrompt)}
                  className="mt-3 inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#C9868E] bg-white/80 px-3 py-1.5 text-xs font-medium text-[#7E1F2A] hover:bg-white dark:border-[#6A3138] dark:bg-[#1E1012] dark:text-[#F0B7BE]"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Retry design
                </button>
              )}
            </div>

            {msg.recommendedCard && (
              <div className="mt-3 w-full max-w-[340px] rounded-lg border border-[#E2DBD2] bg-[#FAF8F5] p-3.5 shadow-sm dark:border-[#2C2825] dark:bg-[#171514]">
                <div className="group relative overflow-hidden rounded-sm border border-[#DDD6CD] dark:border-[#2E2A27]">
                  <CardPreview card={msg.recommendedCard} compact />
                  {msg.recommendedCard.customImageUrl && (
                    <div className="absolute left-2 top-2 z-20 inline-flex items-center gap-1 rounded-sm bg-black/65 px-2 py-1 text-[10px] font-medium tracking-wide text-[#F2D99B] backdrop-blur-sm">
                      <ImagePlus className="h-3 w-3" />
                      <span>{msg.customBackgroundLabel || 'Custom Photo'}</span>
                    </div>
                  )}
                </div>

                {msg.suggestPhotoUpload && !msg.recommendedCard.customImageUrl && (
                  <p className="mt-2.5 text-[11px] leading-snug text-[#6B645D] dark:text-[#9D968E]">
                    Matched our closest scenic backdrop. Want a specific personal spot? Tap the
                    photo icon below to use your own image.
                  </p>
                )}

                <div className="mt-3">
                  <p className="font-display text-lg font-medium text-[#171514] dark:text-[#F3EFEA]">
                    {msg.recommendedCard.title}
                  </p>
                  <p className="text-xs text-[#6B645D] dark:text-[#9D968E]">
                    {msg.recommendedCard.occasion}
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    {msg.recommendedCard.frame} frame
                  </p>
                </div>
                <div className="mt-3 flex gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenCardInStudio(msg.recommendedCard!)}
                    className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-md bg-[#171514] px-3 py-2 text-xs font-medium text-[#F7F5F2] transition-colors hover:bg-[#322C28] dark:bg-[#F3EFEA] dark:text-[#12100F]"
                  >
                    Open in Studio
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                  <label
                    title="Upload any photo as this card's background"
                    aria-label="Upload custom background photo"
                    className="inline-flex cursor-pointer items-center justify-center rounded-md border border-[#DCD5CC] bg-white px-2.5 py-2 text-xs font-medium text-[#8A283A] hover:border-[#8A283A] dark:border-[#322D2A] dark:bg-[#1E1B19] dark:text-[#E592A2]"
                  >
                    <ImagePlus className="h-3.5 w-3.5" />
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handlePhotoUpload(msg.id, e)}
                    />
                  </label>
                  <button
                    type="button"
                    disabled={downloadingId === msg.id}
                    onClick={() => handleDownload(msg.id, msg.recommendedCard!)}
                    aria-label="Download recommended card PNG"
                    className="inline-flex cursor-pointer items-center justify-center rounded-md border border-[#DCD5CC] bg-white px-3 py-2 text-xs font-medium text-[#171514] hover:border-[#8A283A] dark:border-[#322D2A] dark:bg-[#1E1B19] dark:text-[#F3EFEA]"
                  >
                    {downloadingId === msg.id ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Download className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div className="flex items-center gap-2.5 text-sm text-[#6B645D] dark:text-[#A59E96]">
            <Loader2 className="h-4 w-4 animate-spin text-[#8A283A] dark:text-[#D67385]" />
            <span>Sketching your custom card design...</span>
          </div>
        )}
        <div ref={endRef} />
      </div>

      {/* Quick Prompts */}
      {messages.length <= 2 && (
        <div className={`mb-4 flex flex-wrap gap-2 ${compactDrawer ? 'px-4' : ''}`}>
          {STARTER_IDEAS.slice(0, compactDrawer ? 3 : 6).map((idea) => (
            <button
              key={idea}
              type="button"
              onClick={() => sendMessage(idea)}
              className="cursor-pointer rounded-md border border-[#E2DBD2] bg-white px-3 py-1.5 text-left text-xs text-[#4E4742] transition-colors hover:border-[#8A283A] hover:text-[#8A283A] dark:border-[#2C2825] dark:bg-[#171514] dark:text-[#B5AEA6] dark:hover:border-[#D67385] dark:hover:text-[#D67385]"
            >
              {idea}
            </button>
          ))}
        </div>
      )}

      {/* Input Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage();
        }}
        className={`flex items-center gap-2 border-t border-[#E5DFD7] pt-4 dark:border-[#262321] ${
          compactDrawer ? 'p-4' : ''
        }`}
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask for any design or place—Burj Khalifa, Moon, Pyramids, Niagara..."
          className="flex-1 rounded-md border border-[#DCD5CC] bg-white px-4 py-3 text-sm text-[#171514] placeholder:text-[#968F88] focus:border-[#8A283A] focus:outline-none dark:border-[#322D2A] dark:bg-[#171514] dark:text-[#F3EFEA] dark:focus:border-[#D67385]"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-md bg-[#8A283A] px-5 py-3 text-sm font-medium text-[#FDFBF9] transition-colors hover:bg-[#701F2E] disabled:opacity-50 dark:bg-[#C95C71] dark:text-[#120B0C] dark:hover:bg-[#D97285]"
        >
          {loading ? <Sparkles className="h-4 w-4 animate-pulse" /> : <Send className="h-4 w-4" />}
          <span className="hidden sm:inline">Design</span>
        </button>
      </form>
    </div>
  );
}
