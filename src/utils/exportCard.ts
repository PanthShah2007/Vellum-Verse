import type { CardData } from '../types/card';
import { getBackgroundById } from '../data/catalog';

function getDimensions(aspect: CardData['aspectRatio']): { width: number; height: number } {
  if (aspect === 'square') return { width: 1400, height: 1400 };
  if (aspect === 'landscape') return { width: 1680, height: 1200 };
  return { width: 1200, height: 1680 };
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to load background image.'));
    img.src = src;
  });
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const paragraphs = text.split('\n');
  const lines: string[] = [];

  for (const para of paragraphs) {
    const words = para.split(/\s+/).filter(Boolean);
    if (words.length === 0) {
      lines.push('');
      continue;
    }
    let line = words[0];
    for (let i = 1; i < words.length; i++) {
      const testLine = `${line} ${words[i]}`;
      if (ctx.measureText(testLine).width <= maxWidth) {
        line = testLine;
      } else {
        lines.push(line);
        line = words[i];
      }
    }
    lines.push(line);
  }
  return lines;
}

function parseHexColor(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return { r: 245, g: 240, b: 232 };
  return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
}

function drawCssBackground(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  bgId: string
) {
  const bg = getBackgroundById(bgId);
  const stops = bg.canvasStops || ['#FCFBF8', '#F2ECE1', '#E6DDD0'];
  const grad = ctx.createRadialGradient(
    width * 0.48,
    height * 0.22,
    40,
    width * 0.5,
    height * 0.5,
    Math.max(width, height) * 0.92
  );
  grad.addColorStop(0, stops[0]);
  grad.addColorStop(0.55, stops[1]);
  grad.addColorStop(1, stops[2]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);
}

function drawFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  frame: CardData['frame'],
  accentHex: string
) {
  const { r, g, b } = parseHexColor(accentHex);
  ctx.save();
  ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, 0.55)`;

  const m = Math.round(Math.min(width, height) * 0.052);
  if (frame === 'hairline') {
    ctx.lineWidth = 2.2;
    ctx.strokeRect(m, m, width - m * 2, height - m * 2);
  } else if (frame === 'double' || frame === 'mandala' || frame === 'filigree' || frame === 'scallop') {
    ctx.lineWidth = 2.4;
    ctx.strokeRect(m, m, width - m * 2, height - m * 2);
    const inner = m + 18;
    ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, 0.34)`;
    ctx.lineWidth = 1.4;
    ctx.strokeRect(inner, inner, width - inner * 2, height - inner * 2);

    if (frame === 'mandala' || frame === 'filigree') {
      ctx.fillStyle = `rgba(${r}, ${g}, ${b}, 0.65)`;
      [[m, m], [width - m, m], [m, height - m], [width - m, height - m]].forEach(([cx, cy]) => {
        ctx.beginPath();
        ctx.arc(cx, cy, 10, 0, Math.PI * 2);
        ctx.fill();
      });
    }
  } else if (frame === 'arch' || frame === 'jharokha' || frame === 'wreath') {
    ctx.lineWidth = 2.4;
    const archW = width - m * 2;
    const archH = height - m * 2;
    const rad = Math.min(archW / 2, archH * 0.36);
    ctx.beginPath();
    ctx.moveTo(m, height - m);
    ctx.lineTo(m, m + rad);
    ctx.arcTo(m, m, m + archW / 2, m, rad);
    ctx.arcTo(width - m, m, width - m, m + rad, rad);
    ctx.lineTo(width - m, height - m);
    ctx.closePath();
    ctx.stroke();
  } else if (frame === 'celestial') {
    ctx.lineWidth = 2;
    ctx.strokeRect(m, m, width - m * 2, height - m * 2);
    ctx.fillStyle = `rgba(${r}, ${g}, ${b}, 0.78)`;
    ctx.beginPath();
    ctx.arc(width / 2, m, 8, 0, Math.PI * 2);
    ctx.arc(width / 2, height - m, 8, 0, Math.PI * 2);
    ctx.fill();
  } else if (frame === 'corners') {
    const len = Math.round(Math.min(width, height) * 0.09);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(m, m + len);
    ctx.lineTo(m, m);
    ctx.lineTo(m + len, m);
    ctx.moveTo(width - m - len, m);
    ctx.lineTo(width - m, m);
    ctx.lineTo(width - m, m + len);
    ctx.moveTo(width - m, height - m - len);
    ctx.lineTo(width - m, height - m);
    ctx.lineTo(width - m - len, height - m);
    ctx.moveTo(m + len, height - m);
    ctx.lineTo(m, height - m);
    ctx.lineTo(m, height - m - len);
    ctx.stroke();
  } else if (frame === 'editorial') {
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(m * 1.4, m * 1.15);
    ctx.lineTo(width - m * 1.4, m * 1.15);
    ctx.moveTo(m * 1.4, height - m * 1.15);
    ctx.lineTo(width - m * 1.4, height - m * 1.15);
    ctx.stroke();
  }

  ctx.restore();
}

