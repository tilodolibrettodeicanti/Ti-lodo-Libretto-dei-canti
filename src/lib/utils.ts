import type { Song } from '../types';

export const ALPHABET = [
  'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M',
  'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z',
];

export function normalizeText(str: string): string {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

export function getFirstLetter(title: string): string {
  const cleaned = normalizeText(title).toUpperCase();
  const ch = cleaned.charAt(0);
  if (ch >= 'A' && ch <= 'Z') return ch;
  return '#';
}

export function makeSafeId(input: string): string {
  const base = normalizeText(input)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
  const suffix = Math.random().toString(36).slice(2, 8);
  return `${base || 'canto'}-${suffix}`;
}

export function isSafeHttpUrl(url: string): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function darkenHex(hex: string, amount = 0.14): string {
  if (!/^#[0-9a-fA-F]{6}$/.test(hex)) return '#b32f2f';
  const num = parseInt(hex.slice(1), 16);
  const r = Math.max(0, Math.floor(((num >> 16) & 255) * (1 - amount)));
  const g = Math.max(0, Math.floor(((num >> 8) & 255) * (1 - amount)));
  const b = Math.max(0, Math.floor((num & 255) * (1 - amount)));
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

export function hexToRgba(hex: string, alpha: number): string {
  if (!/^#[0-9a-fA-F]{6}$/.test(hex)) return `rgba(207, 60, 60, ${alpha})`;
  const num = parseInt(hex.slice(1), 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function findLyricSnippet(song: Song, rawQuery: string): string | null {
  const q = normalizeText(rawQuery);
  if (!q || q.length < 2) return null;
  if (normalizeText(song.title).includes(q)) return null;
  const lines = song.lyrics.split('\n');
  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed && normalizeText(trimmed).includes(q)) {
      return trimmed.length > 90 ? `${trimmed.slice(0, 90)}…` : trimmed;
    }
  }
  return null;
}

export function getFirebaseErrorMessage(error: unknown): string {
  const msg = error instanceof Error ? error.message : String(error);
  if (msg.includes('auth/operation-not-allowed')) {
    return 'Questo metodo di accesso non è ancora attivo nella console Firebase. Puoi accedere subito con Google oppure attivarlo dalle impostazioni Authentication di Firebase.';
  }
  if (msg.includes('auth/invalid-credential') || msg.includes('auth/wrong-password')) {
    return 'Credenziali non valide. Controlla email e password.';
  }
  if (msg.includes('auth/user-not-found')) {
    return 'Nessun account trovato con questa email.';
  }
  if (msg.includes('auth/email-already-in-use')) {
    return 'Questa email risulta già registrata. Prova ad accedere.';
  }
  if (msg.includes('auth/weak-password')) {
    return 'La password deve contenere almeno 6 caratteri.';
  }
  if (msg.includes('auth/invalid-email')) {
    return 'Inserisci un indirizzo email valido.';
  }
  if (msg.includes('auth/popup-closed-by-user')) {
    return 'Accesso annullato.';
  }
  if (msg.includes('auth/too-many-requests')) {
    return 'Troppi tentativi ravvicinati. Riprova tra qualche minuto.';
  }
  if (msg.includes('auth/invalid-phone-number')) {
    return 'Inserisci un numero di cellulare valido con prefisso internazionale (es. +393331234567).';
  }
  if (msg.includes('Quota exceeded')) {
    return 'Limite giornaliero gratuito raggiunto. Riprova domani.';
  }
  return 'Si è verificato un errore durante l’operazione. Riprova.';
}

export function formatItalianDate(ts: unknown): string {
  if (!ts) return '';
  try {
    const date =
      typeof (ts as { toDate?: () => Date }).toDate === 'function'
        ? (ts as { toDate: () => Date }).toDate()
        : ts instanceof Date
          ? ts
          : null;
    if (!date) return '';
    return new Intl.DateTimeFormat('it-IT', {
      hour: '2-digit',
      minute: '2-digit',
      day: '2-digit',
      month: 'short',
    }).format(date);
  } catch {
    return '';
  }
}
