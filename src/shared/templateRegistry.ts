export type RendererKey =
  | 'birthday-archive'
  | 'love-letter'
  | 'universe-timeline'
  | 'birthday-scrapbook'
  | 'days-and-you-365';

export interface PhotoSlot {
  id: string;
  url: string;
  caption: string;
  backNote?: string;
  rotation?: number;
  filter?: 'none' | 'warm' | 'vintage' | 'bw';
}

export interface MemoryItem {
  id: string;
  number: string;
  title: string;
  note: string;
  dateLabel?: string;
}

export interface GiftTheme {
  accentColor: string;
  paperColor: string;
  inkColor: string;
  headingFont: 'serif' | 'hand';
  animationStyle: 'gentle' | 'playful' | 'minimal';
}

export interface GiftAddons {
  shuffleEnabled?: boolean;
  polaroidDownloadEnabled?: boolean;
}

export const SCRAPBOOK_ADDONS = {
  shuffle: {
    key: 'shuffleEnabled' as const,
    label: 'Shuffle Memories',
    priceInr: 25,
    description: 'Let them shuffle through up to 12 photos right on Slide 04.',
  },
  polaroidDownload: {
    key: 'polaroidDownloadEnabled' as const,
    label: 'Polaroid Download',
    priceInr: 75,
    description: 'Download any customised Polaroid frame as a printable PNG.',
  },
} as const;

export interface GiftContent {
  recipientName: string;
  senderName: string;
  occasion: string;
  importantDate: string; // YYYY-MM-DD
  ageNumber: number;
  headline: string;
  subtitle: string;
  ticketNumber: string;
  ticketLocation: string;
  letterSalutation: string;
  letterBody: string;
  letterSignOff: string;
  cakeWishTitle: string;
  cakeWishMessage: string;
  secretNote: string;
  finalHeadline: string;
  finalLetter: string;
  musicEnabled: boolean;
  musicTrackId: string;
  musicTitle: string;
  musicVolume: number;
  hiddenSections: string[];
  wishes: string[];
  memories: MemoryItem[];
  photos: PhotoSlot[];
  addons?: GiftAddons;
  polaroidBoardStyle?: 'pink-gingham' | 'burgundy-check' | 'blush';
}

export interface TemplateSeedDefinition {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  status: 'published' | 'coming_soon' | 'archived';
  version: string;
  rendererKey: RendererKey;
  thumbnailUrl: string;
  startingPriceInr: number;
  occasionTags: string[];
  relationshipTags: string[];
  aestheticTags: string[];
  interactionTags: string[];
  photoMin: number;
  photoMax: number;
  supportsMusic: boolean;
  supportsVoice: boolean;
  isFeatured: boolean;
  isNew: boolean;
  eligiblePlanSlugs: string[];
  defaultContent: GiftContent;
  defaultTheme: GiftTheme;
}

export interface CategorySeedDefinition {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  visualTheme: string;
  accentColor: string;
  displayOrder: number;
  isVisible: boolean;
  isFeatured: boolean;
}

export interface PricingPlanSeedDefinition {
  slug: string;
  name: string;
  priceInr: number;
  currency: string;
  photoLimit: number;
  audioLimit: number;
  hostingDays: number;
  allowsPassword: boolean;
  allowsPostPublishEdit: boolean;
  allowsVoiceNotes: boolean;
  renewalPriceInr: number;
  ctaLabel: string;
  description: string;
  features: string[];
  isEmphasized: boolean;
  isActive: boolean;
  displayOrder: number;
}

export const SAMPLE_PHOTOS = {
  goldenHour: '/golden.jpg',
  birthdayCake: '/birthday.jpg',
  coffeeLetters: '/coffee.jpg',
  oceanTwilight: '/ocean.jpg',
  midnightDrive: '/midnight.jpg',
  pressedFlowers: '/flowers.jpg',
} as const;

export const LICENSED_TRACKS = [
  { id: 'warm-music-box', title: 'Warm Music Box (Original Instrumental)', bpm: 78 },
  { id: 'rainy-cafe-keys', title: 'Rainy Cafe Piano (Original Loop)', bpm: 84 },
  { id: 'twilight-chimes', title: 'Twilight Chimes (Original Ambient)', bpm: 72 },
] as const;

