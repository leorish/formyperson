import { getArtworkDataUrl } from '../components/VintageArtwork';
import { COLLECTIBLE_STARS } from '../data/defaultConfig';
import type { NewYearConfig, ScratchReward } from '../types/story';

function triggerDownload(url: string, filename: string) {
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

export function downloadTextFile(content: string, filename: string, mime = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  triggerDownload(url, filename);
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export function downloadCouponImage(reward: ScratchReward, recipientName: string) {
  const canvas = document.createElement('canvas');
  canvas.width = 900;
  canvas.height = 520;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.fillStyle = '#310B18';
  ctx.fillRect(0, 0, 900, 520);

  ctx.fillStyle = '#F5E9D3';
  ctx.fillRect(42, 42, 816, 436);

  ctx.strokeStyle = '#D8B87A';
  ctx.lineWidth = 4;
  ctx.strokeRect(56, 56, 788, 408);

  ctx.strokeStyle = '#77182D';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(68, 68, 764, 384);

  ctx.fillStyle = '#684737';
  ctx.font = '18px "Courier New", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(`${reward.code}  ·  NEW YEAR 2027 KEEPSAKE`, 450, 128);

  ctx.fillStyle = '#4B1022';
  ctx.font = 'italic 38px Georgia, serif';
  wrapCanvasText(ctx, reward.title, 450, 226, 680, 48);

  ctx.fillStyle = '#5C4034';
  ctx.font = '24px Georgia, serif';
  ctx.fillText(reward.subtitle, 450, 336);

  ctx.fillStyle = '#77182D';
  ctx.font = '18px "Courier New", monospace';
  ctx.fillText(`Reserved especially for ${recipientName} · 365 Days & You`, 450, 412);

  triggerDownload(canvas.toDataURL('image/png'), `2027-promise-${reward.id}.png`);
}

export function downloadWishImage(wishText: string, recipientName: string) {
  const canvas = document.createElement('canvas');
  canvas.width = 900;
  canvas.height = 600;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const grad = ctx.createLinearGradient(0, 0, 0, 600);
  grad.addColorStop(0, '#0C1024');
  grad.addColorStop(0.65, '#1D2247');
  grad.addColorStop(1, '#12152E');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 900, 600);

  // Soft moon & stars
  ctx.fillStyle = '#FFF5E3';
  ctx.beginPath();
  ctx.arc(740, 110, 38, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0F142C';
  ctx.beginPath();
  ctx.arc(756, 102, 34, 0, Math.PI * 2);
  ctx.fill();

  for (let i = 0; i < 42; i++) {
    ctx.fillStyle = 'rgba(216, 184, 122, 0.7)';
    ctx.beginPath();
    ctx.arc((i * 197) % 880 + 10, (i * 89) % 340 + 20, 1.5 + (i % 2), 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.strokeStyle = 'rgba(216, 184, 122, 0.55)';
  ctx.lineWidth = 2;
  ctx.strokeRect(48, 48, 804, 504);

  ctx.fillStyle = '#D8B87A';
  ctx.font = '18px "Courier New", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('A LANTERN RELEASED FOR 2027', 450, 145);

  ctx.fillStyle = '#FFF5E3';
  ctx.font = 'italic 34px Georgia, serif';
  wrapCanvasText(ctx, `"${wishText}"`, 450, 250, 680, 48);

  ctx.fillStyle = '#EABAC3';
  ctx.font = '20px Georgia, serif';
  ctx.fillText('I hope the universe is listening carefully tonight.', 450, 448);

  ctx.fillStyle = 'rgba(245, 233, 211, 0.75)';
  ctx.font = '16px "Courier New", monospace';
  ctx.fillText(`${recipientName} · December 31, 2026`, 450, 506);

  triggerDownload(canvas.toDataURL('image/png'), '2027-midnight-wish.png');
}

export async function downloadNewYearKeepsake(params: {
  recipientName: string;
  senderName: string;
  starsCount: number;
  releasedWish?: string;
}) {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1350;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const bg = ctx.createLinearGradient(0, 0, 0, 1350);
  bg.addColorStop(0, '#11152C');
  bg.addColorStop(0.55, '#310B18');
  bg.addColorStop(1, '#1E0811');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1080, 1350);

  // Decorative stars
  for (let i = 0; i < 65; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(216,184,122,0.75)' : 'rgba(255,245,227,0.6)';
    ctx.beginPath();
    ctx.arc((i * 181) % 1020 + 30, (i * 137) % 1260 + 30, 1.5 + (i % 3) * 0.7, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.strokeStyle = '#D8B87A';
  ctx.lineWidth = 3;
  ctx.strokeRect(54, 54, 972, 1242);
  ctx.strokeStyle = 'rgba(216,184,122,0.4)';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(72, 72, 936, 1206);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#D8B87A';
  ctx.font = '22px "Courier New", monospace';
  ctx.fillText('365 DAYS & YOU  ·  NEW YEAR KEEPSAKE', 540, 148);

  ctx.fillStyle = '#F5DFAA';
  ctx.font = 'bold 126px Georgia, serif';
  ctx.fillText('2027', 540, 290);

  ctx.fillStyle = '#FFF5E3';
  ctx.font = 'italic 54px Georgia, serif';
  ctx.fillText(`Happy New Year, ${params.recipientName}`, 540, 376);

  // Celestial Heart & Moon Vintage Keepsake Card
  ctx.fillStyle = '#F5E9D3';
  ctx.fillRect(190, 445, 700, 500);
  ctx.strokeStyle = '#D8B87A';
  ctx.lineWidth = 3;
  ctx.strokeRect(212, 467, 656, 456);

  // Glowing crescent & heart seal
  ctx.fillStyle = '#4B1022';
  ctx.beginPath();
  ctx.arc(540, 615, 78, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#D8B87A';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = '#FFF5E3';
  ctx.font = '68px Georgia, serif';
  ctx.fillText('♡', 540, 638);

  ctx.fillStyle = '#4B1022';
  ctx.font = 'italic 32px Georgia, serif';
  const centerQuote = params.releasedWish
    ? `"${params.releasedWish}"`
    : '"Out of every bright morning waiting inside 2027, more memories with you is still my favourite wish."';
  wrapCanvasText(ctx, centerQuote, 540, 760, 580, 44);

  ctx.fillStyle = '#F5E9D3';
  ctx.font = 'italic 30px Georgia, serif';
  wrapCanvasText(
    ctx,
    'Crafted slowly, with all my heart — just for you.',
    540,
    1088,
    800,
    44
  );

  ctx.fillStyle = '#D8B87A';
  ctx.font = '20px "Courier New", monospace';
  ctx.fillText(
    `With love, ${params.senderName}  ·  ${params.starsCount}/${COLLECTIBLE_STARS.length} Golden Stars`,
    540,
    1228
  );

  triggerDownload(canvas.toDataURL('image/png'), `365-days-2027-keepsake.png`);
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
) {
  const words = text.split(' ');
  let line = '';
  let currY = y;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, currY);
      line = w;
      currY += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) {
    ctx.fillText(line, x, currY);
  }
}

function escapeHtml(str: string): string {
  return str
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function sanitizeExportImageUrl(raw: string): string {
  const trimmed = (raw || '').trim();
  if (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('/') ||
    /^data:image\/(png|jpeg|jpg|webp|gif|svg\+xml)[;,]/i.test(trimmed)
  ) {
    return trimmed;
  }
  return '';
}

// Export a self-contained portable HTML keepsake gift with embedded configuration & photo memories
export function exportStandaloneHtmlGift(
  config: NewYearConfig,
  mediaMap: Record<string, string> = {}
) {
  const hydratedPhotos = config.photos.map((p) => {
    const candidate =
      (p.imageUrl && mediaMap[p.imageUrl]) ||
      (p.imageUrl?.startsWith('data:')
        ? p.imageUrl
        : getArtworkDataUrl(p.artPreset, p.title, p.date));
    return {
      ...p,
      resolvedSrc: sanitizeExportImageUrl(candidate),
    };
  });

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>365 Days &amp; You — For ${escapeHtml(config.recipientName)}</title>
<link href="https://fonts.googleapis.com/css2?family=Caveat:wght@500;700&family=Cormorant+Garamond:ital,wght@0,400;0,600;1,400&family=Great+Vibes&family=Playfair+Display:wght@600;700&family=Special+Elite&display=swap" rel="stylesheet">
<style>
  body { margin:0; background:#310B18; color:#FFF5E3; font-family:'Cormorant Garamond',Georgia,serif; line-height:1.7; }
  .wrap { max-width:860px; margin:0 auto; padding:48px 20px 80px; }
  .paper { background:#F5E9D3; color:#2C1A15; border:2px solid #D8B87A; border-radius:10px; padding:36px; margin-bottom:28px; box-shadow:0 20px 50px rgba(0,0,0,0.45); }
  h1 { font-family:'Great Vibes',cursive; font-size:56px; color:#4B1022; margin:8px 0 12px; font-weight:400; }
  h2 { font-family:'Playfair Display',serif; color:#4B1022; margin:0 0 14px; }
  .label { font-family:'Special Elite',monospace; font-size:12px; letter-spacing:2px; color:#684737; text-transform:uppercase; }
  .hand { font-family:'Caveat',cursive; font-size:24px; color:#77182D; }
  .grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(220px,1fr)); gap:18px; }
  .polaroid { background:#FFF9F3; padding:10px 10px 18px; border:1px solid #d6c3a5; box-shadow:0 8px 20px rgba(0,0,0,0.2); }
  .polaroid img { width:100%; height:170px; object-fit:cover; display:block; }
  .letter { white-space:pre-line; font-size:20px; }
</style>
</head>
<body>
<div class="wrap">
  <div class="paper" style="text-align:center;">
    <div class="label">A LITTLE SECRET FOR YOU · ${escapeHtml(config.meaningfulDate)}</div>
    <h1>For ${escapeHtml(config.recipientName)} Only</h1>
    <p class="hand">Before the world enters 2027, there are a few things I want you to know.</p>
  </div>
  <div class="paper">
    <div class="label">OUR SWEETEST PHOTO MEMORIES</div>
    <h2>Memory Scrapbook</h2>
    <div class="grid">
      ${hydratedPhotos
        .map(
          (ph) =>
            `<div class="polaroid"><img src="${escapeHtml(ph.resolvedSrc)}" alt="${escapeHtml(ph.title)}"><div class="label" style="margin-top:8px;">${escapeHtml(ph.date)}</div><p style="margin:4px 0 0;font-size:16px;"><strong>${escapeHtml(ph.title)}</strong> — ${escapeHtml(ph.caption)}</p></div>`
        )
        .join('')}
    </div>
  </div>
  <div class="paper">
    <div class="label">LITTLE REASONS &amp; SOFT TRUTHS</div>
    <h2>Sweet Reasons I Adore You</h2>
    <ol>${config.appreciationNotes.map((n) => `<li>${escapeHtml(n)}</li>`).join('')}</ol>
  </div>
  <div class="paper">
    <div class="label">OPEN WHEN YOUR HEART NEEDS ME</div>
    <h2>Sealed Letters For You</h2>
    ${config.letters
      .map(
        (l) =>
          `<div style="margin-bottom:22px;padding-bottom:18px;border-bottom:1px solid rgba(104,71,55,0.2);"><h3 style="margin:0 0 6px;color:#77182D;">${escapeHtml(l.label)}</h3><p class="letter" style="margin:0;">${escapeHtml(l.body)}</p></div>`
      )
      .join('')}
  </div>
  <div class="paper">
    <div class="label">HAPPY NEW YEAR 2027</div>
    <h2>My Final Letter to You</h2>
    <div class="letter">${escapeHtml(
      config.finalLetter
        .replaceAll('{recipientName}', config.recipientName)
        .replaceAll('{senderName}', config.senderName)
    )}</div>
    <p class="hand" style="margin-top:24px;">Made with love, just for you — ${escapeHtml(config.senderName)}</p>
  </div>
</div>
<!-- Embedded JSON configuration for importing back into Creator Mode -->
<script id="new-year-config-export" type="application/json">${JSON.stringify(
    { ...config, exportedAt: new Date().toISOString() }
  ).replace(/</g, '\\u003c')}</script>
</body>
</html>`;

  downloadTextFile(html, `365-days-and-you-2027.html`, 'text/html;charset=utf-8');
}
