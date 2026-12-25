import { useEffect, useState } from 'react';
import type { CardData } from '../types/card';
import { getBackgroundById } from '../data/catalog';

interface CardPreviewProps {
  card: CardData;
  compact?: boolean;
  className?: string;
  id?: string;
}

function FrameOverlay({ frame, color }: { frame: CardData['frame']; color: string }) {
  if (frame === 'none') return null;

  if (frame === 'hairline') {
    return (
      <div
        className="pointer-events-none absolute inset-[5%]"
        style={{ border: `1px solid ${color}`, opacity: 0.65 }}
        aria-hidden="true"
      />
    );
  }

  if (frame === 'double') {
    return (
      <>
        <div
          className="pointer-events-none absolute inset-[4.5%]"
          style={{ border: `1.2px solid ${color}`, opacity: 0.62 }}
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-[6.3%]"
          style={{ border: `0.9px solid ${color}`, opacity: 0.36 }}
          aria-hidden="true"
        />
      </>
    );
  }

  if (frame === 'arch' || frame === 'jharokha') {
    return (
      <div
        className="pointer-events-none absolute inset-[5%]"
        style={{
          border: `1.3px solid ${color}`,
          borderTopLeftRadius: '999px',
          borderTopRightRadius: '999px',
          opacity: 0.68,
        }}
        aria-hidden="true"
      />
    );
  }

  if (frame === 'corners') {
    const cornerStyle = { borderColor: color, opacity: 0.78 };
    return (
      <div className="pointer-events-none absolute inset-[5%]" aria-hidden="true">
        <span className="absolute left-0 top-0 h-5 w-5 border-l-2 border-t-2" style={cornerStyle} />
        <span className="absolute right-0 top-0 h-5 w-5 border-r-2 border-t-2" style={cornerStyle} />
        <span className="absolute bottom-0 left-0 h-5 w-5 border-b-2 border-l-2" style={cornerStyle} />
        <span className="absolute bottom-0 right-0 h-5 w-5 border-b-2 border-r-2" style={cornerStyle} />
      </div>
    );
  }

  if (frame === 'editorial') {
    return (
      <>
        <div
          className="pointer-events-none absolute left-[10%] right-[10%] top-[6%] h-px"
          style={{ backgroundColor: color, opacity: 0.6 }}
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute bottom-[6%] left-[10%] right-[10%] h-px"
          style={{ backgroundColor: color, opacity: 0.6 }}
          aria-hidden="true"
        />
      </>
    );
  }

  return (
    <div
      className="pointer-events-none absolute inset-[5.2%]"
      style={{ border: `1px solid ${color}`, opacity: 0.55 }}
      aria-hidden="true"
    />
  );
}