export const DEFAULT_BIRTHDAY_ARCHIVE_CONTENT: GiftContent = {
  recipientName: 'Riya',
  senderName: 'Aarav',
  occasion: 'Birthday',
  importantDate: '2026-10-14',
  ageNumber: 22,
  headline: 'The Birthday Archive',
  subtitle: 'A little vintage scrapbook of my favourite moments with you.',
  ticketNumber: 'NO. 1014-22',
  ticketLocation: 'ADMIT ONE · ALL DAY CELEBRATION',
  letterSalutation: 'Dearest Riya,',
  letterBody:
    'I tried writing a normal birthday text, deleted it three times, and realised a paragraph was never going to hold all the reasons I am grateful you exist. Thank you for turning ordinary Tuesdays, iced coffee runs, and late-night drives into my favourite memories of the entire year.',
  letterSignOff: 'Always rooting for you,\nAarav',
  cakeWishTitle: 'Tap every candle to make your birthday wish',
  cakeWishMessage: 'Every single wish you made right now—I hope this year brings it to your doorstep.',
  secretNote: 'P.S. Look inside the front pocket of your tote bag tonight. There is a real Polaroid waiting.',
  finalHeadline: 'Another year of knowing you is my favourite part.',
  finalLetter:
    'Whenever this year feels loud or fast, come back to this little corner of the internet. Everything in here is proof of how deeply loved you are—not just today, on your birthday, but on all the quiet, unremarkable days in between.',
  musicEnabled: true,
  musicTrackId: 'warm-music-box',
  musicTitle: 'Warm Music Box (Original Instrumental)',
  musicVolume: 0.5,
  hiddenSections: [],
  wishes: [
    'Slow Sunday mornings with warm coffee and zero alarms.',
    'More golden-hour rooftop laughs that make our cheeks hurt.',
    'Every bold thing you have been quietly dreaming about coming true.',
    'Playlists that hit right on rainy drives home.',
    'A year that feels soft, bright, and unmistakably yours.',
  ],
  memories: [
    { id: 'm1', number: '01', title: 'The accidental rainstorm dash', note: 'We shared one tiny umbrella and still ended up laughing in drenched sneakers.' },
    { id: 'm2', number: '02', title: '2 AM Maggi & deep talks', note: 'Solving the entire universe on the kitchen counter.' },
    { id: 'm3', number: '03', title: 'Your iced latte rating scale', note: 'You take one sip and deliver a Michelin-star critique every single time.' },
    { id: 'm4', number: '04', title: 'Sunset by the water', note: 'The sky turned dusty lilac and nobody looked at their phone for an hour.' },
    { id: 'm5', number: '05', title: 'Singing every bridge off-key', note: 'Windows down, city lights blurring past, zero regrets.' },
    { id: 'm6', number: '06', title: 'Our shared camera roll lore', note: '8,000 blurry photos and somehow the worst ones are my favourites.' },
    { id: 'm7', number: '07', title: 'The bookstore afternoon', note: 'Reading first pages out loud to each other like movie critics.' },
    { id: 'm8', number: '08', title: 'Sending 47 reels in a row', note: 'Every single one captioned "literally us".' },
    { id: 'm9', number: '09', title: 'Showing up without being asked', note: 'You always know when someone needs a quiet walk and a snack.' },
    { id: 'm10', number: '10', title: 'Right now, turning 22', note: 'Still my favourite person to celebrate.' },
  ],
  photos: [
    { id: 'p1', url: SAMPLE_PHOTOS.goldenHour, caption: 'golden hour laughs on the terrace', rotation: -3, filter: 'warm' },
    { id: 'p2', url: SAMPLE_PHOTOS.birthdayCake, caption: 'make the biggest wish', rotation: 2, filter: 'none' },
    { id: 'p3', url: SAMPLE_PHOTOS.coffeeLetters, caption: 'our favourite corner table', rotation: -2, filter: 'vintage' },
    { id: 'p4', url: SAMPLE_PHOTOS.oceanTwilight, caption: 'twilight walk we never wanted to end', rotation: 3, filter: 'none' },
    { id: 'p5', url: SAMPLE_PHOTOS.midnightDrive, caption: 'rainy drive & our playlist', rotation: -1, filter: 'warm' },
    { id: 'p6', url: SAMPLE_PHOTOS.pressedFlowers, caption: 'kept every little note', rotation: 2, filter: 'none' },
  ],
};

