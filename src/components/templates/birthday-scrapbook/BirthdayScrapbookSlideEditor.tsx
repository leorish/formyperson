import { ArrowLeft, ArrowRight, Download, Lock, Plus, Shuffle, Trash2, Upload } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { ChangeEvent } from 'react';
import { EASE_SMOOTH } from '../../../lib/motion';
import { SCRAPBOOK_ADDONS, type GiftContent, type PhotoSlot } from '../../../shared/templateRegistry';

import { ROSE_GIFTBOX_ASSET } from './config/birthdayConfig';

const SCENE_PRESETS = [
  { label: 'Rose box', url: ROSE_GIFTBOX_ASSET },
  { label: 'Flowers', url: '/flowers.jpg' },
  { label: 'Cafe', url: '/coffee.jpg' },
  { label: 'Cake', url: '/birthday.jpg' },
  { label: 'Golden', url: '/golden.jpg' },
  { label: 'Ocean', url: '/ocean.jpg' },
  { label: 'Lights', url: '/midnight.jpg' },
];

const SLIDE_ORDER = [
  { id: 'cover', num: '01', title: 'Scrapbook Cover', hint: 'Sets the name shown on the opening cover.' },
  { id: 'wishes', num: '02', title: 'Birthday Wish', hint: 'The handwritten note beside the vintage buttons.' },
  { id: 'calendar', num: '03', title: 'Calendar & Cake', hint: 'Circles their birthday date on the spiral calendar.' },
  { id: 'memories', num: '04', title: 'Memory Polaroids', hint: 'Swap the three framed Polaroid memories & captions.' },
  { id: 'reasons', num: '05', title: 'Things I Love', hint: 'Edit the cutout portrait and lines inside the pink heart.' },
  { id: 'favourite', num: '06', title: 'Favourite Person', hint: 'Edit the note and replace the rose giftbox scene photo.' },
  { id: 'letter', num: '07', title: 'Unfolded Letter', hint: 'Portrait beside the envelope & the full unfolded letter.' },
  { id: 'celebration', num: '08', title: 'Finale & Keepsake', hint: 'Closing celebration message and sign-off.' },
] as const;

interface BirthdayScrapbookSlideEditorProps {
  activeSectionId: string;
  content: GiftContent;
  uploadingPhoto: boolean;
  onChangeContent: (next: GiftContent) => void;
  onSelectSlide: (sectionId: string) => void;
  onSelectPhotoAndUpload: (photoId: string, event: ChangeEvent<HTMLInputElement>) => void;
  onContinueToPublish: () => void;
}

const inputCls =
  'mt-1.5 w-full rounded-xl border border-line bg-card px-3.5 py-2.5 text-sm text-ink placeholder:text-subtle focus:border-cherry focus:outline-none';

