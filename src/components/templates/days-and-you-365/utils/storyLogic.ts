import type { EmotionId, QuizQuestion } from '../types/story';
import { TOTAL_CHAPTERS } from '../data/defaultConfig';

export interface CountdownState {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  totalMs: number;
  isComplete: boolean;
}

export function formatChapterLabel(chapterNum: number, total = TOTAL_CHAPTERS): string {
  const clamped = Math.max(1, Math.min(total, Math.round(chapterNum)));
  const padded = String(clamped).padStart(2, '0');
  const totalPadded = String(total).padStart(2, '0');
  return `Chapter ${padded} of ${totalPadded}`;
}

export function getChapterThemePhase(chapterNum: number, isSunrise = false): string {
  if (chapterNum === TOTAL_CHAPTERS && isSunrise) return 'theme-sunrise';
  if (chapterNum <= 2) return 'theme-phase-1';
  if (chapterNum <= 4) return 'theme-phase-2';
  if (chapterNum <= 6) return 'theme-phase-3';
  if (chapterNum === 7) return 'theme-phase-4';
  return 'theme-phase-5';
}

export function validateSecretWord(input: string, secretWord: string): boolean {
  const normalizedTarget = secretWord.trim().toLowerCase();
  const normalizedInput = input.trim().toLowerCase();
  if (!normalizedTarget) {
    return normalizedInput.length > 0;
  }
  return normalizedInput === normalizedTarget;
}

export function computeCountdown(targetIso: string, nowMs: number = Date.now()): CountdownState {
  const targetMs = Date.parse(targetIso);
  if (Number.isNaN(targetMs)) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, totalMs: 0, isComplete: true };
  }
  const diff = targetMs - nowMs;
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, totalMs: 0, isComplete: true };
  }
  const totalSec = Math.floor(diff / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  return { days, hours, minutes, seconds, totalMs: diff, isComplete: false };
}

export function checkPuzzleSolved(order: number[]): boolean {
  if (order.length !== 9) return false;
  for (let i = 0; i < 9; i++) {
    if (order[i] !== i) return false;
  }
  return true;
}

export function swapPuzzleTiles(order: number[], idxA: number, idxB: number): number[] {
  if (idxA === idxB || idxA < 0 || idxB < 0 || idxA >= order.length || idxB >= order.length) {
    return [...order];
  }
  const next = [...order];
  const temp = next[idxA];
  next[idxA] = next[idxB];
  next[idxB] = temp;
  return next;
}

export function createShuffledPuzzle(seed = 2027): number[] {
  const arr = [0, 1, 2, 3, 4, 5, 6, 7, 8];
  let s = seed;
  const nextRand = () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(nextRand() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  if (checkPuzzleSolved(arr)) {
    [arr[0], arr[8]] = [arr[8], arr[0]];
  }
  return arr;
}

export function evaluateQuizAnswer(
  question: QuizQuestion,
  selectedIndex: number
): { isCorrect: boolean; reaction: string } {
  const isCorrect = selectedIndex === question.correctIndex;
  return {
    isCorrect,
    reaction: isCorrect ? question.correctReaction : question.wrongReaction,
  };
}

export function countQuizScore(
  questions: QuizQuestion[],
  answers: Record<string, number>
): { answered: number; correct: number; total: number } {
  let answered = 0;
  let correct = 0;
  for (const q of questions) {
    if (typeof answers[q.id] === 'number') {
      answered++;
      if (answers[q.id] === q.correctIndex) {
        correct++;
      }
    }
  }
  return { answered, correct, total: questions.length };
}

export function interpolateTemplate(
  text: string,
  recipientName: string,
  senderName: string
): string {
  return text
    .replaceAll('{recipientName}', recipientName)
    .replaceAll('[Recipient Name]', recipientName)
    .replaceAll('[Name]', recipientName)
    .replaceAll('{senderName}', senderName)
    .replaceAll('[Sender Name]', senderName);
}

export function buildPersonalizedFinalAdditions(params: {
  emotion: EmotionId | null;
  favoritePhotoTitle?: string | null;
  releasedWish?: string | null;
}): string[] {
  const lines: string[] = [];

  if (params.emotion) {
    const emotionNotes: Record<EmotionId, string> = {
      happy:
        'Earlier tonight you told me your heart felt happy — I hope every little lantern and word here made that smile bloom even brighter.',
      excited:
        'You stepped inside feeling excited — I hope this little sky felt like the sweetest surprise you could open before midnight.',
      tired:
        'Earlier you mentioned feeling a little tired — I hope these slow, candlelit pages felt like resting your head somewhere safe.',
      overthinking:
        'You arrived with a busy, overthinking mind — I hope tonight quieted the noise and reminded you that you never have to figure everything out alone.',
      hug:
        'Earlier you whispered that you needed a hug — consider every golden star on this page another long, warm embrace saved only for you.',
    };
    lines.push(emotionNotes[params.emotion]);
  }

  if (params.favoritePhotoTitle && params.favoritePhotoTitle.trim()) {
    lines.push(
      `I noticed you saved "${params.favoritePhotoTitle.trim()}" in our photo scrapbook — I will keep that memory glowing right beside you.`
    );
  }

  if (params.releasedWish && params.releasedWish.trim()) {
    lines.push(
      `And that wish you sent drifting over the lake — "${params.releasedWish.trim()}" — I am silently wishing for it right alongside you.`
    );
  }

  return lines;
}

export function generateIcsReminder(params: {
  recipientName: string;
  senderName: string;
}): string {
  const safeRecipient = params.recipientName.replace(/[\r\n]/g, ' ');
  const safeSender = params.senderName.replace(/[\r\n]/g, ' ');
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//365 Days & You//Time Capsule 2027//EN',
    'BEGIN:VEVENT',
    'UID:365-days-time-capsule-2027@local',
    'DTSTAMP:20261231T183000Z',
    'DTSTART:20271231T183000Z',
    'DTEND:20271231T193000Z',
    `SUMMARY:Revisit 365 Days & You — New Year Keepsake`,
    `DESCRIPTION:A midnight keepsake created for ${safeRecipient} (from ${safeSender}).`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}

export function reorderList<T>(items: T[], fromIndex: number, toIndex: number): T[] {
  if (
    fromIndex === toIndex ||
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= items.length ||
    toIndex >= items.length
  ) {
    return [...items];
  }
  const copy = [...items];
  const [moved] = copy.splice(fromIndex, 1);
  copy.splice(toIndex, 0, moved);
  return copy;
}
