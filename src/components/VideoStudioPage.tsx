import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Download,
  Loader2,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { CARD_BACKGROUNDS, getBackgroundById } from '../data/backgrounds';

type ParticleKind = 'gold' | 'marigold' | 'rose' | 'stars' | 'snow';

interface VideoScene {
  id: string;
  label: string;
  backgroundId: string;
  eyebrow: string;
  headline: string;
  body: string;
  detail: string;
  particle: ParticleKind;
}

interface VideoPreset {
  id: string;
  name: string;
  category: string;
  description: string;
  scenes: VideoScene[];
}

const VIDEO_PRESETS: VideoPreset[] = [
  {
    id: 'destination-scenery-wedding',
    name: 'Destination Scenery Wedding Film',
    category: 'Natural Scenery · 5 Scenes',
    description: 'Waterfall mandap, Northern Lights, snowy Alps, sunset beach & lake palace.',
    scenes: [
      {
        id: 'd1',
        label: 'Waterfall',
        backgroundId: 'waterfall-mandap',
        eyebrow: 'Destination Wedding',
        headline: 'Aarav & Diya',
        body: 'Surrounded by cascading falls and sunlit mist, we invite you to witness our vows.',
        detail: '14 November 2026 · Waterfall Mandap',
        particle: 'gold',
      },
      {
        id: 'd2',
        label: 'Aurora',
        backgroundId: 'northern-lights',
        eyebrow: 'Under the Northern Lights',
        headline: 'Written in the Sky',
        body: 'Celebrate our twilight welcome evening beneath shimmering arctic ribbons.',
        detail: '15 November · 8:00 PM · Glass Observatory',
        particle: 'stars',
      },
      {
        id: 'd3',
        label: 'Alps Snow',
        backgroundId: 'snow-alps',
        eyebrow: 'Alpine Vow Renewal',
        headline: 'Pure & Timeless',
        body: 'Crisp mountain air, drifting snowflakes, and heartfelt promises.',
        detail: '16 November · 11:00 AM · Alpine Chapel',
        particle: 'snow',
      },
      {
        id: 'd4',
        label: 'Beach',
        backgroundId: 'sunset-beach',
        eyebrow: 'Golden Hour Shores',
        headline: 'Sunset Reception',
        body: 'Barefoot toasts, warm ocean breeze, and candlelit tables by the tide.',
        detail: '16 November · 5:30 PM · Coral Canopy',
        particle: 'rose',
      },
      {
        id: 'd5',
        label: 'Lake Palace',
        backgroundId: 'udaipur-lake',
        eyebrow: 'Grand Finale',
        headline: 'Diyas on the Water',
        body: 'Join us across shimmering reflections for music, feasting, and celebration.',
        detail: 'RSVP by 20 October · Udaipur Lakefront',
        particle: 'gold',
      },
    ],
  },
  {
    id: 'royal-indian-wedding',
    name: 'Royal Palace Wedding Film',
    category: 'Wedding Suite · 4 Scenes',
    description: 'Save the Date, Haldi, Garba & Sangeet, and Royal Wedding ceremony.',
    scenes: [
      {
        id: 's1',
        label: 'Save the Date',
        backgroundId: 'royal-maroon-gold',
        eyebrow: 'Shubh Vivah · Save the Date',
        headline: 'Aarav & Diya',
        body: 'With the blessings of our families, we joyfully invite you to celebrate our wedding.',
        detail: '14–16 November 2026 · Udaipur',
        particle: 'gold',
      },
      {
        id: 's2',
        label: 'Haldi & Pithi',
        backgroundId: 'marigold-saffron',
        eyebrow: 'Day One · Morning Sun',
        headline: 'Haldi & Pithi',
        body: 'Come dressed in hues of marigold for turmeric blessings, songs, and laughter.',
        detail: '14 November · 10:00 AM · Courtyard Lawn',
        particle: 'marigold',
      },
      {
        id: 's3',
        label: 'Garba & Sangeet',
        backgroundId: 'peacock-teal',
        eyebrow: 'Day One · Evening',
        headline: 'Garba & Sangeet',
        body: 'Join us beneath hanging lanterns for Raas-Garba, music, and royal dining.',
        detail: '14 November · 7:30 PM · Mirror Pavilion',
        particle: 'gold',
      },
      {
        id: 's4',
        label: 'Wedding & Reception',
        backgroundId: 'sapphire-celestial',
        eyebrow: 'The Sacred Union',
        headline: 'Vows & Gala Reception',
        body: 'Witness our sacred pheras followed by candlelit celebration under the stars.',
        detail: '15 November · 6:00 PM · City Palace Terrace',
        particle: 'stars',
      },
    ],
  },
  {
    id: 'celestial-reception',
    name: 'Celestial Evening Gala',
    category: 'Wedding & Reception · 3 Scenes',
    description: 'Midnight velvet constellations with shimmering gold foil transitions.',
    scenes: [
      {
        id: 'c1',
        label: 'Opening',
        backgroundId: 'sapphire-celestial',
        eyebrow: 'Written in the Stars',
        headline: 'Maya & Julian',
        body: 'Two journeys, one horizon. We invite you to share our brightest evening.',
        detail: '12 December 2026',
        particle: 'stars',
      },
      {
        id: 'c2',
        label: 'Dinner & Dance',
        backgroundId: 'royal-evening',
        eyebrow: 'Reception & Cocktails',
        headline: 'An Evening by Candlelight',
        body: 'Fine dining, heartfelt toasts, and dancing long into the midnight glow.',
        detail: '7:30 PM · The Grand Ballroom',
        particle: 'gold',
      },
      {
        id: 'c3',
        label: 'RSVP',
        backgroundId: 'obsidian-deco',
        eyebrow: 'Kindly Respond',
        headline: 'See You Under the Stars',
        body: 'Please confirm your presence as we raise a glass to forever.',
        detail: 'RSVP by 1 December · Black Tie Optional',
        particle: 'stars',
      },
    ],
  },
  {
    id: 'garden-botanical',
    name: 'Botanical Garden Romance',
    category: 'Wedding & Anniversary · 3 Scenes',
    description: 'Soft hand-painted roses, dahlias, and drifting blush petals.',
    scenes: [
      {
        id: 'g1',
        label: 'Invitation',
        backgroundId: 'wedding-botanical',
        eyebrow: 'Together With Our Families',
        headline: 'Ananya & Kabir',
        body: 'Come witness our vows in a blooming sunlit conservatory.',
        detail: 'Saturday, 22 November 2026',
        particle: 'rose',
      },
      {
        id: 'g2',
        label: 'The Ceremony',
        backgroundId: 'lotus-blush',
        eyebrow: 'Afternoon Vows',
        headline: 'Garden Exchange',
        body: 'Soft strings, fresh blossoms, and promises spoken from the heart.',
        detail: '4:00 PM · The Rose Courtyard',
        particle: 'rose',
      },
      {
        id: 'g3',
        label: 'Celebration',
        backgroundId: 'celebration-gala',
        eyebrow: 'Toasts & Sweets',
        headline: 'Celebrate Love With Us',
        body: 'Stay for champagne, acoustic music, and an unforgettable evening together.',
        detail: 'Kindly RSVP by 10 November',
        particle: 'gold',
      },
    ],
  },
  {
    id: 'milestone-celebration',
    name: 'Birthday & Milestone Film',
    category: 'Birthday / Anniversary · 3 Scenes',
    description: 'Glamorous warm champagne bokeh and floating golden sparkles.',
    scenes: [
      {
        id: 'm1',
        label: 'Toast',
        backgroundId: 'celebration-gala',
        eyebrow: 'You Are Invited',
        headline: 'A Toast to Elena',
        body: 'Join us in celebrating twenty-five radiant years of laughter and grace.',
        detail: 'Saturday, 19 December 2026',
        particle: 'gold',
      },
      {
        id: 'm2',
        label: 'Evening',
        backgroundId: 'burgundy-velvet',
        eyebrow: 'Cocktails & Music',
        headline: 'Dinner Under Warm Lights',
        body: 'Great company, cake, music, and memories waiting to be made.',
        detail: '8:00 PM · Rooftop Conservatory',
        particle: 'gold',
      },
      {
        id: 'm3',
        label: 'Join Us',
        backgroundId: 'sapphire-celestial',
        eyebrow: 'Save Your Spot',
        headline: 'Cheers to What’s Next',
        body: 'We cannot wait to raise a glass together.',
        detail: 'RSVP by 10 December',
        particle: 'stars',
      },
    ],
  },
];