export const DEFAULT_LOVE_LETTER_CONTENT: GiftContent = {
  ...DEFAULT_BIRTHDAY_ARCHIVE_CONTENT,
  recipientName: 'Meera',
  senderName: 'Kabir',
  occasion: 'Love Confession',
  importantDate: '2026-02-14',
  ageNumber: 1,
  headline: 'A Letter I Never Sent',
  subtitle: 'Because some feelings deserve paper, wax seals, and their own quiet page.',
  letterSalutation: 'Hey Meera,',
  letterBody:
    'I have started typing this to you at least ten times and closed the chat every time. The truth is simple: you have quietly become my favourite notification, my favourite person to tell small stories to, and the calmest part of my week. I just wanted you to know that out loud.',
  letterSignOff: 'Yours, if you want,\nKabir',
  secretNote: 'If you are smiling right now, text me a single heart and I will bring your favourite iced coffee tomorrow.',
  finalHeadline: 'No rush. Just honesty.',
  finalLetter:
    'Whether we laugh about how dramatic this website is or stay up talking till 2 AM about it—I am really glad you are in my life.',
  photos: [
    { id: 'p1', url: SAMPLE_PHOTOS.pressedFlowers, caption: 'saved this feeling for you', rotation: -2, filter: 'warm' },
    { id: 'p2', url: SAMPLE_PHOTOS.coffeeLetters, caption: 'every cafe reminds me of you', rotation: 3, filter: 'vintage' },
    { id: 'p3', url: SAMPLE_PHOTOS.oceanTwilight, caption: 'wish we could pause right here', rotation: -1, filter: 'none' },
    { id: 'p4', url: SAMPLE_PHOTOS.goldenHour, caption: 'my favourite laugh', rotation: 2, filter: 'warm' },
  ],
};

export const DEFAULT_UNIVERSE_CONTENT: GiftContent = {
  ...DEFAULT_BIRTHDAY_ARCHIVE_CONTENT,
  recipientName: 'Ananya',
  senderName: 'Dev',
  occasion: 'Anniversary',
  importantDate: '2025-08-18',
  ageNumber: 2,
  headline: 'Our Little Universe',
  subtitle: 'Every milestone, blurry photobooth strip, and inside joke that brought us here.',
  letterSalutation: 'To my favourite person,',
  letterBody:
    'Two years somehow feels like five minutes and a whole lifetime at once. From our nervous first coffee to knowing each other’s exact order without asking, you have made the world feel softer, funnier, and infinitely more like home.',
  letterSignOff: 'Here for every chapter,\nDev',
  secretNote: 'Booked that rooftop table for Saturday at 7:30 PM. Dress warm.',
  finalHeadline: 'Still choosing you, every single day.',
  finalLetter:
    'Thank you for being my favourite chaos partner, my safe place, and the person I still want to tell every boring detail of my day to.',
  memories: [
    { id: 'u1', number: '01', dateLabel: 'Aug 2024', title: 'The first iced coffee', note: 'What was supposed to be a 30-minute catchup turned into closing down the cafe.' },
    { id: 'u2', number: '02', dateLabel: 'Nov 2024', title: 'Our first rainy drive', note: 'Shared earbuds, blurred amber lights, and the playlist we still play.' },
    { id: 'u3', number: '03', dateLabel: 'Feb 2025', title: 'Twilight beach walk', note: 'Barefoot in freezing water, laughing until we couldn’t breathe.' },
    { id: 'u4', number: '04', dateLabel: 'Jul 2025', title: 'The midnight balcony talk', note: 'Realising home isn’t an address—it’s whoever makes the silence comfortable.' },
    { id: 'u5', number: '05', dateLabel: 'Today', title: 'Right here, still us', note: 'Thousands of photos later and still my favourite notification.' },
  ],
  photos: [
    { id: 'p1', url: SAMPLE_PHOTOS.oceanTwilight, caption: 'our favourite evening sky', rotation: -2, filter: 'none' },
    { id: 'p2', url: SAMPLE_PHOTOS.goldenHour, caption: 'caught mid-laugh', rotation: 2, filter: 'warm' },
    { id: 'p3', url: SAMPLE_PHOTOS.midnightDrive, caption: 'late-night playlist runs', rotation: -3, filter: 'vintage' },
    { id: 'p4', url: SAMPLE_PHOTOS.coffeeLetters, caption: 'sunday cafe rituals', rotation: 1, filter: 'none' },
  ],
};

