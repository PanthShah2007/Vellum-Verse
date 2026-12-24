import { useRef, useState } from 'react';
import { ArrowRight, Download, Loader2, Send, Sparkles } from 'lucide-react';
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
  'Destination wedding by a waterfall mandap with gold foil',
  'Northern Lights Aurora winter wedding invitation with glass card',
  'Snowy Swiss Alps vow renewal invitation in an arch window',
  'Sincere sorry card under serene forest waterfall mist',
  'Udaipur Lake Palace sunset wedding reception invite',
  'Sunset beach canopy engagement invitation with rose foil',
];

export function ChatbotPanel({
  onOpenCardInStudio,
  onNotify,
  compactDrawer = false,
}: ChatbotPanelProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'Welcome to Vellum & Verse. Describe the occasion, mood, colors, or wedding region you have in mind—and I will design a custom card preview right here, complete with wording and matching cultural ritual suggestions.',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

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
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: content,
          history: nextHistory.slice(-6).map((m) => ({ role: m.role, text: m.text })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'Unable to generate design right now.');
      }

      const d = data?.design;
      const bg = getBackgroundById(d?.backgroundId || 'ivory-parchment');
      const card: CardData = {
        id: `ai-${Date.now()}`,
        title: d?.title || 'AI Custom Design',
        occasion: d?.occasion || 'Wedding',
        layoutVariant: d?.layoutVariant || (bg.isScenery ? 'sky-top' : 'classic'),
        backgroundId: bg.id,
        scrimOpacity: bg.defaultScrim,
        inkColor: d?.inkColor || bg.defaultInk,
        accentColor: d?.accentColor || bg.defaultAccent,
        foilEffect: d?.foilEffect || 'none',
        frame: d?.frame || 'double',
        fontStyle: d?.fontStyle || 'editorial',
        aspectRatio: 'portrait',
        align: 'center',
        eyebrow: d?.eyebrow || '',
        headline: d?.headline || 'Special Celebration',
        recipient: d?.recipient || '',
        message: d?.message || '',
        signOff: d?.signOff || 'With love,',
        sender: d?.sender || '',
        dateText: d?.dateText || '',
        timeText: d?.timeText || '',
        venueText: d?.venueText || '',
        rsvpText: d?.rsvpText || '',
        showSeal: Boolean(d?.sealText),
        sealText: d?.sealText || '',
        textScale: 0.96,
      };

      const replyMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: data?.reply || 'Here is a bespoke design crafted for your idea.',
        suggestedRituals: Array.isArray(data?.suggestedRituals) ? data.suggestedRituals : undefined,
        recommendedCard: card,
      };
      setMessages((prev) => [...prev, replyMsg]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'assistant',
          text: err instanceof Error ? err.message : 'Unable to reach AI Design Concierge.',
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
            Tell us your story, colors, celebration region, or feeling—and get a complete live
            card design ready to download or fine-tune in the studio.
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
            </div>

            {msg.recommendedCard && (
              <div className="mt-3 w-full max-w-[340px] rounded-lg border border-[#E2DBD2] bg-[#FAF8F5] p-3.5 shadow-sm dark:border-[#2C2825] dark:bg-[#171514]">
                <div className="group overflow-hidden rounded-sm border border-[#DDD6CD] dark:border-[#2E2A27]">
                  <CardPreview card={msg.recommendedCard} compact />
                </div>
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
          placeholder="Describe your occasion, colors, mood, or wedding state/country..."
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