interface Particle {
  x: number;
  y: number;
  size: number;
  speedY: number;
  speedX: number;
  alpha: number;
  rotation: number;
  rotSpeed: number;
}

const SCENE_DURATION = 4.2; // seconds per scene
const CROSSFADE_TIME = 0.75; // seconds
const CANVAS_W = 540;
const CANVAS_H = 960;

function createParticles(count: number): Particle[] {
  return Array.from({ length: count }).map(() => ({
    x: Math.random() * CANVAS_W,
    y: Math.random() * CANVAS_H,
    size: 2.5 + Math.random() * 6,
    speedY: 16 + Math.random() * 34,
    speedX: -12 + Math.random() * 24,
    alpha: 0.25 + Math.random() * 0.65,
    rotation: Math.random() * Math.PI * 2,
    rotSpeed: -1 + Math.random() * 2,
  }));
}

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxW: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let line = words[0];
  for (let i = 1; i < words.length; i++) {
    const test = `${line} ${words[i]}`;
    if (ctx.measureText(test).width <= maxW) {
      line = test;
    } else {
      lines.push(line);
      line = words[i];
    }
  }
  lines.push(line);
  return lines;
}

function easeOutCubic(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - c, 3);
}

interface VideoStudioPageProps {
  onNotify: (msg: string, kind?: 'success' | 'error') => void;
}

