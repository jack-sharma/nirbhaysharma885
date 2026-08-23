export type ThemeCategory = 'free' | 'premium' | '3d_multicolor' | '3d_premium';

export interface AppThemeProfile {
  id: string;
  name: string;
  subtitle: string;
  category: ThemeCategory;
  isLocked?: boolean;
  lockedBadge?: string;
  is3D?: boolean;
  previewColor: string; // Hex color for palette swatch
  tags?: string[];

  // 1. Background Canvas & Atmosphere
  bgGradient: string;
  bgOrb1: string;
  bgOrb2: string;
  cardBg: string;
  cardBorder: string;
  ambient3DClass?: string;

  // 2. Settings Logo / Icon
  settingsBtnBg: string;
  settingsBtnBorder: string;
  settingsIconColor: string;
  settingsHoverBg: string;

  // 3. Smile / Face Icon & Character
  faceOrbGradient: string;
  faceCheekColor: string;
  faceMouthBorder: string;
  faceMouthBg: string;
  faceSparkleColor: string;
  faceAccessoryColor: string;

  // 4. Buttons (Call, Action, End Call)
  callBtnGradient: string;
  callBtnShadow: string;
  callBtnBorder: string;
  endBtnGradient: string;
  endBtnShadow: string;
  actionBtnGradient: string;
  actionBtnShadow: string;

  // 5. Header, Accents & Text
  headerTextColor: string;
  accentTextColor: string;
  statusDotColor: string;
  badgeBg: string;
}

export const ADMIN_EMAILS = [
  'nirbhaysharma885@gmail.com',
  'program.pc.jack@gmail.com'
];
export const ADMIN_EMAIL = 'nirbhaysharma885@gmail.com';
export const TELEGRAM_ADMIN_HANDLE = 'nirbhayadmin';
export const TELEGRAM_SUPPORT_URL = 'https://t.me/nirbhayadmin';

