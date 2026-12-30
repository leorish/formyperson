import type {
  ChapterMeta,
  CollectibleStarDef,
  HiddenDiscoveryDef,
  MemoryPhoto,
  MonthlyMemory,
  NewYearConfig,
  OpenWhenLetter,
  QuizQuestion,
  ScratchReward,
  BucketItem,
  DiaryPage,
  UserProgress,
} from '../types/story';

export const TOTAL_CHAPTERS = 8;

export const CHAPTERS: ChapterMeta[] = [
  { number: 1, title: 'A Secret Written Just For You', shortTitle: 'The Secret Door', phase: 1 },
  { number: 2, title: 'Before the Clock Turns', shortTitle: 'Under the Moon', phase: 1 },
  { number: 3, title: 'How Does Your Heart Feel Tonight?', shortTitle: 'Heart Check-In', phase: 2 },
  { number: 4, title: 'Little Reasons & Golden Promises', shortTitle: 'Notes & Promises', phase: 2 },
  { number: 5, title: 'Our Sweetest Photo Memories', shortTitle: 'Photo Scrapbook', phase: 3 },
  { number: 6, title: 'Open When Your Heart Needs Me', shortTitle: 'Sealed Envelopes', phase: 3 },
  { number: 7, title: 'Send a Lantern Into 2027', shortTitle: 'Wishing Lake', phase: 4 },
  { number: 8, title: 'Welcome to 2027, Always Yours', shortTitle: 'Midnight & Sunrise', phase: 5 },
];

export const COLLECTIBLE_STARS: CollectibleStarDef[] = [
  {
    id: 1,
    month: 'The Beginning',
    sourceChapter: 1,
    hint: 'Unlock the secret letter on Chapter 01.',
    message: 'For the quiet magic of stepping into a story made only for you.',
    heartX: 50,
    heartY: 32,
  },
  {
    id: 2,
    month: 'Moonlight',
    sourceChapter: 2,
    hint: 'Read the moonlit prelude on Chapter 02.',
    message: 'For every midnight thought that softens the moment your name comes to mind.',
    heartX: 66,
    heartY: 22,
  },
  {
    id: 3,
    month: 'Tenderness',
    sourceChapter: 3,
    hint: 'Share how your heart feels on Chapter 03.',
    message: 'For letting me care about your quietest moods, not just your brightest days.',
    heartX: 80,
    heartY: 38,
  },
  {
    id: 4,
    month: 'Devotion',
    sourceChapter: 4,
    hint: 'Unfold a sweet note or scratch a golden promise (Ch. 04).',
    message: 'For a hundred effortless little things that make you impossible not to adore.',
    heartX: 70,
    heartY: 60,
  },
  {
    id: 5,
    month: 'Memories',
    sourceChapter: 5,
    hint: 'Flip a Polaroid or browse our photo scrapbook (Ch. 05).',
    message: 'For turning ordinary afternoons into framed memories I never want to misplace.',
    heartX: 50,
    heartY: 82,
  },
  {
    id: 6,
    month: 'Comfort',
    sourceChapter: 6,
    hint: 'Open any wax-sealed envelope (Ch. 06).',
    message: 'For always having a gentle place to return to whenever the world feels loud.',
    heartX: 30,
    heartY: 60,
  },
  {
    id: 7,
    month: 'Hope',
    sourceChapter: 7,
    hint: 'Release your wish lantern over the lake (Ch. 07).',
    message: 'For every brave, beautiful dream you are carrying into 2027.',
    heartX: 20,
    heartY: 38,
  },
  {
    id: 8,
    month: 'Forever',
    sourceChapter: 8,
    hint: 'Arrive at the 2027 celebration (Ch. 08).',
    message: 'For the joy of walking into a brand-new year with you still in my heart.',
    heartX: 34,
    heartY: 22,
  },
];