export async function exportCardToPng(card: CardData): Promise<void> {
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const { width, height } = getDimensions(card.aspectRatio);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not initialize image renderer.');
  }

  const bg = getBackgroundById(card.backgroundId);
  const imageSrc = card.customImageUrl || (bg.kind === 'image' ? bg.src : undefined);

  if (imageSrc) {
    try {
      const img = await loadImage(imageSrc);
      const zoom = card.customImageUrl ? 1.0 : (bg.zoom ?? 1.0);
      const coverScale = Math.max(width / img.width, height / img.height) * zoom;
      const drawW = img.width * coverScale;
      const drawH = img.height * coverScale;
      const dx = (width - drawW) / 2;
      const dy =
        bg.objectPosition === 'center bottom' && !card.customImageUrl
          ? height - drawH
          : (height - drawH) / 2;
      ctx.save();
      if (!card.customImageUrl && bg.cssFilter) {
        ctx.filter = bg.cssFilter;
      }
      ctx.drawImage(img, dx, dy, drawW, drawH);
      ctx.restore();
    } catch {
      drawCssBackground(ctx, width, height, card.backgroundId);
    }
  } else {
    drawCssBackground(ctx, width, height, card.backgroundId);
  }

  const variant = card.layoutVariant || (bg.isScenery ? 'sky-top' : 'classic');

  // Variant-tailored gradient scrims or overlays
  if (variant === 'sky-top') {
    const grad = ctx.createLinearGradient(0, 0, 0, height);
    if (bg.isDark) {
      grad.addColorStop(0, 'rgba(7, 12, 20, 0.72)');
      grad.addColorStop(0.46, 'rgba(7, 12, 20, 0.30)');
      grad.addColorStop(0.72, 'rgba(7, 12, 20, 0)');
      grad.addColorStop(1, 'rgba(7, 12, 20, 0.45)');
    } else {
      grad.addColorStop(0, 'rgba(252, 249, 244, 0.74)');
      grad.addColorStop(0.48, 'rgba(252, 249, 244, 0.30)');
      grad.addColorStop(0.75, 'rgba(252, 249, 244, 0)');
      grad.addColorStop(1, 'rgba(252, 249, 244, 0)');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);
  } else if (variant === 'bottom-poster') {
    const grad = ctx.createLinearGradient(0, height, 0, 0);
    grad.addColorStop(0, 'rgba(9, 9, 11, 0.88)');
    grad.addColorStop(0.42, 'rgba(9, 9, 11, 0.58)');
    grad.addColorStop(0.72, 'rgba(9, 9, 11, 0.08)');
    grad.addColorStop(1, 'rgba(9, 9, 11, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);
  } else if (variant === 'classic' && card.scrimOpacity > 0) {
    ctx.fillStyle = card.customImageUrl
      ? `rgba(18, 16, 15, ${card.scrimOpacity})`
      : bg.isDark
        ? `rgba(14, 13, 12, ${card.scrimOpacity})`
        : `rgba(250, 247, 242, ${card.scrimOpacity})`;
    ctx.fillRect(0, 0, width, height);
  }

  if (variant === 'classic' || variant === 'sky-top') {
    drawFrame(ctx, width, height, card.frame, card.accentColor);
  }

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

  const scale = card.textScale || 1;
  const centerX = width / 2;
  const maxTextW = width * (
    variant === 'glass-card' || variant === 'arch-frame'
      ? 0.6
      : card.aspectRatio === 'landscape'
        ? 0.68
        : 0.72
  );
  const isModern = card.fontStyle === 'modern-sans';
  const isItalic = card.fontStyle === 'classic-italic';

  const headlineSize = Math.round(
    (card.aspectRatio === 'landscape' ? 76 : card.aspectRatio === 'square' ? 84 : 88) * scale
  );
  const bodySize = Math.round((card.aspectRatio === 'landscape' ? 30 : 33) * scale);
  const eyebrowSize = Math.round(22 * scale);
  const metaSize = Math.round(24 * scale);

  const headlineFont = isModern
    ? `600 ${headlineSize}px "Plus Jakarta Sans", sans-serif`
    : `${isItalic ? 'italic ' : ''}600 ${headlineSize}px "Cormorant Garamond", Georgia, serif`;
  const bodyFont = isModern
    ? `400 ${bodySize}px "Plus Jakarta Sans", sans-serif`
    : `400 ${bodySize}px "Cormorant Garamond", Georgia, serif`;

  ctx.font = headlineFont;
  const headlineLines = card.headline ? wrapText(ctx, card.headline, maxTextW) : [];

  ctx.font = bodyFont;
  const messageLines = card.message ? wrapText(ctx, card.message, maxTextW) : [];

  const showSealHere = Boolean(card.showSeal && card.sealText && variant !== 'editorial-band');
  let totalH = 0;
  if (showSealHere) totalH += 108;
  if (card.eyebrow) totalH += eyebrowSize + 28;
  if (headlineLines.length > 0) totalH += headlineLines.length * (headlineSize * 1.1) + 26;
  totalH += 36;
  if (card.recipient) totalH += Math.round(32 * scale) + 20;
  if (messageLines.length > 0) totalH += messageLines.length * (bodySize * 1.48) + 28;
  const hasEventMeta = Boolean(card.dateText || card.timeText || card.venueText || card.rsvpText);
  if (hasEventMeta) {
    let lines = 0;
    if (card.dateText) lines++;
    if (card.timeText) lines++;
    if (card.venueText) lines++;
    if (card.rsvpText) lines++;
    totalH += 24 + lines * (metaSize + 14);
  }
  if (card.signOff) totalH += 34;
  if (card.sender) totalH += 46;

  // Draw variant structural plaque behind text
  if (variant === 'glass-card') {
    const padX = Math.round(width * 0.08);
    const padY = Math.round(height * 0.065);
    const boxW = Math.min(width * 0.78, maxTextW + padX * 2);
    const boxH = Math.min(height * 0.8, totalH + padY * 2);
    const bx = (width - boxW) / 2;
    const by = (height - boxH) / 2;
    ctx.save();
    ctx.fillStyle = bg.isDark ? 'rgba(14, 14, 18, 0.62)' : 'rgba(255, 252, 248, 0.78)';
    ctx.strokeStyle = bg.isDark ? 'rgba(242, 206, 127, 0.55)' : 'rgba(138, 40, 58, 0.34)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(bx, by, boxW, boxH, 18);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  } else if (variant === 'arch-frame') {
    const boxW = Math.round(width * 0.76);
    const padTop = Math.round(height * 0.08);
    const padBot = Math.round(height * 0.06);
    const boxH = Math.min(height * 0.78, totalH + padTop + padBot);
    const bx = (width - boxW) / 2;
    const bottomY = height - Math.round(height * 0.075);
    const by = bottomY - boxH;
    const rad = boxW / 2;
    ctx.save();
    ctx.fillStyle = 'rgba(252, 248, 242, 0.9)';
    ctx.strokeStyle = 'rgba(198, 161, 91, 0.72)';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(bx, bottomY);
    ctx.lineTo(bx, by + Math.min(rad, boxH * 0.45));
    ctx.arcTo(bx, by, bx + boxW / 2, by, Math.min(rad, boxH * 0.45));
    ctx.arcTo(bx + boxW, by, bx + boxW, by + Math.min(rad, boxH * 0.45), Math.min(rad, boxH * 0.45));
    ctx.lineTo(bx + boxW, bottomY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  } else if (variant === 'editorial-band') {
    const padY = Math.round(height * 0.055);
    const bandH = Math.min(height * 0.56, totalH + padY * 2);
    const by = height - bandH;
    ctx.save();
    ctx.fillStyle = 'rgba(16, 13, 12, 0.84)';
    ctx.fillRect(0, by, width, bandH);
    ctx.strokeStyle = 'rgba(230, 197, 120, 0.62)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, by);
    ctx.lineTo(width, by);
    ctx.stroke();
    ctx.restore();
  }

  let y: number;
  if (variant === 'sky-top') {
    y = Math.max(height * 0.1, 130);
  } else if (variant === 'bottom-poster') {
    y = Math.max(130, height - totalH - height * 0.09);
  } else if (variant === 'editorial-band') {
    const padY = Math.round(height * 0.055);
    const bandH = Math.min(height * 0.56, totalH + padY * 2);
    y = height - bandH + (bandH - totalH) / 2;
  } else if (variant === 'arch-frame') {
    const padTop = Math.round(height * 0.08);
    const padBot = Math.round(height * 0.06);
    const boxH = Math.min(height * 0.78, totalH + padTop + padBot);
    const bottomY = height - Math.round(height * 0.075);
    y = bottomY - boxH + padTop;
  } else if (variant === 'glass-card') {
    y = Math.max(130, (height - totalH) / 2);
  } else if (card.align === 'top') {
    y = Math.max(height * 0.14, 150);
  } else if (card.align === 'bottom') {
    y = Math.max(130, height - totalH - height * 0.12);
  } else {
    y = Math.max(130, (height - totalH) / 2);
  }

  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';

  if (showSealHere) {
    const sealR = 38;
    const sealY = y + sealR;
    const { r, g, b } = parseHexColor(effectiveAccent);
    ctx.save();
    ctx.beginPath();
    ctx.arc(centerX, sealY, sealR, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(${r}, ${g}, ${b}, 0.94)`;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(centerX, sealY, sealR - 7, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255, 250, 240, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle =
      effectiveAccent.toLowerCase().startsWith('#e') ||
      effectiveAccent.toLowerCase().startsWith('#f') ||
      effectiveAccent.toLowerCase().startsWith('#9e')
        ? '#1A130D'
        : '#FCF7F0';
    ctx.font = `600 ${card.sealText.length > 2 ? 22 : 28}px "Cormorant Garamond", Georgia, serif`;
    ctx.textBaseline = 'middle';
    ctx.fillText(card.sealText.slice(0, 3), centerX, sealY + 1);
    ctx.restore();
    y += sealR * 2 + 32;
  }

  ctx.textBaseline = 'top';

  if (card.eyebrow) {
    ctx.fillStyle = effectiveAccent;
    ctx.font = `600 ${eyebrowSize}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillText(card.eyebrow.toUpperCase(), centerX, y);
    y += eyebrowSize + 28;
  }

  if (headlineLines.length > 0) {
    if (variant !== 'arch-frame' && card.foilEffect === 'gold') {
      const fGrad = ctx.createLinearGradient(centerX - 240, y, centerX + 240, y + 60);
      fGrad.addColorStop(0, '#C99D4A');
      fGrad.addColorStop(0.45, '#F3DEA2');
      fGrad.addColorStop(1, '#B88732');
      ctx.fillStyle = fGrad;
    } else if (variant !== 'arch-frame' && card.foilEffect === 'rose') {
      const fGrad = ctx.createLinearGradient(centerX - 240, y, centerX + 240, y + 60);
      fGrad.addColorStop(0, '#D87A8C');
      fGrad.addColorStop(0.45, '#F7CDD5');
      fGrad.addColorStop(1, '#B3465A');
      ctx.fillStyle = fGrad;
    } else if (variant !== 'arch-frame' && card.foilEffect === 'silver') {
      const fGrad = ctx.createLinearGradient(centerX - 240, y, centerX + 240, y + 60);
      fGrad.addColorStop(0, '#CFD6DF');
      fGrad.addColorStop(0.45, '#F8FAFC');
      fGrad.addColorStop(1, '#98A2B3');
      ctx.fillStyle = fGrad;
    } else {
      ctx.fillStyle = effectiveInk;
    }

    ctx.font = headlineFont;
    for (const line of headlineLines) {
      ctx.fillText(line, centerX, y);
      y += headlineSize * 1.1;
    }
    y += 18;
  }

  // Ornamental divider with diamond
  ctx.save();
  ctx.strokeStyle = effectiveAccent;
  ctx.fillStyle = effectiveAccent;
  ctx.globalAlpha = 0.65;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(centerX - 56, y + 8);
  ctx.lineTo(centerX - 12, y + 8);
  ctx.moveTo(centerX + 12, y + 8);
  ctx.lineTo(centerX + 56, y + 8);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(centerX, y + 2);
  ctx.lineTo(centerX + 6, y + 8);
  ctx.lineTo(centerX, y + 14);
  ctx.lineTo(centerX - 6, y + 8);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  y += 38;

  if (card.recipient) {
    ctx.fillStyle = effectiveInk;
    ctx.font = `italic 500 ${Math.round(32 * scale)}px "Cormorant Garamond", Georgia, serif`;
    ctx.fillText(card.recipient, centerX, y);
    y += Math.round(32 * scale) + 20;
  }

  if (messageLines.length > 0) {
    ctx.fillStyle = effectiveInk;
    ctx.font = bodyFont;
    for (const line of messageLines) {
      ctx.fillText(line, centerX, y);
      y += bodySize * 1.48;
    }
    y += 28;
  }

  if (hasEventMeta) {
    y += 10;
    ctx.fillStyle = effectiveInk;
    ctx.font = `600 ${metaSize}px "Plus Jakarta Sans", sans-serif`;
    if (card.dateText) {
      ctx.fillText(card.dateText, centerX, y);
      y += metaSize + 14;
    }
    ctx.save();
    ctx.globalAlpha = 0.88;
    if (card.timeText) {
      ctx.font = `400 ${metaSize - 1}px "Plus Jakarta Sans", sans-serif`;
      ctx.fillText(card.timeText, centerX, y);
      y += metaSize + 14;
    }
    if (card.venueText) {
      ctx.font = `400 ${metaSize - 1}px "Plus Jakarta Sans", sans-serif`;
      ctx.fillText(card.venueText, centerX, y);
      y += metaSize + 14;
    }
    if (card.rsvpText) {
      ctx.fillStyle = effectiveAccent;
      ctx.font = `italic 500 ${metaSize + 2}px "Cormorant Garamond", Georgia, serif`;
      ctx.fillText(card.rsvpText, centerX, y);
      y += metaSize + 14;
    }
    ctx.restore();
    y += 16;
  }

  if (card.signOff) {
    ctx.save();
    ctx.globalAlpha = 0.82;
    ctx.fillStyle = effectiveInk;
    ctx.font = `italic 400 ${Math.round(28 * scale)}px "Cormorant Garamond", Georgia, serif`;
    ctx.fillText(card.signOff, centerX, y);
    ctx.restore();
    y += 38;
  }

  if (card.sender) {
    ctx.fillStyle = effectiveInk;
    ctx.font = `600 ${Math.round(32 * scale)}px "Cormorant Garamond", Georgia, serif`;
    ctx.fillText(card.sender, centerX, y);
  }

  const slug = (card.headline || card.occasion || 'card')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

  const dataUrl = canvas.toDataURL('image/png', 1.0);
  const link = document.createElement('a');
  link.download = `vellum-verse-${slug || 'card'}.png`;
  link.href = dataUrl;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function encodeCardShareUrl(card: CardData): string {
  const shareable: CardData = {
    ...card,
    customImageUrl:
      card.customImageUrl && !card.customImageUrl.startsWith('data:')
        ? card.customImageUrl
        : undefined,
  };
  const json = JSON.stringify(shareable);
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  const encoded = btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return `${window.location.origin}${window.location.pathname}#card=${encoded}`;
}

export function decodeSharedCardFromHash(): CardData | null {
  try {
    const hash = window.location.hash;
    if (!hash || !hash.startsWith('#card=')) return null;
    const raw = hash.slice(6).replace(/-/g, '+').replace(/_/g, '/');
    const padded = raw + '='.repeat((4 - (raw.length % 4)) % 4);
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const parsed = JSON.parse(new TextDecoder().decode(bytes));
    if (parsed && typeof parsed === 'object' && typeof parsed.occasion === 'string') {
      return parsed as CardData;
    }
    return null;
  } catch {
    return null;
  }
}
