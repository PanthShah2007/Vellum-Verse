import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

const AVAILABLE_BACKGROUND_IDS = new Set([
  'burj-khalifa-night', 'full-moon-galaxies', 'pyramids-sunset', 'niagara-falls-mist',
  'royal-mandap-couple', 'taj-mahal-couple', 'santorini-couple', 'paris-couple', 'banff-lake-couple',
  'kyoto-sakura', 'maldives-overwater', 'sahara-starlight', 'amalfi-terrace', 'venice-canal',
  'bali-terraces', 'cappadocia-balloons', 'sakura-twilight', 'maldives-golden', 'sahara-amber',
  'taj-evening', 'bali-misty-emerald', 'cappadocia-rose',
  'waterfall-mandap', 'northern-lights', 'snow-alps', 'sunset-beach', 'udaipur-lake',
  'enchanted-forest', 'aurora-violet', 'twilight-snow', 'emerald-waterfall',
  'golden-lagoon', 'midnight-palace', 'autumn-forest',
  'wedding-botanical', 'royal-evening', 'sorry-serene', 'celebration-gala', 'thankyou-linen',
  'burgundy-velvet', 'royal-maroon-gold', 'peacock-teal', 'marigold-saffron', 'banarasi-plum',
  'midnight-ink', 'sage-botanical', 'ivory-parchment', 'forest-estate', 'slate-minimal',
  'champagne-dusk', 'sapphire-celestial', 'rose-quartz', 'obsidian-deco', 'ruby-foil',
  'lotus-blush', 'emerald-gold', 'terracotta-arch', 'pearl-silk', 'amethyst-night',
  'amber-lantern', 'arctic-porcelain', 'copper-noir',
]);

const VALID_OCCASIONS = [
  'Wedding', 'Sorry & Apology', 'Invitations', 'Birthday',
  'Anniversary', 'Thank You', 'Congratulations', 'Festivals & Farewell',
] as const;

const VALID_LAYOUTS = [
  'classic', 'sky-top', 'bottom-poster', 'glass-card', 'editorial-band', 'arch-frame',
] as const;

const VALID_FRAMES = [
  'none', 'hairline', 'double', 'arch', 'corners', 'editorial',
  'mandala', 'scallop', 'filigree', 'celestial', 'jharokha', 'wreath',
] as const;

const VALID_FONTS = ['editorial', 'classic-italic', 'modern-sans'] as const;
const VALID_FOILS = ['none', 'gold', 'rose', 'silver'] as const;

async function runWithFastRetry<T>(
  fn: (signal: AbortSignal) => Promise<T>,
  firstTimeoutMs = 12_000,
  retryTimeoutMs = 16_000
): Promise<T> {
  const attempt = async (timeoutMs: number) => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(new Error('Request timed out')), timeoutMs);
    try {
      return await fn(controller.signal);
    } finally {
      clearTimeout(timer);
    }
  };

  try {
    return await attempt(firstTimeoutMs);
  } catch (firstErr) {
    const raw = firstErr instanceof Error ? firstErr.message : String(firstErr);
    if (raw.includes('API_KEY_INVALID') || raw.includes('403') || raw.includes('PERMISSION_DENIED')) {
      throw firstErr;
    }
    return await attempt(retryTimeoutMs);
  }
}

function getGeminiClient(timeoutMs = 20_000): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      timeout: timeoutMs,
      headers: { 'User-Agent': 'aistudio-build' },
    },
  });
}