export const HIDDEN_DISCOVERIES: HiddenDiscoveryDef[] = [
  {
    id: 'pressed_flower',
    index: 1,
    title: 'Pressed Velvet Petal',
    chapterHint: 'Chapter 01 — tap either botanical flower beside the letter.',
    message: 'Like a rose pressed softly inside a favourite book, you leave warmth on every page you touch.',
  },
  {
    id: 'moon_whisper',
    index: 2,
    title: 'The Moon’s Whisper',
    chapterHint: 'Chapter 02 — tap the glowing crescent moon.',
    message: 'No matter how far apart our windows are, tonight we are still borrowing light from the same moon.',
  },
  {
    id: 'hidden_heart',
    index: 3,
    title: 'The Gilded Heart',
    chapterHint: 'Chapter 04 — tap the little heart resting atop the keepsake note jar.',
    message: 'A quiet reminder: you do not have to earn being cherished — you simply are.',
  },
  {
    id: 'stolen_photograph',
    index: 4,
    title: 'Behind the Lens',
    chapterHint: 'Chapter 05 — tap the little vintage camera charm in our photo scrapbook.',
    message: 'Every single picture I kept of us this year was really just my way of trying to pause how happy you make me.',
  },
  {
    id: 'double_wax_seal',
    index: 5,
    title: 'Tucked Beneath the Wax',
    chapterHint: 'Chapter 06 — tap a crimson wax seal twice to loosen a hidden note.',
    message: 'Secret postscript: thank you for making this past year feel softer, kinder, and infinitely brighter.',
  },
  {
    id: 'record_note',
    index: 6,
    title: 'Note on the Vinyl Label',
    chapterHint: 'Top-right corner — open the vintage record player settings and read the label.',
    message: 'Out of every melody I heard all year, your laugh is still the one I want on repeat.',
  },
];

export const FINAL_TEN_SECONDS: { sec: number; text: string }[] = [
  { sec: 10, text: 'For every laugh that caught us off guard.' },
  { sec: 9, text: 'For the quiet comfort of simply being near you.' },
  { sec: 8, text: 'For late-night talks that turned into sunrise thoughts.' },
  { sec: 7, text: 'For every hard day you faced with quiet grace.' },
  { sec: 6, text: 'For the little habits that make you unmistakably you.' },
  { sec: 5, text: 'For every Polaroid and memory kept close to my chest.' },
  { sec: 4, text: 'For the gentle peace waiting on the other side of tonight.' },
  { sec: 3, text: 'For fresh mornings and unwritten chapters.' },
  { sec: 2, text: 'For your beautiful heart.' },
  { sec: 1, text: 'For every tomorrow we get to share.' },
];

const DEFAULT_PHOTOS: MemoryPhoto[] = [
  {
    id: 'p01',
    title: 'Warm Winter Mornings',
    date: 'Early 2026',
    caption: 'When the year was barely awake, and somehow you had already made it softer.',
    backNote: 'I still remember how easy it felt to smile around you that day.',
    hasSecret: true,
    monthIndex: 0,
    artPreset: 'winter_window',
    category: 'beautiful',
    rotation: -2,
    styleVariant: 'polaroid',
  },
  {
    id: 'p02',
    title: 'Roses & Folded Notes',
    date: 'Spring 2026',
    caption: 'Tiny gestures you probably forgot, tucked safely where I never will.',
    backNote: 'You have no idea how long your kindness stays with me.',
    hasSecret: true,
    monthIndex: 1,
    artPreset: 'rose_letter',
    category: 'beautiful',
    rotation: 2,
    styleVariant: 'hanging',
  },
  {
    id: 'p03',
    title: 'Golden Hour Laughter',
    date: 'Mid 2026',
    caption: 'Warm amber light across the table and a laugh that made the whole room brighter.',
    backNote: 'If I could bottle one afternoon and keep it in my pocket, it would be this one.',
    hasSecret: true,
    monthIndex: 3,
    artPreset: 'golden_hour',
    category: 'funny',
    rotation: -1.5,
    styleVariant: 'polaroid',
  },
  {
    id: 'p04',
    title: 'Rain Against the Glass',
    date: 'Monsoon 2026',
    caption: 'Stormy skies outside, unhurried conversations inside — my favourite kind of calm.',
    backNote: 'With you, even grey weather feels like a warm blanket.',
    hasSecret: true,
    monthIndex: 6,
    artPreset: 'rainy_window',
    category: 'message',
    rotation: 2.2,
    styleVariant: 'taped',
  },
  {
    id: 'p05',
    title: 'Lanterns in Autumn',
    date: 'Autumn 2026',
    caption: 'Strings of warm golden lights glowing softly — though you still outshone them all.',
    backNote: 'Every glowing night reminded me how lucky I am to know you.',
    hasSecret: true,
    monthIndex: 9,
    artPreset: 'festive_lights',
    category: 'beautiful',
    rotation: -2.4,
    styleVariant: 'polaroid',
  },
  {
    id: 'p06',
    title: 'Standing at Midnight',
    date: 'December 31, 2026',
    caption: 'Looking back at 365 days and realising the loveliest thread through all of them was you.',
    backNote: 'Here is to carrying this exact warmth into every month of 2027.',
    hasSecret: true,
    monthIndex: 11,
    artPreset: 'starry_moon',
    category: 'beautiful',
    rotation: 1.5,
    styleVariant: 'polaroid',
  },
];