export const APP_THEMES: AppThemeProfile[] = [
  // =========================================================================
  // 1. FREE THEMES (10 THEMES)
  // =========================================================================
  {
    id: 'rose_velvet',
    name: 'Rose Velvet',
    subtitle: 'Classic soft pink, rose blush & comforting warmth',
    category: 'free',
    previewColor: '#F43F5E',
    tags: ['Classic', 'Pink', 'Warm'],
    bgGradient: 'from-pink-50 via-rose-50/40 to-pink-100/60',
    bgOrb1: 'bg-pink-300/30',
    bgOrb2: 'bg-rose-200/25',
    cardBg: 'bg-white/85 backdrop-blur-md',
    cardBorder: 'border-pink-200 shadow-sm',
    settingsBtnBg: 'bg-pink-50',
    settingsBtnBorder: 'border-pink-200',
    settingsIconColor: 'text-pink-600',
    settingsHoverBg: 'hover:bg-pink-100',
    faceOrbGradient: 'bg-gradient-to-tr from-pink-300 via-rose-200 to-amber-100',
    faceCheekColor: 'bg-pink-400/40',
    faceMouthBorder: '#F43F5E',
    faceMouthBg: '#F43F5E',
    faceSparkleColor: 'text-pink-400',
    faceAccessoryColor: 'text-pink-500',
    callBtnGradient: 'from-emerald-400 via-teal-400 to-emerald-500',
    callBtnShadow: 'shadow-[0_12px_24px_rgba(16,185,129,0.35)]',
    callBtnBorder: 'border-emerald-200',
    endBtnGradient: 'from-rose-500 to-red-600',
    endBtnShadow: 'shadow-[0_12px_24px_rgba(244,63,94,0.35)]',
    actionBtnGradient: 'from-pink-500 to-rose-500',
    actionBtnShadow: 'shadow-pink-500/30',
    headerTextColor: 'text-pink-700',
    accentTextColor: 'text-pink-600',
    statusDotColor: 'bg-pink-400',
    badgeBg: 'bg-pink-50 text-pink-700 border-pink-200'
  },
  {
    id: 'rosy_gold',
    name: 'Rosy Gold',
    subtitle: 'Champagne gold shimmer, rose bronze & luxury elegance',
    category: 'free',
    previewColor: '#FB7185',
    tags: ['Luxury', 'Rose Gold', 'Warm'],
    bgGradient: 'from-rose-50 via-amber-50/50 to-orange-50/40',
    bgOrb1: 'bg-rose-300/30',
    bgOrb2: 'bg-amber-300/25',
    cardBg: 'bg-white/85 backdrop-blur-md',
    cardBorder: 'border-rose-200 shadow-sm',
    settingsBtnBg: 'bg-rose-50',
    settingsBtnBorder: 'border-rose-200',
    settingsIconColor: 'text-rose-600',
    settingsHoverBg: 'hover:bg-rose-100',
    faceOrbGradient: 'bg-gradient-to-tr from-rose-300 via-amber-200 to-pink-100',
    faceCheekColor: 'bg-rose-400/40',
    faceMouthBorder: '#E11D48',
    faceMouthBg: '#E11D48',
    faceSparkleColor: 'text-amber-400',
    faceAccessoryColor: 'text-rose-500',
    callBtnGradient: 'from-emerald-400 to-teal-500',
    callBtnShadow: 'shadow-[0_12px_24px_rgba(16,185,129,0.35)]',
    callBtnBorder: 'border-emerald-200',
    endBtnGradient: 'from-rose-500 to-red-600',
    endBtnShadow: 'shadow-[0_12px_24px_rgba(244,63,94,0.35)]',
    actionBtnGradient: 'from-rose-500 to-amber-500',
    actionBtnShadow: 'shadow-rose-500/30',
    headerTextColor: 'text-rose-800',
    accentTextColor: 'text-rose-600',
    statusDotColor: 'bg-rose-400',
    badgeBg: 'bg-rose-50 text-rose-700 border-rose-200'
  },
  {
    id: 'neon_laser',
    name: 'Neon Laser',
    subtitle: 'High-voltage neon cyan, electro violet & laser glow',
    category: 'free',
    previewColor: '#06B6D4',
    tags: ['Cyber', 'Neon', 'Electric'],
    bgGradient: 'from-slate-950 via-cyan-950/60 to-slate-900',
    bgOrb1: 'bg-cyan-500/30',
    bgOrb2: 'bg-violet-500/25',
    cardBg: 'bg-slate-900/85 backdrop-blur-md',
    cardBorder: 'border-cyan-500/40 shadow-[0_0_15px_rgba(6,182,212,0.2)]',
    settingsBtnBg: 'bg-cyan-950/80',
    settingsBtnBorder: 'border-cyan-500/40',
    settingsIconColor: 'text-cyan-300',
    settingsHoverBg: 'hover:bg-cyan-900/50',
    faceOrbGradient: 'bg-gradient-to-tr from-cyan-400 via-sky-300 to-emerald-200',
    faceCheekColor: 'bg-cyan-400/40',
    faceMouthBorder: '#06B6D4',
    faceMouthBg: '#06B6D4',
    faceSparkleColor: 'text-cyan-300',
    faceAccessoryColor: 'text-cyan-400',
    callBtnGradient: 'from-cyan-400 to-emerald-400',
    callBtnShadow: 'shadow-[0_12px_25px_rgba(6,182,212,0.4)]',
    callBtnBorder: 'border-cyan-200',
    endBtnGradient: 'from-rose-600 to-red-700',
    endBtnShadow: 'shadow-[0_12px_25px_rgba(225,29,72,0.4)]',
    actionBtnGradient: 'from-cyan-500 to-blue-600',
    actionBtnShadow: 'shadow-cyan-500/30',
    headerTextColor: 'text-cyan-300',
    accentTextColor: 'text-cyan-400',
    statusDotColor: 'bg-cyan-400',
    badgeBg: 'bg-cyan-950 text-cyan-200 border-cyan-500/40'
  },
  {
    id: 'holographic_aurora',
    name: 'Holographic Aurora',
    subtitle: 'Polar green northern lights, violet sky & cosmic sheen',
    category: 'free',
    previewColor: '#10B981',
    tags: ['Aurora', 'Polar', 'Glow'],
    bgGradient: 'from-slate-950 via-emerald-950/50 to-teal-950',
    bgOrb1: 'bg-emerald-500/25',
    bgOrb2: 'bg-teal-400/20',
    cardBg: 'bg-slate-900/85 backdrop-blur-md',
    cardBorder: 'border-emerald-500/30 shadow-[0_0_15px_rgba(16,185,129,0.2)]',
    settingsBtnBg: 'bg-emerald-950/70',
    settingsBtnBorder: 'border-emerald-500/40',
    settingsIconColor: 'text-emerald-300',
    settingsHoverBg: 'hover:bg-emerald-900/50',
    faceOrbGradient: 'bg-gradient-to-tr from-emerald-400 via-teal-300 to-cyan-200',
    faceCheekColor: 'bg-emerald-400/35',
    faceMouthBorder: '#10B981',
    faceMouthBg: '#10B981',
    faceSparkleColor: 'text-emerald-300',
    faceAccessoryColor: 'text-teal-400',
    callBtnGradient: 'from-emerald-400 to-teal-500',
    callBtnShadow: 'shadow-[0_12px_25px_rgba(16,185,129,0.4)]',
    callBtnBorder: 'border-emerald-200',
    endBtnGradient: 'from-rose-600 to-red-700',
    endBtnShadow: 'shadow-[0_12px_25px_rgba(225,29,72,0.4)]',
    actionBtnGradient: 'from-emerald-500 to-teal-600',
    actionBtnShadow: 'shadow-emerald-500/30',
    headerTextColor: 'text-emerald-300',
    accentTextColor: 'text-emerald-400',
    statusDotColor: 'bg-emerald-400',
    badgeBg: 'bg-emerald-950 text-emerald-200 border-emerald-500/40'
  },
  {
    id: 'midnight',
    name: 'Midnight',
    subtitle: 'Deep obsidian night, starry silver stars & dark aesthetic',
    category: 'free',
    previewColor: '#6366F1',
    tags: ['Night', 'Obsidian', 'Dark'],
    bgGradient: 'from-slate-950 via-indigo-950/50 to-neutral-950',
    bgOrb1: 'bg-indigo-600/20',
    bgOrb2: 'bg-purple-600/15',
    cardBg: 'bg-slate-900/90 backdrop-blur-md',
    cardBorder: 'border-slate-800 shadow-sm',
    settingsBtnBg: 'bg-slate-800',
    settingsBtnBorder: 'border-slate-700',
    settingsIconColor: 'text-indigo-400',
    settingsHoverBg: 'hover:bg-slate-700',
    faceOrbGradient: 'bg-gradient-to-tr from-indigo-400 via-purple-300 to-slate-200',
    faceCheekColor: 'bg-indigo-400/30',
    faceMouthBorder: '#6366F1',
    faceMouthBg: '#6366F1',
    faceSparkleColor: 'text-indigo-300',
    faceAccessoryColor: 'text-indigo-400',
    callBtnGradient: 'from-emerald-500 to-teal-600',
    callBtnShadow: 'shadow-[0_12px_25px_rgba(16,185,129,0.35)]',
    callBtnBorder: 'border-emerald-300',
    endBtnGradient: 'from-rose-600 to-red-700',
    endBtnShadow: 'shadow-[0_12px_25px_rgba(225,29,72,0.35)]',
    actionBtnGradient: 'from-indigo-600 to-purple-600',
    actionBtnShadow: 'shadow-indigo-500/30',
    headerTextColor: 'text-indigo-300',
    accentTextColor: 'text-indigo-400',
    statusDotColor: 'bg-indigo-400',
    badgeBg: 'bg-slate-800 text-indigo-300 border-slate-700'
  },
  {
    id: 'deep_royal',
    name: 'Deep Royal',
    subtitle: 'Regal amethyst purple, violet luster & imperial glow',
    category: 'free',
    previewColor: '#8B5CF6',
    tags: ['Royal', 'Amethyst', 'Purple'],
    bgGradient: 'from-purple-950 via-slate-950 to-violet-950',
    bgOrb1: 'bg-purple-600/25',
    bgOrb2: 'bg-fuchsia-600/20',
    cardBg: 'bg-slate-900/85 backdrop-blur-md',
    cardBorder: 'border-purple-500/30 shadow-sm',
    settingsBtnBg: 'bg-purple-950/70',
    settingsBtnBorder: 'border-purple-500/40',
    settingsIconColor: 'text-purple-300',
    settingsHoverBg: 'hover:bg-purple-900/50',
    faceOrbGradient: 'bg-gradient-to-tr from-purple-400 via-violet-300 to-pink-200',
    faceCheekColor: 'bg-purple-400/35',
    faceMouthBorder: '#8B5CF6',
    faceMouthBg: '#8B5CF6',
    faceSparkleColor: 'text-fuchsia-300',
    faceAccessoryColor: 'text-purple-400',
    callBtnGradient: 'from-emerald-400 to-teal-500',
    callBtnShadow: 'shadow-[0_12px_25px_rgba(16,185,129,0.4)]',
    callBtnBorder: 'border-emerald-200',
    endBtnGradient: 'from-rose-600 to-red-700',
    endBtnShadow: 'shadow-[0_12px_25px_rgba(225,29,72,0.4)]',
    actionBtnGradient: 'from-purple-600 to-violet-600',
    actionBtnShadow: 'shadow-purple-500/30',
    headerTextColor: 'text-purple-300',
    accentTextColor: 'text-purple-400',
    statusDotColor: 'bg-purple-400',
    badgeBg: 'bg-purple-950 text-purple-200 border-purple-500/40'
  },
  {
    id: 'solar_flare',
    name: 'Solar Flare',
    subtitle: 'Radiant orange fire, warm amber glow & solar heat',
    category: 'free',
    previewColor: '#F97316',
    tags: ['Fire', 'Orange', 'Energetic'],
    bgGradient: 'from-orange-950/80 via-amber-950/60 to-neutral-950',
    bgOrb1: 'bg-orange-500/30',
    bgOrb2: 'bg-amber-500/25',
    cardBg: 'bg-neutral-900/85 backdrop-blur-md',
    cardBorder: 'border-orange-500/30 shadow-sm',
    settingsBtnBg: 'bg-orange-950/70',
    settingsBtnBorder: 'border-orange-500/40',
    settingsIconColor: 'text-orange-300',
    settingsHoverBg: 'hover:bg-orange-900/50',
    faceOrbGradient: 'bg-gradient-to-tr from-orange-400 via-amber-300 to-yellow-200',
    faceCheekColor: 'bg-orange-400/40',
    faceMouthBorder: '#F97316',
    faceMouthBg: '#F97316',
    faceSparkleColor: 'text-yellow-300',
    faceAccessoryColor: 'text-orange-400',
    callBtnGradient: 'from-emerald-400 to-teal-500',
    callBtnShadow: 'shadow-[0_12px_25px_rgba(16,185,129,0.4)]',
    callBtnBorder: 'border-emerald-200',
    endBtnGradient: 'from-rose-600 to-red-700',
    endBtnShadow: 'shadow-[0_12px_25px_rgba(225,29,72,0.4)]',
    actionBtnGradient: 'from-orange-500 to-amber-600',
    actionBtnShadow: 'shadow-orange-500/30',
    headerTextColor: 'text-orange-300',
    accentTextColor: 'text-orange-400',
    statusDotColor: 'bg-orange-400',
    badgeBg: 'bg-orange-950 text-orange-200 border-orange-500/40'
  },
  {
    id: 'calm_azure',
    name: 'Calm Azure',
    subtitle: 'Serene blue waters, sky peace & refreshing tranquility',
    category: 'free',
    previewColor: '#0284C7',
    tags: ['Calm', 'Blue', 'Water'],
    bgGradient: 'from-sky-50 via-blue-50/50 to-indigo-50/40',
    bgOrb1: 'bg-sky-300/30',
    bgOrb2: 'bg-blue-300/25',
    cardBg: 'bg-white/85 backdrop-blur-md',
    cardBorder: 'border-sky-200 shadow-sm',
    settingsBtnBg: 'bg-sky-50',
    settingsBtnBorder: 'border-sky-200',
    settingsIconColor: 'text-sky-600',
    settingsHoverBg: 'hover:bg-sky-100',
    faceOrbGradient: 'bg-gradient-to-tr from-sky-300 via-blue-200 to-teal-100',
    faceCheekColor: 'bg-sky-400/40',
    faceMouthBorder: '#0284C7',
    faceMouthBg: '#0284C7',
    faceSparkleColor: 'text-sky-400',
    faceAccessoryColor: 'text-blue-500',
    callBtnGradient: 'from-emerald-400 to-teal-500',
    callBtnShadow: 'shadow-[0_12px_24px_rgba(16,185,129,0.35)]',
    callBtnBorder: 'border-emerald-200',
    endBtnGradient: 'from-rose-500 to-red-600',
    endBtnShadow: 'shadow-[0_12px_24px_rgba(244,63,94,0.35)]',
    actionBtnGradient: 'from-sky-500 to-blue-600',
    actionBtnShadow: 'shadow-sky-500/30',
    headerTextColor: 'text-sky-800',
    accentTextColor: 'text-sky-600',
    statusDotColor: 'bg-sky-400',
    badgeBg: 'bg-sky-50 text-sky-700 border-sky-200'
  },
  {
    id: 'sakura_petal',
    name: 'Sakura Petal',
    subtitle: 'Delicate Japanese cherry blossoms, soft breeze & elegance',
    category: 'free',
    previewColor: '#F472B6',
    tags: ['Nature', 'Floral', 'Pastel'],
    bgGradient: 'from-pink-50/90 via-purple-50/40 to-rose-50/60',
    bgOrb1: 'bg-pink-300/30',
    bgOrb2: 'bg-purple-200/25',
    cardBg: 'bg-white/85 backdrop-blur-md',
    cardBorder: 'border-pink-200 shadow-sm',
    settingsBtnBg: 'bg-pink-50',
    settingsBtnBorder: 'border-pink-200',
    settingsIconColor: 'text-pink-500',
    settingsHoverBg: 'hover:bg-pink-100',
    faceOrbGradient: 'bg-gradient-to-tr from-pink-300 via-purple-200 to-rose-100',
    faceCheekColor: 'bg-pink-400/40',
    faceMouthBorder: '#DB2777',
    faceMouthBg: '#DB2777',
    faceSparkleColor: 'text-pink-400',
    faceAccessoryColor: 'text-pink-500',
    callBtnGradient: 'from-emerald-400 to-teal-500',
    callBtnShadow: 'shadow-[0_12px_24px_rgba(16,185,129,0.35)]',
    callBtnBorder: 'border-emerald-200',
    endBtnGradient: 'from-rose-500 to-red-600',
    endBtnShadow: 'shadow-[0_12px_24px_rgba(244,63,94,0.35)]',
    actionBtnGradient: 'from-pink-400 to-purple-500',
    actionBtnShadow: 'shadow-pink-400/30',
    headerTextColor: 'text-pink-800',
    accentTextColor: 'text-pink-600',
    statusDotColor: 'bg-pink-400',
    badgeBg: 'bg-pink-50 text-pink-700 border-pink-200'
  },
  {
    id: 'golden_sunset',
    name: 'Golden Sunset',
    subtitle: 'Warm golden hour, honey amber rays & serene twilight',
    category: 'free',
    previewColor: '#D97706',
    tags: ['Sunset', 'Amber', 'Warm'],
    bgGradient: 'from-amber-50 via-orange-50/50 to-yellow-50/40',
    bgOrb1: 'bg-amber-300/30',
    bgOrb2: 'bg-orange-300/25',
    cardBg: 'bg-white/85 backdrop-blur-md',
    cardBorder: 'border-amber-200 shadow-sm',
    settingsBtnBg: 'bg-amber-50',
    settingsBtnBorder: 'border-amber-200',
    settingsIconColor: 'text-amber-600',
    settingsHoverBg: 'hover:bg-amber-100',
    faceOrbGradient: 'bg-gradient-to-tr from-amber-300 via-yellow-200 to-orange-100',
    faceCheekColor: 'bg-amber-400/40',
    faceMouthBorder: '#D97706',
    faceMouthBg: '#D97706',
    faceSparkleColor: 'text-amber-400',
    faceAccessoryColor: 'text-orange-500',
    callBtnGradient: 'from-emerald-400 to-teal-500',
    callBtnShadow: 'shadow-[0_12px_24px_rgba(16,185,129,0.35)]',
    callBtnBorder: 'border-emerald-200',
    endBtnGradient: 'from-rose-500 to-red-600',
    endBtnShadow: 'shadow-[0_12px_24px_rgba(244,63,94,0.35)]',
    actionBtnGradient: 'from-amber-500 to-orange-500',
    actionBtnShadow: 'shadow-amber-500/30',
    headerTextColor: 'text-amber-800',
    accentTextColor: 'text-amber-600',
    statusDotColor: 'bg-amber-400',
    badgeBg: 'bg-amber-50 text-amber-700 border-amber-200'
  },

  // =========================================================================
  // 2. 5 PREMIUM FREE / 3D THEMES (Special Unlocked Showcase)
  // =========================================================================
  {
    id: 'chroma_3d',
    name: '3D Chroma',
    subtitle: '✨ 3D Spatial • Dynamic multi-color refractive chroma spectrum',
    category: '3d_multicolor',
    is3D: true,
    previewColor: '#EC4899',
    tags: ['3D', 'Chroma', 'Spectrum'],
    bgGradient: 'from-violet-950 via-slate-950 to-pink-950',
    bgOrb1: 'bg-pink-500/35',
    bgOrb2: 'bg-cyan-500/30',
    cardBg: 'bg-slate-950/85 backdrop-blur-xl',
    cardBorder: 'border-pink-500/40 shadow-[0_0_25px_rgba(236,72,153,0.3)]',
    ambient3DClass: 'shadow-[0_20px_50px_rgba(236,72,153,0.25)]',
    settingsBtnBg: 'bg-pink-950/80',
    settingsBtnBorder: 'border-pink-500/50',
    settingsIconColor: 'text-pink-300',
    settingsHoverBg: 'hover:bg-pink-900/60',
    faceOrbGradient: 'bg-gradient-to-tr from-pink-500 via-purple-400 to-cyan-300',
    faceCheekColor: 'bg-pink-400/45',
    faceMouthBorder: '#EC4899',
    faceMouthBg: '#EC4899',
    faceSparkleColor: 'text-cyan-300',
    faceAccessoryColor: 'text-pink-400',
    callBtnGradient: 'from-emerald-400 via-teal-400 to-cyan-500',
    callBtnShadow: 'shadow-[0_15px_30px_rgba(16,185,129,0.5)]',
    callBtnBorder: 'border-emerald-200',
    endBtnGradient: 'from-rose-600 to-red-700',
    endBtnShadow: 'shadow-[0_15px_30px_rgba(225,29,72,0.4)]',
    actionBtnGradient: 'from-pink-500 via-purple-500 to-cyan-500',
    actionBtnShadow: 'shadow-pink-500/35',
    headerTextColor: 'text-pink-300',
    accentTextColor: 'text-cyan-300',
    statusDotColor: 'bg-pink-400',
    badgeBg: 'bg-pink-950 text-pink-200 border-pink-500/50'
  },
  {
    id: 'candy_pop_3d',
    name: 'Candy Pop 3D',
    subtitle: '🍭 3D Spatial • Playful vibrant candy, bubblegum pink & bright teal',
    category: '3d_multicolor',
    is3D: true,
    previewColor: '#F43F5E',
    tags: ['3D', 'Candy', 'Bubblegum'],
    bgGradient: 'from-pink-900/90 via-purple-950 to-teal-950',
    bgOrb1: 'bg-rose-400/40',
    bgOrb2: 'bg-teal-400/35',
    cardBg: 'bg-slate-900/85 backdrop-blur-xl',
    cardBorder: 'border-rose-400/50 shadow-[0_0_20px_rgba(244,63,94,0.3)]',
    ambient3DClass: 'shadow-[0_20px_50px_rgba(244,63,94,0.25)]',
    settingsBtnBg: 'bg-rose-950/80',
    settingsBtnBorder: 'border-rose-400/50',
    settingsIconColor: 'text-rose-300',
    settingsHoverBg: 'hover:bg-rose-900/60',
    faceOrbGradient: 'bg-gradient-to-tr from-rose-400 via-pink-300 to-teal-200',
    faceCheekColor: 'bg-rose-400/50',
    faceMouthBorder: '#F43F5E',
    faceMouthBg: '#F43F5E',
    faceSparkleColor: 'text-teal-300',
    faceAccessoryColor: 'text-pink-400',
    callBtnGradient: 'from-teal-400 via-emerald-400 to-pink-500',
    callBtnShadow: 'shadow-[0_15px_30px_rgba(20,184,166,0.45)]',
    callBtnBorder: 'border-teal-200',
    endBtnGradient: 'from-rose-600 to-red-700',
    endBtnShadow: 'shadow-[0_15px_30px_rgba(225,29,72,0.4)]',
    actionBtnGradient: 'from-rose-500 via-pink-500 to-teal-400',
    actionBtnShadow: 'shadow-rose-500/35',
    headerTextColor: 'text-rose-300',
    accentTextColor: 'text-teal-300',
    statusDotColor: 'bg-rose-400',
    badgeBg: 'bg-rose-950 text-rose-200 border-rose-400/50'
  },
  {
    id: 'holo_prism_3d',
    name: 'Holographic 3D Prism',
    subtitle: '🌈 3D Spatial • Volumetric glass diffraction, rainbow dispersion',
    category: '3d_multicolor',
    is3D: true,
    previewColor: '#8B5CF6',
    tags: ['3D', 'Prism', 'Rainbow'],
    bgGradient: 'from-slate-950 via-purple-950/80 to-blue-950',
    bgOrb1: 'bg-violet-500/35',
    bgOrb2: 'bg-teal-400/30',
    cardBg: 'bg-slate-900/85 backdrop-blur-xl',
    cardBorder: 'border-violet-400/40 shadow-[0_0_25px_rgba(139,92,246,0.3)]',
    ambient3DClass: 'shadow-[0_20px_50px_rgba(139,92,246,0.25)]',
    settingsBtnBg: 'bg-violet-950/80',
    settingsBtnBorder: 'border-violet-400/50',
    settingsIconColor: 'text-violet-300',
    settingsHoverBg: 'hover:bg-violet-900/60',
    faceOrbGradient: 'bg-gradient-to-tr from-violet-500 via-pink-400 to-teal-300',
    faceCheekColor: 'bg-violet-400/40',
    faceMouthBorder: '#8B5CF6',
    faceMouthBg: '#8B5CF6',
    faceSparkleColor: 'text-pink-300',
    faceAccessoryColor: 'text-violet-400',
    callBtnGradient: 'from-emerald-400 via-teal-400 to-violet-500',
    callBtnShadow: 'shadow-[0_15px_30px_rgba(16,185,129,0.45)]',
    callBtnBorder: 'border-emerald-200',
    endBtnGradient: 'from-rose-600 to-red-700',
    endBtnShadow: 'shadow-[0_15px_30px_rgba(225,29,72,0.4)]',
    actionBtnGradient: 'from-violet-500 via-pink-500 to-teal-500',
    actionBtnShadow: 'shadow-violet-500/35',
    headerTextColor: 'text-violet-300',
    accentTextColor: 'text-pink-300',
    statusDotColor: 'bg-violet-400',
    badgeBg: 'bg-violet-950 text-violet-200 border-violet-400/50'
  },
  {
    id: 'liquid_gold_3d',
    name: '3D Liquid Gold',
    subtitle: '👑 3D Spatial • Molten 24k liquid metallic reflection & luxury',
    category: '3d_premium',
    is3D: true,
    previewColor: '#EAB308',
    tags: ['3D', 'Gold', 'Royalty'],
    bgGradient: 'from-amber-950 via-yellow-950 to-neutral-950',
    bgOrb1: 'bg-yellow-500/40',
    bgOrb2: 'bg-amber-600/30',
    cardBg: 'bg-slate-950/90 backdrop-blur-xl',
    cardBorder: 'border-yellow-500/50 shadow-[0_0_25px_rgba(234,179,8,0.3)]',
    ambient3DClass: 'shadow-[0_20px_50px_rgba(234,179,8,0.3)]',
    settingsBtnBg: 'bg-yellow-950/80',
    settingsBtnBorder: 'border-yellow-500/50',
    settingsIconColor: 'text-yellow-300',
    settingsHoverBg: 'hover:bg-yellow-900/60',
    faceOrbGradient: 'bg-gradient-to-tr from-yellow-500 via-amber-400 to-orange-300',
    faceCheekColor: 'bg-yellow-400/45',
    faceMouthBorder: '#EAB308',
    faceMouthBg: '#EAB308',
    faceSparkleColor: 'text-amber-200',
    faceAccessoryColor: 'text-yellow-400',
    callBtnGradient: 'from-emerald-400 via-teal-400 to-yellow-500',
    callBtnShadow: 'shadow-[0_15px_30px_rgba(234,179,8,0.5)]',
    callBtnBorder: 'border-yellow-200',
    endBtnGradient: 'from-rose-600 to-red-700',
    endBtnShadow: 'shadow-[0_15px_30px_rgba(225,29,72,0.4)]',
    actionBtnGradient: 'from-yellow-500 via-amber-500 to-orange-600',
    actionBtnShadow: 'shadow-yellow-500/35',
    headerTextColor: 'text-yellow-300',
    accentTextColor: 'text-amber-300',
    statusDotColor: 'bg-yellow-400',
    badgeBg: 'bg-yellow-950 text-yellow-200 border-yellow-500/50'
  },
  {
    id: 'royal_amethyst_3d',
    name: '3D Royal Amethyst',
    subtitle: '🔮 3D Spatial • Geometric faceted purple amethyst crystal',
    category: '3d_premium',
    is3D: true,
    previewColor: '#A855F7',
    tags: ['3D', 'Amethyst', 'Crystal'],
    bgGradient: 'from-purple-950 via-slate-950 to-violet-950',
    bgOrb1: 'bg-purple-600/35',
    bgOrb2: 'bg-violet-500/30',
    cardBg: 'bg-slate-950/85 backdrop-blur-xl',
    cardBorder: 'border-purple-500/40 shadow-[0_0_25px_rgba(168,85,247,0.3)]',
    ambient3DClass: 'shadow-[0_20px_50px_rgba(168,85,247,0.25)]',
    settingsBtnBg: 'bg-purple-950/80',
    settingsBtnBorder: 'border-purple-500/50',
    settingsIconColor: 'text-purple-300',
    settingsHoverBg: 'hover:bg-purple-900/60',
    faceOrbGradient: 'bg-gradient-to-tr from-purple-500 via-violet-400 to-fuchsia-300',
    faceCheekColor: 'bg-purple-400/45',
    faceMouthBorder: '#A855F7',
    faceMouthBg: '#A855F7',
    faceSparkleColor: 'text-fuchsia-300',
    faceAccessoryColor: 'text-purple-400',
    callBtnGradient: 'from-emerald-400 via-teal-400 to-purple-500',
    callBtnShadow: 'shadow-[0_15px_30px_rgba(168,85,247,0.45)]',
    callBtnBorder: 'border-purple-200',
    endBtnGradient: 'from-rose-600 to-red-700',
    endBtnShadow: 'shadow-[0_15px_30px_rgba(225,29,72,0.4)]',
    actionBtnGradient: 'from-purple-600 to-fuchsia-600',
    actionBtnShadow: 'shadow-purple-500/35',
    headerTextColor: 'text-purple-300',
    accentTextColor: 'text-fuchsia-300',
    statusDotColor: 'bg-purple-400',
    badgeBg: 'bg-purple-950 text-purple-200 border-purple-500/50'
  },

  // =========================================================================
  // 3. ADDITIONAL 3D BACKGROUND THEMES
  // =========================================================================
  {
    id: 'hypercube_3d',
    name: '3D Hypercube Space',
    subtitle: '🌌 3D Spatial • 4D tesseract matrix depth and luminous neon grid',
    category: '3d_multicolor',
    is3D: true,
    previewColor: '#3B82F6',
    tags: ['3D', 'Hypercube', 'Space'],
    bgGradient: 'from-blue-950 via-slate-950 to-indigo-950',
    bgOrb1: 'bg-blue-500/30',
    bgOrb2: 'bg-indigo-500/25',
    cardBg: 'bg-slate-950/85 backdrop-blur-xl',
    cardBorder: 'border-blue-500/40 shadow-[0_0_20px_rgba(59,130,246,0.25)]',
    ambient3DClass: 'shadow-[0_20px_50px_rgba(59,130,246,0.25)]',
    settingsBtnBg: 'bg-blue-950/80',
    settingsBtnBorder: 'border-blue-500/50',
    settingsIconColor: 'text-blue-300',
    settingsHoverBg: 'hover:bg-blue-900/60',
    faceOrbGradient: 'bg-gradient-to-tr from-blue-500 via-indigo-400 to-cyan-300',
    faceCheekColor: 'bg-blue-400/40',
    faceMouthBorder: '#3B82F6',
    faceMouthBg: '#3B82F6',
    faceSparkleColor: 'text-cyan-300',
    faceAccessoryColor: 'text-blue-400',
    callBtnGradient: 'from-emerald-400 to-teal-500',
    callBtnShadow: 'shadow-[0_15px_30px_rgba(16,185,129,0.4)]',
    callBtnBorder: 'border-blue-200',
    endBtnGradient: 'from-rose-600 to-red-700',
    endBtnShadow: 'shadow-[0_15px_30px_rgba(225,29,72,0.4)]',
    actionBtnGradient: 'from-blue-600 to-indigo-600',
    actionBtnShadow: 'shadow-blue-500/35',
    headerTextColor: 'text-blue-300',
    accentTextColor: 'text-cyan-300',
    statusDotColor: 'bg-blue-400',
    badgeBg: 'bg-blue-950 text-blue-200 border-blue-500/50'
  },
  {
    id: 'nebula_3d',
    name: '3D Liquid Nebula',
    subtitle: '💫 3D Spatial • Interstellar cosmic gas clouds, stardust & glowing orbs',
    category: '3d_multicolor',
    is3D: true,
    previewColor: '#C084FC',
    tags: ['3D', 'Nebula', 'Cosmic'],
    bgGradient: 'from-slate-950 via-purple-950/90 to-fuchsia-950/80',
    bgOrb1: 'bg-fuchsia-500/30',
    bgOrb2: 'bg-cyan-500/25',
    cardBg: 'bg-slate-950/85 backdrop-blur-xl',
    cardBorder: 'border-fuchsia-500/40 shadow-[0_0_20px_rgba(192,132,252,0.25)]',
    ambient3DClass: 'shadow-[0_20px_50px_rgba(192,132,252,0.25)]',
    settingsBtnBg: 'bg-fuchsia-950/80',
    settingsBtnBorder: 'border-fuchsia-500/50',
    settingsIconColor: 'text-fuchsia-300',
    settingsHoverBg: 'hover:bg-fuchsia-900/60',
    faceOrbGradient: 'bg-gradient-to-tr from-fuchsia-500 via-purple-400 to-pink-300',
    faceCheekColor: 'bg-fuchsia-400/40',
    faceMouthBorder: '#C084FC',
    faceMouthBg: '#C084FC',
    faceSparkleColor: 'text-pink-200',
    faceAccessoryColor: 'text-fuchsia-400',
    callBtnGradient: 'from-emerald-400 to-teal-500',
    callBtnShadow: 'shadow-[0_15px_30px_rgba(16,185,129,0.4)]',
    callBtnBorder: 'border-fuchsia-200',
    endBtnGradient: 'from-rose-600 to-red-700',
    endBtnShadow: 'shadow-[0_15px_30px_rgba(225,29,72,0.4)]',
    actionBtnGradient: 'from-fuchsia-600 to-purple-600',
    actionBtnShadow: 'shadow-fuchsia-500/35',
    headerTextColor: 'text-fuchsia-300',
    accentTextColor: 'text-pink-300',
    statusDotColor: 'bg-fuchsia-400',
    badgeBg: 'bg-fuchsia-950 text-fuchsia-200 border-fuchsia-500/50'
  },
  {
    id: 'opal_3d',
    name: '3D Iridescent Opal',
    subtitle: '💎 3D Spatial • Milky pearl iridescence, pastel sheen & opalescent depth',
    category: '3d_multicolor',
    is3D: true,
    previewColor: '#67E8F9',
    tags: ['3D', 'Opal', 'Pearl'],
    bgGradient: 'from-slate-900 via-sky-950/70 to-teal-950/80',
    bgOrb1: 'bg-cyan-400/30',
    bgOrb2: 'bg-pink-400/25',
    cardBg: 'bg-slate-900/85 backdrop-blur-xl',
    cardBorder: 'border-cyan-400/40 shadow-[0_0_20px_rgba(103,232,249,0.25)]',
    ambient3DClass: 'shadow-[0_20px_50px_rgba(103,232,249,0.25)]',
    settingsBtnBg: 'bg-cyan-950/80',
    settingsBtnBorder: 'border-cyan-400/50',
    settingsIconColor: 'text-cyan-300',
    settingsHoverBg: 'hover:bg-cyan-900/60',
    faceOrbGradient: 'bg-gradient-to-tr from-cyan-400 via-sky-300 to-pink-200',
    faceCheekColor: 'bg-cyan-400/40',
    faceMouthBorder: '#67E8F9',
    faceMouthBg: '#67E8F9',
    faceSparkleColor: 'text-pink-200',
    faceAccessoryColor: 'text-cyan-400',
    callBtnGradient: 'from-emerald-400 to-teal-500',
    callBtnShadow: 'shadow-[0_15px_30px_rgba(16,185,129,0.4)]',
    callBtnBorder: 'border-cyan-200',
    endBtnGradient: 'from-rose-600 to-red-700',
    endBtnShadow: 'shadow-[0_15px_30px_rgba(225,29,72,0.4)]',
    actionBtnGradient: 'from-cyan-500 to-teal-500',
    actionBtnShadow: 'shadow-cyan-500/35',
    headerTextColor: 'text-cyan-300',
    accentTextColor: 'text-pink-300',
    statusDotColor: 'bg-cyan-400',
    badgeBg: 'bg-cyan-950 text-cyan-200 border-cyan-400/50'
  },
  {
    id: 'matrix_hologram_3d',
    name: '3D Cyber Matrix Hologram',
    subtitle: '🟢 3D Spatial • Volumetric matrix digital rainfall, emerald wireframes',
    category: '3d_premium',
    is3D: true,
    previewColor: '#10B981',
    tags: ['3D', 'Matrix', 'Hologram'],
    bgGradient: 'from-neutral-950 via-emerald-950/80 to-slate-950',
    bgOrb1: 'bg-emerald-500/30',
    bgOrb2: 'bg-green-500/25',
    cardBg: 'bg-neutral-950/85 backdrop-blur-xl',
    cardBorder: 'border-emerald-500/40 shadow-[0_0_20px_rgba(16,185,129,0.25)]',
    ambient3DClass: 'shadow-[0_20px_50px_rgba(16,185,129,0.25)]',
    settingsBtnBg: 'bg-emerald-950/80',
    settingsBtnBorder: 'border-emerald-500/50',
    settingsIconColor: 'text-emerald-300',
    settingsHoverBg: 'hover:bg-emerald-900/60',
    faceOrbGradient: 'bg-gradient-to-tr from-emerald-500 via-green-400 to-teal-300',
    faceCheekColor: 'bg-emerald-400/40',
    faceMouthBorder: '#10B981',
    faceMouthBg: '#10B981',
    faceSparkleColor: 'text-emerald-300',
    faceAccessoryColor: 'text-green-400',
    callBtnGradient: 'from-emerald-400 via-green-400 to-teal-500',
    callBtnShadow: 'shadow-[0_15px_30px_rgba(16,185,129,0.45)]',
    callBtnBorder: 'border-emerald-200',
    endBtnGradient: 'from-rose-600 to-red-700',
    endBtnShadow: 'shadow-[0_15px_30px_rgba(225,29,72,0.4)]',
    actionBtnGradient: 'from-emerald-600 to-teal-600',
    actionBtnShadow: 'shadow-emerald-500/35',
    headerTextColor: 'text-emerald-300',
    accentTextColor: 'text-green-400',
    statusDotColor: 'bg-emerald-400',
    badgeBg: 'bg-emerald-950 text-emerald-200 border-emerald-500/50'
  },
  {
    id: 'supernova_3d',
    name: '3D Galactic Supernova',
    subtitle: '💥 3D Spatial • Hyper-dense cosmic starburst, ultraviolet stellar ring',
    category: '3d_premium',
    is3D: true,
    previewColor: '#8B5CF6',
    tags: ['3D', 'Supernova', 'Galactic'],
    bgGradient: 'from-slate-950 via-purple-950 to-indigo-950',
    bgOrb1: 'bg-purple-600/35',
    bgOrb2: 'bg-amber-500/30',
    cardBg: 'bg-slate-950/90 backdrop-blur-xl',
    cardBorder: 'border-purple-500/40 shadow-[0_0_25px_rgba(139,92,246,0.35)]',
    ambient3DClass: 'shadow-[0_20px_50px_rgba(139,92,246,0.3)]',
    settingsBtnBg: 'bg-purple-950/80',
    settingsBtnBorder: 'border-purple-500/50',
    settingsIconColor: 'text-purple-300',
    settingsHoverBg: 'hover:bg-purple-900/60',
    faceOrbGradient: 'bg-gradient-to-tr from-purple-500 via-indigo-400 to-amber-300',
    faceCheekColor: 'bg-purple-400/40',
    faceMouthBorder: '#8B5CF6',
    faceMouthBg: '#8B5CF6',
    faceSparkleColor: 'text-amber-300',
    faceAccessoryColor: 'text-purple-400',
    callBtnGradient: 'from-emerald-400 via-teal-400 to-purple-500',
    callBtnShadow: 'shadow-[0_15px_30px_rgba(139,92,246,0.45)]',
    callBtnBorder: 'border-purple-200',
    endBtnGradient: 'from-rose-600 to-red-700',
    endBtnShadow: 'shadow-[0_15px_30px_rgba(225,29,72,0.4)]',
    actionBtnGradient: 'from-purple-600 via-violet-600 to-amber-500',
    actionBtnShadow: 'shadow-purple-500/35',
    headerTextColor: 'text-purple-300',
    accentTextColor: 'text-amber-300',
    statusDotColor: 'bg-purple-400',
    badgeBg: 'bg-purple-950 text-amber-200 border-purple-500/50'
  }
];