function cleanInput(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function cleanHex(value: unknown, fallback: string): string {
  if (typeof value !== 'string') return fallback;
  const trimmed = value.trim();
  return /^#[0-9a-fA-F]{6}$/.test(trimmed) ? trimmed : fallback;
}

function parseJsonSafe(rawText: string): Record<string, unknown> | null {
  const cleaned = rawText
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  try {
    return JSON.parse(cleaned) as Record<string, unknown>;
  } catch {
    const start = cleaned.indexOf('{');
    const end = cleaned.lastIndexOf('}');
    if (start !== -1 && end > start) {
      try {
        return JSON.parse(cleaned.slice(start, end + 1)) as Record<string, unknown>;
      } catch {
        return null;
      }
    }
    return null;
  }
}

function pickEnum<T extends string>(value: unknown, allowed: readonly T[], fallback: T): T {
  if (typeof value === 'string') {
    const lower = value.toLowerCase().trim();
    const exact = allowed.find((item) => item.toLowerCase() === lower);
    if (exact) return exact;
    const partial = allowed.find((item) => lower.includes(item.toLowerCase()));
    if (partial) return partial;
  }
  return fallback;
}

function sanitizeCardDesign(raw: Record<string, unknown> | null | undefined) {
  const d = raw ?? {};
  const rawBg = cleanInput(d.backgroundId, 80);
  const backgroundId = AVAILABLE_BACKGROUND_IDS.has(rawBg) ? rawBg : 'midnight-ink';

  return {
    title: cleanInput(d.title, 80) || 'Custom AI Design',
    occasion: pickEnum(d.occasion, VALID_OCCASIONS, 'Wedding'),
    backgroundId,
    layoutVariant: pickEnum(d.layoutVariant, VALID_LAYOUTS, 'bottom-poster'),
    frame: pickEnum(d.frame, VALID_FRAMES, 'double'),
    fontStyle: pickEnum(d.fontStyle, VALID_FONTS, 'editorial'),
    foilEffect: pickEnum(d.foilEffect, VALID_FOILS, 'gold'),
    inkColor: cleanHex(d.inkColor, '#F7F1E6'),
    accentColor: cleanHex(d.accentColor, '#D8B36A'),
    eyebrow: cleanInput(d.eyebrow, 80),
    headline: cleanInput(d.headline, 120) || 'Special Celebration',
    recipient: cleanInput(d.recipient, 120),
    message: cleanInput(d.message, 600),
    signOff: cleanInput(d.signOff, 80) || 'With love,',
    sender: cleanInput(d.sender, 120),
    dateText: cleanInput(d.dateText, 100),
    timeText: cleanInput(d.timeText, 80),
    venueText: cleanInput(d.venueText, 140),
    rsvpText: cleanInput(d.rsvpText, 100),
    sealText: cleanInput(d.sealText, 8),
  };
}

function extractGeminiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.toLowerCase().includes('timed out') || raw.toLowerCase().includes('timeout')) {
    return {
      status: 504,
      message: 'The AI designer took too long to respond. Please tap retry.',
    };
  }
  if (raw.includes('API_KEY_INVALID') || raw.includes('403') || raw.includes('PERMISSION_DENIED')) {
    return {
      status: 403,
      message: 'Please check that a valid Gemini API key is configured in Settings > Secrets.',
    };
  }
  if (raw.includes('RESOURCE_EXHAUSTED') || raw.includes('429')) {
    return {
      status: 429,
      message: 'The AI service is temporarily rate-limited. Please try again in a few moments.',
    };
  }
  return {
    status: 500,
    message: 'Unable to generate card design right now. Please try again.',
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  app.post('/api/personalize', async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'AI writing service is unavailable because GEMINI_API_KEY is not configured in Settings > Secrets.',
      });
      return;
    }

    const occasion = cleanInput(req.body?.occasion, 80) || 'Special Occasion';
    const recipient = cleanInput(req.body?.recipient, 120) || 'Someone Special';
    const sender = cleanInput(req.body?.sender, 120) || '';
    const tone = cleanInput(req.body?.tone, 60) || 'Heartfelt';
    const length = cleanInput(req.body?.length, 40) || 'Balanced';
    const language = cleanInput(req.body?.language, 60) || 'English';
    const details = cleanInput(req.body?.details, 800);

    const lengthGuide =
      length === 'Short & Sweet'
        ? '1 to 2 concise sentences (18–35 words).'
        : length === 'Detailed'
          ? '3 to 5 graceful sentences (60–95 words).'
          : '2 to 3 balanced sentences (35–60 words).';

    const prompt = [
      `Write 3 distinct, publication-quality greeting card or invitation drafts.`,
      `Occasion: ${occasion}`,
      `Recipient(s): ${recipient}`,
      sender ? `Sender(s): ${sender}` : '',
      `Tone: ${tone}`,
      `Language: ${language}`,
      `Target message length: ${lengthGuide}`,
      details ? `Personal memories, event details, or context to weave in naturally: ${details}` : '',
      `Guidelines:`,
      `- Make each variation genuinely distinct in phrasing and rhythm.`,
      `- "label" should be a short 2–3 word style title (e.g., "Quiet & Sincere", "Warm & Lyrical", "Classic Elegance").`,
      `- "eyebrow" should be a brief 2–5 word header line suitable above the main headline (e.g., "With all our love", "You are invited", "From the heart").`,
      `- "headline" should be evocative and compact (2–6 words) so it fits beautifully as display serif typography on a card.`,
      `- "message" must contain zero clichés like "elevate", "delve", or robotic filler. Write like a gifted stationery writer.`,
      `- "signOff" should be a short warm closing line (e.g., "Always yours,", "Warmly,", "With deepest apologies,").`,
      `- Do not include emojis unless tone is explicitly Playful, and even then avoid them for luxury stationery clarity.`,
      `- If the occasion is an invitation/wedding, ensure wording welcomes guests gracefully.`,
    ]
      .filter(Boolean)
      .join('\n');

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-3.5-flash-lite',
        input: prompt,
        system_instruction:
          'You are a master editorial stationery copywriter crafting bespoke messages for printed and digital wedding cards, apology letters, event invitations, birthday notes, anniversaries, thank-you notes, and life milestones.',
        generation_config: {
          thinking_level: 'low',
        },
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              suggestions: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    label: { type: 'string' },
                    eyebrow: { type: 'string' },
                    headline: { type: 'string' },
                    message: { type: 'string' },
                    signOff: { type: 'string' },
                  },
                  required: ['label', 'eyebrow', 'headline', 'message', 'signOff'],
                },
              },
            },
            required: ['suggestions'],
          },
        },
      });

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        res.status(502).json({ error: 'The AI returned an empty response. Please try again.' });
        return;
      }

      const parsed = JSON.parse(rawText);
      const suggestions = Array.isArray(parsed?.suggestions) ? parsed.suggestions.slice(0, 3) : [];
      if (suggestions.length === 0) {
        res.status(502).json({ error: 'Could not parse generated drafts. Please try again.' });
        return;
      }

      res.json({ suggestions });
    } catch (err) {
      const { status, message } = extractGeminiError(err);
      console.error('[api/personalize]', err);
      res.status(status).json({ error: message });
    }
  });

  app.post('/api/refine', async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'AI writing service is unavailable because GEMINI_API_KEY is not configured in Settings > Secrets.',
      });
      return;
    }

    const occasion = cleanInput(req.body?.occasion, 80) || 'Special Occasion';
    const action = cleanInput(req.body?.action, 40) || 'polish';
    const eyebrow = cleanInput(req.body?.eyebrow, 120);
    const headline = cleanInput(req.body?.headline, 160);
    const message = cleanInput(req.body?.message, 1200);
    const signOff = cleanInput(req.body?.signOff, 120);
    const language = cleanInput(req.body?.language, 60) || 'English';

    if (!message && !headline) {
      res.status(400).json({ error: 'Write a headline or message first before refining.' });
      return;
    }

    const actionMap: Record<string, string> = {
      warmer: 'Make the wording noticeably warmer, tenderer, and more emotionally sincere while keeping facts intact.',
      shorter: 'Tighten the wording to be crisp, concise, and effortless to read on a single printed card.',
      poetic: 'Rewrite with elevated lyrical grace and subtle timeless imagery, without becoming overly dramatic.',
      formal: 'Elevate the tone to classic, refined formal stationery etiquette.',
      polish: 'Polish grammar, cadence, and punctuation while preserving the original voice and meaning.',
      playful: 'Give the wording a light, witty, joyful warmth appropriate for a stylish card.',
    };

    const directive = actionMap[action] || actionMap.polish;

    const prompt = [
      `Refine the following ${occasion} card copy in ${language}.`,
      `Direction: ${directive}`,
      `Current eyebrow: ${eyebrow}`,
      `Current headline: ${headline}`,
      `Current message: ${message}`,
      `Current sign-off: ${signOff}`,
      `Return the refined version in the JSON schema.`,
    ].join('\n');

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-3.5-flash-lite',
        input: prompt,
        system_instruction:
          'You are an editorial stationery copywriter refining greeting card and invitation text with impeccable taste and restraint.',
        generation_config: {
          thinking_level: 'low',
        },
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              eyebrow: { type: 'string' },
              headline: { type: 'string' },
              message: { type: 'string' },
              signOff: { type: 'string' },
            },
            required: ['eyebrow', 'headline', 'message', 'signOff'],
          },
        },
      });

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        res.status(502).json({ error: 'The AI returned an empty response. Please try again.' });
        return;
      }

      const parsed = JSON.parse(rawText);
      res.json({
        eyebrow: typeof parsed?.eyebrow === 'string' ? parsed.eyebrow : eyebrow,
        headline: typeof parsed?.headline === 'string' ? parsed.headline : headline,
        message: typeof parsed?.message === 'string' ? parsed.message : message,
        signOff: typeof parsed?.signOff === 'string' ? parsed.signOff : signOff,
      });
    } catch (err) {
      const { status, message: errMsg } = extractGeminiError(err);
      console.error('[api/refine]', err);
      res.status(status).json({ error: errMsg });
    }
  });

  app.post('/api/chat', async (req: Request, res: Response) => {
    const ai = getGeminiClient(25_000);
    if (!ai) {
      res.status(503).json({
        error: 'AI Design Chatbot is unavailable because GEMINI_API_KEY is not configured in Settings > Secrets.',
      });
      return;
    }

    const userMessage = cleanInput(req.body?.message, 1200);
    if (!userMessage) {
      res.status(400).json({ error: 'Please describe your card idea.' });
      return;
    }

    const history = Array.isArray(req.body?.history)
      ? req.body.history
          .slice(-6)
          .map((item: { role?: unknown; text?: unknown }) => {
            const role = item?.role === 'assistant' ? 'Designer' : 'User';
            const text = cleanInput(item?.text, 500);
            return text ? `${role}: ${text}` : '';
          })
          .filter(Boolean)
          .join('\n')
      : '';

    const curatedScenes = [
      'burj-khalifa-night (Burj Khalifa / Dubai skyline at twilight)',
      'full-moon-galaxies (Full moon, Milky Way, stars, cosmos, night sky, space)',
      'pyramids-sunset (Pyramids of Giza / Egypt / golden desert dunes)',
      'niagara-falls-mist (Niagara Falls / giant turquoise waterfall twilight)',
      'royal-mandap-couple', 'taj-mahal-couple', 'santorini-couple', 'paris-couple', 'banff-lake-couple',
      'kyoto-sakura', 'maldives-overwater', 'sahara-starlight', 'amalfi-terrace', 'venice-canal',
      'bali-terraces', 'cappadocia-balloons', 'waterfall-mandap', 'northern-lights', 'snow-alps',
      'sunset-beach', 'udaipur-lake', 'enchanted-forest', 'aurora-violet', 'emerald-waterfall',
      'midnight-palace', 'autumn-forest', 'midnight-ink', 'sapphire-celestial', 'champagne-dusk',
      'obsidian-deco', 'royal-maroon-gold', 'emerald-gold', 'ivory-parchment', 'pearl-silk',
      'amber-lantern', 'copper-noir', 'rose-quartz', 'burgundy-velvet', 'peacock-teal', 'marigold-saffron',
    ];

    const prompt = [
      history ? `Previous conversation:\n${history}` : '',
      `User idea: ${userMessage}`,
      `You are the Vellum & Verse AI Design Concierge. Reply warmly in 2 concise sentences explaining how your card design fits their idea. If they mention a wedding state or country (e.g., Gujarat, Punjab, Maharashtra, Rajasthan, South India, Bengal, USA, Japan, UAE/Dubai, Egypt, Italy, Greece, France, Canada, Maldives), briefly mention relevant rituals in suggestedRituals.`,
      `BUILT-IN BACKGROUNDS: ${curatedScenes.join(', ')}.`,
      `Always pick the single best matching backgroundId from the list above (use only the bare ID string, e.g., "burj-khalifa-night", "full-moon-galaxies", "pyramids-sunset", "niagara-falls-mist").`,
      `If the user asked for a very specific real-world landmark/scene that does NOT have a direct match in the list above, set suggestPhotoUpload to true and set customBackgroundLabel to the closest mood name (and tell them they can swap in their own photo right on the card if they want that exact spot). Otherwise set suggestPhotoUpload to false.`,
      `Ensure inkColor has strong contrast against the background (light ink like #FAF5EC on dark backgrounds; dark ink like #221C19 on light backgrounds).`,
    ]
      .filter(Boolean)
      .join('\n\n');

    try {
      const interaction = await runWithFastRetry(
        (signal) =>
          ai.interactions.create(
            {
              model: 'gemini-3.5-flash-lite',
              input: prompt,
              system_instruction:
                'You are an award-winning luxury stationery designer and cultural wedding etiquette guide for Vellum & Verse. Always respond quickly with complete, valid JSON.',
              generation_config: { thinking_level: 'low' },
              store: false,
              response_format: {
                type: 'text',
                mime_type: 'application/json',
                schema: {
                  type: 'object',
                  properties: {
                    reply: { type: 'string' },
                    suggestPhotoUpload: { type: 'boolean' },
                    customBackgroundLabel: { type: 'string' },
                    suggestedRituals: {
                      type: 'array',
                      items: { type: 'string' },
                    },
                    design: {
                      type: 'object',
                      properties: {
                        title: { type: 'string' },
                        occasion: { type: 'string', enum: [...VALID_OCCASIONS] },
                        backgroundId: { type: 'string' },
                        layoutVariant: { type: 'string', enum: [...VALID_LAYOUTS] },
                        frame: { type: 'string', enum: [...VALID_FRAMES] },
                        fontStyle: { type: 'string', enum: [...VALID_FONTS] },
                        foilEffect: { type: 'string', enum: [...VALID_FOILS] },
                        inkColor: { type: 'string' },
                        accentColor: { type: 'string' },
                        eyebrow: { type: 'string' },
                        headline: { type: 'string' },
                        recipient: { type: 'string' },
                        message: { type: 'string' },
                        signOff: { type: 'string' },
                        sender: { type: 'string' },
                        dateText: { type: 'string' },
                        timeText: { type: 'string' },
                        venueText: { type: 'string' },
                        rsvpText: { type: 'string' },
                        sealText: { type: 'string' },
                      },
                      required: [
                        'title',
                        'occasion',
                        'backgroundId',
                        'layoutVariant',
                        'frame',
                        'fontStyle',
                        'foilEffect',
                        'inkColor',
                        'accentColor',
                        'eyebrow',
                        'headline',
                        'message',
                        'signOff',
                      ],
                    },
                  },
                  required: ['reply', 'design'],
                },
              },
            },
            { signal, maxRetries: 0 }
          ),
        12_000,
        16_000
      );

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        res.status(502).json({ error: 'Empty response from AI designer. Please try again.' });
        return;
      }

      const parsed = parseJsonSafe(rawText);
      if (!parsed) {
        res.status(502).json({ error: 'Received an unexpected format from the AI designer. Please try again.' });
        return;
      }

      const design = sanitizeCardDesign(parsed.design as Record<string, unknown> | undefined);
      const suggestPhotoUpload = Boolean(parsed.suggestPhotoUpload);
      const customBackgroundLabel = cleanInput(parsed.customBackgroundLabel, 60);
      const suggestedRituals = Array.isArray(parsed.suggestedRituals)
        ? parsed.suggestedRituals.map((r) => cleanInput(r, 80)).filter(Boolean).slice(0, 6)
        : [];
      const reply =
        cleanInput(parsed.reply, 800) ||
        'Here is a bespoke card design tailored to your idea.';

      res.json({
        reply,
        suggestPhotoUpload,
        customBackgroundLabel,
        suggestedRituals,
        design,
      });
    } catch (err) {
      const { status, message: errMsg } = extractGeminiError(err);
      console.error('[api/chat]', err);
      res.status(status).json({ error: errMsg });
    }
  });

  if (isProduction) {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Vellum & Verse server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
