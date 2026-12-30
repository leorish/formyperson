import { Download, Sparkles } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

interface StoryShareCardProps {
  recipientName: string;
  title: string;
  note: string;
  shareUrl: string;
  includeRecipientName?: boolean;
}

/**
 * Generates an optional 1080x1920 Instagram Story-friendly share card PNG.
 * Keeps private recipient content out by default unless the creator toggles it on.
 */
export function StoryShareCard({
  recipientName,
  title,
  note,
  shareUrl,
  includeRecipientName = false,
}: StoryShareCardProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [dataUrl, setDataUrl] = useState<string>('');
  const [showName, setShowName] = useState(includeRecipientName);
  const [showNote, setShowNote] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 1080;
    const H = 1920;

    // Warm editorial paper canvas
    ctx.fillStyle = '#FAF8F5';
    ctx.fillRect(0, 0, W, H);

    // Subtle dot paper texture
    ctx.fillStyle = 'rgba(53, 44, 41, 0.045)';
    for (let y = 40; y < H; y += 54) {
      for (let x = 40; x < W; x += 54) {
        ctx.beginPath();
        ctx.arc(x, y, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Soft blush corner glow
    const grad = ctx.createRadialGradient(W * 0.8, H * 0.16, 40, W * 0.8, H * 0.16, 560);
    grad.addColorStop(0, 'rgba(248, 226, 230, 0.85)');
    grad.addColorStop(1, 'rgba(248, 226, 230, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Outer stationery card
    ctx.save();
    ctx.shadowColor = 'rgba(53, 44, 41, 0.09)';
    ctx.shadowBlur = 60;
    ctx.shadowOffsetY = 24;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(108, 300, W - 216, 1280, 48);
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = '#E8E1D9';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(108, 300, W - 216, 1280, 48);
    ctx.stroke();

    // Small wax seal heart badge
    ctx.fillStyle = '#C93E51';
    ctx.beginPath();
    ctx.arc(W / 2, 470, 56, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '56px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('♡', W / 2, 488);

    // Handwritten kicker
    ctx.fillStyle = '#C93E51';
    ctx.font = 'italic 54px Georgia, serif';
    ctx.fillText(
      showName && recipientName ? `made for ${recipientName}` : 'made for someone special',
      W / 2,
      640,
    );

    // Main title
    ctx.fillStyle = '#252322';
    ctx.font = '76px Georgia, serif';
    const heading = showName ? title : 'A little corner of the internet.';
    const words = heading.split(' ');
    let line = '';
    let y = 790;
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width > 740 && line) {
        ctx.fillText(line, W / 2, y);
        line = word;
        y += 92;
      } else {
        line = test;
      }
    }
    if (line) ctx.fillText(line, W / 2, y);

    // Optional note
    if (showNote && note.trim()) {
      ctx.fillStyle = '#6C625D';
      ctx.font = '38px "DM Sans", Arial, sans-serif';
      const nWords = note.trim().slice(0, 140).split(/\s+/);
      let nLine = '';
      let ny = y + 120;
      for (const word of nWords) {
        const test = nLine ? `${nLine} ${word}` : word;
        if (ctx.measureText(test).width > 680 && nLine) {
          ctx.fillText(nLine, W / 2, ny);
          nLine = word;
          ny += 56;
        } else {
          nLine = test;
        }
      }
      if (nLine) ctx.fillText(nLine, W / 2, ny);
    }

    // Subtle divider line
    ctx.strokeStyle = '#E8E1D9';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(280, 1340);
    ctx.lineTo(W - 280, 1340);
    ctx.stroke();

    // Footer wordmark
    ctx.fillStyle = '#756B66';
    ctx.font = '34px "DM Sans", Arial, sans-serif';
    ctx.fillText('made with love on', W / 2, 1425);
    ctx.fillStyle = '#252322';
    ctx.font = 'italic 62px Georgia, serif';
    ctx.fillText('ForMyPerson', W / 2, 1500);

    try {
      setDataUrl(canvas.toDataURL('image/png'));
    } catch {
      // ignore tainted canvas if any
    }
  }, [recipientName, title, note, shareUrl, showName, showNote]);

  return (
    <div className="rounded-2xl border border-line bg-card-soft p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-cherry">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Instagram Story card</span>
          </p>
          <p className="mt-1 text-xs text-muted">
            Private recipient details stay hidden unless you choose to include them.
          </p>
        </div>

        <div className="flex flex-wrap gap-3 text-xs text-ink">
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={showName}
              onChange={(e) => setShowName(e.target.checked)}
              className="h-4 w-4 accent-cherry"
            />
            <span>Include name</span>
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={showNote}
              onChange={(e) => setShowNote(e.target.checked)}
              className="h-4 w-4 accent-cherry"
            />
            <span>Include note</span>
          </label>
        </div>
      </div>

      <div className="mt-4 flex flex-col items-center gap-4 sm:flex-row sm:items-end">
        <canvas
          ref={canvasRef}
          width={1080}
          height={1920}
          className="h-64 w-auto rounded-xl border border-line card-shadow"
          aria-label="Preview of Instagram Story share card"
        />
        {dataUrl && (
          <a
            href={dataUrl}
            download="ForMyPerson-Story.png"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-line-strong bg-card px-5 text-xs font-medium text-espresso transition-colors hover:border-cherry hover:text-cherry"
          >
            <Download className="h-4 w-4" />
            <span>Save Story card (9:16)</span>
          </a>
        )}
      </div>
    </div>
  );
}