// 6 Curated Highlight Stars in the Constellation (rich, sweet, zero repetition)
const DEFAULT_MONTHLY_MEMORIES: MonthlyMemory[] = [
  {
    month: 'Star I · Winter',
    shortMonth: 'I',
    dateLabel: 'January — February 2026',
    title: 'When Everything Felt Warmer',
    memory: 'The year was still brand new and crisp at the edges, yet somehow every little conversation with you already felt like home.',
    handwrittenNote: 'Soft starts & quiet smiles',
    caption: 'The first pages of our 2026 story.',
    themeStyle: 'winter',
    starX: 16,
    starY: 36,
    photoId: 'p01',
  },
  {
    month: 'Star II · Spring',
    shortMonth: 'II',
    dateLabel: 'March — April 2026',
    title: 'Little Things You Did Not Notice',
    memory: 'The way your eyes light up when you talk about what you love, and the effortless kindness you scatter without even trying.',
    handwrittenNote: 'Pressed blossoms & sweet details',
    caption: 'Proof that beauty lives in the small moments.',
    themeStyle: 'roses',
    starX: 32,
    starY: 22,
    photoId: 'p02',
  },
  {
    month: 'Star III · Sunlit Days',
    shortMonth: 'III',
    dateLabel: 'May — June 2026',
    title: 'Golden Light & Easy Laughter',
    memory: 'Unhurried hours, silly inside jokes, and that rare feeling of never needing to check the clock because the moment is enough.',
    handwrittenNote: 'Warm sunbeams & candid joy',
    caption: 'Laughter that still echoes softly.',
    themeStyle: 'sunlit',
    starX: 50,
    starY: 35,
    photoId: 'p03',
  },
  {
    month: 'Star IV · Rainy Calm',
    shortMonth: 'IV',
    dateLabel: 'July — August 2026',
    title: 'Safe Inside the Quiet',
    memory: 'Raindrops tracing lines down the glass while we talked about everything and nothing — my favourite kind of peace.',
    handwrittenNote: 'Cosy skies & honest talks',
    caption: 'Gentle shelter from a noisy world.',
    themeStyle: 'rainy',
    starX: 68,
    starY: 24,
    photoId: 'p04',
  },
  {
    month: 'Star V · Warm Lights',
    shortMonth: 'V',
    dateLabel: 'September — October 2026',
    title: 'Glow That Stayed With Me',
    memory: 'Autumn evenings, soft festive lights, and quiet pride watching you grow stronger and braver through every turn of the year.',
    handwrittenNote: 'Golden lamps & deep gratitude',
    caption: 'You carry your own gentle warmth everywhere.',
    themeStyle: 'festive',
    starX: 82,
    starY: 46,
    photoId: 'p05',
  },
  {
    month: 'Star VI · Midnight',
    shortMonth: 'VI',
    dateLabel: 'November — December 2026',
    title: 'My Favourite Part of 365 Days',
    memory: 'Out of all the days, miles, and seasons this year held, the sweetest gift was simply sharing pieces of it with you.',
    handwrittenNote: 'Under a crescent moon, ready for 2027',
    caption: 'Still my favourite chapter.',
    themeStyle: 'moonlight',
    starX: 52,
    starY: 66,
    photoId: 'p06',
  },
];

