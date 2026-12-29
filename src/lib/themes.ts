import type { ThemeId } from '../shared/types.ts';
import avatarFoxUrl from '../assets/images/avatar_emerald_fox_1798016445346.jpg';
import avatarOwlUrl from '../assets/images/avatar_owl_scholar_1798016445920.jpg';
import avatarFalconUrl from '../assets/images/avatar_falcon_ace_1798016446698.jpg';
import avatarNeonWolfUrl from '../assets/images/avatar_neon_wolf.jpg';
import avatarGoldLionUrl from '../assets/images/avatar_gold_lion.jpg';
import avatarFrostDragonUrl from '../assets/images/avatar_frost_dragon.jpg';
import avatarShadowNinjaUrl from '../assets/images/avatar_shadow_ninja.jpg';
import avatarCyberPandaUrl from '../assets/images/avatar_cyber_panda.jpg';
import avatarCrimsonFoxUrl from '../assets/images/avatar_crimson_fox.jpg';
import avatarSolarEagleUrl from '../assets/images/avatar_solar_eagle.jpg';
import avatarVoidPantherUrl from '../assets/images/avatar_void_panther.jpg';
import avatarRoyalCrownUrl from '../assets/images/avatar_royal_crown.jpg';
import avatarMoonWolfUrl from '../assets/images/avatar_moon_wolf.jpg';
import avatarWsEmblemUrl from '../assets/images/avatar_ws_emblem.jpg';
import avatarGrEmblemUrl from '../assets/images/avatar_gr_emblem.jpg';
import heroBannerUrl from '../assets/images/word_switch_hero_banner_1798016446372.jpg';
import tournamentBannerUrl from '../assets/images/tournament_trophy_banner_1798016448332.jpg';

export interface ThemeDefinition {
  id: ThemeId;
  name: string;
  description: string;
  isLight: boolean;
  unlockLevel: number;
  isRainbow?: boolean;
  vars: {
    bg: string;
    surface: string;
    surface2: string;
    border: string;
    borderSubtle: string;
    text: string;
    muted: string;
    accent: string;
    accentBright: string;
    accentFg: string;
    danger: string;
    warning: string;
  };
}