export const DEFAULT_BESTIE_CONTENT: GiftContent = {
  ...DEFAULT_BIRTHDAY_ARCHIVE_CONTENT,
  recipientName: 'Tara',
  senderName: 'Zoya',
  occasion: 'Friendship',
  importantDate: '2026-06-21',
  ageNumber: 21,
  headline: 'The Bestie Files',
  subtitle: 'For the person who knows all my lore and still answers my 1 AM voice notes.',
  ticketNumber: 'BESTIE PASS · VIP',
  ticketLocation: 'VALID FOR UNLIMITED COFFEE RUNS',
  letterSalutation: 'Hey chaos partner,',
  letterBody:
    'If anyone ever read our chat history they would either laugh for three hours or be deeply confused. Thank you for being the person I send every reel to, the honest voice I trust before any big decision, and the friend who turns bad days around in five minutes.',
  letterSignOff: 'Platonic soulmate forever,\nZoya',
  cakeWishTitle: 'Blow out the candles, icon',
  cakeWishMessage: 'Manifesting great skin, zero toxic people, and unplanned road trips for us this year.',
  secretNote: 'Reminder: You still owe me momos from last Thursday.',
  finalHeadline: 'Life is genuinely better with you in it.',
  finalLetter:
    'No matter what cities we end up in or how busy things get, you always have a seat next to me and a permanent spot in my camera roll.',
};

export const DEFAULT_BIRTHDAY_SCRAPBOOK_CONTENT: GiftContent = {
  ...DEFAULT_BIRTHDAY_ARCHIVE_CONTENT,
  recipientName: 'Moon',
  senderName: 'Always yours',
  occasion: 'Birthday',
  importantDate: '2027-05-15',
  ageNumber: 22,
  headline: 'A Birthday Scrapbook',
  subtitle:
    'Today is all about you.\n\nThe day the world received\nsomeone truly special.\n\nSomeone who makes ordinary\nmoments feel extraordinary.\n\nI hope this year gives you\na thousand beautiful reasons\nto smile.',
  letterSalutation: 'To my favourite human,',
  letterBody:
    'Happy Birthday to the\nmost beautiful soul.\n\nI hope today brings you\nall the happiness,\nall the little surprises,\nand all the love that\nyou deserve.\n\nYou make this world\na little more beautiful.',
  letterSignOff: 'Always yours',
  cakeWishMessage:
    'You are my favourite person\nto laugh with,\nto share little stories with,\nand to make memories with.\n\nI hope life is always\ngentle with you.\n\nYou deserve every beautiful\nthing this world has to offer.',
  finalHeadline: "Here's to another beautiful year of being you.",
  finalLetter:
    'To my favourite human,\n\nI hope you always remember how deeply loved and special you are. Thank you for being such a bright, gentle, and unforgettable part of my life.\n\nMay every little dream you hold in your heart come true this year — and may you always feel surrounded by warmth, laughter, and people who adore you.\n\nHappy Birthday, always.',
  wishes: [
    'I love the way you smile.',
    'I love your warmth and kindness.',
    'I love the little things you do without even knowing.',
    'I love how you make ordinary days feel special.',
    'And most of all, I love you for simply being you.',
  ],
  photos: [
    { id: 'bs1', url: '/tpl-assets/birthday-scrapbook/memory-candid.jpg', caption: 'A quiet sunlit afternoon I will always keep in my heart.', backNote: 'We talked for hours and forgot to check our phones once.', rotation: -2, filter: 'warm' },
    { id: 'bs2', url: '/tpl-assets/birthday-scrapbook/memory-outdoor.jpg', caption: 'One of my favourite memories — golden light and endless laughter.', backNote: 'Still my favourite candid frame of you laughing.', rotation: 2, filter: 'none' },
    { id: 'bs3', url: '/tpl-assets/birthday-scrapbook/memory-smiling.jpg', caption: 'That smile makes every single ordinary day feel magical.', backNote: 'Proof that you light up every single room you walk into.', rotation: -1, filter: 'none' },
    { id: 'bs4', url: '/tpl-assets/birthday-scrapbook/birthday-collage.jpg', caption: 'The birthday star herself.', backNote: 'Main character energy, always.', rotation: 2, filter: 'warm' },
    { id: 'bs5', url: '/tpl-assets/birthday-scrapbook/letter-portrait.jpg', caption: 'So grateful for every moment we share.', backNote: 'Thank you for being so genuinely kind.', rotation: -2, filter: 'none' },
    { id: 'bs6', url: '/tpl-assets/birthday-scrapbook/rose-giftbox.jpg', caption: 'Pink roses & peony giftbox scene.', backNote: 'Wish I could hand you a bouquet every week.', rotation: 0, filter: 'none' },
    { id: 'bs7', url: '/golden.jpg', caption: 'Golden hour terrace laughs.', backNote: 'No alarms, warm light, best company.', rotation: -2, filter: 'warm' },
    { id: 'bs8', url: '/coffee.jpg', caption: 'Iced coffee & film cameras.', backNote: 'Rating every latte in town like critics.', rotation: 1.5, filter: 'none' },
    { id: 'bs9', url: '/ocean.jpg', caption: 'Same sky, always.', backNote: 'Barefoot twilight walk we never wanted to end.', rotation: -1.5, filter: 'none' },
  ],
  polaroidBoardStyle: 'burgundy-check',
};

