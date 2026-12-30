import {
  ArrowLeft,
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  Maximize2,
  Monitor,
  MoreHorizontal,
  Music,
  Palette,
  Plus,
  Redo2,
  Save,
  Smartphone,
  Sparkles,
  Trash2,
  Type,
  Undo2,
  Upload,
  X,
} from 'lucide-react';
import { ChangeEvent, useCallback, useEffect, useMemo, useState } from 'react';
import { GiftTemplateRenderer } from '../components/templates/GiftTemplateRenderer';
import { BirthdayScrapbookSlideEditor } from '../components/templates/birthday-scrapbook/BirthdayScrapbookSlideEditor';
import { DaysAndYou365SlideEditor } from '../components/templates/days-and-you-365/DaysAndYou365SlideEditor';
import { EmptyState } from '../components/ui/EmptyState';
import { LoadingState } from '../components/ui/LoadingState';
import { MobileBottomSheet } from '../components/ui/MobileBottomSheet';
import { useApp } from '../lib/api';
import { authFetch } from '../lib/firebase';
import { Link, useRouter } from '../lib/router';
import { CURATED_GIFT_THEMES } from '../shared/giftThemes';
import {
  DEFAULT_BIRTHDAY_ARCHIVE_CONTENT,
  DEFAULT_THEME,
  GiftContent,
  GiftTheme,
  LICENSED_TRACKS,
  PhotoSlot,
  SAMPLE_PHOTOS,
  TEMPLATE_SECTIONS_BY_RENDERER,
} from '../shared/templateRegistry';

interface CreateStudioPageProps {
  templateSlug: string;
}

const ACCENT_PALETTE = [
  '#C93E51',
  '#883F52',
  '#4E6F44',
  '#6E4F94',
  '#3C5E8C',
  '#B85A26',
  '#252322',
];

const PAPER_PALETTE = ['#FAF8F5', '#FFFEFC', '#FDF1F4', '#F3F7F0', '#F1F6FB', '#FDF8E7', '#F5F1FA'];

const AI_QUICK_ACTIONS = [
  { label: 'Help me start', tone: 'Casual', goal: 'Help me start a warm, honest letter from scratch' },
  { label: 'More romantic', tone: 'Romantic', goal: 'Make it gently romantic without sounding cliché' },
  { label: 'Less cringe', tone: 'Casual', goal: 'Rewrite this to be grounded, warm, and not cringe at all' },
  { label: 'Make it funny', tone: 'Funny', goal: 'Add light, affectionate humour like an inside joke' },
  { label: 'More emotional', tone: 'Emotional', goal: 'Make it deeply heartfelt and memorable' },
  { label: 'Sound like me', tone: 'Casual', goal: 'Keep it conversational and natural, like a real text turned letter' },
  { label: 'Shorten this', tone: 'Minimal', goal: 'Tighten this to a concise, punchy note' },
  { label: 'Add Hinglish', tone: 'Hinglish', goal: 'Blend warm everyday Hinglish naturally' },
  { label: 'More natural', tone: 'English', goal: 'Smooth the phrasing so it reads effortlessly' },
  { label: 'Turn memories into letter', tone: 'Emotional', goal: 'Weave these thoughts into a cohesive letter' },
] as const;

export function CreateStudioPage({ templateSlug }: CreateStudioPageProps) {
  const { templates, catalogLoading, refreshCatalog } = useApp();
  const { search } = useRouter();

  if (catalogLoading && !templates.length) {
    return (
      <div className="min-h-screen bg-ivory">
        <LoadingState label="Opening your studio..." />
      </div>
    );
  }

  if (!templates.some((t) => t.slug === templateSlug)) {
    return (
      <div className="min-h-screen bg-ivory p-6 sm:p-12">
        <div className="mx-auto max-w-xl pt-12">
          <EmptyState
            note="template unavailable"
            title="We couldn't open that studio."
            description="Your catalog may still be loading or this template may not be published yet. Browse available templates or retry."
            action={
              <>
                <Link
                  to="/templates"
                  className="inline-flex min-h-[44px] items-center rounded-full bg-cherry px-6 text-sm font-medium text-cherry-ink"
                >
                  Browse templates
                </Link>
                <button
                  type="button"
                  onClick={() => void refreshCatalog()}
                  className="inline-flex min-h-[44px] items-center rounded-full border border-line-strong bg-card px-6 text-sm font-medium text-espresso"
                >
                  Retry
                </button>
              </>
            }
          />
        </div>
      </div>
    );
  }

  return <Studio key={templateSlug + search} templateSlug={templateSlug} />;
}

type InspectorTab = 'content' | 'photos' | 'style' | 'music' | 'ai' | 'more';

