export type EmotionId = 'happy' | 'excited' | 'tired' | 'overthinking' | 'hug';

export interface MemoryPhoto {
  id: string;
  title: string;
  date: string;
  caption: string;
  backNote?: string;
  hasSecret?: boolean;
  monthIndex?: number; // 0-11
  artPreset: string;
  imageUrl?: string; // data URL or uploaded IndexedDB URL
  objectPosition?: string;
  category?: 'funny' | 'beautiful' | 'message';
  rotation?: number;
  styleVariant?: 'polaroid' | 'hanging' | 'taped' | 'torn';
}

export interface MonthlyMemory {
  month: string;
  shortMonth: string;
  dateLabel: string;
  title: string;
  memory: string;
  handwrittenNote: string;
  caption: string;
  themeStyle:
    | 'winter'
    | 'roses'
    | 'pressed'
    | 'sunlit'
    | 'postcard'
    | 'summer'
    | 'rainy'
    | 'polaroid'
    | 'autumn'
    | 'festive'
    | 'letters'
    | 'moonlight';
  starX: number; // percentage 0-100 on constellation map
  starY: number; // percentage 0-100 on constellation map
  photoId: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  hint: string;
  correctReaction: string;
  wrongReaction: string;
}

export interface OpenWhenLetter {
  id: string;
  label: string;
  stationery: 'ivory' | 'dusty-pink' | 'burgundy' | 'faded-blue';
  body: string;
  motif: 'rain' | 'moon' | 'compass' | 'star' | 'sun' | 'olive' | 'lantern';
  voiceNoteId?: string;
}

export interface ScratchReward {
  id: string;
  title: string;
  subtitle: string;
  code: string;
}

export interface BucketItem {
  id: string;
  text: string;
  checked: boolean;
  planned: boolean;
  custom?: boolean;
}

export interface DiaryPage {
  id: string;
  heading: string;
  text: string;
}

export interface VoiceNoteItem {
  id: string;
  label: string;
  chapter?: number;
  mediaKey?: string;
  src?: string;
}

export interface VideoClipItem {
  id: string;
  title: string;
  category: 'funny' | 'beautiful' | 'message';
  caption: string;
  mediaKey?: string;
  src?: string;
}

export interface CollectibleStarDef {
  id: number; // 1..12
  month: string;
  sourceChapter: number;
  hint: string;
  message: string;
  // Heart constellation normalized coordinates (0-100)
  heartX: number;
  heartY: number;
}

export interface HiddenDiscoveryDef {
  id: string;
  index: number; // 1..12
  title: string;
  chapterHint: string;
  message: string;
}

export interface NewYearConfig {
  recipientName: string;
  senderName: string;
  secretWord: string;
  passwordHint: string;
  meaningfulDate: string;
  meaningfulDateNote: string;
  targetDate: string;
  introLines: string[];
  photos: MemoryPhoto[];
  monthlyMemories: MonthlyMemory[];
  quizQuestions: QuizQuestion[];
  appreciationNotes: string[];
  letters: OpenWhenLetter[];
  extraSecretLetter: string;
  diaryPages: DiaryPage[];
  scratchRewards: ScratchReward[];
  bucketList: BucketItem[];
  voiceNotes: VoiceNoteItem[];
  videos: VideoClipItem[];
  musicSource: string;
  musicMediaKey?: string;
  puzzlePhotoId: string;
  finalePhotoId: string;
  senderFutureLetter: string;
  finalLetter: string;
  enableAnimations: boolean;
  enableSound: boolean;
}

export interface UserProgress {
  unlocked: boolean;
  currentChapter: number;
  highestChapter: number;
  completedChapters: number[];
  selectedEmotion: EmotionId | null;
  collectedStars: number[]; // 1..12
  discoveredSecrets: string[]; // HiddenDiscoveryDef.id
  exploredConstellationMonths: number[];
  favoritePhotoIds: string[];
  openedNotes: number[]; // 0..26
  favoriteNoteIndices: number[];
  scratchedCards: string[];
  openedEnvelopes: string[];
  bookmarkedEnvelopes: string[];
  quizAnswers: Record<string, number>;
  memoryMatchCompleted: boolean;
  puzzleCompleted: boolean;
  fallingStarsCollected: number;
  bucketList: BucketItem[];
  releasedWish: string;
  wishSaved: boolean;
  futureLetterText: string;
  futureLetterSealed: boolean;
  futureLetterPrompts: Record<string, string>;
  soundPreference: 'unset' | 'on' | 'quiet';
}

export interface ChapterMeta {
  number: number;
  title: string;
  shortTitle: string;
  phase: 1 | 2 | 3 | 4 | 5;
}