export const DEFAULT_BIRTHDAY_SCRAPBOOK_THEME: GiftTheme = {
  accentColor: '#C85A7C',
  paperColor: '#FCE8ED',
  inkColor: '#8E3657',
  headingFont: 'serif',
  animationStyle: 'playful',
};

export const DEFAULT_DAYS_AND_YOU_CONTENT: GiftContent = {
  ...DEFAULT_BIRTHDAY_ARCHIVE_CONTENT,
  recipientName: 'My Favourite Person',
  senderName: 'Always Yours',
  occasion: 'New Year',
  importantDate: '2026-12-31',
  ageNumber: 2027,
  headline: '365 Days & You',
  subtitle: 'What glows softly across our midnight sky? (Hint: starlight)',
  ticketNumber: 'starlight',
  ticketLocation: 'CHAPTER 01 · MIDNIGHT KEEPSAKE',
  letterSalutation: 'Hey my favourite person,',
  letterBody: [
    'Hey {recipientName}...',
    'Before the fireworks scatter across midnight and everyone sends the same hurried wishes,',
    'I wanted to pause time for just a few quiet minutes with you.',
    'Because this year gave me a hundred gentle reasons to smile —',
    'and somehow, almost every single one of them led back to you.',
    'So I tucked a few pieces of my heart into this little moonlit keepsake.',
  ].join('\n'),
  letterSignOff: 'Always Yours',
  secretNote:
    'You found the hidden slip tucked beneath the crimson wax: if I could choose any soul to walk beside me into 2027, I would still choose you in a heartbeat.',
  finalHeadline: 'Happy New Year 2027',
  finalLetter: `My dearest {recipientName},

As 2026 folds its last quiet page, I did not want the year to slip away without telling you something simple and true:

Having you in my life made these 365 days softer, warmer, and infinitely brighter.

Thank you for the laughs that arrived right when I needed them, for the little conversations that felt like shelter, and for the effortless beauty of who you are — even on the days you do not see it yourself.

Happy New Year 2027, my favourite person.
Here is to a thousand sweeter memories waiting just ahead of us.

With all my warmth,
{senderName}`,
  wishes: [
    'The way your smile arrives before you even finish a sentence.',
    'How gently you care for people, even on days you are exhausted.',
    'Your wonderfully random thoughts that turn dull hours into gold.',
    'The quiet comfort of just knowing you are in my corner.',
    'How your laugh makes everyone nearby forget what they were stressing over.',
    'The little details you remember when nobody else noticed.',
    'Your quiet courage on the days life feels heavier than usual.',
    'The warmth in your voice when you are genuinely excited about something.',
  ],
  photos: [
    { id: 'dy1', url: SAMPLE_PHOTOS.midnightDrive, caption: 'Warm winter nights & soft lights', backNote: 'I still remember how easy it felt to smile around you that night.', rotation: -2, filter: 'warm' },
    { id: 'dy2', url: SAMPLE_PHOTOS.pressedFlowers, caption: 'Roses & folded notes', backNote: 'You have no idea how long your kindness stays with me.', rotation: 2, filter: 'none' },
    { id: 'dy3', url: SAMPLE_PHOTOS.goldenHour, caption: 'Golden hour laughter', backNote: 'If I could bottle one afternoon, it would be this one.', rotation: -1.5, filter: 'warm' },
    { id: 'dy4', url: SAMPLE_PHOTOS.coffeeLetters, caption: 'Unhurried cafe afternoons', backNote: 'With you, even grey weather feels like a warm blanket.', rotation: 2, filter: 'vintage' },
    { id: 'dy5', url: SAMPLE_PHOTOS.oceanTwilight, caption: 'Twilight skies together', backNote: 'Every glowing evening reminded me how lucky I am to know you.', rotation: -2, filter: 'none' },
    { id: 'dy6', url: SAMPLE_PHOTOS.birthdayCake, caption: 'Celebrations & sweet wishes', backNote: 'Here is to carrying this warmth into every month of 2027.', rotation: 1.5, filter: 'none' },
  ],
  addons: {
    shuffleEnabled: false,
    polaroidDownloadEnabled: false,
  },
};

