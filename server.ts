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

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function cleanInput(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function extractGeminiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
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
    message: 'Unable to generate card copy right now. Please try again.',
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
        model: 'gemini-helium',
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
        model: 'gemini-helium',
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
    const ai = getGeminiClient();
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

    const availableBackgroundIds = [
      'waterfall-mandap', 'northern-lights', 'snow-alps', 'sunset-beach', 'udaipur-lake',
      'enchanted-forest', 'aurora-violet', 'twilight-snow', 'emerald-waterfall',
      'golden-lagoon', 'midnight-palace', 'autumn-forest',
      'wedding-botanical', 'royal-evening', 'sorry-serene', 'celebration-gala', 'thankyou-linen',
      'burgundy-velvet', 'royal-maroon-gold', 'peacock-teal', 'marigold-saffron', 'banarasi-plum',
      'midnight-ink', 'sage-botanical', 'ivory-parchment', 'forest-estate', 'slate-minimal',
      'champagne-dusk', 'sapphire-celestial', 'rose-quartz', 'obsidian-deco', 'ruby-foil',
      'lotus-blush', 'emerald-gold', 'terracotta-arch', 'pearl-silk', 'amethyst-night',
      'amber-lantern', 'arctic-porcelain', 'copper-noir',
    ];

    const prompt = [
      history ? `Previous conversation:\n${history}` : '',
      `User idea: ${userMessage}`,
      `You are the Vellum & Verse AI Design Concierge. Respond warmly and concisely (2-3 sentences), explaining why your suggested card design, natural scenery or artwork background, layout style, color palette, and wording fit their idea. If they mention a wedding state or country (e.g., Gujarat, Punjab, Maharashtra, Rajasthan, South India, Bengal, USA, Japan, Italy, etc.), briefly reference a relevant ritual in the reply or event details.`,
      `Choose a backgroundId strictly from this exact list: ${availableBackgroundIds.join(', ')}. Prefer scenic backgrounds (waterfall-mandap, northern-lights, snow-alps, sunset-beach, udaipur-lake, enchanted-forest, etc.) when the user asks for nature, waterfalls, snow, aurora, beach, or destination weddings.`,
      `Choose layoutVariant strictly from: classic, sky-top, bottom-poster, glass-card, editorial-band, arch-frame.`,
      `Choose frame strictly from: none, hairline, double, arch, corners, editorial, mandala, scallop, filigree, celestial, jharokha, wreath.`,
      `Choose fontStyle strictly from: editorial, classic-italic, modern-sans.`,
      `Choose foilEffect strictly from: none, gold, rose, silver.`,
      `Choose occasion strictly from: Wedding, Sorry & Apology, Invitations, Birthday, Anniversary, Thank You, Congratulations, Festivals & Farewell.`,
      `Make sure inkColor has strong WCAG contrast against the chosen backgroundId (light ink like #F7F1E6 on dark backgrounds; dark ink like #221C19 on light backgrounds).`,
    ]
      .filter(Boolean)
      .join('\n\n');

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: prompt,
        system_instruction:
          'You are an award-winning luxury stationery designer and cultural wedding etiquette guide for Vellum & Verse.',
        generation_config: { thinking_level: 'low' },
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              reply: { type: 'string' },
              suggestedRituals: {
                type: 'array',
                items: { type: 'string' },
              },
              design: {
                type: 'object',
                properties: {
                  title: { type: 'string' },
                  occasion: { type: 'string' },
                  backgroundId: { type: 'string' },
                  layoutVariant: { type: 'string' },
                  frame: { type: 'string' },
                  fontStyle: { type: 'string' },
                  foilEffect: { type: 'string' },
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
                  'frame',
                  'fontStyle',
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
      });

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        res.status(502).json({ error: 'Empty response from AI designer.' });
        return;
      }

      const parsed = JSON.parse(rawText);
      res.json(parsed);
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