export function VideoStudioPage({ onNotify }: VideoStudioPageProps) {
  const [presetId, setPresetId] = useState(VIDEO_PRESETS[0].id);
  const [scenes, setScenes] = useState<VideoScene[]>(() =>
    VIDEO_PRESETS[0].scenes.map((s) => ({ ...s }))
  );
  const [selectedSceneIdx, setSelectedSceneIdx] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [soundOn, setSoundOn] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [recording, setRecording] = useState(false);
  const [recordPct, setRecordPct] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imagesRef = useRef<Record<string, HTMLImageElement>>({});
  const particlesRef = useRef<Particle[]>(createParticles(34));
  const audioCtxRef = useRef<AudioContext | null>(null);
  const audioTimerRef = useRef<number | null>(null);

  const totalDuration = scenes.length * SCENE_DURATION;

  // Preload all needed images
  useEffect(() => {
    const uniqueSrcs = new Set<string>();
    scenes.forEach((s) => {
      const bg = getBackgroundById(s.backgroundId);
      if (bg.src) uniqueSrcs.add(bg.src);
    });
    uniqueSrcs.forEach((src) => {
      if (imagesRef.current[src]) return;
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        imagesRef.current[src] = img;
      };
      img.src = src;
    });
  }, [scenes]);

  // Subtle Web Audio harp chime progression when sound enabled
  const stopAudio = useCallback(() => {
    if (audioTimerRef.current) {
      window.clearInterval(audioTimerRef.current);
      audioTimerRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (!soundOn || !playing) {
      stopAudio();
      return;
    }
    try {
      const AudioContextCtor = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioContextCtor();
      audioCtxRef.current = ctx;

      const chords = [
        [261.63, 329.63, 392.0, 493.88],
        [220.0, 261.63, 329.63, 392.0],
        [174.61, 220.0, 261.63, 329.63],
        [196.0, 246.94, 293.66, 392.0],
      ];
      let step = 0;

      const playArp = () => {
        const chord = chords[Math.floor(step / 4) % chords.length];
        const note = chord[step % chord.length];
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = note;
        gain.gain.setValueAtTime(0.0001, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.045, ctx.currentTime + 0.08);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.8);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 1.9);
        step++;
      };

      playArp();
      audioTimerRef.current = window.setInterval(playArp, 650);
    } catch {
      // ignore if autoplay blocked
    }

    return stopAudio;
  }, [soundOn, playing, stopAudio]);

  // Render a single scene onto canvas
  const drawSceneLayer = useCallback(
    (
      ctx: CanvasRenderingContext2D,
      scene: VideoScene,
      localT: number,
      alpha: number
    ) => {
      if (alpha <= 0.001) return;
      const bg = getBackgroundById(scene.backgroundId);
      const img = bg.src ? imagesRef.current[bg.src] : undefined;

      ctx.save();
      ctx.globalAlpha = alpha;

      // Ken Burns zoom animation
      const progress = Math.max(0, Math.min(1, localT / SCENE_DURATION));
      const kenBurns = 1.0 + progress * 0.09;

      if (img) {
        const zoom = (bg.zoom ?? 1.15) * kenBurns;
        const scale = Math.max(CANVAS_W / img.width, CANVAS_H / img.height) * zoom;
        const drawW = img.width * scale;
        const drawH = img.height * scale;
        const dx = (CANVAS_W - drawW) / 2;
        const dy = (CANVAS_H - drawH) / 2;
        ctx.save();
        if (bg.cssFilter) ctx.filter = bg.cssFilter;
        ctx.drawImage(img, dx, dy, drawW, drawH);
        ctx.restore();
      } else {
        ctx.fillStyle = bg.isDark ? '#141210' : '#F3ECE2';
        ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
      }

      // Soft center contrast glow for effortless legibility
      const veil = ctx.createRadialGradient(
        CANVAS_W / 2,
        CANVAS_H / 2,
        30,
        CANVAS_W / 2,
        CANVAS_H / 2,
        CANVAS_W * 0.72
      );
      if (bg.isDark) {
        veil.addColorStop(0, 'rgba(8, 10, 14, 0.34)');
        veil.addColorStop(1, 'rgba(8, 10, 14, 0.14)');
      } else {
        veil.addColorStop(0, 'rgba(252, 248, 240, 0.56)');
        veil.addColorStop(1, 'rgba(252, 248, 240, 0.08)');
      }
      ctx.fillStyle = veil;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      // Animated staggered typography
      const tEyebrow = easeOutCubic((localT - 0.15) / 0.75);
      const tHead = easeOutCubic((localT - 0.35) / 0.85);
      const tLine = easeOutCubic((localT - 0.55) / 0.8);
      const tBody = easeOutCubic((localT - 0.75) / 0.85);
      const tDetail = easeOutCubic((localT - 1.0) / 0.85);

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      // Eyebrow
      ctx.save();
      ctx.globalAlpha = alpha * tEyebrow;
      ctx.fillStyle = bg.defaultAccent;
      ctx.font = '600 13px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(scene.eyebrow.toUpperCase(), CANVAS_W / 2, 340 + (1 - tEyebrow) * 18);
      ctx.restore();

      // Headline
      ctx.save();
      ctx.globalAlpha = alpha * tHead;
      ctx.font = '600 48px "Cormorant Garamond", Georgia, serif';
      if (bg.isDark) {
        const g = ctx.createLinearGradient(120, 390, 420, 450);
        g.addColorStop(0, '#C99D4A');
        g.addColorStop(0.5, '#F8E7B6');
        g.addColorStop(1, '#BE8F38');
        ctx.fillStyle = g;
      } else {
        ctx.fillStyle = bg.defaultInk;
      }
      const hLines = wrapLines(ctx, scene.headline, 360);
      hLines.forEach((line, i) => {
        ctx.fillText(line, CANVAS_W / 2, 412 + i * 52 + (1 - tHead) * 24);
      });
      ctx.restore();

      const afterH = 412 + hLines.length * 52 + 8;

      // Ornamental gold rule expanding outward
      ctx.save();
      ctx.globalAlpha = alpha * tLine;
      ctx.strokeStyle = bg.defaultAccent;
      ctx.lineWidth = 1.6;
      const halfLen = 58 * tLine;
      ctx.beginPath();
      ctx.moveTo(CANVAS_W / 2 - halfLen, afterH);
      ctx.lineTo(CANVAS_W / 2 + halfLen, afterH);
      ctx.stroke();
      ctx.fillStyle = bg.defaultAccent;
      ctx.beginPath();
      ctx.arc(CANVAS_W / 2, afterH, 3.2 * tLine, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Body
      ctx.save();
      ctx.globalAlpha = alpha * tBody;
      ctx.fillStyle = bg.defaultInk;
      ctx.font = '400 22px "Cormorant Garamond", Georgia, serif';
      const bLines = wrapLines(ctx, scene.body, 340);
      bLines.forEach((line, i) => {
        ctx.fillText(line, CANVAS_W / 2, afterH + 46 + i * 31 + (1 - tBody) * 18);
      });
      ctx.restore();

      // Event detail pill line
      ctx.save();
      ctx.globalAlpha = alpha * tDetail;
      ctx.fillStyle = bg.defaultAccent;
      ctx.font = '600 14px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(
        scene.detail,
        CANVAS_W / 2,
        afterH + 68 + bLines.length * 31 + (1 - tDetail) * 16
      );
      ctx.restore();

      ctx.restore();
    },
    []
  );

  const drawParticles = useCallback(
    (ctx: CanvasRenderingContext2D, kind: ParticleKind, dt: number) => {
      const particles = particlesRef.current;
      particles.forEach((p) => {
        p.y += p.speedY * dt;
        p.x += (p.speedX + Math.sin(p.y * 0.02) * 14) * dt;
        p.rotation += p.rotSpeed * dt;
        if (p.y > CANVAS_H + 16) {
          p.y = -12;
          p.x = Math.random() * CANVAS_W;
        }
        if (p.x < -16) p.x = CANVAS_W + 12;
        if (p.x > CANVAS_W + 16) p.x = -12;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.globalAlpha = p.alpha;

        if (kind === 'marigold') {
          ctx.fillStyle = p.size > 5.5 ? '#F59E0B' : '#FDE047';
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size, p.size * 0.62, 0, 0, Math.PI * 2);
          ctx.fill();
        } else if (kind === 'rose') {
          ctx.fillStyle = p.size > 5.5 ? '#E8A4AF' : '#F6D3D8';
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size * 1.1, p.size * 0.68, 0, 0, Math.PI * 2);
          ctx.fill();
        } else if (kind === 'stars') {
          ctx.fillStyle = '#F7E2A6';
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.42, 0, Math.PI * 2);
          ctx.fill();
        } else if (kind === 'snow') {
          ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.56, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = '#E8C574';
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.48, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      });
    },
    []
  );

  // Main animation loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastTime = performance.now();
    let localElapsed = elapsed;

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (playing || recording) {
        localElapsed += dt;
        if (!recording && localElapsed >= totalDuration) {
          localElapsed = 0;
        }
        setElapsed(localElapsed);
      }

      const clamped = Math.min(localElapsed, totalDuration - 0.001);
      const sceneIdx = Math.floor(clamped / SCENE_DURATION);
      const localT = clamped - sceneIdx * SCENE_DURATION;
      const currentScene = scenes[sceneIdx] || scenes[0];
      const nextScene = scenes[(sceneIdx + 1) % scenes.length];

      ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
      drawSceneLayer(ctx, currentScene, localT, 1);

      if (localT > SCENE_DURATION - CROSSFADE_TIME && nextScene && sceneIdx < scenes.length - 1) {
        const fade = (localT - (SCENE_DURATION - CROSSFADE_TIME)) / CROSSFADE_TIME;
        drawSceneLayer(ctx, nextScene, fade * CROSSFADE_TIME, fade);
      }

      drawParticles(ctx, currentScene.particle, dt);

      if (recording) {
        setRecordPct(Math.min(100, Math.round((localElapsed / totalDuration) * 100)));
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, [playing, recording, scenes, totalDuration, drawSceneLayer, drawParticles]);

  const handleSelectPreset = (preset: VideoPreset) => {
    setPresetId(preset.id);
    setScenes(preset.scenes.map((s) => ({ ...s })));
    setSelectedSceneIdx(0);
    setElapsed(0);
    setPlaying(true);
  };

  const updateScene = <K extends keyof VideoScene>(key: K, value: VideoScene[K]) => {
    setScenes((prev) =>
      prev.map((s, i) => (i === selectedSceneIdx ? { ...s, [key]: value } : s))
    );
  };

  const handleExportVideo = async () => {
    const canvas = canvasRef.current;
    if (!canvas || typeof MediaRecorder === 'undefined') {
      onNotify('Video export is not supported in this browser.', 'error');
      return;
    }

    try {
      const stream = canvas.captureStream(30);
      const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
        ? 'video/webm;codecs=vp9'
        : 'video/webm';
      const recorder = new MediaRecorder(stream, { mimeType });
      const chunks: BlobPart[] = [];

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunks.push(e.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'video/webm' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `vellum-verse-${presetId}.webm`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.setTimeout(() => URL.revokeObjectURL(url), 4000);
        setRecording(false);
        setRecordPct(0);
        onNotify('Animated invitation video downloaded!', 'success');
      };

      setElapsed(0);
      setPlaying(true);
      setRecording(true);
      setRecordPct(0);
      recorder.start();

      window.setTimeout(() => {
        if (recorder.state === 'recording') {
          recorder.stop();
        }
      }, totalDuration * 1000 + 250);
    } catch {
      setRecording(false);
      onNotify('Could not export video. Try again in Chrome or Edge.', 'error');
    }
  };

  const currentSceneIdx = Math.min(scenes.length - 1, Math.floor(elapsed / SCENE_DURATION));
  const activeScene = scenes[selectedSceneIdx] || scenes[0];

  const inputClass =
    'w-full rounded-md border border-[#DCD5CC] bg-white px-3.5 py-2.5 text-sm text-[#171514] focus:border-[#8A283A] focus:outline-none dark:border-[#322D2A] dark:bg-[#141211] dark:text-[#F3EFEA] dark:focus:border-[#DFB66A]';

  return (
    <main className="mx-auto max-w-7xl px-6 py-12 lg:px-10 lg:py-16">
      <div className="flex flex-col justify-between gap-6 border-b border-[#E5DFD7] pb-8 md:flex-row md:items-end dark:border-[#262321]">
        <div>
          <p className="mb-2 text-xs font-medium tracking-[0.16em] text-[#8A283A] uppercase dark:text-[#DFB66A]">
            Animated Invitation Cinema
          </p>
          <h1 className="font-display text-4xl font-medium tracking-tight text-[#171514] sm:text-5xl dark:text-[#F5F1EC]">
            Wedding &amp; Event Video Invitations
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#5C554F] dark:text-[#ABA49C]">
            Create multi-chapter animated video invitations with drifting petals, golden
            sparkle dust, Ken Burns motion, ambient harp chords, and instant WebM video
            download for WhatsApp &amp; Instagram Stories.
          </p>
        </div>

        <button
          type="button"
          disabled={recording}
          onClick={handleExportVideo}
          className="inline-flex shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-md bg-[#8A283A] px-6 py-3 text-sm font-medium text-[#FDFBF9] transition-colors hover:bg-[#701F2E] disabled:opacity-65 dark:bg-[#C95C71] dark:text-[#120B0C]"
        >
          {recording ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Download className="h-4 w-4" />
          )}
          {recording ? `Recording Film ${recordPct}%` : 'Download Video (.webm)'}
        </button>
      </div>

      {/* Theme Preset Strip */}
      <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {VIDEO_PRESETS.map((preset) => {
          const active = preset.id === presetId;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => handleSelectPreset(preset)}
              className={`cursor-pointer rounded-md border p-4 text-left transition-colors ${
                active
                  ? 'border-[#8A283A] bg-[#F6ECEE] dark:border-[#DFB66A] dark:bg-[#231B12]'
                  : 'border-[#E2DBD2] bg-white hover:border-[#BDB3A7] dark:border-[#2C2825] dark:bg-[#171514]'
              }`}
            >
              <p className="text-[11px] font-medium text-[#8A283A] dark:text-[#DFB66A]">
                {preset.category}
              </p>
              <h2 className="mt-1 font-display text-xl font-medium text-[#171514] dark:text-[#F3EFEA]">
                {preset.name}
              </h2>
              <p className="mt-1 text-xs text-[#6B645D] dark:text-[#9D968E]">
                {preset.description}
              </p>
            </button>
          );
        })}
      </div>

      {/* Split Video Player & Editor */}
      <div className="mt-10 grid gap-10 lg:grid-cols-12 lg:items-start">
        {/* Live 9:16 Video Canvas */}
        <section className="flex flex-col items-center lg:col-span-5">
          <div className="relative overflow-hidden rounded-xl border border-[#DFD8CF] bg-[#120F0E] shadow-2xl dark:border-[#322C28]">
            <canvas
              ref={canvasRef}
              width={CANVAS_W}
              height={CANVAS_H}
              className="block h-[580px] w-auto max-w-full sm:h-[640px]"
            />
          </div>

          {/* Player Controls */}
          <div className="mt-4 flex w-full max-w-[360px] flex-col gap-3">
            <div className="flex items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => setPlaying((p) => !p)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-[#171514] px-4 py-2 text-xs font-medium text-[#F7F5F2] dark:bg-[#F3EFEA] dark:text-[#12100F]"
              >
                {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                {playing ? 'Pause' : 'Play'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setElapsed(0);
                  setPlaying(true);
                }}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#DCD5CC] bg-white px-3.5 py-2 text-xs font-medium text-[#171514] dark:border-[#322D2A] dark:bg-[#191715] dark:text-[#F3EFEA]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Replay
              </button>
              <button
                type="button"
                onClick={() => setSoundOn((s) => !s)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#DCD5CC] bg-white px-3.5 py-2 text-xs font-medium text-[#171514] dark:border-[#322D2A] dark:bg-[#191715] dark:text-[#F3EFEA]"
              >
                {soundOn ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
                {soundOn ? 'Sound On' : 'Muted'}
              </button>
            </div>

            {/* Chapter Scrubber */}
            <div className="flex gap-1.5">
              {scenes.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    setElapsed(idx * SCENE_DURATION);
                    setSelectedSceneIdx(idx);
                  }}
                  className={`flex-1 cursor-pointer rounded py-1.5 text-[10px] font-medium transition-colors ${
                    currentSceneIdx === idx
                      ? 'bg-[#8A283A] text-white dark:bg-[#DFB66A] dark:text-[#120F0E]'
                      : 'bg-[#ECE7E0] text-[#5C554F] dark:bg-[#23201E] dark:text-[#A59E96]'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Scene Editor */}
        <aside className="rounded-lg border border-[#E2DBD2] bg-white p-6 sm:p-8 lg:col-span-7 dark:border-[#2B2724] dark:bg-[#171514]">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5DFD7] pb-4 dark:border-[#282421]">
            <h2 className="font-display text-2xl font-medium text-[#171514] dark:text-[#F3EFEA]">
              Customize Video Chapters
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {scenes.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    setSelectedSceneIdx(idx);
                    setElapsed(idx * SCENE_DURATION + 1.2);
                    setPlaying(false);
                  }}
                  className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium ${
                    selectedSceneIdx === idx
                      ? 'bg-[#171514] text-white dark:bg-[#F3EFEA] dark:text-[#12100F]'
                      : 'border border-[#DCD5CC] text-[#5A534E] dark:border-[#322D2A] dark:text-[#ABA49C]'
                  }`}
                >
                  {idx + 1}. {s.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-6 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#5A534E] dark:text-[#B5AEA6]">
                Scene Eyebrow
              </label>
              <input
                type="text"
                value={activeScene.eyebrow}
                onChange={(e) => updateScene('eyebrow', e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#5A534E] dark:text-[#B5AEA6]">
                Couple / Headline
              </label>
              <input
                type="text"
                value={activeScene.headline}
                onChange={(e) => updateScene('headline', e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#5A534E] dark:text-[#B5AEA6]">
                Message Line
              </label>
              <textarea
                rows={2}
                value={activeScene.body}
                onChange={(e) => updateScene('body', e.target.value)}
                className={inputClass}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#5A534E] dark:text-[#B5AEA6]">
                  Date / Time / Venue
                </label>
                <input
                  type="text"
                  value={activeScene.detail}
                  onChange={(e) => updateScene('detail', e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#5A534E] dark:text-[#B5AEA6]">
                  Floating Animation Effect
                </label>
                <select
                  value={activeScene.particle}
                  onChange={(e) => updateScene('particle', e.target.value as ParticleKind)}
                  className={inputClass}
                >
                  <option value="gold">Golden Sparkle Dust</option>
                  <option value="snow">Falling Alpine Snowflakes</option>
                  <option value="marigold">Falling Marigold Petals</option>
                  <option value="rose">Falling Blush Rose Petals</option>
                  <option value="stars">Twinkling Starlight</option>
                </select>
              </div>
            </div>

            <div>
              <span className="mb-2 block text-xs font-medium text-[#5A534E] dark:text-[#B5AEA6]">
                Scene Scenery &amp; Artwork
              </span>
              <div className="grid grid-cols-5 gap-2 sm:grid-cols-6">
                {CARD_BACKGROUNDS.slice(0, 18).map((bg) => {
                  const active = activeScene.backgroundId === bg.id;
                  return (
                    <button
                      key={bg.id}
                      type="button"
                      onClick={() => updateScene('backgroundId', bg.id)}
                      title={bg.name}
                      className={`aspect-[3/4] cursor-pointer overflow-hidden rounded-sm border-2 ${
                        active
                          ? 'border-[#8A283A] dark:border-[#DFB66A]'
                          : 'border-[#E2DBD2] dark:border-[#2E2A27]'
                      }`}
                    >
                      {bg.src && (
                        <img
                          src={bg.src}
                          alt={bg.name}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover"
                          style={{
                            transform: `scale(${bg.zoom ?? 1.1})`,
                            filter: bg.cssFilter,
                          }}
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}
