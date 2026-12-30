import type { ScrapbookPhoto } from '../config/birthdayConfig';

/**
 * Renders a printable Polaroid PNG matching Slide 04's pastel-blue mat
 * and warm ivory instant-film frame.
 */
export async function downloadPolaroidPng(
  photo: ScrapbookPhoto,
  recipientName: string,
  indexNumber: number,
): Promise<void> {
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.crossOrigin = 'anonymous';
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Could not load image for Polaroid export.'));
    el.src = photo.src;
  });

  const W = 900;
  const H = 1140;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unavailable.');

  // Soft pastel blue backing mat
  ctx.fillStyle = '#CDE4EF';
  ctx.fillRect(0, 0, W, H);

  // Subtle translucent pink tape at top
  ctx.save();
  ctx.translate(W / 2, 34);
  ctx.rotate((-4 * Math.PI) / 180);
  ctx.fillStyle = 'rgba(246, 204, 218, 0.85)';
  ctx.fillRect(-110, -18, 220, 40);
  ctx.restore();

  // Warm ivory Polaroid inner frame with soft shadow
  ctx.save();
  ctx.shadowColor = 'rgba(84, 44, 57, 0.22)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 8;
  ctx.fillStyle = '#FFFAF8';
  ctx.fillRect(46, 46, W - 92, H - 92);
  ctx.restore();

  // Photo crop area (aspect cover)
  const px = 82;
  const py = 82;
  const pw = W - 164;
  const ph = 790;

  ctx.save();
  ctx.beginPath();
  ctx.rect(px, py, pw, ph);
  ctx.clip();

  const imgRatio = img.width / img.height;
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

  // Handwritten caption area
  ctx.fillStyle = '#8E3657';
  ctx.textAlign = 'center';
  ctx.font = 'italic 44px "Caveat", "Georgia", serif';
  const caption = (photo.caption || `Memory for ${recipientName}`).trim();
  const words = caption.split(/\s+/);
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > pw - 36 && line) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  lines.slice(0, 2).forEach((ln, i) => {
    ctx.fillText(ln, W / 2, 956 + i * 50);
  });

  // Tiny footer stamp
  ctx.fillStyle = '#A76980';
  ctx.font = '600 18px "DM Sans", Arial, sans-serif';
  ctx.fillText(
    `FOR ${recipientName.toUpperCase()}  ·  MEMORY ${String(indexNumber).padStart(2, '0')}  ·  FORMYPERSON`,
    W / 2,
    H - 64,
  );

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!blob) throw new Error('Could not export Polaroid PNG.');
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  const safeName = recipientName.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'memory';
  link.download = `polaroid-${safeName}-${String(indexNumber).padStart(2, '0')}.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