export const THEMES: ThemeDefinition[] = [
  {
    id: 'classic-neon',
    name: 'Classic Neon Green',
    description: 'Signature obsidian canvas with crisp emerald neon accents.',
    isLight: false,
    unlockLevel: 1,
    vars: {
      bg: '#070A08',
      surface: '#0F1511',
      surface2: '#162019',
      border: 'rgba(74, 222, 128, 0.28)',
      borderSubtle: 'rgba(255, 255, 255, 0.08)',
      text: '#F2F7F3',
      muted: '#94A69A',
      accent: '#22C55E',
      accentBright: '#4ADE80',
      accentFg: '#05210F',
      danger: '#F87171',
      warning: '#FBBF24',
    },
  },
  {
    id: 'cyber-purple',
    name: 'Cyber Purple',
    description: 'Deep charcoal indigo with luminous violet action highlights.',
    isLight: false,
    unlockLevel: 1,
    vars: {
      bg: '#09070F',
      surface: '#120E1D',
      surface2: '#1B152A',
      border: 'rgba(192, 132, 252, 0.28)',
      borderSubtle: 'rgba(255, 255, 255, 0.08)',
      text: '#F5F2FB',
      muted: '#A39AB8',
      accent: '#A855F7',
      accentBright: '#C084FC',
      accentFg: '#160726',
      danger: '#FB7185',
      warning: '#FBBF24',
    },
  },
  {
    id: 'ocean-blue',
    name: 'Ocean Blue',
    description: 'Abyssal navy canvas balanced with crisp azure highlights.',
    isLight: false,
    unlockLevel: 1,
    vars: {
      bg: '#060C14',
      surface: '#0C1624',
      surface2: '#132236',
      border: 'rgba(56, 189, 248, 0.28)',
      borderSubtle: 'rgba(255, 255, 255, 0.08)',
      text: '#F0F6FC',
      muted: '#90A7BE',
      accent: '#0EA5E9',
      accentBright: '#38BDF8',
      accentFg: '#041E2E',
      danger: '#F87171',
      warning: '#FBBF24',
    },
  },
  {
    id: 'sunset-orange',
    name: 'Sunset Orange',
    description: 'Warm dark charcoal paired with bold amber-orange energy.',
    isLight: false,
    unlockLevel: 1,
    vars: {
      bg: '#0D0907',
      surface: '#18120E',
      surface2: '#231A14',
      border: 'rgba(251, 146, 60, 0.28)',
      borderSubtle: 'rgba(255, 255, 255, 0.08)',
      text: '#FAF4EF',
      muted: '#B29F92',
      accent: '#F97316',
      accentBright: '#FB923C',
      accentFg: '#220E02',
      danger: '#F87171',
      warning: '#FDE047',
    },
  },
  {
    id: 'rose-pink',
    name: 'Rose Pink',
    description: 'Matte onyx ground accented with sharp rose highlights.',
    isLight: false,
    unlockLevel: 1,
    vars: {
      bg: '#0C070A',
      surface: '#170E14',
      surface2: '#22151E',
      border: 'rgba(244, 114, 182, 0.28)',
      borderSubtle: 'rgba(255, 255, 255, 0.08)',
      text: '#FAF2F6',
      muted: '#B099A6',
      accent: '#EC4899',
      accentBright: '#F472B6',
      accentFg: '#240515',
      danger: '#FB7185',
      warning: '#FBBF24',
    },
  },
  {
    id: 'arctic-white',
    name: 'Arctic White',
    description: 'Crisp high-contrast daylight canvas with clean cobalt accents.',
    isLight: true,
    unlockLevel: 1,
    vars: {
      bg: '#F4F7FA',
      surface: '#FFFFFF',
      surface2: '#E9EEF4',
      border: 'rgba(29, 78, 216, 0.25)',
      borderSubtle: 'rgba(15, 23, 42, 0.11)',
      text: '#0F172A',
      muted: '#52627A',
      accent: '#1D4ED8',
      accentBright: '#1E40AF',
      accentFg: '#FFFFFF',
      danger: '#DC2626',
      warning: '#B45309',
    },
  },
  {
    id: 'midnight-black',
    name: 'Midnight Black',
    description: 'Ultra-minimal pure dark studio surface with silver-ice focus.',
    isLight: false,
    unlockLevel: 1,
    vars: {
      bg: '#040405',
      surface: '#0C0C0F',
      surface2: '#16161B',
      border: 'rgba(226, 232, 240, 0.28)',
      borderSubtle: 'rgba(255, 255, 255, 0.09)',
      text: '#F8FAFC',
      muted: '#9CA3AF',
      accent: '#E2E8F0',
      accentBright: '#FFFFFF',
      accentFg: '#09090B',
      danger: '#F87171',
      warning: '#FBBF24',
    },
  },
  {
    id: 'emerald-forest',
    name: 'Emerald Forest',
    description: 'Rich pine depth with calm jade and mint typography.',
    isLight: false,
    unlockLevel: 1,
    vars: {
      bg: '#050E0B',
      surface: '#0B1A14',
      surface2: '#11261D',
      border: 'rgba(52, 211, 153, 0.26)',
      borderSubtle: 'rgba(255, 255, 255, 0.08)',
      text: '#EFFAF5',
      muted: '#8DAFA1',
      accent: '#10B981',
      accentBright: '#34D399',
      accentFg: '#032016',
      danger: '#F87171',
      warning: '#FBBF24',
    },
  },
  {
    id: 'golden-royal',
    name: 'Golden Royal',
    description: 'Deep obsidian paired with brushed championship gold.',
    isLight: false,
    unlockLevel: 1,
    vars: {
      bg: '#090806',
      surface: '#14110C',
      surface2: '#1F1B12',
      border: 'rgba(250, 204, 21, 0.28)',
      borderSubtle: 'rgba(255, 255, 255, 0.08)',
      text: '#FAF7F0',
      muted: '#B0A68F',
      accent: '#EAB308',
      accentBright: '#FACC15',
      accentFg: '#1F1701',
      danger: '#F87171',
      warning: '#FB923C',
    },
  },
  {
    id: 'cyber-rainbow',
    name: 'Cyber Rainbow',
    description: 'Balanced dark arena with prismatic header and tile spectrum.',
    isLight: false,
    unlockLevel: 1,
    isRainbow: true,
    vars: {
      bg: '#07080D',
      surface: '#10121B',
      surface2: '#181C29',
      border: 'rgba(56, 189, 248, 0.32)',
      borderSubtle: 'rgba(255, 255, 255, 0.09)',
      text: '#F5F7FC',
      muted: '#9AA3B8',
      accent: '#38BDF8',
      accentBright: '#4ADE80',
      accentFg: '#06131D',
      danger: '#FB7185',
      warning: '#FBBF24',
    },
  },
];