export function BirthdayScrapbookSlideEditor({
  activeSectionId,
  content,
  uploadingPhoto,
  onChangeContent,
  onSelectSlide,
  onSelectPhotoAndUpload,
  onContinueToPublish,
}: BirthdayScrapbookSlideEditorProps) {
  const currentIdx = Math.max(
    0,
    SLIDE_ORDER.findIndex((s) => s.id === activeSectionId),
  );
  const activeMeta = SLIDE_ORDER[currentIdx];
  const prevSlide = currentIdx > 0 ? SLIDE_ORDER[currentIdx - 1] : null;
  const nextSlide = currentIdx < SLIDE_ORDER.length - 1 ? SLIDE_ORDER[currentIdx + 1] : null;

  const updatePhoto = (idx: number, patch: Partial<PhotoSlot>) => {
    const nextPhotos = [...(content.photos ?? [])];
    const fallbackUrl = idx === 5 ? ROSE_GIFTBOX_ASSET : '';
    const existing = nextPhotos[idx] ?? {
      id: `bs${idx + 1}`,
      url: fallbackUrl,
      caption: '',
    };
    nextPhotos[idx] = { ...existing, ...patch };
    onChangeContent({ ...content, photos: nextPhotos });
  };

  const renderPhotoEditor = (idx: number, label: string, showScenes = true) => {
    const photo = content.photos?.[idx];
    const previewUrl = photo?.url || (idx === 5 ? ROSE_GIFTBOX_ASSET : '');
    const photoId = photo?.id || `bs${idx + 1}`;
    return (
      <div
        key={photoId}
        className="space-y-2.5 rounded-2xl border border-line bg-ivory/70 p-3"
      >
        <div className="flex items-center gap-3">
          {previewUrl && (
            <img
              src={previewUrl}
              alt={photo?.caption || label}
              className="h-14 w-14 shrink-0 rounded-xl border border-line object-cover"
            />
          )}
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-espresso">{label}</p>
            <label className="mt-1 inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-full border border-dashed border-cherry/60 bg-cherry-soft/35 px-3 text-[11px] font-medium text-cherry hover:bg-cherry-soft/60">
              <Upload className="h-3.5 w-3.5" />
              <span>{uploadingPhoto ? 'Uploading...' : 'Replace photo'}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                disabled={uploadingPhoto}
                onChange={(e) => onSelectPhotoAndUpload(photoId, e)}
                className="hidden"
              />
            </label>
          </div>
        </div>
        {showScenes && (
          <div>
            <p className="mb-1.5 text-[10px] font-medium uppercase tracking-wider text-subtle">
              Or pick a scene
            </p>
            <div className="grid grid-cols-7 gap-1.5">
              {SCENE_PRESETS.map((scene) => {
                const active = previewUrl === scene.url;
                return (
                  <button
                    key={scene.url}
                    type="button"
                    title={scene.label}
                    aria-label={`Use ${scene.label} scene`}
                    aria-pressed={active}
                    onClick={() => updatePhoto(idx, { url: scene.url, caption: scene.label })}
                    className={`overflow-hidden rounded-lg border-2 transition-all ${
                      active ? 'border-cherry scale-105' : 'border-transparent opacity-75 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={scene.url}
                      alt={scene.label}
                      className="aspect-square w-full object-cover"
                    />
                  </button>
                );
              })}
            </div>
          </div>
        )}
        <input
          type="text"
          aria-label={`${label} caption`}
          placeholder="Front caption..."
          value={photo?.caption ?? ''}
          onChange={(e) => updatePhoto(idx, { caption: e.target.value })}
          className="w-full rounded-lg border border-line bg-card px-3 py-1.5 text-xs text-ink focus:border-cherry focus:outline-none"
        />
        {showScenes && idx !== 5 && idx !== 3 && idx !== 4 && (
          <input
            type="text"
            aria-label={`${label} back note`}
            placeholder="Back-of-Polaroid note (Turn Me Over)..."
            value={photo?.backNote ?? ''}
            onChange={(e) => updatePhoto(idx, { backNote: e.target.value })}
            className="w-full rounded-lg border border-line/80 bg-[#FDF6E8] px-3 py-1.5 text-xs text-[#5E283C] placeholder:text-[#A76980] focus:border-cherry focus:outline-none"
          />
        )}
      </div>
    );
  };

  const addMemoryPhoto = () => {
    const current = [...(content.photos ?? [])];
    // Guarantee slots 0..5 exist before appending extra Slide 04 memory slots at index 6+
    const defaults = [
      '/tpl-assets/birthday-scrapbook/memory-candid.jpg',
      '/tpl-assets/birthday-scrapbook/memory-outdoor.jpg',
      '/tpl-assets/birthday-scrapbook/memory-smiling.jpg',
      '/tpl-assets/birthday-scrapbook/birthday-collage.jpg',
      '/tpl-assets/birthday-scrapbook/letter-portrait.jpg',
      ROSE_GIFTBOX_ASSET,
    ];
    for (let i = 0; i < 6; i++) {
      if (!current[i]) {
        current[i] = { id: `bs${i + 1}`, url: defaults[i], caption: '' };
      }
    }
    const extraCount = Math.max(0, current.length - 6);
    if (3 + extraCount >= 12) return;
    const preset = SCENE_PRESETS[(extraCount + 1) % SCENE_PRESETS.length];
    current.push({
      id: `bs_mem_${Date.now()}`,
      url: preset.url,
      caption: preset.label,
      rotation: extraCount % 2 === 0 ? -2 : 2,
      filter: 'none',
    });
    onChangeContent({ ...content, photos: current });
  };

  const removeExtraMemoryPhoto = (idx: number) => {
    if (idx < 6) return;
    const next = (content.photos ?? []).filter((_, i) => i !== idx);
    onChangeContent({ ...content, photos: next });
  };

  const toggleAddon = (key: 'shuffleEnabled' | 'polaroidDownloadEnabled') => {
    const prev = content.addons ?? {};
    onChangeContent({
      ...content,
      addons: {
        ...prev,
        [key]: !prev[key],
      },
    });
  };

  const wishes = content.wishes ?? [];
  const extraMemoryIndices = (content.photos ?? [])
    .map((_, i) => i)
    .filter((i) => i >= 6)
    .slice(0, 9);
  const totalMemoryCount = 3 + extraMemoryIndices.length;
  const shuffleOn = Boolean(content.addons?.shuffleEnabled);
  const downloadOn = Boolean(content.addons?.polaroidDownloadEnabled);
  const addonSubtotal =
    (shuffleOn ? SCRAPBOOK_ADDONS.shuffle.priceInr : 0) +
    (downloadOn ? SCRAPBOOK_ADDONS.polaroidDownload.priceInr : 0);

  return (
    <div className="space-y-4">
      {/* Compact Slide Header + Step Progress */}
      <div className="rounded-2xl border border-cherry/25 bg-cherry-soft/35 px-4 py-3">
        <div className="flex items-center justify-between text-[11px] font-mono font-medium uppercase tracking-wider text-cherry">
          <span>Slide {activeMeta.num} of 08</span>
          <span>Step editor</span>
        </div>
        <h3 className="mt-1 font-serif text-2xl leading-tight text-espresso">
          {activeMeta.title}
        </h3>
        <p className="mt-0.5 text-[11px] leading-relaxed text-muted">{activeMeta.hint}</p>
        <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-card">
          <motion.div
            className="h-full rounded-full bg-cherry"
            initial={false}
            animate={{ width: `${((currentIdx + 1) / SLIDE_ORDER.length) * 100}%` }}
            transition={{ duration: 0.48, ease: EASE_SMOOTH }}
          />
        </div>
      </div>

      {/* Smooth Slide-Specific Form */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeMeta.id}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.42, ease: EASE_SMOOTH }}
          className="space-y-4"
        >
          {/* SLIDE 01: COVER */}
          {activeMeta.id === 'cover' && (
            <>
              <label className="block text-xs font-medium text-muted">
                Their name (shown on cover)
                <input
                  type="text"
                  value={content.recipientName}
                  onChange={(e) =>
                    onChangeContent({ ...content, recipientName: e.target.value })
                  }
                  className={inputCls}
                />
              </label>
              <label className="block text-xs font-medium text-muted">
                From (your name / sign-off)
                <input
                  type="text"
                  value={content.senderName}
                  onChange={(e) =>
                    onChangeContent({ ...content, senderName: e.target.value })
                  }
                  className={inputCls}
                />
              </label>
              <p className="rounded-xl bg-porcelain/70 p-3 text-xs leading-relaxed text-muted">
                Tip: Try clicking the fluttering pink butterfly right on the cover preview!
              </p>
            </>
          )}

          {/* SLIDE 02: BIRTHDAY WISH */}
          {activeMeta.id === 'wishes' && (
            <label className="block text-xs font-medium text-muted">
              Birthday wish message
              <textarea
                rows={8}
                value={content.letterBody}
                onChange={(e) =>
                  onChangeContent({ ...content, letterBody: e.target.value })
                }
                className={`${inputCls} leading-relaxed`}
              />
            </label>
          )}

          {/* SLIDE 03: CALENDAR & CAKE */}
          {activeMeta.id === 'calendar' && (
            <>
              <label className="block text-xs font-medium text-muted">
                Birthday date (circled on calendar)
                <input
                  type="date"
                  value={content.importantDate}
                  onChange={(e) =>
                    onChangeContent({ ...content, importantDate: e.target.value })
                  }
                  className={`${inputCls} font-mono`}
                />
              </label>
              <label className="block text-xs font-medium text-muted">
                Special date note
                <textarea
                  rows={7}
                  value={content.subtitle}
                  onChange={(e) =>
                    onChangeContent({ ...content, subtitle: e.target.value })
                  }
                  className={`${inputCls} leading-relaxed`}
                />
              </label>
            </>
          )}

          {/* SLIDE 04: MEMORY POLAROIDS (UP TO 12 PHOTOS + ₹25 SHUFFLE & ₹75 DOWNLOAD ADD-ONS) */}
          {activeMeta.id === 'memories' && (
            <div className="space-y-3">
              {/* Board background style switcher */}
              <div>
                <p className="mb-1.5 text-[11px] font-medium text-muted">Board background</p>
                <div className="grid grid-cols-3 gap-1.5">
                  {([
                    { id: 'burgundy-check', label: 'Burgundy', swatch: '#5A162B' },
                    { id: 'pink-gingham', label: 'Gingham', swatch: '#F5CAD5' },
                    { id: 'blush', label: 'Blush', swatch: '#F3BDCC' },
                  ] as const).map((st) => {
                    const active = (content.polaroidBoardStyle || 'burgundy-check') === st.id;
                    return (
                      <button
                        key={st.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => onChangeContent({ ...content, polaroidBoardStyle: st.id })}
                        className={`flex min-h-[34px] items-center justify-center gap-1.5 rounded-full border px-2 text-[11px] font-medium transition-colors ${
                          active
                            ? 'border-cherry bg-cherry-soft/45 text-espresso'
                            : 'border-line bg-card text-muted hover:text-espresso'
                        }`}
                      >
                        <span
                          className="h-3 w-3 rounded-full border border-black/15"
                          style={{ backgroundColor: st.swatch }}
                        />
                        <span>{st.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-muted">
                  Gallery photos ({totalMemoryCount} / 12)
                </p>
                {totalMemoryCount < 12 && (
                  <button
                    type="button"
                    onClick={addMemoryPhoto}
                    className="inline-flex min-h-[32px] items-center gap-1 rounded-full bg-cherry-soft px-3 text-[11px] font-medium text-cherry-strong hover:bg-cherry-soft/80"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add photo</span>
                  </button>
                )}
              </div>

              {renderPhotoEditor(0, 'Memory Photo 1 (Left)')}
              {renderPhotoEditor(1, 'Memory Photo 2 (Center)')}
              {renderPhotoEditor(2, 'Memory Photo 3 (Right)')}

              {extraMemoryIndices.map((idx, i) => (
                <div key={content.photos?.[idx]?.id || idx} className="relative">
                  {renderPhotoEditor(idx, `Memory Photo ${i + 4}`)}
                  <button
                    type="button"
                    onClick={() => removeExtraMemoryPhoto(idx)}
                    aria-label={`Remove Memory Photo ${i + 4}`}
                    className="absolute top-3 right-3 inline-flex h-7 w-7 items-center justify-center rounded-full text-subtle hover:bg-blush/60 hover:text-cherry"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}

              {totalMemoryCount < 12 && (
                <button
                  type="button"
                  onClick={addMemoryPhoto}
                  className="flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-2xl border border-dashed border-line-strong bg-card text-xs font-medium text-espresso transition-colors hover:border-cherry hover:text-cherry"
                >
                  <Plus className="h-4 w-4" />
                  <span>Add another memory ({12 - totalMemoryCount} slots left)</span>
                </button>
              )}

              {/* Premium Slide 04 Add-ons (₹25 Shuffle & ₹75 Polaroid Download) */}
              <div className="mt-4 space-y-2.5 rounded-2xl border border-cherry/25 bg-cherry-soft/25 p-3.5">
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-cherry">
                    Premium add-ons
                  </p>
                  <span className="font-mono text-[11px] font-semibold text-espresso">
                    +₹{addonSubtotal}
                  </span>
                </div>

                <label className="flex cursor-pointer items-start justify-between gap-3 rounded-xl border border-line bg-card p-3">
                  <div className="flex items-start gap-2.5">
                    <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-butter/60 text-espresso">
                      {shuffleOn ? <Shuffle className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
                    </span>
                    <div>
                      <p className="text-xs font-semibold text-espresso">
                        {SCRAPBOOK_ADDONS.shuffle.label} · ₹{SCRAPBOOK_ADDONS.shuffle.priceInr}
                      </p>
                      <p className="mt-0.5 text-[11px] leading-snug text-muted">
                        {SCRAPBOOK_ADDONS.shuffle.description}
                      </p>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={shuffleOn}
                    onChange={() => toggleAddon('shuffleEnabled')}
                    className="mt-1 h-4 w-4 shrink-0 accent-cherry"
                  />
                </label>

                <label className="flex cursor-pointer items-start justify-between gap-3 rounded-xl border border-line bg-card p-3">
                  <div className="flex items-start gap-2.5">
                    <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-powder/70 text-espresso">
                      {downloadOn ? <Download className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
                    </span>
                    <div>
                      <p className="text-xs font-semibold text-espresso">
                        {SCRAPBOOK_ADDONS.polaroidDownload.label} · ₹{SCRAPBOOK_ADDONS.polaroidDownload.priceInr}
                      </p>
                      <p className="mt-0.5 text-[11px] leading-snug text-muted">
                        {SCRAPBOOK_ADDONS.polaroidDownload.description}
                      </p>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={downloadOn}
                    onChange={() => toggleAddon('polaroidDownloadEnabled')}
                    className="mt-1 h-4 w-4 shrink-0 accent-cherry"
                  />
                </label>

                <p className="text-[10px] leading-snug text-subtle">
                  Toggle to preview live on Slide 04. Selected add-ons are listed in your Checkout order summary.
                </p>
              </div>
            </div>
          )}

          {/* SLIDE 05: THINGS I LOVE */}
          {activeMeta.id === 'reasons' && (
            <>
              {renderPhotoEditor(3, 'Birthday Portrait Photo')}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-medium text-muted">Lines inside the pink heart</p>
                  <button
                    type="button"
                    onClick={() =>
                      onChangeContent({
                        ...content,
                        wishes: [...wishes, 'I love the way you laugh.'],
                      })
                    }
                    className="inline-flex items-center gap-1 rounded-full bg-cherry-soft px-2.5 py-1 text-[11px] font-medium text-cherry-strong"
                  >
                    <Plus className="h-3 w-3" />
                    Add line
                  </button>
                </div>
                {wishes.map((line, i) => (
                  <div key={i} className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={line}
                      aria-label={`Appreciation line ${i + 1}`}
                      onChange={(e) => {
                        const next = [...wishes];
                        next[i] = e.target.value;
                        onChangeContent({ ...content, wishes: next });
                      }}
                      className="flex-1 rounded-xl border border-line bg-card px-3 py-2 text-xs text-ink focus:border-cherry focus:outline-none"
                    />
                    {wishes.length > 1 && (
                      <button
                        type="button"
                        aria-label={`Remove line ${i + 1}`}
                        onClick={() =>
                          onChangeContent({
                            ...content,
                            wishes: wishes.filter((_, idx) => idx !== i),
                          })
                        }
                        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-subtle hover:bg-blush/50 hover:text-cherry"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </>
          )}

          {/* SLIDE 06: FAVOURITE PERSON */}
          {activeMeta.id === 'favourite' && (
            <>
              {renderPhotoEditor(5, 'Rose Giftbox / Scene Photo')}
              <label className="block text-xs font-medium text-muted">
                Favourite person message
                <textarea
                  rows={6}
                  value={content.cakeWishMessage}
                  onChange={(e) =>
                    onChangeContent({ ...content, cakeWishMessage: e.target.value })
                  }
                  className={`${inputCls} leading-relaxed`}
                />
              </label>
            </>
          )}

          {/* SLIDE 07: UNFOLDED LETTER */}
          {activeMeta.id === 'letter' && (
            <>
              {renderPhotoEditor(4, 'Letter Portrait Photo')}
              <label className="block text-xs font-medium text-muted">
                Full birthday letter (inside envelope)
                <textarea
                  rows={7}
                  value={content.finalLetter}
                  onChange={(e) =>
                    onChangeContent({ ...content, finalLetter: e.target.value })
                  }
                  className={`${inputCls} leading-relaxed`}
                />
              </label>
              <label className="block text-xs font-medium text-muted">
                Letter sign-off
                <input
                  type="text"
                  value={content.senderName}
                  onChange={(e) =>
                    onChangeContent({ ...content, senderName: e.target.value })
                  }
                  className={inputCls}
                />
              </label>
            </>
          )}

          {/* SLIDE 08: FINALE & KEEPSAKE */}
          {activeMeta.id === 'celebration' && (
            <>
              <label className="block text-xs font-medium text-muted">
                Recipient name (Cheers to you, ___)
                <input
                  type="text"
                  value={content.recipientName}
                  onChange={(e) =>
                    onChangeContent({ ...content, recipientName: e.target.value })
                  }
                  className={inputCls}
                />
              </label>
              <label className="block text-xs font-medium text-muted">
                Final celebration wish
                <textarea
                  rows={4}
                  value={content.finalHeadline}
                  onChange={(e) =>
                    onChangeContent({ ...content, finalHeadline: e.target.value })
                  }
                  className={`${inputCls} leading-relaxed`}
                />
              </label>
              <label className="block text-xs font-medium text-muted">
                Signed by
                <input
                  type="text"
                  value={content.senderName}
                  onChange={(e) =>
                    onChangeContent({ ...content, senderName: e.target.value })
                  }
                  className={inputCls}
                />
              </label>
            </>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Smooth Slide-to-Slide Navigation Controls */}
      <div className="flex items-center justify-between gap-2 border-t border-line pt-4">
        {prevSlide ? (
          <button
            type="button"
            onClick={() => onSelectSlide(prevSlide.id)}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-line bg-card px-3.5 text-xs font-medium text-espresso transition-colors hover:border-cherry"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>{prevSlide.num}</span>
          </button>
        ) : (
          <span />
        )}

        {nextSlide ? (
          <button
            type="button"
            onClick={() => onSelectSlide(nextSlide.id)}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-cherry px-4 text-xs font-medium text-cherry-ink soft-shadow transition-colors hover:bg-cherry-strong"
          >
            <span>Next: {nextSlide.num} {nextSlide.title}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        ) : (
          <button
            type="button"
            onClick={onContinueToPublish}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-cherry px-4 text-xs font-medium text-cherry-ink soft-shadow transition-colors hover:bg-cherry-strong"
          >
            <span>Finish &amp; publish</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}
