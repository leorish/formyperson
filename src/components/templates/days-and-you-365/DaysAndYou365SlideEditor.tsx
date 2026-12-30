import { ArrowLeft, ArrowRight, Download, Lock, Plus, Shuffle, Trash2, Upload } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { ChangeEvent } from 'react';
import { EASE_SMOOTH } from '../../../lib/motion';
import { SCRAPBOOK_ADDONS, type GiftContent, type PhotoSlot } from '../../../shared/templateRegistry';

const SCENE_PRESETS = [
  { label: 'Midnight', url: '/midnight.jpg' },
  { label: 'Ocean', url: '/ocean.jpg' },
  { label: 'Golden', url: '/golden.jpg' },
  { label: 'Cafe', url: '/coffee.jpg' },
  { label: 'Flowers', url: '/flowers.jpg' },
  { label: 'Cake', url: '/birthday.jpg' },
];

const CHAPTER_ORDER = [
  { id: 'door', num: '01', title: 'The Secret Door', hint: 'Recipient name, secret word & password hint on the opening envelope.' },
  { id: 'prelude', num: '02', title: 'Under the Moon', hint: 'Poetic lines that fade in one by one beneath the crescent moon.' },
  { id: 'checkin', num: '03', title: 'Heart Check-In', hint: 'Interactive mood selector echoed later in the final letter.' },
  { id: 'promises', num: '04', title: 'Notes & Promises', hint: 'Edit the sweet reason slips inside the enchanted note jar.' },
  { id: 'memories', num: '05', title: 'Photo Scrapbook', hint: 'Upload up to 12 photos & enable ₹25 Shuffle or ₹75 Polaroid Download.' },
  { id: 'envelopes', num: '06', title: 'Sealed Envelopes', hint: 'Customize the hidden note tucked beneath the crimson wax seal.' },
  { id: 'lantern', num: '07', title: 'Wishing Lake', hint: 'Midnight sky backdrop where they release their 2027 wish.' },
  { id: 'finale', num: '08', title: 'Midnight & Sunrise', hint: 'Your closing New Year letter and sign-off.' },
] as const;