export function getTheme(id: ThemeId): ThemeDefinition {
  return THEMES.find((t) => t.id === id) || THEMES[0];
}

export function applyThemeToDom(themeId: ThemeId) {
  const theme = getTheme(themeId);
  const root = document.documentElement;
  if (theme.isLight) {
    root.classList.remove('dark');
  } else {
    root.classList.add('dark');
  }
  root.style.colorScheme = theme.isLight ? 'light' : 'dark';
  root.style.backgroundColor = theme.vars.bg;
  root.style.setProperty('--ws-bg', theme.vars.bg);
  root.style.setProperty('--ws-surface', theme.vars.surface);
  root.style.setProperty('--ws-surface-2', theme.vars.surface2);
  root.style.setProperty('--ws-border', theme.vars.border);
  root.style.setProperty('--ws-border-subtle', theme.vars.borderSubtle);
  root.style.setProperty('--ws-text', theme.vars.text);
  root.style.setProperty('--ws-muted', theme.vars.muted);
  root.style.setProperty('--ws-accent', theme.vars.accent);
  root.style.setProperty('--ws-accent-bright', theme.vars.accentBright);
  root.style.setProperty('--ws-accent-fg', theme.vars.accentFg);
  root.style.setProperty('--ws-danger', theme.vars.danger);
  root.style.setProperty('--ws-warning', theme.vars.warning);

  if (document.body) {
    document.body.style.backgroundColor = theme.vars.bg;
    document.body.style.color = theme.vars.text;
  }
  const themeColorMeta = document.querySelector('meta[name="theme-color"]');
  if (themeColorMeta) {
    themeColorMeta.setAttribute('content', theme.vars.bg);
  }
}

export const GENERATED_ASSETS = {
  heroBanner: heroBannerUrl,
  tournamentBanner: tournamentBannerUrl,
  avatarFox: avatarFoxUrl,
  avatarOwl: avatarOwlUrl,
  avatarFalcon: avatarFalconUrl,
};

export type AvatarTierId = 'starter' | 'challenger' | 'veteran' | 'legend' | 'grandmaster';

export interface AvatarTierMeta {
  id: AvatarTierId;
  label: string;
  minXp: number;
  description: string;
}

export const AVATAR_TIERS: AvatarTierMeta[] = [
  { id: 'starter', label: 'Starter', minXp: 0, description: 'Unlocked for all players' },
  { id: 'challenger', label: 'Challenger', minXp: 1000, description: 'Unlock at 1,000 XP' },
  { id: 'veteran', label: 'Veteran', minXp: 2000, description: 'Unlock at 2,000 XP' },
  { id: 'legend', label: 'Legend', minXp: 3500, description: 'Unlock at 3,500 XP' },
  { id: 'grandmaster', label: 'Grandmaster', minXp: 5000, description: 'Unlock at 5,000 XP' },
];

export interface AvatarOption {
  id: string;
  label: string;
  image?: string;
  bg?: string;
  text?: string;
  initials?: string;
  minXp: number;
  tier: AvatarTierId;
  hasOwnRing?: boolean;
}

