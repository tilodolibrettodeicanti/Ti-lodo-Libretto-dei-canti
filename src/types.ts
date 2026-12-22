export const ADMIN_EMAIL = 'tilodo.librettodeicanti@gmail.com';
export const APP_LOGO_PATH = '/assets/aistudio/logocerchio_f369f9dc.png';

export const LIMITS = {
  appTitle: 60,
  appSubtitle: 100,
  parishName: 120,
  welcomeMessage: 300,
  songTitle: 120,
  author: 120,
  lyrics: 15000,
  category: 80,
  audioUrl: 500,
  liveTitle: 120,
  liveDate: 60,
  liveItemsMax: 30,
  liveNote: 200,
  codeLabel: 80,
  displayName: 80,
  email: 160,
  phone: 40,
  seasonsMax: 20,
  momentsMax: 25,
} as const;

export const HEX_COLOR_REGEX = /^#[0-9a-fA-F]{6}$/;
export const CODE_ID_REGEX = /^[A-Z0-9_-]{4,32}$/;
export const AUDIO_URL_REGEX = /^(https?:\/\/.+)?$/;

export interface AppSettings {
  appTitle: string;
  appSubtitle: string;
  parishName: string;
  welcomeMessage: string;
  primaryColor: string;
  splashEnabled: boolean;
  splashDurationMs: number;
  liturgicalSeasons: string[];
  celebrationMoments: string[];
  updatedAt?: unknown;
}

export interface Song {
  id: string;
  title: string;
  firstLetter: string;
  textAuthor: string;
  musicAuthor: string;
  lyrics: string;
  liturgicalSeason: string;
  celebrationMoment: string;
  audioUrl: string;
  createdBy: string;
  createdAt?: unknown;
  updatedAt?: unknown;
  isStarter?: boolean;
}

export interface LiveSetlistItem {
  id: string;
  moment: string;
  title: string;
  songId: string;
  note: string;
}

export interface LiveSetlist {
  celebrationTitle: string;
  celebrationDate: string;
  isActive: boolean;
  items: LiveSetlistItem[];
  updatedByName: string;
  updatedByUid: string;
  updatedAt?: unknown;
}

export interface EditorCode {
  id: string;
  label: string;
  active: boolean;
  createdBy: string;
  createdAt?: unknown;
}

export interface EditorAccess {
  userId: string;
  displayName: string;
  codeId: string;
  active: boolean;
  grantedAt?: unknown;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  contactType: 'email' | 'phone' | 'google';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface UserPrivateInfo {
  uid: string;
  email: string;
  phone: string;
  updatedAt?: unknown;
}

export interface FavoriteSong {
  songId: string;
  title: string;
  savedAt?: unknown;
}

export type AppView = 'home' | 'index' | 'favorites' | 'live-editor' | 'admin' | 'profile';
export type UserRole = 'guest' | 'user' | 'editor' | 'admin';