export const DEFAULT_DAYS_AND_YOU_THEME: GiftTheme = {
  accentColor: '#D8B87A',
  paperColor: '#310B18',
  inkColor: '#FFF5E3',
  headingFont: 'serif',
  animationStyle: 'gentle',
};

export const DEFAULT_THEME: GiftTheme = {
  accentColor: '#B64B5C',
  paperColor: '#F8F5EE',
  inkColor: '#25231F',
  headingFont: 'serif',
  animationStyle: 'gentle',
};

export const SEED_CATEGORIES: CategorySeedDefinition[] = [
  { slug: 'birthday', name: 'Birthday', tagline: 'Not another boring HBD text.', description: 'Vintage calendars, interactive candles, filmstrips and memory archives.', visualTheme: 'blush', accentColor: '#B64B5C', displayOrder: 1, isVisible: true, isFeatured: true },
  { slug: 'anniversary', name: 'Anniversary', tagline: 'Every chapter that brought you here.', description: 'Romantic timelines, Polaroid stacks and handwritten milestone dates.', visualTheme: 'paper', accentColor: '#762C3D', displayOrder: 2, isVisible: true, isFeatured: true },
  { slug: 'valentines-day', name: "Valentine's Day", tagline: 'Cherry-red envelopes & unsent feelings.', description: 'Wax-sealed letters, ribbons, pressed flowers and romantic notes.', visualTheme: 'blush', accentColor: '#B64B5C', displayOrder: 3, isVisible: true, isFeatured: true },
  { slug: 'friendship', name: 'Friendship', tagline: 'For the one who knows all your lore.', description: 'Playful photobooth collages, inside jokes and chaos-partner scrapbooks.', visualTheme: 'sage', accentColor: '#5B6E4C', displayOrder: 4, isVisible: true, isFeatured: true },
  { slug: 'long-distance', name: 'Long Distance', tagline: 'For the one you wish was here.', description: 'Two-city letters, night-sky notes and keepsakes to open anytime.', visualTheme: 'lilac', accentColor: '#6D548E', displayOrder: 5, isVisible: true, isFeatured: true },
  { slug: 'confession', name: 'Confession', tagline: 'Say what you kept in your drafts.', description: 'Folded secret letters and gentle interactive reveals.', visualTheme: 'blush', accentColor: '#B64B5C', displayOrder: 6, isVisible: true, isFeatured: true },
  { slug: 'new-year', name: 'New Year', tagline: 'A highlight reel of your favourite year.', description: 'Midnight city photography, reflections and wishes for the year ahead.', visualTheme: 'lilac', accentColor: '#53456E', displayOrder: 7, isVisible: true, isFeatured: false },
  { slug: 'apology', name: 'Apology', tagline: 'When sorry needs more care.', description: 'Minimal folded letters and quiet botanical pages.', visualTheme: 'sage', accentColor: '#5B6E4C', displayOrder: 8, isVisible: true, isFeatured: false },
  { slug: 'thank-you', name: 'Thank You', tagline: 'Gratitude they can actually keep.', description: 'Pressed flowers, warm notes and favourite shared snapshots.', visualTheme: 'paper', accentColor: '#8B6B4D', displayOrder: 9, isVisible: true, isFeatured: false },
  { slug: 'just-because', name: 'Just Because', tagline: 'You do not need a calendar date.', description: 'Simple heartfelt notes, Polaroids and soft blooms for an ordinary day.', visualTheme: 'sage', accentColor: '#B64B5C', displayOrder: 10, isVisible: true, isFeatured: true },
];

