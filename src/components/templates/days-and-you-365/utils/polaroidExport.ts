import { getArtworkDataUrl } from '../components/VintageArtwork';
import type { MemoryPhoto } from '../types/story';

/**
 * Exports a printable vintage antique-ivory & champagne-gold Polaroid PNG
 * styled specifically for 365 Days & You (₹75 Polaroid Download add-on).
 */
export async function downloadDaysAndYouPolaroidPng(
  photo: MemoryPhoto,
  recipientName: string,
  indexNumber: number,
  mediaMap?: Record<string, string>,
): Promise<void> {
  const src =
    (photo.imageUrl && mediaMap?.[photo.imageUrl]) ||
    photo.imageUrl ||
    getArtworkDataUrl(photo.artPreset, photo.title, photo.date);

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.crossOrigin = 'anonymous';
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Could not load photo for Polaroid export.'));
    el.src = src;
  });

  const W = 900;
  const H = 1140;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unavailable.');

  // Deep midnight-burgundy velvet backdrop
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#310B18');
  bg.addColorStop(1, '#11152C');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Subtle champagne gold outer hairline
  ctx.strokeStyle = 'rgba(216, 184, 122, 0.55)';
  ctx.lineWidth = 3;
  ctx.strokeRect(24, 24, W - 48, H - 48);

  // Translucent vintage washi tape at top
  ctx.save();
  ctx.translate(W / 2, 46);
  ctx.rotate((-2.5 * Math.PI) / 180);
  ctx.fillStyle = 'rgba(245, 233, 211, 0.85)';
  ctx.fillRect(-105, -18, 210, 38);
  ctx.restore();

  // Antique ivory Polaroid card
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
  ctx.shadowBlur = 32;
  ctx.shadowOffsetY = 10;
  ctx.fillStyle = '#F5E9D3';
  ctx.fillRect(54, 54, W - 108, H - 108);
  ctx.restore();

  ctx.strokeStyle = '#D8B87A';
  ctx.lineWidth = 2;
  ctx.strokeRect(54, 54, W - 108, H - 108);

  // Photo crop area (aspect cover)
  const px = 86;
  const py = 86;
  const pw = W - 172;
  const ph = 740;

  ctx.save();
  ctx.beginPath();
  ctx.rect(px, py, pw, ph);
  ctx.clip();

  const imgRatio = (img.width || 4) / (img.height || 3);
  const boxRatio = pw / ph;
  let drawW = pw;
  let drawH = ph;
  let offsetX = px;
  let offsetY = py;
  if (imgRatio > boxRatio) {
    drawH = ph;
    drawW = ph * imgRatio;
    offsetX = px - (drawW - pw) / 2;
  } else {
    drawW = pw;
    drawH = pw / imgRatio;
    offsetY = py - (drawH - ph) / 3;
  }
  ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
  ctx.restore();

  // Title & date stamp
  ctx.fillStyle = '#4B1022';
  ctx.textAlign = 'center';
  ctx.font = 'italic 46px "Caveat", Georgia, serif';
  ctx.fillText(photo.title || `Memory ${String(indexNumber).padStart(2, '0')}`, W / 2, 892);

  // Caption (wrapped up to 2 lines)
  ctx.fillStyle = '#5C4034';
  ctx.font = 'italic 26px "Cormorant Garamond", Georgia, serif';
  const caption = (photo.caption || `365 Days & You · ${recipientName}`).trim();
  const words = caption.split(/\s+/);
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > pw - 40 && line) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  lines.slice(0, 2).forEach((ln, i) => {
    ctx.fillText(ln, W / 2, 944 + i * 34);
  });

  // Footer stamp
  ctx.fillStyle = '#77182D';
  ctx.font = '600 17px "Special Elite", "Courier New", monospace';
  ctx.fillText(
    `FOR ${recipientName.toUpperCase()}  ·  ${(photo.date || '2026').toUpperCase()}  ·  MEMORY ${String(indexNumber).padStart(2, '0')}`,
    W / 2,
    H - 76,
  );

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!blob) throw new Error('Could not export Polaroid PNG.');
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  const safeName = recipientName.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'memory';
  link.download = `365-days-polaroid-${safeName}-${String(indexNumber).padStart(2, '0')}.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
