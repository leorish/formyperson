import type { GiftTheme } from './templateRegistry';

export interface CuratedGiftTheme {
  id: string;
  name: string;
  vibe: string;
  swatch: string;
  theme: GiftTheme;
}

/**
 * 10 curated recipient gift aesthetics.
 * Selecting one updates the project's saved `theme` object without touching
 * the creator's platform theme or any previously published gift.
 */
export const CURATED_GIFT_THEMES: CuratedGiftTheme[] = [
  {
    id: 'vanilla-letters',
    name: 'Vanilla Letters',
    vibe: 'Warm ivory & minimal stationery',
    swatch: '#FAF8F5',
    theme: {
      accentColor: '#C93E51',
      paperColor: '#FAF8F5',
      inkColor: '#252322',
      headingFont: 'serif',
      animationStyle: 'gentle',
    },
  },
  {
    id: 'strawberry-milk',
    name: 'Strawberry Milk',
    vibe: 'Blush pink & cherry notes',
    swatch: '#F8E2E6',
    theme: {
      accentColor: '#C73A54',
      paperColor: '#FDF1F4',
      inkColor: '#352227',
      headingFont: 'serif',
      animationStyle: 'playful',
    },
  },
  {
    id: 'matcha-memories',
    name: 'Matcha Memories',
    vibe: 'Soft sage & cozy paper',
    swatch: '#DFEAD9',
    theme: {
      accentColor: '#4E6F44',
      paperColor: '#F3F7F0',
      inkColor: '#232B21',
      headingFont: 'serif',
      animationStyle: 'gentle',
    },
  },
  {
    id: 'digital-scrapbook',
    name: 'Digital Scrapbook',
    vibe: 'Polaroids, tape & candid notes',
    swatch: '#F9DFCF',
    theme: {
      accentColor: '#B84A39',
      paperColor: '#F8F2EA',
      inkColor: '#2B2420',
      headingFont: 'hand',
      animationStyle: 'playful',
    },
  },
  {
    id: 'vintage-film',
    name: 'Vintage Film',
    vibe: '35mm warmth & analog grain',
    swatch: '#EFE6D5',
    theme: {
      accentColor: '#883F52',
      paperColor: '#F4ECDD',
      inkColor: '#2E2620',
      headingFont: 'serif',
      animationStyle: 'gentle',
    },
  },
  {
    id: 'midnight-chrome',
    name: 'Midnight Chrome',
    vibe: 'Dark ink, silver & cherry',
    swatch: '#121216',
    theme: {
      accentColor: '#FF5365',
      paperColor: '#08080B',
      inkColor: '#FAFAFA',
      headingFont: 'serif',
      animationStyle: 'minimal',
    },
  },
  {
    id: 'blue-hour',
    name: 'Blue Hour',
    vibe: 'Powder blue & evening skies',
    swatch: '#DDEAF6',
    theme: {
      accentColor: '#3C5E8C',
      paperColor: '#F1F6FB',
      inkColor: '#202733',
      headingFont: 'serif',
      animationStyle: 'gentle',
    },
  },
  {
    id: 'buttercup',
    name: 'Buttercup',
    vibe: 'Butter yellow & birthday joy',
    swatch: '#F8E9AE',
    theme: {
      accentColor: '#B85A26',
      paperColor: '#FDF8E7',
      inkColor: '#2F271B',
      headingFont: 'hand',
      animationStyle: 'playful',
    },
  },
  {
    id: 'little-universe',
    name: 'Our Little Universe',
    vibe: 'Lavender twilight & milestones',
    swatch: '#E9E1F5',
    theme: {
      accentColor: '#6D4F94',
      paperColor: '#F5F1FA',
      inkColor: '#272130',
      headingFont: 'serif',
      animationStyle: 'gentle',
    },
  },
  {
    id: 'bestie-energy',
    name: 'Bestie Energy',
    vibe: 'Bright peach & playful lore',
    swatch: '#FBDAC8',
    theme: {
      accentColor: '#C94458',
      paperColor: '#FFF5EE',
      inkColor: '#2C2220',
      headingFont: 'hand',
      animationStyle: 'playful',
    },
  },
];