export const SEED_PRICING_PLANS: PricingPlanSeedDefinition[] = [
  {
    slug: 'little-note',
    name: 'Little Note',
    priceInr: 99,
    currency: 'INR',
    photoLimit: 8,
    audioLimit: 0,
    hostingDays: 30,
    allowsPassword: false,
    allowsPostPublishEdit: true,
    allowsVoiceNotes: false,
    renewalPriceInr: 49,
    ctaLabel: 'Make a little surprise',
    description: 'Sweet, focused, and ready to send in ten minutes.',
    features: [
      'Access to starter interactive templates',
      'Up to 8 personal photographs',
      'Editable letters, captions & secret notes',
      'Interactive envelope, cake & blooms',
      'Mobile-responsive unique shareable link',
      '30 days of live hosting (renewable)',
    ],
    isEmphasized: false,
    isActive: true,
    displayOrder: 1,
  },
  {
    slug: 'made-with-love',
    name: 'Made With Love',
    priceInr: 249,
    currency: 'INR',
    photoLimit: 40,
    audioLimit: 1,
    hostingDays: 90,
    allowsPassword: false,
    allowsPostPublishEdit: true,
    allowsVoiceNotes: false,
    renewalPriceInr: 99,
    ctaLabel: 'Make it extra special',
    description: 'For the camera roll full of memories and a song that reminds you of them.',
    features: [
      'Access to all starter & premium templates',
      'Up to 40 personal photographs',
      'Multiple letters, timelines & memory boards',
      'Background music player & original tracks',
      'Smooth scrapbook & paper animations',
      '90 days of live hosting (renewable)',
    ],
    isEmphasized: true,
    isActive: true,
    displayOrder: 2,
  },
  {
    slug: 'your-little-universe',
    name: 'Your Little Universe',
    priceInr: 499,
    currency: 'INR',
    photoLimit: 60,
    audioLimit: 3,
    hostingDays: 365,
    allowsPassword: true,
    allowsPostPublishEdit: true,
    allowsVoiceNotes: true,
    renewalPriceInr: 149,
    ctaLabel: 'Go all out',
    description: 'A full-year digital keepsake with private passcode protection.',
    features: [
      'Access to every published template in the studio',
      'Up to 60 personal photographs',
      'Background music + custom audio uploads',
      'Optional passcode lock for extra privacy',
      'Post-publish edits anytime during hosting',
      'Full 1-year hosting (365 days)',
    ],
    isEmphasized: false,
    isActive: true,
    displayOrder: 3,
  },
];

export const SEED_TEMPLATES: TemplateSeedDefinition[] = [];

export const RELATIONSHIP_OPTIONS = [
  { id: 'girlfriend', label: 'My girlfriend', vibe: 'Soft ribbon & wildflower notes', suggestedSlug: 'a-birthday-scrapbook', accent: '#B64B5C' },
  { id: 'boyfriend', label: 'My boyfriend', vibe: '35mm film frames & handwritten letter', suggestedSlug: '365-days-and-you', accent: '#762C3D' },
  { id: 'partner', label: 'My partner', vibe: 'Timeline of your favourite chapters', suggestedSlug: '365-days-and-you', accent: '#8B4A58' },
  { id: 'best-friend', label: 'My best friend', vibe: 'Photobooth collage & inside-joke lore', suggestedSlug: 'a-birthday-scrapbook', accent: '#5B6E4C' },
  { id: 'crush', label: 'My crush', vibe: 'Folded secret letter & gentle reveal', suggestedSlug: '365-days-and-you', accent: '#B64B5C' },
  { id: 'family', label: 'My family', vibe: 'Warm nostalgic family keepsake', suggestedSlug: 'a-birthday-scrapbook', accent: '#8B6B4D' },
  { id: 'someone-i-miss', label: 'Someone I miss', vibe: 'Two-city notes & midnight memories', suggestedSlug: '365-days-and-you', accent: '#6D548E' },
  { id: 'someone-special', label: 'Someone special', vibe: 'Scrapbook built from your camera roll', suggestedSlug: 'a-birthday-scrapbook', accent: '#B64B5C' },
  { id: 'myself', label: 'Myself', vibe: 'A quiet time capsule for future you', suggestedSlug: '365-days-and-you', accent: '#5B6E4C' },
] as const;

export const TEMPLATE_SECTIONS_BY_RENDERER: Record<
  RendererKey,
  Array<{ id: string; label: string; description: string; optional: boolean }>