export const AVATAR_OPTIONS: AvatarOption[] = [
  // Starter (0 XP — original 8 avatars preserved)
  { id: 'emerald-fox', label: 'Emerald Fox', image: GENERATED_ASSETS.avatarFox, minXp: 0, tier: 'starter' },
  { id: 'owl-scholar', label: 'Owl Scholar', image: GENERATED_ASSETS.avatarOwl, minXp: 0, tier: 'starter' },
  { id: 'falcon-ace', label: 'Falcon Ace', image: GENERATED_ASSETS.avatarFalcon, minXp: 0, tier: 'starter' },
  { id: 'obsidian-w', label: 'Obsidian W', bg: '#132018', text: '#4ADE80', initials: 'WS', minXp: 0, tier: 'starter' },
  { id: 'amber-crown', label: 'Royal Gold', bg: '#211B09', text: '#FACC15', initials: 'GR', minXp: 0, tier: 'starter' },
  { id: 'azure-wave', label: 'Ocean Crest', bg: '#0B1E30', text: '#38BDF8', initials: 'OB', minXp: 0, tier: 'starter' },
  { id: 'violet-spark', label: 'Cyber Crest', bg: '#1B112B', text: '#C084FC', initials: 'CP', minXp: 0, tier: 'starter' },
  { id: 'rose-mark', label: 'Rose Mark', bg: '#260F1C', text: '#F472B6', initials: 'RP', minXp: 0, tier: 'starter' },

  // Challenger (1,000 XP)
  { id: 'neon-wolf', label: 'Neon Wolf', image: avatarNeonWolfUrl, minXp: 1000, tier: 'challenger', hasOwnRing: true },
  { id: 'crimson-fox', label: 'Crimson Fox', image: avatarCrimsonFoxUrl, minXp: 1000, tier: 'challenger', hasOwnRing: true },
  { id: 'moon-wolf', label: 'Moon Wolf', image: avatarMoonWolfUrl, minXp: 1000, tier: 'challenger', hasOwnRing: true },
  { id: 'cyber-panda', label: 'Cyber Panda', image: avatarCyberPandaUrl, minXp: 1000, tier: 'challenger', hasOwnRing: true },

  // Veteran (2,000 XP)
  { id: 'ws-emblem', label: 'WS Emblem', image: avatarWsEmblemUrl, minXp: 2000, tier: 'veteran', hasOwnRing: true },
  { id: 'solar-eagle', label: 'Solar Eagle', image: avatarSolarEagleUrl, minXp: 2000, tier: 'veteran', hasOwnRing: true },
  { id: 'void-panther', label: 'Void Panther', image: avatarVoidPantherUrl, minXp: 2000, tier: 'veteran', hasOwnRing: true },
  { id: 'shadow-ninja', label: 'Shadow Ninja', image: avatarShadowNinjaUrl, minXp: 2000, tier: 'veteran', hasOwnRing: true },

  // Legend (3,500 XP)
  { id: 'frost-dragon', label: 'Frost Dragon', image: avatarFrostDragonUrl, minXp: 3500, tier: 'legend', hasOwnRing: true },
  { id: 'royal-crown', label: 'Golden Crown', image: avatarRoyalCrownUrl, minXp: 3500, tier: 'legend', hasOwnRing: true },

  // Grandmaster (5,000 XP)
  { id: 'gold-lion', label: 'Royal Lion', image: avatarGoldLionUrl, minXp: 5000, tier: 'grandmaster', hasOwnRing: true },
  { id: 'gr-emblem', label: 'GR Champion', image: avatarGrEmblemUrl, minXp: 5000, tier: 'grandmaster', hasOwnRing: true },
];

export function getAvatarOption(avatarId: string): AvatarOption {
  return AVATAR_OPTIONS.find((a) => a.id === avatarId) || AVATAR_OPTIONS[0];
}

export function isAvatarUnlocked(avatarId: string, xp: number): boolean {
  const opt = getAvatarOption(avatarId);
  return (xp || 0) >= opt.minXp;
}

export function getNextAvatarTier(xp: number): AvatarTierMeta | null {
  const safeXp = Math.max(0, xp || 0);
  return AVATAR_TIERS.find((t) => safeXp < t.minXp) || null;
}
