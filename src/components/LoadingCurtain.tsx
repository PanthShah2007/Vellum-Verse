import { useEffect, useState } from 'react';
import { CREATOR_INFO } from '../types/card';

interface LoadingCurtainProps {
  onComplete: () => void;
}

const PHRASES = [
  'Preparing cotton papers',
  'Setting gilded arches',
  'Curating 108 card designs',
  'Opening the atelier doors',
];

export function LoadingCurtain({ onComplete }: LoadingCurtainProps) {
  const [progress, setProgress] = useState(0);
  const [opening, setOpening] = useState(false);

  useEffect(() => {
    const duration = 2000;
    const start = performance.now();
    let rafId = 0;
    let doneTimeout = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const t = Math.min(1, elapsed / duration);
      // Smooth ease-out curve for luxurious feel
      const eased = 1 - Math.pow(1 - t, 2.6);
      const val = Math.round(eased * 100);
      setProgress(val);

      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setOpening(true);
        doneTimeout = window.setTimeout(onComplete, 920);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(doneTimeout);
    };
  }, [onComplete]);

  const handleSkip = () => {
    if (opening) return;
    setProgress(100);
    setOpening(true);
    window.setTimeout(onComplete, 850);
  };

  const phraseIdx = Math.min(PHRASES.length - 1, Math.floor((progress / 100) * PHRASES.length));

  return (
    <div
      className="fixed inset-0 z-[100] flex overflow-hidden"
      style={{ perspective: '1600px' }}
      aria-label="Loading Vellum & Verse"
    >
      {/* Left Ornate Door */}
      <div
        className={`relative h-full w-1/2 border-r border-[#C9A35B]/45 bg-[#110E0D] ${
          opening ? 'door-open-left' : ''
        }`}
        style={{
          backgroundImage:
            'radial-gradient(ellipse at 100% 50%, rgba(138, 40, 58, 0.34) 0%, rgba(17, 14, 13, 0.96) 65%)',
          backfaceVisibility: 'hidden',
        }}
      >
        <div
          className="pointer-events-none absolute inset-6 border border-[#C9A35B]/25 sm:inset-10"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-9 border border-[#C9A35B]/12 sm:inset-14"
          aria-hidden="true"
        />
      </div>

      {/* Right Ornate Door */}
      <div
        className={`relative h-full w-1/2 border-l border-[#C9A35B]/45 bg-[#110E0D] ${
          opening ? 'door-open-right' : ''
        }`}
        style={{
          backgroundImage:
            'radial-gradient(ellipse at 0% 50%, rgba(138, 40, 58, 0.34) 0%, rgba(17, 14, 13, 0.96) 65%)',
          backfaceVisibility: 'hidden',
        }}
      >
        <div
          className="pointer-events-none absolute inset-6 border border-[#C9A35B]/25 sm:inset-10"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-9 border border-[#C9A35B]/12 sm:inset-14"
          aria-hidden="true"
        />
      </div>

      {/* Centered Emblem, 0-100% Counter & Progress Bar */}
      <div
        className={`pointer-events-auto absolute inset-0 flex flex-col items-center justify-center px-6 text-center transition-opacity duration-300 ${
          opening ? 'pointer-events-none opacity-0' : 'opacity-100'
        }`}
      >
        {/* Rotating filigree diamond crest */}
        <div className="relative mb-7 flex h-20 w-20 items-center justify-center">
          <span
            className="absolute inset-0 rotate-45 border border-[#DFB66A]/65 transition-transform duration-300"
            style={{ transform: `rotate(${45 + progress * 0.9}deg)` }}
            aria-hidden="true"
          />
          <span
            className="absolute inset-2 rotate-45 border border-[#DFB66A]/35"
            aria-hidden="true"
          />
          <span className="font-display text-2xl font-medium tracking-widest text-[#F3DEA2]">
            VV
          </span>
        </div>

        <p className="mb-2 text-xs font-medium tracking-[0.26em] text-[#DFB66A] uppercase">
          {CREATOR_INFO.brand}
        </p>

        <div className="font-display tabular-nums text-[clamp(4.2rem,10vw,6.8rem)] font-medium leading-none tracking-tight foil-text-gold">
          {progress}%
        </div>

        <p className="mt-4 min-h-[1.25rem] font-display text-lg italic text-[#E7DFD3]/90">
          {PHRASES[phraseIdx]}
        </p>

        {/* Minimal gilded progress bar */}
        <div className="mt-7 h-[2px] w-64 max-w-[80vw] overflow-hidden bg-[#F3EFEA]/15">
          <div
            className="h-full transition-[width] duration-75"
            style={{
              width: `${progress}%`,
              background: 'linear-gradient(90deg, #8A283A, #DFB66A, #F6E3AF)',
            }}
          />
        </div>

        <p className="mt-6 text-[11px] tracking-[0.16em] text-[#A89F95] uppercase">
          Crafted by {CREATOR_INFO.name}
        </p>

        <button
          type="button"
          onClick={handleSkip}
          className="mt-8 cursor-pointer text-xs text-[#C6BCAE] underline decoration-[#C6BCAE]/40 underline-offset-4 transition-colors hover:text-[#F6E3AF]"
        >
          Enter Atelier
        </button>
      </div>
    </div>
  );
}
