# Vellum & Verse

An AI-personalized digital occasion card and animated video invitation studio crafted by **Panth Shah**. Create bespoke wedding cards, apology notes, invitations, birthday wishes, anniversary keepsakes, thank-you notes, and celebration videos with world-wonder scenery, cultural wedding ritual guides, and live AI copywriting.

## Features

- **108 Card Templates** across 8 occasions: Wedding, Sorry & Apology, Invitations, Birthday, Anniversary, Thank You, Congratulations, and Festivals & Farewell.
- **62 Curated Scenic & Fine-Art Backgrounds**, including Burj Khalifa Dubai Twilight, Full Moon & Milky Way, Pyramids of Giza, Niagara Falls, Taj Mahal, Santorini, Paris, Banff, Kyoto Sakura, Maldives, Sahara, Amalfi, Venice, Bali, Cappadocia, Waterfall Mandap, Northern Lights, Snow Alps, and hand-painted stationery plates.
- **6 Distinct Card Layouts & 12 Frames** with metallic foil typography (gold, rose, silver), optional wax seals, custom photo uploads, and high-resolution PNG export.
- **32 Animated Video Invitation Presets** featuring Ken Burns camera motion, 7 particle effects (gold dust, lanterns, sakura petals, snow, marigold, rose petals, stars), soft harp chimes via Web Audio, and `.webm` video export.
- **Regional Wedding Rituals Explorer** covering **12 Indian states** and **10 international destinations** with one-click card creation for each ceremony.
- **AI Design Chatbot & Studio Writer** powered by server-side Gemini API endpoints (`/api/chat`, `/api/personalize`, `/api/refine`) that suggest complete card designs, matching world scenery, ritual ideas, and refined wording—plus instant photo upload directly inside chat.
- **Interactive Experience** with a 0–100% animated opening curtain, 3D door-opening page transitions from the index menu, light/dark theme toggle, local draft saving, and shareable card links.

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS 4, Lucide Icons
- **Backend / Serverless API:** Express (`server.ts` for local/full-stack hosting) + Vercel Serverless Functions (`/api/chat.ts`, `/api/personalize.ts`, `/api/refine.ts`, `/api/health.ts`) sharing unified handlers in `/api/_ai.ts`
- **AI Integration:** `@google/genai` (server-side only via `GEMINI_API_KEY`)

## Project Structure

```text
├── api/                  # Vercel serverless routes & shared AI handlers
│   ├── _ai.ts            # Shared Gemini API logic & response sanitization
│   ├── chat.ts           # POST /api/chat
│   ├── personalize.ts    # POST /api/personalize
│   ├── refine.ts         # POST /api/refine
│   └── health.ts         # GET /api/health
├── src/
│   ├── assets/images/    # High-resolution scenic & fine-art card backgrounds
│   ├── components/       # Landing, Gallery, Studio, Video Studio, Rituals, Chatbot, Footer
│   ├── data/             # 108 templates, 62 backgrounds, 32 video presets, 22 ritual sets
│   ├── types/            # Shared TypeScript interfaces & creator info
│   └── utils/            # PNG card export & shareable URL helpers
├── server.ts             # Express server for local development & Node hosting
├── vercel.json           # SPA rewrite config preserving /api/* routes
└── .env.example          # Environment variable template
```

## Local Development

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env` and set your Gemini API key:
   ```env
   GEMINI_API_KEY="your_gemini_api_key_here"
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

4. **Build & type-check:**
   ```bash
   npm run lint
   npm run build
   ```

## Deploying to Vercel

1. Push this repository to GitHub (make sure `api/`, `vercel.json`, and the updated `package.json` are committed).
2. Import the repository in [Vercel](https://vercel.com).
3. Go to **Project Settings → Environment Variables** and add:
   - **Key:** `GEMINI_API_KEY`
   - **Value:** Your Gemini API key (create one in Google AI Studio)
   - **Environments:** Select Production, Preview, and Development.
4. Click **Redeploy** on the latest deployment (new environment variables only apply after a fresh deploy).
5. Verify your API setup by visiting `https://<your-vercel-domain>/api/health` — it should return `{"ok":true,"aiConfigured":true}`.

> **Note:** Never commit your real `.env` file or API key to GitHub. Keep `GEMINI_API_KEY` stored only in Vercel Environment Variables (or your host's secrets manager).

## Creator

**Panth Shah** — Creator & Full-Stack Developer

- **LinkedIn:** [linkedin.com/in/panth-shah-445144389](https://www.linkedin.com/in/panth-shah-445144389)
- **GitHub:** [github.com/PanthShah2007](https://github.com/PanthShah2007)
- **Email:** [panthshah2007@gmail.com](mailto:panthshah2007@gmail.com)