export function getCustomThemes(): AppThemeProfile[] {
  try {
    const raw = localStorage.getItem('sara_custom_themes');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (e) {
    console.warn('Failed to load custom themes from storage:', e);
  }
  return [];
}

export function getAllAppThemes(): AppThemeProfile[] {
  const custom = getCustomThemes();
  // Filter out any built-ins that might have been overridden by custom with same id
  const builtIns = APP_THEMES.filter(b => !custom.some(c => c.id === b.id));
  return [...custom, ...builtIns];
}

export function saveCustomTheme(theme: AppThemeProfile): boolean {
  try {
    const existing = getCustomThemes();
    const filtered = existing.filter(t => t.id !== theme.id);
    const updated = [theme, ...filtered];
    localStorage.setItem('sara_custom_themes', JSON.stringify(updated));
    return true;
  } catch (e) {
    console.error('Failed to save custom theme:', e);
    return false;
  }
}

export function deleteCustomTheme(themeId: string): boolean {
  try {
    const existing = getCustomThemes();
    const updated = existing.filter(t => t.id !== themeId);
    localStorage.setItem('sara_custom_themes', JSON.stringify(updated));
    return true;
  } catch (e) {
    console.error('Failed to delete custom theme:', e);
    return false;
  }
}

export function exportThemeToJson(theme: AppThemeProfile): string {
  return JSON.stringify(theme, null, 2);
}

export function importThemeFromJson(jsonString: string): { success: boolean; theme?: AppThemeProfile; error?: string } {
  try {
    const parsed = JSON.parse(jsonString);
    if (!parsed.id || !parsed.name || !parsed.bgGradient) {
      return { success: false, error: 'Invalid Theme JSON: Missing id, name, or bgGradient fields.' };
    }

    const cleanTheme: AppThemeProfile = {
      id: String(parsed.id).replace(/\s+/g, '_').toLowerCase(),
      name: String(parsed.name),
      subtitle: parsed.subtitle || 'Custom Created Theme',
      category: parsed.category || 'premium',
      isLocked: Boolean(parsed.isLocked),
      lockedBadge: parsed.lockedBadge || 'VIP ONLY',
      is3D: Boolean(parsed.is3D),
      previewColor: parsed.previewColor || '#EC4899',
      tags: Array.isArray(parsed.tags) ? parsed.tags : ['Custom', 'User Created'],
      bgGradient: parsed.bgGradient || 'from-pink-50 via-purple-50 to-indigo-50',
      bgOrb1: parsed.bgOrb1 || 'bg-pink-400/20',
      bgOrb2: parsed.bgOrb2 || 'bg-purple-400/20',
      cardBg: parsed.cardBg || 'bg-white/85 backdrop-blur-md',
      cardBorder: parsed.cardBorder || 'border-pink-200 shadow-sm',
      ambient3DClass: parsed.ambient3DClass || '',
      settingsBtnBg: parsed.settingsBtnBg || 'bg-pink-50',
      settingsBtnBorder: parsed.settingsBtnBorder || 'border-pink-200',
      settingsIconColor: parsed.settingsIconColor || 'text-pink-600',
      settingsHoverBg: parsed.settingsHoverBg || 'hover:bg-pink-100',
      faceOrbGradient: parsed.faceOrbGradient || 'bg-gradient-to-tr from-pink-300 via-rose-200 to-amber-100',
      faceCheekColor: parsed.faceCheekColor || 'bg-pink-400/40',
      faceMouthBorder: parsed.faceMouthBorder || '#F43F5E',
      faceMouthBg: parsed.faceMouthBg || '#F43F5E',
      faceSparkleColor: parsed.faceSparkleColor || 'text-pink-400',
      faceAccessoryColor: parsed.faceAccessoryColor || 'text-pink-500',
      callBtnGradient: parsed.callBtnGradient || 'from-emerald-400 to-teal-500',
      callBtnShadow: parsed.callBtnShadow || 'shadow-[0_12px_24px_rgba(16,185,129,0.35)]',
      callBtnBorder: parsed.callBtnBorder || 'border-emerald-200',
      endBtnGradient: parsed.endBtnGradient || 'from-rose-500 to-red-600',
      endBtnShadow: parsed.endBtnShadow || 'shadow-[0_12px_24px_rgba(244,63,94,0.35)]',
      actionBtnGradient: parsed.actionBtnGradient || 'from-pink-500 to-rose-500',
      actionBtnShadow: parsed.actionBtnShadow || 'shadow-pink-500/30',
      headerTextColor: parsed.headerTextColor || 'text-pink-700',
      accentTextColor: parsed.accentTextColor || 'text-pink-600',
      statusDotColor: parsed.statusDotColor || 'bg-pink-400',
      badgeBg: parsed.badgeBg || 'bg-pink-50 text-pink-700 border-pink-200'
    };

    return { success: true, theme: cleanTheme };
  } catch (err: any) {
    return { success: false, error: 'JSON Parse Error: ' + (err?.message || 'Invalid syntax') };
  }
}

export function importThemeFromHtml(htmlOrCss: string): { success: boolean; theme?: AppThemeProfile; error?: string } {
  try {
    const raw = htmlOrCss.trim();
    if (!raw) {
      return { success: false, error: 'Empty HTML / CSS provided.' };
    }

    // Extract hex colors or rgba
    const hexColors = raw.match(/#[0-9a-fA-F]{3,8}\b/g) || ['#EC4899', '#8B5CF6', '#10B981'];
    const primaryHex = hexColors[0] || '#EC4899';
    const secondaryHex = hexColors[1] || '#8B5CF6';
    const accentHex = hexColors[2] || '#10B981';

    // Extract title or name if inside <h1>, <title>, or class name
    const titleMatch = raw.match(/<(?:h1|title|h2)[^>]*>(.*?)<\/(?:h1|title|h2)>/i) ||
      raw.match(/name[:=]\s*["']([^"']+)["']/i) ||
      raw.match(/\/\*\s*Theme:\s*([^*]+)\*\//i);
    const themeName = titleMatch ? titleMatch[1].trim() : 'Custom HTML Theme ' + Math.floor(Math.random() * 1000);
    const themeId = 'custom_' + themeName.toLowerCase().replace(/[^a-z0-9]/g, '_').substring(0, 20);

    // Build theme profile with detected colors
    const theme: AppThemeProfile = {
      id: themeId,
      name: themeName,
      subtitle: 'Imported from HTML/CSS Studio snippet',
      category: 'premium',
      isLocked: false,
      previewColor: primaryHex,
      tags: ['HTML Import', 'Custom'],
      bgGradient: `from-slate-900 via-purple-950 to-slate-950`,
      bgOrb1: `bg-[${primaryHex}]/20`,
      bgOrb2: `bg-[${secondaryHex}]/20`,
      cardBg: 'bg-slate-900/85 backdrop-blur-md',
      cardBorder: `border-[${primaryHex}]/40 shadow-lg`,
      settingsBtnBg: 'bg-slate-900',
      settingsBtnBorder: `border-[${primaryHex}]/40`,
      settingsIconColor: `text-[${primaryHex}]`,
      settingsHoverBg: 'hover:bg-slate-800',
      faceOrbGradient: `bg-gradient-to-tr from-[${primaryHex}] via-[${secondaryHex}] to-[${accentHex}]`,
      faceCheekColor: `bg-[${primaryHex}]/40`,
      faceMouthBorder: primaryHex,
      faceMouthBg: primaryHex,
      faceSparkleColor: `text-[${secondaryHex}]`,
      faceAccessoryColor: `text-[${accentHex}]`,
      callBtnGradient: 'from-emerald-400 to-teal-500',
      callBtnShadow: 'shadow-[0_12px_24px_rgba(16,185,129,0.35)]',
      callBtnBorder: 'border-emerald-200',
      endBtnGradient: 'from-rose-500 to-red-600',
      endBtnShadow: 'shadow-[0_12px_24px_rgba(244,63,94,0.35)]',
      actionBtnGradient: `from-[${primaryHex}] to-[${secondaryHex}]`,
      actionBtnShadow: 'shadow-md',
      headerTextColor: `text-[${primaryHex}]`,
      accentTextColor: `text-[${secondaryHex}]`,
      statusDotColor: `bg-[${primaryHex}]`,
      badgeBg: 'bg-slate-900 text-white border-slate-700'
    };

    return { success: true, theme };
  } catch (err: any) {
    return { success: false, error: 'HTML Parse Error: ' + (err?.message || 'Could not parse template.') };
  }
}

export function getAppTheme(themeId?: string): AppThemeProfile {
  const all = getAllAppThemes();
  if (!themeId) return all[0] || APP_THEMES[0];
  const found = all.find(t => t.id.toLowerCase() === themeId.toLowerCase());
  return found || all[0] || APP_THEMES[0];
}

export function isUserAdminOrPremium(userEmail?: string): boolean {
  if (!userEmail) return false;
  const clean = userEmail.trim().toLowerCase();
  if (clean.includes('nirbhayadmin')) return true;
  return ADMIN_EMAILS.some(e => e.toLowerCase() === clean);
}

export function isThemeUnlockedForUser(theme: AppThemeProfile, userEmail?: string, isUserPremiumPlanActive = false): boolean {
  if (!theme.isLocked) return true;
  if (isUserAdminOrPremium(userEmail)) return true;
  if (isUserPremiumPlanActive) return true;
  return false;
}
