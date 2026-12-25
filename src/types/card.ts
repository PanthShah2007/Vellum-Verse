export type PageRoute =
  | 'home'
  | 'gallery'
  | 'videos'
  | 'rituals'
  | 'chatbot'
  | 'studio'
  | 'guides'
  | 'about'
  | 'privacy'
  | 'terms';

export type OccasionCategory =
  | 'All'
  | 'Wedding'
  | 'Sorry & Apology'
  | 'Invitations'
  | 'Birthday'
  | 'Anniversary'
  | 'Thank You'
  | 'Congratulations'
  | 'Festivals & Farewell';

export type CardStyleTag =
  | 'All Styles'
  | 'Royal'
  | 'Floral'
  | 'Dark Luxe'
  | 'Traditional'
  | 'Minimal'
  | 'Celestial';

export type CardFrame =
  | 'none'
  | 'hairline'
  | 'double'
  | 'arch'
  | 'corners'
  | 'editorial'
  | 'mandala'
  | 'scallop'
  | 'filigree'
  | 'celestial'
  | 'jharokha'
  | 'wreath';

export type FoilEffect = 'none' | 'gold' | 'rose' | 'silver';
export type CardFontStyle = 'editorial' | 'classic-italic' | 'modern-sans' | 'monogram';
export type CardAspectRatio = 'portrait' | 'square' | 'landscape';
export type CardAlign = 'center' | 'top' | 'bottom';
export type CardLayoutVariant =
  | 'classic'
  | 'sky-top'
  | 'bottom-poster'
  | 'glass-card'
  | 'editorial-band'
  | 'arch-frame';

export interface CardBackground {
  id: string;
  name: string;
  kind: 'image' | 'css';
  src?: string;
  zoom?: number;
  objectPosition?: string;
  cssFilter?: string;
  css?: string;
  defaultInk: string;
  defaultAccent: string;
  isDark: boolean;
  motif?: 'arch' | 'botanical' | 'stars' | 'grid' | 'sunburst' | 'mandala' | 'lotus' | 'damask' | 'rays' | 'none';
  defaultScrim: number;
  canvasStops?: [string, string, string];
  /** True for full-bleed scenic photos where photo breathing room is desired */
  isScenery?: boolean;
}

export interface CardData {
  id: string;
  title: string;
  occasion: Exclude<OccasionCategory, 'All'>;
  styleTag?: Exclude<CardStyleTag, 'All Styles'>;
  layoutVariant?: CardLayoutVariant;
  backgroundId: string;
  customImageUrl?: string;
  scrimOpacity: number;
  inkColor: string;
  accentColor: string;
  foilEffect?: FoilEffect;
  frame: CardFrame;
  fontStyle: CardFontStyle;
  aspectRatio: CardAspectRatio;
  align: CardAlign;
  eyebrow: string;
  headline: string;
  recipient: string;
  message: string;
  signOff: string;
  sender: string;
  dateText: string;
  timeText: string;
  venueText: string;
  rsvpText: string;
  showSeal: boolean;
  sealText: string;
  textScale: number;
}

export interface SavedCard extends CardData {
  savedAt: string;
}

export interface AISuggestion {
  label: string;
  eyebrow: string;
  headline: string;
  message: string;
  signOff: string;
}

export interface WeddingRitual {
  name: string;
  timing: string;
  description: string;
  cardEyebrow: string;
  cardMessage: string;
  suggestedBgId: string;
  suggestedFrame: CardFrame;
  suggestedFoil?: FoilEffect;
}

export interface RegionRitualSet {
  id: string;
  region: 'India' | 'International';
  name: string;
  subtitle: string;
  colorTheme: string;
  rituals: WeddingRitual[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  suggestedRituals?: string[];
  recommendedCard?: CardData;
  customBackgroundLabel?: string;
  suggestPhotoUpload?: boolean;
  retryPrompt?: string;
  error?: boolean;
}

export const CREATOR_INFO = {
  brand: 'Vellum & Verse',
  name: 'Panth Shah',
  role: 'Creator & Full-Stack Developer',
  linkedin: 'https://www.linkedin.com/in/panth-shah-445144389',
  github: 'https://github.com/PanthShah2007',
  email: 'panthshah2007@gmail.com',
};