export function CardPreview({ card, compact = false, className = '', id }: CardPreviewProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const bg = getBackgroundById(card.backgroundId);
  useEffect(() => {
    setImgFailed(false);
  }, [card.customImageUrl, bg.src]);
  const imageSrc = card.customImageUrl || (bg.kind === 'image' && !imgFailed ? bg.src : undefined);
  const variant = card.layoutVariant || (bg.isScenery ? 'sky-top' : 'classic');

  const aspectClass =
    card.aspectRatio === 'square'
      ? 'aspect-square'
      : card.aspectRatio === 'landscape'
        ? 'aspect-[7/5]'
        : 'aspect-[5/7]';

  const isModern = card.fontStyle === 'modern-sans';
  const isItalic = card.fontStyle === 'classic-italic';
  const scale = card.textScale || 1;

  const foilClass =
    card.foilEffect === 'gold'
      ? 'foil-text-gold'
      : card.foilEffect === 'rose'
        ? 'foil-text-rose'
        : card.foilEffect === 'silver'
          ? 'foil-text-silver'
          : '';

  const textShadow =
    bg.isDark && !foilClass && variant !== 'glass-card' && variant !== 'editorial-band'
      ? '0 2px 14px rgba(0,0,0,0.48)'
      : undefined;

  const isGlassLight = variant === 'glass-card' || variant === 'editorial-band';
  const effectiveInk =
    variant === 'glass-card'
      ? bg.isDark
        ? '#FAF5EC'
        : '#1E1916'
      : variant === 'editorial-band'
        ? '#FAF6EF'
        : variant === 'arch-frame'
          ? '#221C19'
          : card.inkColor;

  const effectiveAccent =
    variant === 'editorial-band'
      ? '#F2CE7F'
      : variant === 'arch-frame'
        ? '#8A283A'
        : card.accentColor;

  const headlineStyle = {
    color: foilClass && variant !== 'arch-frame' ? undefined : effectiveInk,
    fontFamily: isModern ? 'var(--font-sans)' : 'var(--font-serif)',
    fontStyle: isItalic && !isModern ? 'italic' : 'normal',
    fontWeight: isModern ? 600 : 600,
    fontSize: compact
      ? variant === 'bottom-poster' || variant === 'sky-top'
        ? `${Math.round(23 * scale)}px`
        : `${Math.round(20 * scale)}px`
      : card.aspectRatio === 'landscape'
        ? `clamp(1.6rem, 3vw, ${Math.round(42 * scale)}px)`
        : `clamp(1.85rem, 3.4vw, ${Math.round(44 * scale)}px)`,
    lineHeight: 1.06,
    textWrap: 'balance' as const,
    textShadow: variant === 'bottom-poster' || variant === 'sky-top' ? textShadow : undefined,
  };

  const bodyStyle = {
    color: effectiveInk,
    fontFamily: isModern ? 'var(--font-sans)' : 'var(--font-serif)',
    fontSize: compact ? `${Math.round(10 * scale)}px` : `${Math.round(15.5 * scale)}px`,
    lineHeight: 1.44,
    textShadow: isGlassLight || variant === 'arch-frame' ? undefined : textShadow,
  };

  // Layout container style per distinct card variant
  const renderTypography = () => (
    <>
      {card.showSeal && card.sealText && variant !== 'editorial-band' && (
        <div
          className={`flex shrink-0 items-center justify-center rounded-full shadow-lg ${
            compact ? 'mb-1.5 h-7 w-7 text-[9px]' : 'mb-4 h-11 w-11 text-xs'
          }`}
          style={{
            backgroundColor: effectiveAccent,
            color:
              effectiveAccent.toLowerCase().startsWith('#e') ||
              effectiveAccent.toLowerCase().startsWith('#f') ||
              effectiveAccent.toLowerCase().startsWith('#9e')
                ? '#1B140E'
                : '#FCF7F0',
            fontFamily: 'var(--font-serif)',
            boxShadow: `inset 0 0 0 2px rgba(255,250,240,0.38), 0 4px 12px rgba(0,0,0,0.28)`,
          }}
        >
          <span className="font-semibold tracking-wider">{card.sealText.slice(0, 3)}</span>
        </div>
      )}

      {card.eyebrow && (
        <p
          className={`tracking-[0.16em] ${compact ? 'mb-0.5 text-[7.5px]' : 'mb-2 text-[10.5px]'} font-semibold uppercase`}
          style={{
            color: effectiveAccent,
            fontFamily: 'var(--font-sans)',
            textShadow: isGlassLight || variant === 'arch-frame' ? undefined : textShadow,
          }}
        >
          {card.eyebrow}
        </p>
      )}

      {card.headline && (
        <h3 style={headlineStyle} className={`${compact ? 'mb-1' : 'mb-2.5'} ${variant !== 'arch-frame' ? foilClass : ''}`}>
          {card.headline}
        </h3>
      )}

      <div
        className={`${compact ? 'my-1 gap-1.5' : 'my-2 gap-2'} flex items-center justify-center`}
        aria-hidden="true"
      >
        <span className={`${compact ? 'w-4' : 'w-8'} h-px`} style={{ backgroundColor: effectiveAccent, opacity: 0.7 }} />
        <span className={`${compact ? 'h-1 w-1' : 'h-1.5 w-1.5'} rotate-45`} style={{ backgroundColor: effectiveAccent, opacity: 0.9 }} />
        <span className={`${compact ? 'w-4' : 'w-8'} h-px`} style={{ backgroundColor: effectiveAccent, opacity: 0.7 }} />
      </div>

      {card.recipient && (
        <p
          className={`font-display italic ${compact ? 'mt-0.5 text-[9.5px]' : 'mt-1.5 text-base'} font-medium`}
          style={{ color: effectiveInk }}
        >
          {card.recipient}
        </p>
      )}

      {card.message && (
        <p
          style={bodyStyle}
          className={`${compact ? 'mt-1 line-clamp-3' : 'mt-2 max-w-[34ch] whitespace-pre-line'}`}
        >
          {card.message}
        </p>
      )}

      {(card.dateText || card.venueText || card.rsvpText) && (
        <div
          className={`${compact ? 'mt-1.5 space-y-0.5 text-[8px]' : 'mt-3.5 space-y-1 text-xs'}`}
          style={{
            color: effectiveInk,
            fontFamily: 'var(--font-sans)',
            textShadow: isGlassLight || variant === 'arch-frame' ? undefined : textShadow,
          }}
        >
          {card.dateText && <p className="font-semibold tracking-wide">{card.dateText}</p>}
          {!compact && card.timeText && <p className="opacity-90">{card.timeText}</p>}
          {card.venueText && <p className="opacity-90">{card.venueText}</p>}
          {!compact && card.rsvpText && (
            <p className="font-display pt-0.5 text-sm italic font-medium" style={{ color: effectiveAccent }}>
              {card.rsvpText}
            </p>
          )}
        </div>
      )}

      {(card.signOff || card.sender) && (
        <div className={compact ? 'mt-1.5' : 'mt-4'}>
          {card.signOff && (
            <p className={`font-display italic opacity-85 ${compact ? 'text-[8.5px]' : 'text-sm'}`} style={{ color: effectiveInk }}>
              {card.signOff}
            </p>
          )}
          {card.sender && (
            <p className={`font-display font-semibold ${compact ? 'text-[9.5px]' : 'mt-0.5 text-base'}`} style={{ color: effectiveInk }}>
              {card.sender}
            </p>
          )}
        </div>
      )}
    </>
  );

  return (
    <div
      id={id}
      className={`card-paper-grain card-luxury-sheen relative w-full overflow-hidden rounded-sm select-none ${aspectClass} ${className}`}
      style={{ background: bg.isDark ? '#141210' : '#F2ECE3' }}
    >
      {/* Full-bleed background photograph / hand-painted artwork */}
      {imageSrc && (
        <img
          src={imageSrc}
          alt={card.title || `${card.occasion} card background`}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="pointer-events-none absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.06]"
          style={{
            transform: card.customImageUrl ? undefined : `scale(${bg.zoom ?? 1.0})`,
            objectPosition: card.customImageUrl ? 'center' : (bg.objectPosition ?? 'center'),
            filter: card.customImageUrl ? undefined : bg.cssFilter,
          }}
        />
      )}

      {/* Scrim tailored specifically to each layout variant */}
      {variant === 'sky-top' && (
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background: bg.isDark
              ? 'linear-gradient(to bottom, rgba(7,12,20,0.68) 0%, rgba(7,12,20,0.28) 46%, transparent 72%, rgba(7,12,20,0.45) 100%)'
              : 'linear-gradient(to bottom, rgba(252,249,244,0.72) 0%, rgba(252,249,244,0.28) 48%, transparent 75%)',
          }}
          aria-hidden="true"
        />
      )}

      {variant === 'bottom-poster' && (
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(to top, rgba(9,9,11,0.86) 0%, rgba(9,9,11,0.58) 42%, rgba(9,9,11,0.08) 72%, transparent 100%)',
          }}
          aria-hidden="true"
        />
      )}

      {variant === 'classic' && card.scrimOpacity > 0 && (
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundColor: bg.isDark
              ? `rgba(10, 10, 12, ${card.scrimOpacity})`
              : `rgba(252, 248, 242, ${card.scrimOpacity})`,
          }}
          aria-hidden="true"
        />
      )}

      {/* Optional subtle frame on classic/sky-top cards */}
      {(variant === 'classic' || variant === 'sky-top') && (
        <FrameOverlay frame={card.frame} color={effectiveAccent} />
      )}

      {/* ================= DISTINCT LAYOUT RENDERERS ================= */}
      {variant === 'glass-card' ? (
        <div className="relative z-10 flex h-full w-full items-center justify-center p-[11%]">
          <div
            className="flex w-full flex-col items-center rounded-md border px-[9%] py-[11%] text-center shadow-2xl backdrop-blur-md"
            style={{
              backgroundColor: bg.isDark
                ? 'rgba(14, 14, 18, 0.56)'
                : 'rgba(255, 252, 248, 0.72)',
              borderColor: bg.isDark
                ? 'rgba(242, 206, 127, 0.48)'
                : 'rgba(138, 40, 58, 0.28)',
            }}
          >
            {renderTypography()}
          </div>
        </div>
      ) : variant === 'arch-frame' ? (
        <div className="relative z-10 flex h-full w-full items-end justify-center px-[12%] pb-[8%] pt-[16%]">
          <div
            className="flex max-h-full w-full flex-col items-center justify-center border px-[9%] pb-[10%] pt-[14%] text-center shadow-xl"
            style={{
              backgroundColor: 'rgba(252, 248, 242, 0.88)',
              borderColor: 'rgba(198, 161, 91, 0.65)',
              borderTopLeftRadius: '999px',
              borderTopRightRadius: '999px',
              backdropFilter: 'blur(6px)',
            }}
          >
            {renderTypography()}
          </div>
        </div>
      ) : variant === 'editorial-band' ? (
        <div className="relative z-10 flex h-full w-full flex-col justify-end">
          <div
            className="flex w-full flex-col items-center border-t border-[#E6C578]/55 px-[10%] py-[8%] text-center backdrop-blur-md"
            style={{ backgroundColor: 'rgba(16, 13, 12, 0.78)' }}
          >
            {renderTypography()}
          </div>
        </div>
      ) : variant === 'sky-top' ? (
        <div className="relative z-10 flex h-full w-full flex-col items-center justify-start px-[12%] pt-[11%] text-center">
          {renderTypography()}
        </div>
      ) : variant === 'bottom-poster' ? (
        <div className="relative z-10 flex h-full w-full flex-col items-center justify-end px-[12%] pb-[10%] text-center">
          {renderTypography()}
        </div>
      ) : (
        <div className="relative z-10 flex h-full w-full flex-col items-center justify-center px-[17%] py-[11%] text-center">
          {renderTypography()}
        </div>
      )}
    </div>
  );
}