> = {
  'birthday-archive': [
    { id: 'ticket', label: '01. Birthday Ticket', description: 'Interactive admit-one vintage stub', optional: false },
    { id: 'calendar', label: '02. Circled Calendar', description: 'Month grid with a hand-drawn heart on their date', optional: false },
    { id: 'filmstrip', label: '03. Age & Filmstrip', description: 'Dynamic age numeral & 35mm photo strip', optional: false },
    { id: 'letter', label: '04. Personal Letter', description: 'Ruled paper note in your own words', optional: false },
    { id: 'cake', label: '05. Interactive Cake', description: 'Tap-to-blow candles & birthday wish reveal', optional: false },
    { id: 'wishes', label: '06. Birthday Wishes', description: 'Pinned list of wishes for their year ahead', optional: true },
    { id: 'memories', label: '07. Ten Memories', description: 'Numbered index of favourite shared moments', optional: true },
    { id: 'collage', label: '08. Polaroid Collage', description: 'Interactive taped snapshots with captions', optional: false },
    { id: 'secret', label: '09. Folded Secret', description: 'Tap-to-unfold hidden note or gift clue', optional: true },
    { id: 'finale', label: '10. Final Letter', description: 'Closing keepsake note & replay', optional: false },
  ],
  'love-letter': [
    { id: 'envelope', label: '01. Sealed Envelope', description: 'Tap to unseal and pull out the letter', optional: false },
    { id: 'letter', label: '02. Unsent Letter', description: 'Long-form note on warm cotton stationery', optional: false },
    { id: 'bloom', label: '03. Pressed Bloom', description: 'Interactive botanical bloom with hidden message', optional: true },
    { id: 'collage', label: '04. Saved Snapshots', description: 'Taped Polaroid memories with captions', optional: false },
    { id: 'finale', label: '05. Postscript & Secret', description: 'Folded secret note & closing line', optional: false },
  ],
  'universe-timeline': [
    { id: 'cover', label: '01. Universe Cover', description: 'Editorial cover & days-together counter', optional: false },
    { id: 'timeline', label: '02. Memory Timeline', description: 'Dated milestone postcards in sequence', optional: false },
    { id: 'collage', label: '03. Photobooth Strip', description: 'Interactive film & Polaroid gallery', optional: false },
    { id: 'letter', label: '04. Heartfelt Note', description: 'Handwritten-style centrepiece letter', optional: false },
    { id: 'secret', label: '05. Secret Promise', description: 'Tap-to-unfold surprise note', optional: true },
    { id: 'finale', label: '06. Closing Chapter', description: 'Final keepsake page & replay', optional: false },
  ],
  'birthday-scrapbook': [
    { id: 'cover', label: '01. Scrapbook Cover', description: 'Opening pink cardstock cover with drifting petals', optional: false },
    { id: 'wishes', label: '02. Birthday Wish', description: 'Playful button-pop wish card', optional: false },
    { id: 'calendar', label: '03. Birthday Calendar & Cake', description: 'Spiral calendar date with interactive 5-candle cake modal', optional: false },
    { id: 'memories', label: '04. Memory Polaroids', description: 'Taped photos with full-screen lightbox', optional: false },
    { id: 'reasons', label: '05. Things I Love', description: 'Collage portrait & appreciation list', optional: false },
    { id: 'favourite', label: '06. Favourite Person', description: 'Rose giftbox & heartfelt note', optional: false },
    { id: 'letter', label: '07. Unfolded Letter', description: 'Envelope opening into a handwritten letter modal', optional: false },
    { id: 'celebration', label: '08. Finale & Keepsake', description: 'Celebration screen, replay & downloadable keepsake note', optional: false },
  ],
  'days-and-you-365': [
    { id: 'door', label: '01. Secret Door', description: 'Wax-sealed opening card with password hint', optional: false },
    { id: 'prelude', label: '02. Under the Moon', description: 'Moonlit prelude lines fading in one by one', optional: false },
    { id: 'checkin', label: '03. Heart Check-In', description: 'Interactive mood selector echoed in the finale', optional: false },
    { id: 'promises', label: '04. Notes & Promises', description: 'Reason jar & 4 golden scratch-to-reveal promises', optional: false },
    { id: 'memories', label: '05. Photo Scrapbook', description: 'Up to 12 Polaroids, Shuffle & PNG Download add-ons', optional: false },
    { id: 'envelopes', label: '06. Sealed Envelopes', description: '5 "Open When" envelopes & secret wax seal note', optional: false },
    { id: 'lantern', label: '07. Wishing Lake', description: 'Release a glowing paper lantern into 2027', optional: false },
    { id: 'finale', label: '08. Midnight & Sunrise', description: 'Countdown, fireworks, heart constellation & finale letter', optional: false },
  ],
};
