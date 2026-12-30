// ============================================================================
// BIRTHDAY SCRAPBOOK — CENTRAL PERSONALISATION CONFIGURATION
// Edit the names, birthday date, photos, captions, and messages below —
// or use the built-in "Personalise" stationery drawer inside the app!
// ============================================================================

export interface ScrapbookPhoto {
  src: string;
  objectPosition: string;
  alt: string;
  caption: string;
  backNote?: string;
}

export interface BirthdayScrapbookConfig {
  recipientName: string;
  senderName: string;
  /**
   * Format: "YYYY-MM-DD" (e.g., "2027-01-15").
   * Leave empty "" to use previewDate below.
   */
  birthday: string;
  /**
   * Preview date shown on the Section 03 spiral calendar when `birthday` is empty.
   */
  previewDate: string;
  photos: [ScrapbookPhoto, ScrapbookPhoto, ScrapbookPhoto, ScrapbookPhoto, ScrapbookPhoto];
  messages: {
    birthdayWish: string;
    specialDate: string;
    appreciation: string[];
    favouritePerson: string;
    personalLetter: string;
    finalWish: string;
  };
}

export const DEFAULT_BIRTHDAY_CONFIG: BirthdayScrapbookConfig = {
  recipientName: 'Moon',
  senderName: 'Always yours',
  birthday: '', // Set to e.g. "2027-05-15" to lock in the actual birthday date
  previewDate: '2027-05-15',
  photos: [
    {
      src: '/tpl-assets/birthday-scrapbook/memory-candid.jpg',
      objectPosition: 'center 25%',
      alt: 'Warm candid portrait by a sunlit cafe window',
      caption: 'A quiet sunlit afternoon I will always keep in my heart.',
    },
    {
      src: '/tpl-assets/birthday-scrapbook/memory-outdoor.jpg',
      objectPosition: 'center 22%',
      alt: 'Relaxed smiling portrait in a sunlit garden park',
      caption: 'One of my favourite memories — golden light and endless laughter.',
    },
    {
      src: '/tpl-assets/birthday-scrapbook/memory-smiling.jpg',
      objectPosition: 'center 20%',
      alt: 'Bright smiling portrait in soft natural daylight',
      caption: 'That smile makes every single ordinary day feel magical.',
    },
    {
      src: '/tpl-assets/birthday-scrapbook/birthday-collage.jpg',
      objectPosition: 'center 22%',
      alt: 'Birthday celebration portrait',
      caption: 'The birthday star herself.',
    },
    {
      src: '/tpl-assets/birthday-scrapbook/letter-portrait.jpg',
      objectPosition: 'center 24%',
      alt: 'Golden-hour portrait in a cozy cream cardigan',
      caption: 'So grateful for every moment we share.',
    },
  ],
  messages: {
    birthdayWish:
      'Happy Birthday to the\nmost beautiful soul.\n\nI hope today brings you\nall the happiness,\nall the little surprises,\nand all the love that\nyou deserve.\n\nYou make this world\na little more beautiful.',
    specialDate:
      'Today is all about you.\n\nThe day the world received\nsomeone truly special.\n\nSomeone who makes ordinary\nmoments feel extraordinary.\n\nI hope this year gives you\na thousand beautiful reasons\nto smile.',
    appreciation: [
      'I love the way you smile.',
      'I love your warmth and kindness.',
      'I love the little things you do without even knowing.',
      'I love how you make ordinary days feel special.',
      'And most of all, I love you for simply being you.',
    ],
    favouritePerson:
      'You are my favourite person\nto laugh with,\nto share little stories with,\nand to make memories with.\n\nI hope life is always\ngentle with you.\n\nYou deserve every beautiful\nthing this world has to offer.',
    personalLetter:
      'To my favourite human,\n\nI hope you always remember how deeply loved and special you are. Thank you for being such a bright, gentle, and unforgettable part of my life.\n\nMay every little dream you hold in your heart come true this year — and may you always feel surrounded by warmth, laughter, and people who adore you.\n\nHappy Birthday, always.',
    finalWish: "Here's to another beautiful year of being you.",
  },
};

export const ROSE_GIFTBOX_ASSET = '/tpl-assets/birthday-scrapbook/rose-giftbox.jpg';

const STORAGE_KEY = 'birthday_scrapbook_config_v1';

export function loadScrapbookConfig(): BirthdayScrapbookConfig {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_BIRTHDAY_CONFIG;
    const parsed = JSON.parse(raw) as Partial<BirthdayScrapbookConfig>;
    const migratedRecipient =
      !parsed.recipientName || parsed.recipientName === 'My Sweetest Friend'
        ? DEFAULT_BIRTHDAY_CONFIG.recipientName
        : parsed.recipientName;
    return {
      ...DEFAULT_BIRTHDAY_CONFIG,
      ...parsed,
      recipientName: migratedRecipient,
      photos:
        Array.isArray(parsed.photos) && parsed.photos.length === 5
          ? (parsed.photos.map((p, idx) => ({
              ...DEFAULT_BIRTHDAY_CONFIG.photos[idx],
              ...p,
            })) as BirthdayScrapbookConfig['photos'])
          : DEFAULT_BIRTHDAY_CONFIG.photos,
      messages: {
        ...DEFAULT_BIRTHDAY_CONFIG.messages,
        ...(parsed.messages ?? {}),
      },
    };
  } catch {
    return DEFAULT_BIRTHDAY_CONFIG;
  }
}

export function saveScrapbookConfig(config: BirthdayScrapbookConfig): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
  } catch {
    // Ignore storage quota errors if large local data URLs exceed localStorage limit
  }
}

export function clearScrapbookConfig(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
}