interface DaysAndYou365SlideEditorProps {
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

export function DaysAndYou365SlideEditor({
  activeSectionId,
  content,
  uploadingPhoto,
  onChangeContent,
  onSelectSlide,
  onSelectPhotoAndUpload,
  onContinueToPublish,
}: DaysAndYou365SlideEditorProps) {
  const currentIdx = Math.max(
    0,
    CHAPTER_ORDER.findIndex((s) => s.id === activeSectionId),
  );
  const activeMeta = CHAPTER_ORDER[currentIdx];
  const prevSlide = currentIdx > 0 ? CHAPTER_ORDER[currentIdx - 1] : null;
  const nextSlide = currentIdx < CHAPTER_ORDER.length - 1 ? CHAPTER_ORDER[currentIdx + 1] : null;

  const photos = content.photos ?? [];
  const wishes = content.wishes ?? [];
  const shuffleOn = Boolean(content.addons?.shuffleEnabled);
  const downloadOn = Boolean(content.addons?.polaroidDownloadEnabled);
  const addonSubtotal =
    (shuffleOn ? SCRAPBOOK_ADDONS.shuffle.priceInr : 0) +
    (downloadOn ? SCRAPBOOK_ADDONS.polaroidDownload.priceInr : 0);

  const updatePhoto = (idx: number, patch: Partial<PhotoSlot>) => {
    const nextPhotos = [...photos];
    const existing = nextPhotos[idx] ?? {
      id: `dy${idx + 1}`,
      url: SCENE_PRESETS[idx % SCENE_PRESETS.length].url,
      caption: '',
    };
    nextPhotos[idx] = { ...existing, ...patch };
    onChangeContent({ ...content, photos: nextPhotos });
  };

  const addPhotoSlot = () => {
    if (photos.length >= 12) return;
    const preset = SCENE_PRESETS[photos.length % SCENE_PRESETS.length];
    onChangeContent({
      ...content,
      photos: [
        ...photos,
        {
          id: `dy_${Date.now()}`,
          url: preset.url,
          caption: preset.label,
          backNote: 'A memory I want to keep close in 2027.',
          rotation: photos.length % 2 === 0 ? -2 : 2,
          filter: 'none',
        },
      ],
    });
  };

  const removePhotoSlot = (idx: number) => {
    if (photos.length <= 1) return;
    onChangeContent({
      ...content,
      photos: photos.filter((_, i) => i !== idx),
    });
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

  return (
    <div className="space-y-4">
      {/* Compact Chapter Header + Progress */}
      <div className="rounded-2xl border border-cherry/25 bg-cherry-soft/35 px-4 py-3">
        <div className="flex items-center justify-between text-[11px] font-mono font-medium uppercase tracking-wider text-cherry">
          <span>Chapter {activeMeta.num} of 08</span>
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
            animate={{ width: `${((currentIdx + 1) / CHAPTER_ORDER.length) * 100}%` }}
            transition={{ duration: 0.48, ease: EASE_SMOOTH }}
          />
        </div>
      </div>

      {/* Smooth Chapter-Specific Form */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeMeta.id}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.42, ease: EASE_SMOOTH }}
          className="space-y-4"
        >
          {/* CHAPTER 01: SECRET DOOR */}
          {activeMeta.id === 'door' && (
            <>
              <label className="block text-xs font-medium text-muted">
                Their name
                <input
                  type="text"
                  value={content.recipientName}
                  onChange={(e) => onChangeContent({ ...content, recipientName: e.target.value })}
                  className={inputCls}
                />
              </label>
              <label className="block text-xs font-medium text-muted">
                From (your name)
                <input
                  type="text"
                  value={content.senderName}
                  onChange={(e) => onChangeContent({ ...content, senderName: e.target.value })}
                  className={inputCls}
                />
              </label>
              <label className="block text-xs font-medium text-muted">
                Secret unlock word
                <input
                  type="text"
                  value={content.ticketNumber}
                  placeholder="starlight"
                  onChange={(e) => onChangeContent({ ...content, ticketNumber: e.target.value })}
                  className={`${inputCls} font-mono`}
                />
              </label>
              <label className="block text-xs font-medium text-muted">
                Password hint
                <input
                  type="text"
                  value={content.subtitle}
                  onChange={(e) => onChangeContent({ ...content, subtitle: e.target.value })}
                  className={inputCls}
                />
              </label>
              <label className="block text-xs font-medium text-muted">
                Meaningful date label
                <input
                  type="text"
                  value={content.importantDate}
                  placeholder="December 31, 2026"
                  onChange={(e) => onChangeContent({ ...content, importantDate: e.target.value })}
                  className={`${inputCls} font-mono`}
                />
              </label>
            </>
          )}

          {/* CHAPTER 02: MOONLIT PRELUDE */}
          {activeMeta.id === 'prelude' && (
            <label className="block text-xs font-medium text-muted">
              Moonlit intro lines (one per line)
              <textarea
                rows={9}
                value={content.letterBody}
                onChange={(e) => onChangeContent({ ...content, letterBody: e.target.value })}
                className={`${inputCls} leading-relaxed`}
              />
            </label>
          )}

          {/* CHAPTER 03: HEART CHECK-IN */}
          {activeMeta.id === 'checkin' && (
            <div className="rounded-2xl border border-line bg-ivory/70 p-4 text-xs leading-relaxed text-muted">
              <p className="font-semibold text-espresso">Interactive mood diary</p>
              <p className="mt-1.5">
                Your recipient picks how their heart feels tonight (Happy, Excited, A little tired,
                Overthinking, or I need a hug). Their answer triggers a custom hand-drawn animation
                and is echoed inside the postscript of Chapter 08.
              </p>
            </div>
          )}

          {/* CHAPTER 04: NOTES & PROMISES */}
          {activeMeta.id === 'promises' && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-muted">Sweet reason slips ({wishes.length})</p>
                <button
                  type="button"
                  onClick={() =>
                    onChangeContent({
                      ...content,
                      wishes: [...wishes, 'The quiet comfort of simply being near you.'],
                    })
                  }
                  className="inline-flex items-center gap-1 rounded-full bg-cherry-soft px-2.5 py-1 text-[11px] font-medium text-cherry-strong"
                >
                  <Plus className="h-3 w-3" />
                  Add note
                </button>
              </div>
              {wishes.map((line, i) => (
                <div key={i} className="flex items-center gap-1.5">
                  <input
                    type="text"
                    value={line}
                    aria-label={`Sweet reason ${i + 1}`}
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
                      aria-label={`Remove sweet reason ${i + 1}`}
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
          )}

          {/* CHAPTER 05: PHOTO SCRAPBOOK (UP TO 12 PHOTOS + ₹25 SHUFFLE & ₹75 POLAROID DOWNLOAD) */}
          {activeMeta.id === 'memories' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-muted">
                  Scrapbook photos ({photos.length} / 12)
                </p>
                {photos.length < 12 && (
                  <button
                    type="button"
                    onClick={addPhotoSlot}
                    className="inline-flex min-h-[32px] items-center gap-1 rounded-full bg-cherry-soft px-3 text-[11px] font-medium text-cherry-strong hover:bg-cherry-soft/80"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add photo</span>
                  </button>
                )}
              </div>

              {photos.map((photo, idx) => (
                <div
                  key={photo.id || idx}
                  className="relative space-y-2.5 rounded-2xl border border-line bg-ivory/70 p-3"
                >
                  {photos.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removePhotoSlot(idx)}
                      aria-label={`Remove Memory Photo ${idx + 1}`}
                      className="absolute top-3 right-3 inline-flex h-7 w-7 items-center justify-center rounded-full text-subtle hover:bg-blush/60 hover:text-cherry"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}

                  <div className="flex items-center gap-3 pr-8">
                    {photo.url && (
                      <img
                        src={photo.url}
                        alt={photo.caption || `Memory ${idx + 1}`}
                        className="h-14 w-14 shrink-0 rounded-xl border border-line object-cover"
                      />
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-espresso">
                        Memory Photo {idx + 1}
                      </p>
                      <label className="mt-1 inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-full border border-dashed border-cherry/60 bg-cherry-soft/35 px-3 text-[11px] font-medium text-cherry hover:bg-cherry-soft/60">
                        <Upload className="h-3.5 w-3.5" />
                        <span>{uploadingPhoto ? 'Uploading...' : 'Replace photo'}</span>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          disabled={uploadingPhoto}
                          onChange={(e) => onSelectPhotoAndUpload(photo.id, e)}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>

                  <div>
                    <p className="mb-1.5 text-[10px] font-medium uppercase tracking-wider text-subtle">
                      Or pick a scene
                    </p>
                    <div className="grid grid-cols-6 gap-1.5">
                      {SCENE_PRESETS.map((scene) => {
                        const active = photo.url === scene.url;
                        return (
                          <button
                            key={scene.url}
                            type="button"
                            title={scene.label}
                            aria-label={`Use ${scene.label} scene`}
                            aria-pressed={active}
                            onClick={() => updatePhoto(idx, { url: scene.url, caption: photo.caption || scene.label })}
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

                  <input
                    type="text"
                    aria-label={`Memory Photo ${idx + 1} caption`}
                    placeholder="Front caption..."
                    value={photo.caption}
                    onChange={(e) => updatePhoto(idx, { caption: e.target.value })}
                    className="w-full rounded-lg border border-line bg-card px-3 py-1.5 text-xs text-ink focus:border-cherry focus:outline-none"
                  />
                  <input
                    type="text"
                    aria-label={`Memory Photo ${idx + 1} back note`}
                    placeholder="Back-of-Polaroid note (when flipped)..."
                    value={photo.backNote ?? ''}
                    onChange={(e) => updatePhoto(idx, { backNote: e.target.value })}
                    className="w-full rounded-lg border border-line/80 bg-[#FDF6E8] px-3 py-1.5 text-xs text-[#5E283C] placeholder:text-[#A76980] focus:border-cherry focus:outline-none"
                  />
                </div>
              ))}

              {photos.length < 12 && (
                <button
                  type="button"
                  onClick={addPhotoSlot}
                  className="flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-2xl border border-dashed border-line-strong bg-card text-xs font-medium text-espresso transition-colors hover:border-cherry hover:text-cherry"
                >
                  <Plus className="h-4 w-4" />
                  <span>Add another memory ({12 - photos.length} slots left)</span>
                </button>
              )}

              {/* Premium Add-ons: ₹25 Shuffle & ₹75 Polaroid Download */}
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
                        Let them shuffle through up to 12 memories right on Chapter 05.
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
                        Download any vintage gold-framed Polaroid PNG from Chapter 05.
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
                  Toggle to preview live on Chapter 05. Selected add-ons appear in Checkout order summary.
                </p>
              </div>
            </div>
          )}

          {/* CHAPTER 06: SEALED ENVELOPES */}
          {activeMeta.id === 'envelopes' && (
            <label className="block text-xs font-medium text-muted">
              Secret note tucked beneath the wax seal
              <textarea
                rows={6}
                value={content.secretNote}
                onChange={(e) => onChangeContent({ ...content, secretNote: e.target.value })}
                className={`${inputCls} leading-relaxed`}
              />
            </label>
          )}

          {/* CHAPTER 07: WISHING LAKE */}
          {activeMeta.id === 'lantern' && (
            <div className="rounded-2xl border border-line bg-ivory/70 p-4 text-xs leading-relaxed text-muted">
              <p className="font-semibold text-espresso">Interactive Wishing Lake</p>
              <p className="mt-1.5">
                On this chapter, your recipient types a wish for 2027, releases a glowing paper
                lantern across the midnight lake, and can save their wish as a keepsake PNG.
              </p>
            </div>
          )}

          {/* CHAPTER 08: MIDNIGHT & SUNRISE */}
          {activeMeta.id === 'finale' && (
            <>
              <label className="block text-xs font-medium text-muted">
                Recipient name
                <input
                  type="text"
                  value={content.recipientName}
                  onChange={(e) => onChangeContent({ ...content, recipientName: e.target.value })}
                  className={inputCls}
                />
              </label>
              <label className="block text-xs font-medium text-muted">
                Final New Year letter
                <textarea
                  rows={10}
                  value={content.finalLetter}
                  onChange={(e) => onChangeContent({ ...content, finalLetter: e.target.value })}
                  className={`${inputCls} leading-relaxed`}
                />
              </label>
              <label className="block text-xs font-medium text-muted">
                Signed by
                <input
                  type="text"
                  value={content.senderName}
                  onChange={(e) => onChangeContent({ ...content, senderName: e.target.value })}
                  className={inputCls}
                />
              </label>
            </>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Smooth Chapter-to-Chapter Navigation */}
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
