import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Download,
  Loader2,
  Pause,
  Play,
  RotateCcw,
  Search,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { CARD_BACKGROUNDS, getBackgroundById } from '../data/backgrounds';
import {
  VIDEO_CATEGORIES,
  VIDEO_PRESETS,
  type ParticleKind,
  type VideoCategory,
  type VideoPreset,
  type VideoScene,
} from '../data/videoPresets';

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
    size: 2.8 + Math.random() * 6.2,
    speedY: 16 + Math.random() * 34,
    speedX: -12 + Math.random() * 24,
    alpha: 0.28 + Math.random() * 0.65,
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

function pickRecorderOptions(): { mimeType?: string; ext: 'webm' | 'mp4'; fallbackType: string } {
  if (typeof MediaRecorder === 'undefined') {
    return { ext: 'webm', fallbackType: 'video/webm' };
  }
  const candidates: Array<{ mimeType: string; ext: 'webm' | 'mp4'; fallbackType: string }> = [
    { mimeType: 'video/webm;codecs=vp9', ext: 'webm', fallbackType: 'video/webm' },
    { mimeType: 'video/webm;codecs=vp8', ext: 'webm', fallbackType: 'video/webm' },
    { mimeType: 'video/webm', ext: 'webm', fallbackType: 'video/webm' },
    { mimeType: 'video/mp4;codecs=avc1.42E01E', ext: 'mp4', fallbackType: 'video/mp4' },
    { mimeType: 'video/mp4', ext: 'mp4', fallbackType: 'video/mp4' },
  ];
  for (const candidate of candidates) {
    try {
      if (MediaRecorder.isTypeSupported(candidate.mimeType)) {
        return candidate;
      }
    } catch {
      // ignore unsupported query
    }
  }
  return { ext: 'webm', fallbackType: 'video/webm' };
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

interface VideoStudioPageProps {
  onNotify: (msg: string, kind?: 'success' | 'error') => void;
}

export function VideoStudioPage({ onNotify }: VideoStudioPageProps) {
  const [selectedCategory, setSelectedCategory] = useState<VideoCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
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
  const [exportedVideo, setExportedVideo] = useState<{
    url: string;
    filename: string;
    sizeLabel: string;
  } | null>(null);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const playerSectionRef = useRef<HTMLDivElement>(null);
  const imagesRef = useRef<Record<string, HTMLImageElement>>({});
  const particlesRef = useRef<Particle[]>(createParticles(36));
  const audioCtxRef = useRef<AudioContext | null>(null);
  const audioTimerRef = useRef<number | null>(null);

  const elapsedRef = useRef(0);
  const playingRef = useRef(playing);
  const recordingRef = useRef(recording);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const recordTimerRef = useRef<number | null>(null);
  const lastUiSyncRef = useRef(0);

  useEffect(() => {
    playingRef.current = playing;
  }, [playing]);

  useEffect(() => {
    recordingRef.current = recording;
  }, [recording]);

  useEffect(() => {
    return () => {
      if (recordTimerRef.current) window.clearTimeout(recordTimerRef.current);
      if (recorderRef.current && recorderRef.current.state === 'recording') {
        try {
          recorderRef.current.stop();
        } catch {
          // ignore
        }
      }
    };
  }, []);

  useEffect(() => {
    const url = exportedVideo?.url;
    return () => {
      if (url) {
        URL.revokeObjectURL(url);
      }
    };
  }, [exportedVideo?.url]);

  const totalDuration = scenes.length * SCENE_DURATION;

  const filteredPresets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return VIDEO_PRESETS.filter((preset) => {
      if (selectedCategory !== 'All' && preset.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        preset.name.toLowerCase().includes(q) ||
        preset.category.toLowerCase().includes(q) ||
        preset.description.toLowerCase().includes(q)
      );
    });
  }, [selectedCategory, searchQuery]);

  const loadImage = useCallback((src: string): Promise<HTMLImageElement | null> => {
    const cached = imagesRef.current[src];
    if (cached && cached.complete && cached.naturalWidth > 0) {
      return Promise.resolve(cached);
    }
    return new Promise((resolve) => {
      const img = new Image();
      const isExternal = /^https?:\/\//i.test(src) && !src.startsWith(window.location.origin);
      if (isExternal) {
        img.crossOrigin = 'anonymous';
      }
      img.onload = () => {
        imagesRef.current[src] = img;
        resolve(img);
      };
      img.onerror = () => resolve(null);
      img.src = src;
    });
  }, []);

  // Preload active scene images
  useEffect(() => {
    const uniqueSrcs = new Set<string>();
    scenes.forEach((s) => {
      const bg = getBackgroundById(s.backgroundId);
      if (bg.src) uniqueSrcs.add(bg.src);
    });
    uniqueSrcs.forEach((src) => {
      void loadImage(src);
    });
  }, [scenes, loadImage]);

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
      const AudioContextCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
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

  const drawSceneLayer = useCallback(
    (ctx: CanvasRenderingContext2D, scene: VideoScene, localT: number, alpha: number) => {
      if (alpha <= 0.001) return;
      const bg = getBackgroundById(scene.backgroundId);
      const img = bg.src ? imagesRef.current[bg.src] : undefined;

      ctx.save();
      ctx.globalAlpha = alpha;

      // Smooth Ken Burns zoom & gentle pan
      const progress = Math.max(0, Math.min(1, localT / SCENE_DURATION));
      const kenBurns = 1.0 + progress * 0.095;

      if (img) {
        const zoom = (bg.zoom ?? 1.08) * kenBurns;
        const scale = Math.max(CANVAS_W / img.width, CANVAS_H / img.height) * zoom;
        const drawW = img.width * scale;
        const drawH = img.height * scale;
        const dx = (CANVAS_W - drawW) / 2;
        const dy = (CANVAS_H - drawH) / 2 - progress * 12;
        ctx.save();
        if (bg.cssFilter) ctx.filter = bg.cssFilter;
        ctx.drawImage(img, dx, dy, drawW, drawH);
        ctx.restore();
      } else {
        ctx.fillStyle = bg.isDark ? '#141210' : '#F3ECE2';
        ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
      }

      // Upper & lower cinematic gradient veil so couple & scenery stay crisp while text pops
      const grad = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
      if (bg.isDark) {
        grad.addColorStop(0, 'rgba(6, 9, 14, 0.70)');
        grad.addColorStop(0.32, 'rgba(6, 9, 14, 0.25)');
        grad.addColorStop(0.62, 'rgba(6, 9, 14, 0.16)');
        grad.addColorStop(1, 'rgba(6, 9, 14, 0.80)');
      } else {
        grad.addColorStop(0, 'rgba(252, 249, 243, 0.76)');
        grad.addColorStop(0.34, 'rgba(252, 249, 243, 0.22)');
        grad.addColorStop(0.62, 'rgba(10, 9, 10, 0.10)');
        grad.addColorStop(1, 'rgba(10, 9, 10, 0.80)');
      }
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      // Subtle luxury hairline border frame
      ctx.save();
      ctx.strokeStyle = 'rgba(243, 208, 130, 0.42)';
      ctx.lineWidth = 1.4;
      ctx.strokeRect(20, 20, CANVAS_W - 40, CANVAS_H - 40);
      ctx.restore();

      // Animated staggered typography: eyebrow & headline float elegantly in upper sky, message/detail at lower band
      const tEyebrow = easeOutCubic((localT - 0.12) / 0.75);
      const tHead = easeOutCubic((localT - 0.30) / 0.85);
      const tLine = easeOutCubic((localT - 0.50) / 0.75);
      const tBody = easeOutCubic((localT - 0.72) / 0.85);
      const tDetail = easeOutCubic((localT - 0.96) / 0.85);

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      // Top Eyebrow
      ctx.save();
      ctx.globalAlpha = alpha * tEyebrow;
      ctx.fillStyle = bg.isDark ? '#F5D58B' : '#8A283A';
      ctx.font = '600 13px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(scene.eyebrow.toUpperCase(), CANVAS_W / 2, 118 + (1 - tEyebrow) * 16);
      ctx.restore();

      // Top Headline
      ctx.save();
      ctx.globalAlpha = alpha * tHead;
      ctx.font = '600 48px "Cormorant Garamond", Georgia, serif';
      if (bg.isDark) {
        const g = ctx.createLinearGradient(110, 145, 430, 210);
        g.addColorStop(0, '#D4A852');
        g.addColorStop(0.5, '#FAF0CE');
        g.addColorStop(1, '#C9983F');
        ctx.fillStyle = g;
      } else {
        ctx.fillStyle = '#221B17';
      }
      const hLines = wrapLines(ctx, scene.headline, 410);
      hLines.forEach((line, i) => {
        ctx.fillText(line, CANVAS_W / 2, 168 + i * 50 + (1 - tHead) * 20);
      });
      ctx.restore();

      const afterH = 168 + hLines.length * 50 + 2;

      // Ornamental rule expanding outward under headline
      ctx.save();
      ctx.globalAlpha = alpha * tLine;
      ctx.strokeStyle = bg.isDark ? '#F3D082' : '#8A283A';
      ctx.lineWidth = 1.5;
      const halfLen = 54 * tLine;
      ctx.beginPath();
      ctx.moveTo(CANVAS_W / 2 - halfLen, afterH);
      ctx.lineTo(CANVAS_W / 2 + halfLen, afterH);
      ctx.stroke();
      ctx.fillStyle = bg.isDark ? '#F3D082' : '#8A283A';
      ctx.beginPath();
      ctx.arc(CANVAS_W / 2, afterH, 3 * tLine, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Lower body message (keeps middle clear so couples, waterfalls & monuments shine unobstructed!)
      ctx.save();
      ctx.globalAlpha = alpha * tBody;
      ctx.fillStyle = '#FAF6EF';
      ctx.font = '400 22px "Cormorant Garamond", Georgia, serif';
      const bLines = wrapLines(ctx, scene.body, 380);
      const bodyStartY = 810 - bLines.length * 29;
      bLines.forEach((line, i) => {
        ctx.fillText(line, CANVAS_W / 2, bodyStartY + i * 29 + (1 - tBody) * 16);
      });
      ctx.restore();

      // Lower detail line
      ctx.save();
      ctx.globalAlpha = alpha * tDetail;
      ctx.fillStyle = '#F5D58B';
      ctx.font = '600 14px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(scene.detail, CANVAS_W / 2, 868 + (1 - tDetail) * 14);
      ctx.restore();

      ctx.restore();
    },
    []
  );

  const drawParticles = useCallback(
    (ctx: CanvasRenderingContext2D, kind: ParticleKind, dt: number) => {
      const particles = particlesRef.current;
      particles.forEach((p) => {
        const rising = kind === 'lanterns';
        p.y += (rising ? -p.speedY * 0.8 : p.speedY) * dt;
        p.x += (p.speedX * (rising ? 0.45 : 1) + Math.sin(p.y * 0.02) * 14) * dt;
        p.rotation += p.rotSpeed * dt;

        if (rising && p.y < -24) {
          p.y = CANVAS_H + 18;
          p.x = Math.random() * CANVAS_W;
        } else if (!rising && p.y > CANVAS_H + 18) {
          p.y = -14;
          p.x = Math.random() * CANVAS_W;
        }
        if (p.x < -18) p.x = CANVAS_W + 14;
        if (p.x > CANVAS_W + 18) p.x = -14;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(rising ? 0 : p.rotation);
        ctx.globalAlpha = p.alpha;

        if (kind === 'marigold') {
          ctx.fillStyle = p.size > 5.8 ? '#F59E0B' : '#FDE047';
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size, p.size * 0.62, 0, 0, Math.PI * 2);
          ctx.fill();
        } else if (kind === 'rose') {
          ctx.fillStyle = p.size > 5.8 ? '#E8A4AF' : '#F6D3D8';
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size * 1.1, p.size * 0.68, 0, 0, Math.PI * 2);
          ctx.fill();
        } else if (kind === 'sakura') {
          ctx.fillStyle = p.size > 5.5 ? '#FBCFE8' : '#F9A8D4';
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size * 1.15, p.size * 0.6, 0, 0, Math.PI * 2);
          ctx.fill();
        } else if (kind === 'lanterns') {
          const r = p.size * 1.25;
          const glow = ctx.createRadialGradient(0, 0, 1, 0, 0, r * 2.4);
          glow.addColorStop(0, 'rgba(255, 224, 130, 0.92)');
          glow.addColorStop(0.5, 'rgba(245, 158, 11, 0.35)');
          glow.addColorStop(1, 'rgba(245, 158, 11, 0)');
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(0, 0, r * 2.4, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#FEF3C7';
          ctx.fillRect(-r * 0.45, -r * 0.6, r * 0.9, r * 1.1);
        } else if (kind === 'stars') {
          ctx.fillStyle = '#F7E2A6';
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.42, 0, Math.PI * 2);
          ctx.fill();
        } else if (kind === 'snow') {
          ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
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

  // Main animation loop (refs prevent React re-renders from dropping frames during recording)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastTime = performance.now();

    const frame = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const isRec = recordingRef.current;
      if (playingRef.current || isRec) {
        elapsedRef.current += dt;
        if (!isRec && elapsedRef.current >= totalDuration) {
          elapsedRef.current = 0;
        }
      }

      const clamped = Math.max(0, Math.min(elapsedRef.current, totalDuration - 0.001));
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

      if (now - lastUiSyncRef.current > 100) {
        lastUiSyncRef.current = now;
        setElapsed(elapsedRef.current);
        if (isRec) {
          setRecordPct(Math.min(100, Math.round((elapsedRef.current / totalDuration) * 100)));
        }
      }

      if (isRec && elapsedRef.current >= totalDuration) {
        const rec = recorderRef.current;
        if (rec && rec.state === 'recording') {
          setRecordPct(100);
          try {
            rec.requestData();
          } catch {
            // ignore
          }
          rec.stop();
        }
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, [scenes, totalDuration, drawSceneLayer, drawParticles]);

  const seekTo = (t: number) => {
    const next = Math.max(0, Math.min(t, totalDuration));
    elapsedRef.current = next;
    setElapsed(next);
  };

  const handleSelectPreset = (preset: VideoPreset, shouldScroll = false) => {
    if (recordingRef.current) return;
    setPresetId(preset.id);
    setScenes(preset.scenes.map((s) => ({ ...s })));
    setSelectedSceneIdx(0);
    setExportedVideo(null);
    seekTo(0);
    setPlaying(true);
    if (shouldScroll) {
      playerSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const updateScene = <K extends keyof VideoScene>(key: K, value: VideoScene[K]) => {
    setScenes((prev) =>
      prev.map((s, i) => (i === selectedSceneIdx ? { ...s, [key]: value } : s))
    );
  };

  const triggerDownload = (url: string, filename: string) => {
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.rel = 'noopener';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleCancelRecording = () => {
    if (recordTimerRef.current) {
      window.clearTimeout(recordTimerRef.current);
      recordTimerRef.current = null;
    }
    recordingRef.current = false;
    setRecording(false);
    setRecordPct(0);
    const rec = recorderRef.current;
    if (rec && rec.state === 'recording') {
      rec.onstop = () => {
        rec.stream.getTracks().forEach((t) => t.stop());
      };
      try {
        rec.stop();
      } catch {
        // ignore
      }
    }
    recorderRef.current = null;
  };

  const handleExportVideo = async () => {
    const canvas = canvasRef.current;
    if (!canvas) {
      onNotify('Video preview is not ready yet. Please try again.', 'error');
      return;
    }
    if (typeof canvas.captureStream !== 'function' || typeof MediaRecorder === 'undefined') {
      onNotify('Video recording is not supported in this browser. Please try Chrome, Edge, Firefox, or Safari 16+.', 'error');
      return;
    }

    // Ensure every scene image is fully loaded before recording frame 0
    const srcs = scenes
      .map((s) => getBackgroundById(s.backgroundId).src)
      .filter((src): src is string => Boolean(src));
    await Promise.all(srcs.map((src) => loadImage(src)));

    if (exportedVideo?.url) {
      setExportedVideo(null);
    }

    const { mimeType, ext, fallbackType } = pickRecorderOptions();
    let stream: MediaStream | null = null;

    try {
      stream = canvas.captureStream(30);
      const options: MediaRecorderOptions = { videoBitsPerSecond: 2_500_000 };
      if (mimeType) {
        options.mimeType = mimeType;
      }

      let recorder: MediaRecorder;
      try {
        recorder = new MediaRecorder(stream, options);
      } catch {
        recorder = new MediaRecorder(stream);
      }

      const chunks: BlobPart[] = [];
      recorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          chunks.push(e.data);
        }
      };

      recorder.onerror = () => {
        if (recordTimerRef.current) {
          window.clearTimeout(recordTimerRef.current);
          recordTimerRef.current = null;
        }
        stream?.getTracks().forEach((t) => t.stop());
        recorderRef.current = null;
        recordingRef.current = false;
        setRecording(false);
        setRecordPct(0);
        onNotify('Video recording failed. Please try again.', 'error');
      };

      recorder.onstop = () => {
        if (recordTimerRef.current) {
          window.clearTimeout(recordTimerRef.current);
          recordTimerRef.current = null;
        }
        stream?.getTracks().forEach((t) => t.stop());
        recorderRef.current = null;
        recordingRef.current = false;
        setRecording(false);
        setRecordPct(0);

        if (chunks.length === 0) {
          onNotify('Recorded video was empty. Keep this tab active and try again.', 'error');
          return;
        }

        const actualType = recorder.mimeType || fallbackType;
        const finalExt: 'webm' | 'mp4' = actualType.includes('mp4') ? 'mp4' : ext;
        const blob = new Blob(chunks, { type: actualType });
        if (blob.size === 0) {
          onNotify('Could not finalize video file. Please try again.', 'error');
          return;
        }

        const url = URL.createObjectURL(blob);
        const filename = `vellum-verse-${presetId}.${finalExt}`;
        setExportedVideo({
          url,
          filename,
          sizeLabel: formatFileSize(blob.size),
        });
        triggerDownload(url, filename);
        onNotify('Video ready! If download did not start automatically, click Save Video below.', 'success');
      };

      // Reset synchronously to frame 0 before recording begins
      seekTo(0);
      playingRef.current = true;
      setPlaying(true);
      recordingRef.current = true;
      setRecording(true);
      setRecordPct(0);

      // Scroll player into view on desktop/mobile so canvas stays actively painted
      playerSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

      // Timesliced recording flushes chunks reliably across browsers and iframes
      recorder.start(250);

      // Safety fallback timeout in case RAF is throttled in a background tab
      recordTimerRef.current = window.setTimeout(() => {
        if (recorder.state === 'recording') {
          try {
            recorder.requestData();
          } catch {
            // ignore
          }
          recorder.stop();
        }
      }, totalDuration * 1000 + 1800);
    } catch {
      stream?.getTracks().forEach((t) => t.stop());
      recorderRef.current = null;
      recordingRef.current = false;
      setRecording(false);
      setRecordPct(0);
      onNotify('Could not start video recording in this browser. Try Chrome, Edge, or Firefox.', 'error');
    }
  };

  const currentSceneIdx = Math.min(scenes.length - 1, Math.floor(elapsed / SCENE_DURATION));
  const activeScene = scenes[selectedSceneIdx] || scenes[0];
  const activePreset = VIDEO_PRESETS.find((p) => p.id === presetId) || VIDEO_PRESETS[0];

  const inputClass =
    'w-full rounded-md border border-[#DCD5CC] bg-white px-3.5 py-2.5 text-sm text-[#171514] focus:border-[#8A283A] focus:outline-none dark:border-[#322D2A] dark:bg-[#141211] dark:text-[#F3EFEA] dark:focus:border-[#DFB66A]';

  return (
    <main className="mx-auto max-w-7xl px-6 py-12 lg:px-10 lg:py-16">
      <div className="flex flex-col justify-between gap-6 border-b border-[#E5DFD7] pb-8 md:flex-row md:items-end dark:border-[#262321]">
        <div>
          <p className="mb-2 text-xs font-medium tracking-[0.16em] text-[#8A283A] uppercase dark:text-[#DFB66A]">
            {VIDEO_PRESETS.length} Animated Video Themes · World Scenery &amp; Couples
          </p>
          <h1 className="font-display text-4xl font-medium tracking-tight text-[#171514] sm:text-5xl dark:text-[#F5F1EC]">
            Wedding &amp; Event Video Invitations
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#5C554F] dark:text-[#ABA49C]">
            Choose from {VIDEO_PRESETS.length} cinematic multi-scene video invitations featuring
            bride &amp; groom portraits, Taj Mahal, Santorini, Paris, Banff, Kyoto cherry
            blossoms, Maldives, Sahara starlight, Cappadocia balloons, Amalfi Coast, Venice,
            Bali, Swiss Alps, and waterfall mandaps. Export directly as downloadable WebM video.
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {recording && (
            <button
              type="button"
              onClick={handleCancelRecording}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#DCD5CC] bg-white px-4 py-3 text-sm font-medium text-[#5A534E] transition-colors hover:border-[#8A283A] dark:border-[#322D2A] dark:bg-[#191715] dark:text-[#CFC8BF]"
            >
              <X className="h-4 w-4" />
              Cancel
            </button>
          )}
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
            {recording ? `Recording Film ${recordPct}%` : 'Download Video'}
          </button>
        </div>
      </div>

      {/* Live Split Video Player & Chapter Editor */}
      <div
        ref={playerSectionRef}
        className="mt-10 grid scroll-mt-24 gap-10 lg:grid-cols-12 lg:items-start"
      >
        {/* Live 9:16 Video Canvas */}
        <section className="flex flex-col items-center lg:col-span-5">
          <div className="mb-3 w-full max-w-[360px] text-center">
            <p className="text-[11px] font-medium tracking-[0.14em] text-[#8A283A] uppercase dark:text-[#DFB66A]">
              Now Playing · {activePreset.category}
            </p>
            <h2 className="font-display text-2xl font-medium text-[#171514] dark:text-[#F5F1EC]">
              {activePreset.name}
            </h2>
          </div>

          <div className="relative overflow-hidden rounded-xl border border-[#DFD8CF] bg-[#120F0E] shadow-2xl dark:border-[#322C28]">
            <canvas
              ref={canvasRef}
              width={CANVAS_W}
              height={CANVAS_H}
              className="block h-[560px] w-auto max-w-full sm:h-[620px]"
            />
            {recording && (
              <div className="absolute inset-x-3 bottom-3 flex items-center gap-2 rounded-md bg-black/75 px-3 py-2 text-xs font-medium text-[#FAF5EC] backdrop-blur-sm">
                <span className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-[#E05D6F]" />
                <span>Recording {recordPct}% — keep this tab visible</span>
              </div>
            )}
          </div>

          {/* Direct Save / Preview Box after export (guarantees saving even inside strict iframes or Safari) */}
          {exportedVideo && (
            <div className="mt-4 w-full max-w-[360px] rounded-lg border border-[#D8C7B2] bg-[#FAF6F0] p-4 shadow-sm dark:border-[#3A3128] dark:bg-[#1B1815]">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold tracking-wide text-[#8A283A] uppercase dark:text-[#DFB66A]">
                    Video Ready ({exportedVideo.sizeLabel})
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#5C554F] dark:text-[#ABA49C]">
                    Preview below or click Save Video if the download didn&apos;t start.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setExportedVideo(null)}
                  aria-label="Dismiss saved video"
                  className="cursor-pointer rounded p-1 text-[#7B736B] hover:bg-[#ECE5DB] dark:text-[#9D968E] dark:hover:bg-[#2A2521]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
              <video
                src={exportedVideo.url}
                controls
                playsInline
                className="mt-3 max-h-[280px] w-full rounded-md bg-black"
              />
              <a
                href={exportedVideo.url}
                download={exportedVideo.filename}
                rel="noopener"
                className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#8A283A] px-4 py-2.5 text-xs font-medium text-[#FDFBF9] transition-colors hover:bg-[#701F2E] dark:bg-[#C95C71] dark:text-[#120B0C]"
              >
                <Download className="h-3.5 w-3.5" />
                Save Video ({exportedVideo.filename.endsWith('.mp4') ? 'MP4' : 'WebM'})
              </a>
            </div>
          )}

          {/* Player Controls */}
          <div className="mt-4 flex w-full max-w-[360px] flex-col gap-3">
            <div className="flex items-center justify-center gap-2.5">
              <button
                type="button"
                disabled={recording}
                onClick={() => setPlaying((p) => !p)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-[#171514] px-4 py-2 text-xs font-medium text-[#F7F5F2] disabled:opacity-50 dark:bg-[#F3EFEA] dark:text-[#12100F]"
              >
                {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                {playing ? 'Pause' : 'Play'}
              </button>
              <button
                type="button"
                disabled={recording}
                onClick={() => {
                  seekTo(0);
                  setPlaying(true);
                }}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#DCD5CC] bg-white px-3.5 py-2 text-xs font-medium text-[#171514] disabled:opacity-50 dark:border-[#322D2A] dark:bg-[#191715] dark:text-[#F3EFEA]"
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
                  disabled={recording}
                  onClick={() => {
                    seekTo(idx * SCENE_DURATION);
                    setSelectedSceneIdx(idx);
                  }}
                  className={`flex-1 cursor-pointer truncate rounded py-1.5 text-[10px] font-medium transition-colors disabled:opacity-60 ${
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
                  disabled={recording}
                  onClick={() => {
                    setSelectedSceneIdx(idx);
                    seekTo(idx * SCENE_DURATION + 1.2);
                    setPlaying(false);
                  }}
                  className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium disabled:opacity-60 ${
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
                  <option value="lanterns">Rising Golden Sky Lanterns</option>
                  <option value="sakura">Falling Cherry Blossom Petals</option>
                  <option value="snow">Falling Alpine Snowflakes</option>
                  <option value="marigold">Falling Marigold Petals</option>
                  <option value="rose">Falling Blush Rose Petals</option>
                  <option value="stars">Twinkling Starlight</option>
                </select>
              </div>
            </div>

            <div>
              <span className="mb-2 block text-xs font-medium text-[#5A534E] dark:text-[#B5AEA6]">
                Scene Scenery, Couple &amp; Artwork ({CARD_BACKGROUNDS.length} backgrounds)
              </span>
              <div className="studio-scroll grid max-h-[260px] grid-cols-5 gap-2 overflow-y-auto pr-1 sm:grid-cols-7">
                {CARD_BACKGROUNDS.map((bg) => {
                  const active = activeScene.backgroundId === bg.id;
                  return (
                    <button
                      key={bg.id}
                      type="button"
                      onClick={() => updateScene('backgroundId', bg.id)}
                      title={bg.name}
                      className={`aspect-[3/4] cursor-pointer overflow-hidden rounded-sm border-2 transition-transform hover:scale-[1.04] ${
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
                            transform: `scale(${bg.zoom ?? 1.05})`,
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

      {/* 32 Video Invitation Library Browser */}
      <section className="mt-16 border-t border-[#E5DFD7] pt-12 dark:border-[#262321]">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-medium tracking-[0.16em] text-[#8A283A] uppercase dark:text-[#DFB66A]">
              Complete Video Library
            </p>
            <h2 className="mt-1 font-display text-3xl font-medium text-[#171514] sm:text-4xl dark:text-[#F5F1EC]">
              Browse All {VIDEO_PRESETS.length} Video Invitation Themes
            </h2>
          </div>

          <div className="relative w-full md:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8C847C]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Bali, Taj, Aurora, couple..."
              className={`${inputClass} pl-9`}
            />
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="mt-6 flex flex-wrap gap-2">
          {VIDEO_CATEGORIES.map((cat) => {
            const count =
              cat === 'All'
                ? VIDEO_PRESETS.length
                : VIDEO_PRESETS.filter((p) => p.category === cat).length;
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`cursor-pointer rounded-md border px-3.5 py-2 text-xs font-medium transition-colors ${
                  active
                    ? 'border-[#8A283A] bg-[#8A283A] text-white dark:border-[#DFB66A] dark:bg-[#DFB66A] dark:text-[#120F0E]'
                    : 'border-[#DCD5CC] bg-white text-[#524B46] hover:border-[#8A283A] dark:border-[#2E2A27] dark:bg-[#171514] dark:text-[#B5AEA6]'
                }`}
              >
                {cat} ({count})
              </button>
            );
          })}
        </div>

        {/* Visual Thumbnail Grid of 32 Video Films */}
        <div className="mt-8 grid gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {filteredPresets.map((preset) => {
            const active = preset.id === presetId;
            const coverBg = getBackgroundById(preset.scenes[0].backgroundId);
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleSelectPreset(preset, true)}
                className={`group flex cursor-pointer flex-col overflow-hidden rounded-lg border text-left transition-all hover:-translate-y-0.5 hover:shadow-xl ${
                  active
                    ? 'border-[#8A283A] ring-2 ring-[#8A283A]/30 dark:border-[#DFB66A] dark:ring-[#DFB66A]/30'
                    : 'border-[#E2DBD2] bg-white dark:border-[#2C2825] dark:bg-[#171514]'
                }`}
              >
                <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#141210]">
                  {coverBg.src && (
                    <img
                      src={coverBg.src}
                      alt={preset.name}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      style={{ filter: coverBg.cssFilter }}
                    />
                  )}
                  <div
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/15"
                    aria-hidden="true"
                  />
                  <div className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-sm transition-transform group-hover:scale-110">
                    <Play className="h-3.5 w-3.5 fill-current" />
                  </div>
                  <div className="absolute inset-x-4 bottom-4 text-white">
                    <p className="text-[10px] font-medium tracking-[0.14em] text-[#F3D082] uppercase">
                      {preset.subtitle}
                    </p>
                    <h3 className="mt-1 font-display text-xl font-medium leading-tight">
                      {preset.name}
                    </h3>
                  </div>
                </div>
                <div className="p-3.5">
                  <p className="text-xs leading-relaxed text-[#5C554F] dark:text-[#ABA49C]">
                    {preset.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {filteredPresets.length === 0 && (
          <p className="mt-10 text-center text-sm text-[#6B645D] dark:text-[#9D968E]">
            No video invitations matched your search. Try “Taj”, “Santorini”, “Aurora”, or “Couple”.
          </p>
        )}
      </section>
    </main>
  );
}
