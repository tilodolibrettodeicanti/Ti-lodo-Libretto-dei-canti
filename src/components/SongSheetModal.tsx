import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ExternalLink,
  Heart,
  Minus,
  Moon,
  Plus,
  Sun,
} from 'lucide-react';
import { isSafeHttpUrl } from '../lib/utils';
import type { Song } from '../types';

interface SongSheetModalProps {
  song: Song | null;
  onClose: () => void;
  isFavorite: boolean;
  onToggleFavorite: (song: Song) => void;
  onEditSong?: (song: Song) => void;
}

export function SongSheetModal({
  song,
  onClose,
  isFavorite,
  onToggleFavorite,
  onEditSong,
}: SongSheetModalProps) {
  const [fontScale, setFontScale] = useState<number>(17);
  const [darkReader, setDarkReader] = useState(false);

  useEffect(() => {
    if (!song) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [song, onClose]);

  if (!song) return null;

  const hasAudioLink = isSafeHttpUrl(song.audioUrl);
  const paragraphs = song.lyrics.split(/\n{2,}/);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={song.title}
      className={`fixed inset-0 z-50 flex flex-col overflow-y-auto transition-colors duration-200 ${
        darkReader
          ? 'bg-neutral-950 text-neutral-100'
          : 'bg-[#fafafa] text-neutral-900'
      }`}
    >
      {/* Top reader toolbar */}
      <div
        className={`sticky top-0 z-10 border-b backdrop-blur-md ${
          darkReader
            ? 'bg-neutral-950/90 border-neutral-800'
            : 'bg-white/95 border-neutral-200'
        }`}
      >
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onClose}
            className={`inline-flex items-center gap-1.5 min-h-[44px] px-2 -ml-2 rounded-xl text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
              darkReader
                ? 'text-neutral-200 hover:bg-neutral-800'
                : 'text-neutral-700 hover:bg-neutral-100'
            }`}
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Indietro</span>
          </button>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setFontScale((s) => Math.max(13, s - 2))}
              aria-label="Riduci testo"
              className={`min-w-[40px] min-h-[40px] rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
                darkReader ? 'hover:bg-neutral-800' : 'hover:bg-neutral-100'
              }`}
            >
              <Minus className="w-4 h-4" />
            </button>
            <span className="text-xs font-medium tabular-nums w-8 text-center">
              {fontScale}
            </span>
            <button
              type="button"
              onClick={() => setFontScale((s) => Math.min(30, s + 2))}
              aria-label="Ingrandisci testo"
              className={`min-w-[40px] min-h-[40px] rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
                darkReader ? 'hover:bg-neutral-800' : 'hover:bg-neutral-100'
              }`}
            >
              <Plus className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setDarkReader((d) => !d)}
              aria-label={darkReader ? 'Modalità chiara' : 'Modalità scura per lettura in chiesa'}
              className={`min-w-[40px] min-h-[40px] rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
                darkReader ? 'hover:bg-neutral-800 text-amber-300' : 'hover:bg-neutral-100 text-neutral-600'
              }`}
            >
              {darkReader ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => onToggleFavorite(song)}
              aria-label={isFavorite ? 'Rimuovi dai preferiti' : 'Salva nei preferiti'}
              className={`min-w-[40px] min-h-[40px] rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
                isFavorite
                  ? 'text-brand'
                  : darkReader
                    ? 'text-neutral-300 hover:bg-neutral-800'
                    : 'text-neutral-600 hover:bg-neutral-100'
              }`}
            >
              <Heart
                className="w-5 h-5"
                fill={isFavorite ? 'currentColor' : 'none'}
              />
            </button>
          </div>
        </div>
      </div>

      {/* Main Song Content */}
      <div className="max-w-4xl w-full mx-auto px-5 sm:px-8 py-8 pb-20 flex-1">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_260px] gap-8 lg:gap-12 items-start">
          {/* Lyrics Column */}
          <div>
            {/* Unboxed metadata line */}
            <div
              className={`flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium mb-3 ${
                darkReader ? 'text-neutral-400' : 'text-neutral-500'
              }`}
            >
              <span>{song.liturgicalSeason}</span>
              <span aria-hidden="true">·</span>
              <span>{song.celebrationMoment}</span>
            </div>

            <h1
              className="font-display text-4xl sm:text-5xl leading-[1.08] text-balance mb-6"
              style={{ color: darkReader ? '#f06767' : 'var(--brand-color)' }}
            >
              {song.title}
            </h1>

            <div className="space-y-6">
              {paragraphs.map((block, idx) => {
                const isChorus = /^rit(\.|ornello)/i.test(block.trim());
                return (
                  <p
                    key={idx}
                    className={`whitespace-pre-line leading-[1.7] max-w-[65ch] ${
                      isChorus
                        ? darkReader
                          ? 'font-medium text-neutral-50 pl-4 py-1 border-l border-neutral-600'
                          : 'font-medium text-neutral-900 bg-brand-soft/70 rounded-2xl px-5 py-4'
                        : darkReader
                          ? 'text-neutral-200'
                          : 'text-neutral-800'
                    }`}
                    style={{ fontSize: `${fontScale}px` }}
                  >
                    {block}
                  </p>
                );
              })}
            </div>
          </div>

          {/* Info & Action Sidebar */}
          <aside
            className={`rounded-3xl p-6 space-y-5 lg:sticky lg:top-24 border ${
              darkReader
                ? 'bg-neutral-900 border-neutral-800'
                : 'bg-white border-neutral-200/80 shadow-sm'
            }`}
          >
            <div>
              <h2
                className={`text-xs font-medium mb-1 ${
                  darkReader ? 'text-neutral-400' : 'text-neutral-500'
                }`}
              >
                Autore del testo
              </h2>
              <p className="text-sm font-medium">
                {song.textAuthor || 'Non indicato'}
              </p>
            </div>

            <div
              className={`border-t pt-4 ${
                darkReader ? 'border-neutral-800' : 'border-neutral-100'
              }`}
            >
              <h2
                className={`text-xs font-medium mb-1 ${
                  darkReader ? 'text-neutral-400' : 'text-neutral-500'
                }`}
              >
                Autore della musica
              </h2>
              <p className="text-sm font-medium">
                {song.musicAuthor || 'Non indicato'}
              </p>
            </div>

            <div
              className={`border-t pt-4 ${
                darkReader ? 'border-neutral-800' : 'border-neutral-100'
              }`}
            >
              <h2
                className={`text-xs font-medium mb-1 ${
                  darkReader ? 'text-neutral-400' : 'text-neutral-500'
                }`}
              >
                Anno liturgico
              </h2>
              <p className="text-sm font-medium">{song.liturgicalSeason}</p>
            </div>

            <div
              className={`border-t pt-4 ${
                darkReader ? 'border-neutral-800' : 'border-neutral-100'
              }`}
            >
              <h2
                className={`text-xs font-medium mb-1 ${
                  darkReader ? 'text-neutral-400' : 'text-neutral-500'
                }`}
              >
                Momento della celebrazione
              </h2>
              <p className="text-sm font-medium">{song.celebrationMoment}</p>
            </div>

            <div className="pt-2 space-y-2.5">
              {hasAudioLink ? (
                <a
                  href={song.audioUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-brand text-white text-sm font-medium hover:bg-brand-dark transition-colors flex items-center justify-center gap-2"
                >
                  <ExternalLink className="w-4 h-4 shrink-0" />
                  <span>Ascolta il canto</span>
                </a>
              ) : (
                <p
                  className={`text-xs text-center py-2 ${
                    darkReader ? 'text-neutral-500' : 'text-neutral-400'
                  }`}
                >
                  Link di riproduzione non disponibile
                </p>
              )}

              <button
                type="button"
                onClick={() => onToggleFavorite(song)}
                className={`w-full min-h-[44px] px-4 py-2.5 rounded-xl text-sm font-medium transition-colors flex items-center justify-center gap-2 cursor-pointer border ${
                  isFavorite
                    ? 'bg-brand-soft border-brand-soft text-brand'
                    : darkReader
                      ? 'border-neutral-700 text-neutral-200 hover:bg-neutral-800'
                      : 'border-neutral-200 text-neutral-700 hover:bg-neutral-50'
                }`}
              >
                <Heart
                  className="w-4 h-4 shrink-0"
                  fill={isFavorite ? 'currentColor' : 'none'}
                />
                <span>{isFavorite ? 'Salvato nei preferiti' : 'Salva nei preferiti'}</span>
              </button>

              {onEditSong && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onEditSong(song);
                  }}
                  className={`w-full min-h-[40px] px-4 py-2 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                    darkReader
                      ? 'text-neutral-300 hover:bg-neutral-800'
                      : 'text-neutral-600 hover:bg-neutral-100'
                  }`}
                >
                  Modifica scheda canto (Admin)
                </button>
              )}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