function Studio({ templateSlug }: CreateStudioPageProps) {
  const { search, navigate } = useRouter();
  const {
    templates,
    capabilities,
    firebaseUser,
    signIn,
    demoCarryover,
    setDemoCarryover,
    showToast,
    trackEvent,
  } = useApp();

  const existingProjectId = new URLSearchParams(search).get('projectId');
  const template = templates.find((t) => t.slug === templateSlug) ?? templates[0];

  const sections = useMemo(
    () => (template ? TEMPLATE_SECTIONS_BY_RENDERER[template.rendererKey] ?? [] : []),
    [template],
  );

  const [projectId, setProjectId] = useState<string | null>(existingProjectId);
  const [projectTitle, setProjectTitle] = useState('');
  const [content, setContent] = useState<GiftContent>(() => {
    const base = structuredClone(template?.defaultContent ?? DEFAULT_BIRTHDAY_ARCHIVE_CONTENT);
    if (demoCarryover && !existingProjectId) {
      base.recipientName = demoCarryover.recipientName || base.recipientName;
      base.senderName = demoCarryover.senderName || base.senderName;
      base.letterBody = demoCarryover.message || base.letterBody;
      base.letterSalutation = `Dearest ${base.recipientName},`;
      if (demoCarryover.photoUrl && base.photos[0]) {
        base.photos[0].url = demoCarryover.photoUrl;
      }
    }
    return base;
  });

  const [theme, setTheme] = useState<GiftTheme>(() => {
    const base = structuredClone(template?.defaultTheme ?? DEFAULT_THEME);
    if (demoCarryover?.accentColor && !existingProjectId) {
      base.accentColor = demoCarryover.accentColor;
    }
    return base;
  });

  const [history, setHistory] = useState<Array<{ content: GiftContent; theme: GiftTheme }>>([]);
  const [future, setFuture] = useState<Array<{ content: GiftContent; theme: GiftTheme }>>([]);
  const [activeSectionId, setActiveSectionId] = useState<string>(sections[0]?.id ?? 'ticket');
  const [selectedPhotoId, setSelectedPhotoId] = useState<string>(content.photos[0]?.id ?? '');
  const [rightTab, setRightTab] = useState<InspectorTab>('content');
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop');
  const [fullPreview, setFullPreview] = useState(false);
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(!existingProjectId && !demoCarryover);
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  // AI Writing Assistant state
  const [aiTone, setAiTone] = useState<string>('Emotional');
  const [aiGoal, setAiGoal] = useState('Help me express what I feel in a warm, genuine letter');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiSuggestions, setAiSuggestions] = useState<string[]>([]);
  const [aiError, setAiError] = useState<string | null>(null);

  useEffect(() => {
    const close = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileSheetOpen(false);
        setFullPreview(false);
      }
    };
    document.addEventListener('keydown', close);
    return () => document.removeEventListener('keydown', close);
  }, []);

  useEffect(() => {
    if (!projectTitle && template) {
      setProjectTitle(`${template.name} for ${content.recipientName || 'My Person'}`);
    }
  }, [template, content.recipientName, projectTitle]);

  useEffect(() => {
    if (demoCarryover) setDemoCarryover(null);
  }, [demoCarryover, setDemoCarryover]);

  // Load existing saved draft if projectId is in URL
  useEffect(() => {
    if (!existingProjectId || !firebaseUser) return;
    let active = true;
    (async () => {
      try {
        const res = await authFetch(`/api/projects/${existingProjectId}`);
        if (!res.ok) return;
        const data = await res.json();
        if (!active) return;
        setProjectId(data.project.id);
        setProjectTitle(data.project.title);
        setContent({ ...template.defaultContent, ...(data.project.content as Partial<GiftContent>) });
        setTheme({ ...template.defaultTheme, ...(data.project.theme as Partial<GiftTheme>) });
        setShowOnboarding(false);
        setSaveState('saved');
      } catch {
        // ignore load error
      }
    })();
    return () => {
      active = false;
    };
  }, [existingProjectId, firebaseUser, template]);

  const commitChange = useCallback(
    (nextContent: GiftContent, nextTheme: GiftTheme = theme) => {
      setHistory((prev) => [...prev.slice(-24), { content, theme }]);
      setFuture([]);
      setContent(nextContent);
      setTheme(nextTheme);
      setSaveState('idle');
    },
    [content, theme],
  );

  const undo = () => {
    if (history.length === 0) return;
    const previous = history[history.length - 1];
    setFuture((prev) => [{ content, theme }, ...prev]);
    setHistory((prev) => prev.slice(0, -1));
    setSaveState('idle');
    setContent(previous.content);
    setTheme(previous.theme);
  };

  const redo = () => {
    if (future.length === 0) return;
    const next = future[0];
    setHistory((prev) => [...prev, { content, theme }]);
    setFuture((prev) => prev.slice(1));
    setSaveState('idle');
    setContent(next.content);
    setTheme(next.theme);
  };

  const persistDraft = async (promptLoginIfNeeded = true): Promise<string | null> => {
    if (!firebaseUser) {
      if (!promptLoginIfNeeded) return null;
      const ok = await signIn();
      if (!ok) return null;
    }

    setSaveState('saving');
    try {
      if (!projectId) {
        const res = await authFetch('/api/projects', {
          method: 'POST',
          body: JSON.stringify({
            templateSlug: template.slug,
            title: projectTitle || `${template.name} for ${content.recipientName}`,
            recipientName: content.recipientName,
            senderName: content.senderName,
            occasion: content.occasion,
            content,
            theme,
          }),
        });
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err.error || 'Could not save draft.');
        }
        const data = await res.json();
        const newId = data.project.id as string;
        setProjectId(newId);
        setSaveState('saved');
        trackEvent('draft_saved', { templateSlug: template.slug });
        showToast('Your little masterpiece is safe.');
        return newId;
      } else {
        const res = await authFetch(`/api/projects/${projectId}`, {
          method: 'PATCH',
          body: JSON.stringify({
            title: projectTitle,
            recipientName: content.recipientName,
            senderName: content.senderName,
            occasion: content.occasion,
            content,
            theme,
          }),
        });
        if (!res.ok) throw new Error('Could not save changes.');
        setSaveState('saved');
        trackEvent('draft_saved', { templateSlug: template.slug });
        showToast('Your little masterpiece is safe.');
        return projectId;
      }
    } catch (error) {
      setSaveState('error');
      showToast(error instanceof Error ? error.message : 'Save failed. Try again.');
      return null;
    }
  };

  const handleCheckout = async () => {
    const savedId = await persistDraft(true);
    if (savedId) {
      trackEvent('checkout_started', { templateSlug: template.slug });
      navigate(`/checkout/${savedId}`);
    }
  };

  const handlePhotoUploadForId = async (targetId: string, event: ChangeEvent<HTMLInputElement>) => {
    setSelectedPhotoId(targetId);
    const file = event.target.files?.[0];
    if (!file) return;
    event.target.value = '';

    const ensuredId = projectId || (await persistDraft(true));
    if (!ensuredId) return;

    setUploadingPhoto(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await authFetch(`/api/projects/${ensuredId}/media`, {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "That photo didn't make it. Let's try again.");
      }

      const uploadedUrl = data.media.url as string;
      const nextPhotos = content.photos.map((p) =>
        p.id === targetId ? { ...p, url: uploadedUrl } : p,
      );
      commitChange({ ...content, photos: nextPhotos });
      showToast('Memory added.');
    } catch (error) {
      showToast(error instanceof Error ? error.message : "That photo didn't make it. Let's try again.");
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handlePhotoUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const targetId = selectedPhotoId || content.photos[0]?.id;
    if (!targetId) return;
    await handlePhotoUploadForId(targetId, event);
  };

  const handleAiSuggest = async (customTone?: string, customGoal?: string) => {
    if (!firebaseUser) {
      const ok = await signIn();
      if (!ok) return;
    }
    setAiLoading(true);
    setAiError(null);
    try {
      const res = await authFetch('/api/ai/assist', {
        method: 'POST',
        body: JSON.stringify({
          currentText: content.letterBody,
          instruction: customGoal ?? aiGoal,
          tone: customTone ?? aiTone,
          occasion: content.occasion,
          recipientFirstName: content.recipientName.split(' ')[0] || '',
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Writing assistant unavailable.');
      setAiSuggestions(data.suggestions ?? []);
    } catch (error) {
      setAiError(error instanceof Error ? error.message : 'Could not fetch suggestions.');
    } finally {
      setAiLoading(false);
    }
  };

  const toggleSectionVisibility = (secId: string) => {
    const set = new Set(content.hiddenSections ?? []);
    if (set.has(secId)) set.delete(secId);
    else set.add(secId);
    commitChange({ ...content, hiddenSections: Array.from(set) });
  };

  const selectedPhoto =
    content.photos.find((p) => p.id === selectedPhotoId) ?? content.photos[0];

  const updatePhoto = (photoId: string, patch: Partial<PhotoSlot>) => {
    const nextPhotos = content.photos.map((p) => (p.id === photoId ? { ...p, ...patch } : p));
    commitChange({ ...content, photos: nextPhotos });
  };

  const addNewPhotoSlot = () => {
    const nextId = `p_${Date.now()}`;
    const nextSlot: PhotoSlot = {
      id: nextId,
      url: SAMPLE_PHOTOS.coffeeLetters,
      caption: 'another favourite moment',
      rotation: content.photos.length % 2 === 0 ? -2 : 2,
      filter: 'warm',
    };
    commitChange({ ...content, photos: [...content.photos, nextSlot] });
    setSelectedPhotoId(nextId);
  };

  const removePhotoSlot = (photoId: string) => {
    if (content.photos.length <= 1) return;
    const nextPhotos = content.photos.filter((p) => p.id !== photoId);
    commitChange({ ...content, photos: nextPhotos });
    setSelectedPhotoId(nextPhotos[0]?.id ?? '');
  };

  const inputClass =
    'mt-1.5 w-full rounded-xl border border-line bg-card px-3.5 py-2.5 text-sm text-ink placeholder:text-subtle focus:border-cherry focus:outline-none';

  const inspectorBody = (
    <div className="space-y-5">
      {/* Text Tab — slide-by-slide contextual editor for Birthday Scrapbook */}
      {rightTab === 'content' && template.rendererKey === 'birthday-scrapbook' && (
        <BirthdayScrapbookSlideEditor
          activeSectionId={activeSectionId}
          content={content}
          uploadingPhoto={uploadingPhoto}
          onChangeContent={(next) => commitChange(next)}
          onSelectSlide={(secId) => setActiveSectionId(secId)}
          onSelectPhotoAndUpload={(photoId, ev) => void handlePhotoUploadForId(photoId, ev)}
          onContinueToPublish={() => void handleCheckout()}
        />
      )}

      {/* Text Tab — slide-by-slide contextual editor for 365 Days & You */}
      {rightTab === 'content' && template.rendererKey === 'days-and-you-365' && (
        <DaysAndYou365SlideEditor
          activeSectionId={activeSectionId}
          content={content}
          uploadingPhoto={uploadingPhoto}
          onChangeContent={(next) => commitChange(next)}
          onSelectSlide={(secId) => setActiveSectionId(secId)}
          onSelectPhotoAndUpload={(photoId, ev) => void handlePhotoUploadForId(photoId, ev)}
          onContinueToPublish={() => void handleCheckout()}
        />
      )}

      {rightTab === 'content' &&
        template.rendererKey !== 'birthday-scrapbook' &&
        template.rendererKey !== 'days-and-you-365' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <label className="block text-xs font-medium text-muted">
              Their name
              <input
                type="text"
                value={content.recipientName}
                onChange={(e) => commitChange({ ...content, recipientName: e.target.value })}
                className={inputClass}
              />
            </label>
            <label className="block text-xs font-medium text-muted">
              Your name
              <input
                type="text"
                value={content.senderName}
                onChange={(e) => commitChange({ ...content, senderName: e.target.value })}
                className={inputClass}
              />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label className="block text-xs font-medium text-muted">
              Special date
              <input
                type="date"
                value={content.importantDate}
                onChange={(e) => commitChange({ ...content, importantDate: e.target.value })}
                className={`${inputClass} font-mono`}
              />
            </label>
            <label className="block text-xs font-medium text-muted">
              Age / Year #
              <input
                type="number"
                min={1}
                max={120}
                value={content.ageNumber}
                onChange={(e) =>
                  commitChange({ ...content, ageNumber: Math.max(1, Number(e.target.value) || 1) })
                }
                className={`${inputClass} font-mono tabular-nums`}
              />
            </label>
          </div>

          <label className="block text-xs font-medium text-muted">
            Occasion label
            <input
              type="text"
              value={content.occasion}
              onChange={(e) => commitChange({ ...content, occasion: e.target.value })}
              className={inputClass}
            />
          </label>

          <label className="block text-xs font-medium text-muted">
            Main headline
            <input
              type="text"
              value={content.headline}
              onChange={(e) => commitChange({ ...content, headline: e.target.value })}
              className={inputClass}
            />
          </label>

          <label className="block text-xs font-medium text-muted">
            Letter salutation
            <input
              type="text"
              value={content.letterSalutation}
              onChange={(e) => commitChange({ ...content, letterSalutation: e.target.value })}
              className={inputClass}
            />
          </label>

          <label className="block text-xs font-medium text-muted">
            Main letter
            <textarea
              rows={5}
              value={content.letterBody}
              onChange={(e) => commitChange({ ...content, letterBody: e.target.value })}
              className={`${inputClass} leading-relaxed`}
            />
          </label>

          <label className="block text-xs font-medium text-muted">
            Folded secret note
            <textarea
              rows={2}
              value={content.secretNote}
              onChange={(e) => commitChange({ ...content, secretNote: e.target.value })}
              className={inputClass}
            />
          </label>

          <label className="block text-xs font-medium text-muted">
            Closing headline
            <input
              type="text"
              value={content.finalHeadline}
              onChange={(e) => commitChange({ ...content, finalHeadline: e.target.value })}
              className={inputClass}
            />
          </label>

          <label className="block text-xs font-medium text-muted">
            Closing letter
            <textarea
              rows={3}
              value={content.finalLetter}
              onChange={(e) => commitChange({ ...content, finalLetter: e.target.value })}
              className={inputClass}
            />
          </label>
        </div>
      )}

      {/* Photos Tab */}
      {rightTab === 'photos' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-muted">Photo slots ({content.photos.length})</p>
            <button
              type="button"
              onClick={addNewPhotoSlot}
              className="inline-flex min-h-[34px] items-center gap-1 rounded-full bg-cherry-soft px-3 text-xs font-medium text-cherry-strong"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add photo</span>
            </button>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {content.photos.map((photo) => (
              <button
                key={photo.id}
                type="button"
                onClick={() => setSelectedPhotoId(photo.id)}
                className={`overflow-hidden rounded-xl border-2 transition-all ${
                  selectedPhoto?.id === photo.id ? 'border-cherry' : 'border-transparent opacity-80'
                }`}
              >
                <img
                  src={photo.url}
                  alt={photo.caption}
                  referrerPolicy="no-referrer"
                  className="aspect-[4/3] w-full object-cover"
                />
              </button>
            ))}
          </div>

          {selectedPhoto && (
            <div className="space-y-3.5 rounded-2xl border border-line bg-card p-4 card-shadow">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-espresso">Selected photo</span>
                {content.photos.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removePhotoSlot(selectedPhoto.id)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-cherry hover:underline"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Remove</span>
                  </button>
                )}
              </div>

              <label className="flex min-h-[46px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-cherry/60 bg-cherry-soft/35 px-3 py-2 text-xs font-medium text-cherry hover:bg-cherry-soft/60">
                <Upload className="h-4 w-4" />
                <span>{uploadingPhoto ? 'Uploading...' : 'Replace with your photo'}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handlePhotoUpload}
                  disabled={uploadingPhoto}
                  className="hidden"
                />
              </label>

              <label className="block text-xs text-muted">
                Handwritten caption
                <input
                  type="text"
                  value={selectedPhoto.caption}
                  onChange={(e) => updatePhoto(selectedPhoto.id, { caption: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-line bg-ivory px-3 py-2 text-sm text-ink"
                />
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="block text-xs text-muted">
                  Filter
                  <select
                    value={selectedPhoto.filter || 'none'}
                    onChange={(e) =>
                      updatePhoto(selectedPhoto.id, { filter: e.target.value as PhotoSlot['filter'] })
                    }
                    className="mt-1 w-full rounded-xl border border-line bg-ivory px-2.5 py-2 text-xs text-ink"
                  >
                    <option value="none">Natural</option>
                    <option value="warm">Warm 35mm</option>
                    <option value="vintage">Vintage Fade</option>
                    <option value="bw">Black &amp; White</option>
                  </select>
                </label>
                <label className="block text-xs text-muted">
                  Tilt ({selectedPhoto.rotation ?? 0}°)
                  <input
                    type="range"
                    min={-6}
                    max={6}
                    value={selectedPhoto.rotation ?? 0}
                    onChange={(e) =>
                      updatePhoto(selectedPhoto.id, { rotation: Number(e.target.value) })
                    }
                    className="mt-3 w-full accent-cherry"
                  />
                </label>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Style Tab — 10 Curated Gift Themes */}
      {rightTab === 'style' && (
        <div className="space-y-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-subtle">
              Gift aesthetic ({CURATED_GIFT_THEMES.length})
            </p>
            <p className="mt-1 text-[11px] text-muted">
              Changes only this gift’s appearance — never your website theme or other gifts.
            </p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {CURATED_GIFT_THEMES.map((preset) => {
                const isSelected =
                  theme.paperColor === preset.theme.paperColor &&
                  theme.accentColor === preset.theme.accentColor;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => commitChange(content, { ...preset.theme })}
                    className={`flex flex-col items-start rounded-2xl border p-2.5 text-left transition-all ${
                      isSelected
                        ? 'border-cherry bg-cherry-soft/35 ring-1 ring-cherry/30'
                        : 'border-line bg-card hover:border-line-strong'
                    }`}
                  >
                    <div className="flex w-full items-center justify-between">
                      <span
                        className="h-6 w-6 rounded-full border border-black/10"
                        style={{ backgroundColor: preset.swatch }}
                      />
                      <span
                        className="h-3 w-3 rounded-full"
                        style={{ backgroundColor: preset.theme.accentColor }}
                      />
                    </div>
                    <p className="mt-2 text-xs font-semibold text-espresso leading-tight">
                      {preset.name}
                    </p>
                    <p className="mt-0.5 text-[10px] text-muted line-clamp-1">{preset.vibe}</p>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <p className="text-xs font-medium text-muted">Accent colour</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {ACCENT_PALETTE.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  aria-label={`Accent ${hex}`}
                  onClick={() => commitChange(content, { ...theme, accentColor: hex })}
                  className={`h-8 w-8 rounded-full border-2 transition-transform ${
                    theme.accentColor === hex ? 'scale-110 border-espresso' : 'border-white shadow-xs'
                  }`}
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs font-medium text-muted">Paper tone</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {PAPER_PALETTE.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  aria-label={`Paper ${hex}`}
                  onClick={() =>
                    commitChange(content, {
                      ...theme,
                      paperColor: hex,
                      inkColor: theme.paperColor === '#08080B' ? '#252322' : theme.inkColor,
                    })
                  }
                  className={`h-8 w-8 rounded-full border-2 ${
                    theme.paperColor === hex ? 'border-cherry' : 'border-line'
                  }`}
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs font-medium text-muted">Heading typography</p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => commitChange(content, { ...theme, headingFont: 'serif' })}
                className={`min-h-[42px] rounded-xl border px-3 font-serif text-lg ${
                  theme.headingFont === 'serif'
                    ? 'border-cherry bg-cherry-soft/35 text-espresso'
                    : 'border-line bg-card text-muted'
                }`}
              >
                Editorial Serif
              </button>
              <button
                type="button"
                onClick={() => commitChange(content, { ...theme, headingFont: 'hand' })}
                className={`min-h-[42px] rounded-xl border px-3 font-[family-name:var(--font-hand)] text-2xl ${
                  theme.headingFont === 'hand'
                    ? 'border-cherry bg-cherry-soft/35 text-espresso'
                    : 'border-line bg-card text-muted'
                }`}
              >
                Handwritten
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Music Tab */}
      {rightTab === 'music' && (
        <div className="space-y-4">
          <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-line bg-card p-4 text-sm text-espresso">
            <span>Background music</span>
            <input
              type="checkbox"
              checked={content.musicEnabled}
              onChange={(e) => commitChange({ ...content, musicEnabled: e.target.checked })}
              className="h-4 w-4 accent-cherry"
            />
          </label>

          {content.musicEnabled && (
            <>
              <div className="space-y-2">
                <p className="text-xs font-medium text-muted">Original studio soundtracks</p>
                {LICENSED_TRACKS.map((track) => (
                  <button
                    key={track.id}
                    type="button"
                    onClick={() =>
                      commitChange({
                        ...content,
                        musicTrackId: track.id,
                        musicTitle: track.title,
                      })
                    }
                    className={`flex min-h-[44px] w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-xs transition-colors ${
                      content.musicTrackId === track.id
                        ? 'border-cherry bg-cherry-soft/35 font-medium text-espresso'
                        : 'border-line bg-card text-muted hover:text-ink'
                    }`}
                  >
                    <span>{track.title}</span>
                    {content.musicTrackId === track.id && (
                      <Check className="h-4 w-4 text-cherry" />
                    )}
                  </button>
                ))}
              </div>

              <label className="block text-xs text-muted">
                Default volume ({Math.round((content.musicVolume ?? 0.5) * 100)}%)
                <input
                  type="range"
                  min={0.1}
                  max={1}
                  step={0.05}
                  value={content.musicVolume ?? 0.5}
                  onChange={(e) =>
                    commitChange({ ...content, musicVolume: Number(e.target.value) })
                  }
                  className="mt-2 w-full accent-cherry"
                />
              </label>
            </>
          )}
        </div>
      )}

      {/* AI Writing Assistant Tab */}
      {rightTab === 'ai' && (
        <div className="space-y-4">
          {!capabilities.aiWritingAssistant ? (
            <div className="rounded-2xl border border-line bg-card p-4 text-xs leading-relaxed text-muted">
              The optional writing assistant is currently unavailable because AI credentials are not
              configured on the server. You can write and edit all letters freely in the Text tab.
            </div>
          ) : (
            <>
              <p className="text-xs leading-relaxed text-muted">
                Only the draft text and tone you choose are sent. Your photos stay private.
                Suggestions never replace your words unless you click Apply.
              </p>

              <div>
                <p className="text-xs font-medium text-muted">Quick writing helpers</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {AI_QUICK_ACTIONS.map((act) => (
                    <button
                      key={act.label}
                      type="button"
                      disabled={aiLoading}
                      onClick={() => {
                        setAiTone(act.tone);
                        setAiGoal(act.goal);
                        void handleAiSuggest(act.tone, act.goal);
                      }}
                      className="rounded-full border border-line bg-card px-3 py-1.5 text-[11px] font-medium text-ink transition-colors hover:border-cherry hover:text-cherry disabled:opacity-50"
                    >
                      {act.label}
                    </button>
                  ))}
                </div>
              </div>

              <label className="block text-xs font-medium text-muted">
                Custom prompt
                <input
                  type="text"
                  value={aiGoal}
                  onChange={(e) => setAiGoal(e.target.value)}
                  className={inputClass}
                />
              </label>

              <button
                type="button"
                disabled={aiLoading}
                onClick={() => void handleAiSuggest()}
                className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-espresso px-4 text-xs font-medium text-surface transition-colors hover:bg-cherry disabled:opacity-50"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>{aiLoading ? 'Writing ideas...' : 'Suggest 3 versions'}</span>
              </button>

              {aiError && <p className="text-xs text-cherry">{aiError}</p>}

              {aiSuggestions.length > 0 && (
                <div className="space-y-3">
                  {aiSuggestions.map((sug, i) => (
                    <div
                      key={i}
                      className="rounded-2xl border border-line bg-card p-4 text-xs leading-relaxed text-ink card-shadow"
                    >
                      <p>{sug}</p>
                      <button
                        type="button"
                        onClick={() => {
                          commitChange({ ...content, letterBody: sug });
                          showToast('Applied suggestion — undo anytime.');
                        }}
                        className="mt-2.5 font-medium text-cherry underline underline-offset-4"
                      >
                        Apply this version
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* More Tab (mobile sections, undo/redo, AI shortcut) */}
      {rightTab === 'more' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={undo}
              disabled={!history.length}
              className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-line bg-card text-xs font-medium text-espresso disabled:opacity-40"
            >
              <Undo2 className="h-4 w-4" />
              <span>Undo</span>
            </button>
            <button
              type="button"
              onClick={redo}
              disabled={!future.length}
              className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-line bg-card text-xs font-medium text-espresso disabled:opacity-40"
            >
              <Redo2 className="h-4 w-4" />
              <span>Redo</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setRightTab('ai')}
            className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border border-cherry/35 bg-cherry-soft/35 text-xs font-medium text-cherry"
          >
            <Sparkles className="h-4 w-4" />
            <span>Open writing assistant</span>
          </button>

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-subtle">
              Show / hide optional sections
            </p>
            <div className="mt-2 space-y-1.5">
              {sections
                .filter((s) => s.optional)
                .map((s) => {
                  const visible = !(content.hiddenSections ?? []).includes(s.id);
                  return (
                    <label
                      key={s.id}
                      className="flex min-h-[44px] cursor-pointer items-center justify-between rounded-xl border border-line bg-card px-3.5 text-xs text-ink"
                    >
                      <span>{s.label}</span>
                      <input
                        type="checkbox"
                        checked={visible}
                        onChange={() => toggleSectionVisibility(s.id)}
                        className="h-4 w-4 accent-cherry"
                      />
                    </label>
                  );
                })}
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setMobileSheetOpen(false);
              setFullPreview(true);
            }}
            className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-line-strong bg-card text-xs font-medium text-espresso"
          >
            <Maximize2 className="h-4 w-4" />
            <span>Full-screen preview</span>
          </button>
        </div>
      )}
    </div>
  );

  const tabItems: Array<{ id: InspectorTab; label: string; icon: typeof Type }> = [
    { id: 'content', label: 'Text', icon: Type },
    { id: 'photos', label: 'Photos', icon: Upload },
    { id: 'style', label: 'Style', icon: Palette },
    { id: 'music', label: 'Music', icon: Music },
    { id: 'ai', label: 'Write', icon: Sparkles },
  ];

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-ivory text-ink">
      {/* Guided Onboarding Modal (Skippable) */}
      {showOnboarding && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#252322]/45 p-4 backdrop-blur-[3px]">
          <div className="max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-[28px] border border-line bg-card p-7 float-shadow">
            <p className="font-[family-name:var(--font-hand)] text-2xl text-cherry">
              let’s personalise {template.name}
            </p>
            <h2 className="mt-1 font-serif text-4xl text-espresso">Quick setup (optional)</h2>
            <p className="mt-1.5 text-xs text-muted">
              Fill in a few basics and we’ll pre-fill your gift — you can edit anything anytime.
            </p>

            <div className="mt-5 space-y-3.5">
              <label className="block text-xs font-medium text-muted">
                What is their name?
                <input
                  type="text"
                  value={content.recipientName}
                  onChange={(e) =>
                    setContent((c) => ({
                      ...c,
                      recipientName: e.target.value,
                      letterSalutation: `Dearest ${e.target.value || 'you'},`,
                    }))
                  }
                  className={inputClass}
                />
              </label>
              <label className="block text-xs font-medium text-muted">
                What is your name?
                <input
                  type="text"
                  value={content.senderName}
                  onChange={(e) => setContent((c) => ({ ...c, senderName: e.target.value }))}
                  className={inputClass}
                />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="block text-xs font-medium text-muted">
                  Occasion
                  <input
                    type="text"
                    value={content.occasion}
                    onChange={(e) => setContent((c) => ({ ...c, occasion: e.target.value }))}
                    className={inputClass}
                  />
                </label>
                <label className="block text-xs font-medium text-muted">
                  Special date
                  <input
                    type="date"
                    value={content.importantDate}
                    onChange={(e) => setContent((c) => ({ ...c, importantDate: e.target.value }))}
                    className={`${inputClass} font-mono`}
                  />
                </label>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setShowOnboarding(false)}
                className="text-xs font-medium text-muted underline underline-offset-4"
              >
                Skip for now
              </button>
              <button
                type="button"
                onClick={() => {
                  setProjectTitle(`${template.name} for ${content.recipientName || 'My Person'}`);
                  setShowOnboarding(false);
                }}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-cherry px-6 text-sm font-medium text-cherry-ink soft-shadow"
              >
                <span>Open studio</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Minimal Top Studio Toolbar */}
      <header className="flex h-16 shrink-0 items-center justify-between gap-2.5 border-b border-line bg-surface px-3 sm:px-5 lg:px-6">
        <div className="flex min-w-0 items-center gap-2.5">
          <Link
            to="/dashboard"
            aria-label="Back to dashboard"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line bg-card text-espresso hover:border-cherry"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <input
            aria-label="Project title"
            type="text"
            value={projectTitle}
            onChange={(e) => {
              setProjectTitle(e.target.value);
              setSaveState('idle');
            }}
            className="min-w-0 max-w-[160px] truncate rounded-lg border border-transparent bg-transparent px-2 py-1 font-serif text-xl text-espresso hover:border-line focus:border-cherry focus:bg-card focus:outline-none sm:max-w-[260px]"
          />
          <span
            role="status"
            className="hidden rounded-full bg-porcelain px-2.5 py-1 text-[11px] font-medium text-muted md:inline"
          >
            {saveState === 'saving'
              ? 'Saving…'
              : saveState === 'saved'
                ? 'Saved'
                : saveState === 'error'
                  ? 'Retry save'
                  : 'Draft'}
          </span>
        </div>

        {/* Center Desktop Controls */}
        <div className="hidden items-center gap-2 md:flex">
          <button
            type="button"
            onClick={undo}
            disabled={!history.length}
            aria-label="Undo"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-line bg-card text-espresso disabled:opacity-35"
          >
            <Undo2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={redo}
            disabled={!future.length}
            aria-label="Redo"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-line bg-card text-espresso disabled:opacity-35"
          >
            <Redo2 className="h-3.5 w-3.5" />
          </button>

          <div className="ml-1 inline-flex rounded-full border border-line bg-card p-0.5">
            <button
              type="button"
              onClick={() => setViewport('desktop')}
              aria-label="Desktop preview"
              className={`rounded-full p-2 ${
                viewport === 'desktop' ? 'bg-espresso text-surface' : 'text-muted'
              }`}
            >
              <Monitor className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setViewport('mobile')}
              aria-label="Mobile preview"
              className={`rounded-full p-2 ${
                viewport === 'mobile' ? 'bg-espresso text-surface' : 'text-muted'
              }`}
            >
              <Smartphone className="h-3.5 w-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setFullPreview(true)}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line bg-card px-3.5 text-xs font-medium text-espresso hover:border-line-strong"
          >
            <Maximize2 className="h-3.5 w-3.5" />
            <span>Preview</span>
          </button>
        </div>

        {/* Right Actions */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            aria-label="Save draft"
            onClick={() => void persistDraft(true)}
            disabled={saveState === 'saving'}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-line bg-card px-3.5 text-xs font-medium text-espresso hover:border-line-strong"
          >
            <Save className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Save</span>
          </button>
          <button
            type="button"
            onClick={() => void handleCheckout()}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-cherry px-4 text-xs font-medium text-cherry-ink soft-shadow hover:bg-cherry-strong whitespace-nowrap"
          >
            <span className="hidden sm:inline">Continue to publish</span>
            <span className="sm:hidden">Publish</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </header>

      {/* Mobile Section Strip */}
      <div className="hide-scrollbar flex shrink-0 items-center gap-2 overflow-x-auto border-b border-line bg-surface px-4 py-2 lg:hidden">
        {sections.map((sec) => (
          <button
            key={sec.id}
            type="button"
            onClick={() => {
              setActiveSectionId(sec.id);
              document.getElementById(`sec-${sec.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }}
            className={`min-h-[34px] shrink-0 rounded-full border px-3 text-xs font-medium whitespace-nowrap ${
              activeSectionId === sec.id
                ? 'border-cherry bg-cherry text-cherry-ink'
                : 'border-line bg-card text-muted'
            }`}
          >
            {sec.label}
          </button>
        ))}
      </div>

      {/* Main Workspace */}
      <div className="flex flex-1 overflow-hidden">
        {/* Desktop Left Sidebar: Sections */}
        <aside className="hidden w-64 shrink-0 overflow-y-auto border-r border-line bg-surface p-4 lg:block">
          <p className="px-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-subtle">
            Gift sections ({sections.length})
          </p>
          <div className="mt-3 space-y-1">
            {sections.map((sec) => {
              const isHidden = (content.hiddenSections ?? []).includes(sec.id);
              const isActive = activeSectionId === sec.id;
              return (
                <div
                  key={sec.id}
                  className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 transition-colors ${
                    isActive
                      ? 'border-cherry/35 bg-cherry-soft/35'
                      : 'border-transparent hover:bg-porcelain/70'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setActiveSectionId(sec.id);
                      document.getElementById(`sec-${sec.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    }}
                    className="min-w-0 flex-1 text-left"
                  >
                    <p
                      className={`truncate text-xs font-medium ${
                        isHidden ? 'text-subtle line-through' : 'text-espresso'
                      }`}
                    >
                      {sec.label}
                    </p>
                    <p className="truncate text-[11px] text-muted">{sec.description}</p>
                  </button>
                  {sec.optional && (
                    <button
                      type="button"
                      onClick={() => toggleSectionVisibility(sec.id)}
                      aria-label={isHidden ? `Show ${sec.label}` : `Hide ${sec.label}`}
                      className="text-subtle hover:text-espresso"
                    >
                      {isHidden ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </aside>

        {/* Center Live Preview Canvas */}
        <div className="min-w-0 flex-1 overflow-y-auto bg-porcelain/65 p-2 sm:p-6">
          <div
            className={`mx-auto overflow-hidden rounded-[26px] border border-line bg-card soft-shadow transition-all duration-300 ${
              viewport === 'mobile' ? 'max-w-[390px]' : 'max-w-[920px]'
            }`}
          >
            <GiftTemplateRenderer
              rendererKey={template.rendererKey}
              mode="editor"
              content={content}
              theme={theme}
              activeSectionId={activeSectionId}
              onSelectSection={(secId) => {
                setActiveSectionId(secId);
                setRightTab('content');
              }}
              onSelectPhoto={(photoId) => {
                setSelectedPhotoId(photoId);
                setRightTab('photos');
                if (window.innerWidth < 1024) setMobileSheetOpen(true);
              }}
            />
          </div>
        </div>

        {/* Desktop Right Sidebar: Inspector */}
        <aside className="hidden w-[340px] shrink-0 overflow-y-auto border-l border-line bg-surface p-5 lg:block">
          <div className="mb-5 grid grid-cols-5 gap-1 rounded-2xl border border-line bg-ivory p-1">
            {tabItems.map((tab) => {
              const Icon = tab.icon;
              const active = rightTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setRightTab(tab.id)}
                  className={`flex flex-col items-center justify-center rounded-xl py-2 text-[10px] font-medium transition-colors ${
                    active ? 'bg-card text-cherry card-shadow' : 'text-muted hover:text-espresso'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span className="mt-1">{tab.label}</span>
                </button>
              );
            })}
          </div>
          {inspectorBody}
        </aside>
      </div>

      {/* Mobile Sticky Bottom Toolbar (5 clean thumb actions) */}
      <nav
        aria-label="Mobile editing tools"
        className="safe-bottom grid shrink-0 grid-cols-5 border-t border-line bg-surface px-2 pt-2 lg:hidden"
      >
        {[
          { id: 'content' as InspectorTab, label: 'Text', icon: Type },
          { id: 'photos' as InspectorTab, label: 'Photos', icon: Upload },
          { id: 'style' as InspectorTab, label: 'Style', icon: Palette },
          { id: 'music' as InspectorTab, label: 'Music', icon: Music },
          { id: 'more' as InspectorTab, label: 'More', icon: MoreHorizontal },
        ].map((tool) => {
          const Icon = tool.icon;
          const active = mobileSheetOpen && rightTab === tool.id;
          return (
            <button
              key={tool.id}
              type="button"
              onClick={() => {
                setRightTab(tool.id);
                setMobileSheetOpen(true);
              }}
              className={`flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-xl text-[11px] font-medium transition-colors ${
                active ? 'text-cherry' : 'text-muted hover:text-espresso'
              }`}
            >
              <Icon className="h-[19px] w-[19px]" />
              <span>{tool.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Mobile Smooth Bottom Sheet */}
      <MobileBottomSheet
        open={mobileSheetOpen}
        onClose={() => setMobileSheetOpen(false)}
        title={
          rightTab === 'content'
            ? 'Edit text'
            : rightTab === 'photos'
              ? 'Photos'
              : rightTab === 'style'
                ? 'Gift style'
                : rightTab === 'music'
                  ? 'Music'
                  : rightTab === 'ai'
                    ? 'Writing helper'
                    : 'More options'
        }
      >
        {inspectorBody}
      </MobileBottomSheet>

      {/* Full-Screen Preview Modal */}
      {fullPreview && (
        <div className="fixed inset-0 z-50 flex flex-col bg-ivory">
          <div className="flex items-center justify-between border-b border-line bg-surface px-5 py-3">
            <span className="text-xs font-medium text-muted">Live gift preview</span>
            <button
              type="button"
              onClick={() => setFullPreview(false)}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-espresso px-4 text-xs font-medium text-surface"
            >
              <X className="h-3.5 w-3.5" />
              <span>Close preview</span>
            </button>
          </div>
          <div className="flex-1 overflow-y-auto">
            <GiftTemplateRenderer
              rendererKey={template.rendererKey}
              mode="preview"
              content={content}
              theme={theme}
              showAttribution
            />
          </div>
        </div>
      )}
    </div>
  );
}