// Curated 12 Sweeter Original Appreciation Slips (punchy, heartfelt, never tedious!)
export const DEFAULT_APPRECIATION_NOTES: string[] = [
  'The way your smile arrives before you even finish a sentence.',
  'How gently you care for people, even on days you are exhausted.',
  'Your wonderfully random thoughts that turn dull hours into gold.',
  'The quiet comfort of just knowing you are in my corner.',
  'How your laugh makes everyone nearby forget what they were stressing over.',
  'The little details you remember when nobody else noticed.',
  'Your quiet courage on the days life feels heavier than usual.',
  'The warmth in your voice when you are genuinely excited about something.',
  'How being myself feels completely effortless whenever I am with you.',
  'Your softness — never mistake how rare and precious that is.',
  'The way you make ordinary, unplanned days feel like memories worth framing.',
  'Simply being you — never needing to pretend, shrink, or change.',
];

// 5 Deeply Tender Original "Open When" Letters
const DEFAULT_LETTERS: OpenWhenLetter[] = [
  {
    id: 'env-sad',
    label: 'Open when the day feels heavy',
    stationery: 'faded-blue',
    motif: 'rain',
    body: `Come sit beside me for a quiet minute.\n\nYou do not have to be strong, cheerful, or put-together right now. Drop your shoulders, breathe slowly, and let today simply be a hard day without blaming yourself for it.\n\nNothing that went wrong today could ever make you less precious. Tomorrow will be gentler — and until then, my heart is sitting right next to yours.`,
  },
  {
    id: 'env-missing',
    label: 'Open when you miss me',
    stationery: 'ivory',
    motif: 'moon',
    body: `If your heart pulled you to open this envelope, I promise there is a quiet part of me thinking of you right at this exact second too.\n\nClose your eyes, picture the warmth of our favourite laugh together, and send me whatever tiny thought is on your mind. Miles and hours are temporary; how deeply I care for you is not.`,
  },
  {
    id: 'env-overthinking',
    label: 'Open when your mind will not quiet down',
    stationery: 'dusty-pink',
    motif: 'compass',
    body: `Pause right here, sweetheart.\n\nYou do not have to solve next month, next year, or ten imaginary what-ifs before midnight. All you owe yourself tonight is one slow breath and a glass of water.\n\nLook how many storms you have already walked through with grace. You are going to be okay — one gentle step at a time.`,
  },
  {
    id: 'env-proud',
    label: 'Open when something makes you proud',
    stationery: 'ivory',
    motif: 'star',
    body: `Stop and let this joy actually sink in!\n\nDo not brush it off or call it small. You showed up, you kept trying when it would have been easier to quit, and you earned every single spark of this moment.\n\nIf I were right there, I would be celebrating you with the biggest smile on my face.`,
  },
  {
    id: 'env-alone',
    label: 'Open when you need a reminder you are loved',
    stationery: 'burgundy',
    motif: 'lantern',
    body: `Let this little page be a warm lamp glowing in the dark just for you.\n\nSomeone out here thinks of you when they see a pretty sky, saves your memories carefully, and spent quiet nights weaving this little universe just hoping to make your eyes light up.\n\nYou are noticed, appreciated, and cherished far more deeply than words ever manage to say.`,
  },
];

// 4 Sweet Golden Scratch-to-Reveal Promises
const DEFAULT_SCRATCH_REWARDS: ScratchReward[] = [
  {
    id: 'sc-1',
    title: 'An Unhurried Evening Dedicated Only to You',
    subtitle: 'Phones away, favourite snacks close, all my attention yours.',
    code: 'GOLDEN PROMISE · 01',
  },
  {
    id: 'sc-2',
    title: 'A Surprise Date Planned Around Your Smile',
    subtitle: 'You just show up — I will take care of every little detail.',
    code: 'GOLDEN PROMISE · 02',
  },
  {
    id: 'sc-3',
    title: 'Your Favourite Comfort Treat, Anytime You Ask',
    subtitle: 'Redeemable on happy days, tired days, or completely random Tuesdays.',
    code: 'GOLDEN PROMISE · 03',
  },
  {
    id: 'sc-4',
    title: 'A Real Handwritten Letter Sealed in Ink',
    subtitle: 'Something warm you can hold in your hands whenever you want.',
    code: 'GOLDEN PROMISE · 04',
  },
];

const DEFAULT_BUCKET_LIST: BucketItem[] = [
  { id: 'b01', text: 'Watch a golden sunrise together.', checked: false, planned: false },
  { id: 'b02', text: 'Take an unplanned afternoon detour.', checked: false, planned: false },
  { id: 'b03', text: 'Share a late-night dessert & stargaze.', checked: false, planned: false },
  { id: 'b04', text: 'Frame our favourite 2027 memories.', checked: false, planned: false },
];

const DEFAULT_QUIZ: QuizQuestion[] = [];
const DEFAULT_DIARY_PAGES: DiaryPage[] = [];

export const DEFAULT_CONFIG: NewYearConfig = {
  recipientName: 'My Favourite Person',
  senderName: 'Always Yours',
  secretWord: 'starlight',
  passwordHint: 'What glows softly across our midnight sky? (Hint: starlight)',
  meaningfulDate: 'December 31, 2026',
  meaningfulDateNote: 'The quiet midnight I gathered my sweetest thoughts of you into one little sky.',
  targetDate: '2027-01-01T00:00:00+05:30',
  introLines: [
    'Hey {recipientName}...',
    'Before the fireworks scatter across midnight and everyone sends the same hurried wishes,',
    'I wanted to pause time for just a few quiet minutes with you.',
    'Because this year gave me a hundred gentle reasons to smile —',
    'and somehow, almost every single one of them led back to you.',
    'So I tucked a few pieces of my heart into this little moonlit keepsake.',
  ],
  photos: DEFAULT_PHOTOS,
  monthlyMemories: DEFAULT_MONTHLY_MEMORIES,
  quizQuestions: DEFAULT_QUIZ,
  appreciationNotes: DEFAULT_APPRECIATION_NOTES,
  letters: DEFAULT_LETTERS,
  extraSecretLetter:
    'You found the hidden slip tucked beneath the crimson wax: if I could choose any soul to walk beside me into 2027, I would still choose you in a heartbeat.',
  diaryPages: DEFAULT_DIARY_PAGES,
  scratchRewards: DEFAULT_SCRATCH_REWARDS,
  bucketList: DEFAULT_BUCKET_LIST,
  voiceNotes: [],
  videos: [],
  musicSource: '',
  puzzlePhotoId: 'p06',
  finalePhotoId: 'p06',
  senderFutureLetter:
    'Dear future you, I hope 2027 wrapped you in peace, surprised you with joy, and reminded you every single month how deeply you are cherished.',
  finalLetter: `My dearest {recipientName},

As 2026 folds its last quiet page, I did not want the year to slip away without telling you something simple and true:

Having you in my life made these 365 days softer, warmer, and infinitely brighter.

Thank you for the laughs that arrived right when I needed them, for the little conversations that felt like shelter, and for the effortless beauty of who you are — even on the days you do not see it yourself.

As 2027 opens its doors, here is what my heart wishes for you:

Mornings that begin without heaviness.
Dreams that finally bloom in your hands.
Peace that settles gently inside your chest.
And the quiet certainty that you are deeply, steadily loved — not just tonight at midnight, but on every ordinary Tuesday that follows.

Whenever a day feels too loud or too long, come back to this little sky and remember how treasured you are.

Happy New Year 2027, my favourite person.
Here is to a thousand sweeter memories waiting just ahead of us.

With all my warmth,
{senderName}`,
  enableAnimations: true,
  enableSound: false,
};

export const INITIAL_PROGRESS: UserProgress = {
  unlocked: false,
  currentChapter: 1,
  highestChapter: 1,
  completedChapters: [],
  selectedEmotion: null,
  collectedStars: [],
  discoveredSecrets: [],
  exploredConstellationMonths: [],
  favoritePhotoIds: [],
  openedNotes: [],
  favoriteNoteIndices: [],
  scratchedCards: [],
  openedEnvelopes: [],
  bookmarkedEnvelopes: [],
  quizAnswers: {},
  memoryMatchCompleted: false,
  puzzleCompleted: false,
  fallingStarsCollected: 0,
  bucketList: DEFAULT_BUCKET_LIST,
  releasedWish: '',
  wishSaved: false,
  futureLetterText: '',
  futureLetterSealed: false,
  futureLetterPrompts: {},
  soundPreference: 'unset',
};
