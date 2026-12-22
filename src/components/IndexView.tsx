import { useMemo, useState } from 'react';
import { ChevronRight, Heart } from 'lucide-react';
import { ALPHABET } from '../lib/utils';
import type { FavoriteSong, Song } from '../types';

interface IndexViewProps {
  songs: Song[];
  favorites: FavoriteSong[];
  onSelectSong: (song: Song) => void;
  onToggleFavorite: (song: Song) => void;
}

export function IndexView({
  songs,
  favorites,
  onSelectSong,
  onToggleFavorite,
}: IndexViewProps) {
  const [selectedLetter, setSelectedLetter] = useState('');

  const favoriteIds = useMemo(
    () => new Set(favorites.map((f) => f.songId)),
    [favorites],
  );

  const grouped = useMemo(() => {
    const sorted = [...songs].sort((a, b) => a.title.localeCompare(b.title, 'it'));
    const map = new Map<string, Song[]>();
    for (const song of sorted) {
      const letter = song.firstLetter || '#';
      if (selectedLetter && letter !== selectedLetter) continue;
      const list = map.get(letter) || [];
      list.push(song);
      map.set(letter, list);
    }
    return Array.from(map.entries()).sort(([a], [b]) => a.localeCompare(b));
  }, [songs, selectedLetter]);

  const availableLetters = useMemo(
    () => new Set(songs.map((s) => s.firstLetter || '#')),
    [songs],
  );

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 pb-28 lg:pb-16">
      <div className="mb-5">
        <h1 className="font-display text-4xl sm:text-5xl text-brand leading-none">
          Indice dei canti
        </h1>
        <p className="text-sm text-neutral-600 mt-1.5">
          Tutti i {songs.length} canti ordinati alfabeticamente per titolo.
        </p>
      </div>

      {/* Horizontal Letter Filter Bar */}
      <div className="bg-white rounded-2xl p-2 border border-neutral-200/80 shadow-sm mb-6 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
        <button
          type="button"
          onClick={() => setSelectedLetter('')}
          className={`px-3.5 min-h-[40px] rounded-xl text-xs font-medium shrink-0 transition-colors cursor-pointer whitespace-nowrap ${
            !selectedLetter
              ? 'bg-brand text-white'
              : 'text-neutral-700 hover:bg-neutral-100'
          }`}
        >
          Tutte
        </button>
        {ALPHABET.map((letter) => {
          const exists = availableLetters.has(letter);
          return (
            <button
              key={letter}
              type="button"
              disabled={!exists}
              onClick={() =>
                setSelectedLetter((prev) => (prev === letter ? '' : letter))
              }
              className={`min-w-[38px] min-h-[40px] rounded-xl text-xs font-medium shrink-0 transition-colors ${
                selectedLetter === letter
                  ? 'bg-brand text-white cursor-pointer'
                  : exists
                    ? 'text-neutral-800 hover:bg-neutral-100 cursor-pointer'
                    : 'text-neutral-300 cursor-not-allowed'
              }`}
            >
              {letter}
            </button>
          );
        })}
      </div>

      {grouped.length === 0 ? (
        <div className="bg-white rounded-3xl p-8 text-center border border-neutral-200/80">
          <p className="text-sm text-neutral-600">Nessun canto presente per questa lettera.</p>
        </div>
      ) : (
        <div className="space-y-8">
          {grouped.map(([letter, letterSongs]) => (
            <section key={letter}>
              <h2 className="font-display text-3xl text-brand px-1 mb-2">
                {letter}
              </h2>
              <div className="bg-white rounded-3xl border border-neutral-200/80 shadow-sm divide-y divide-neutral-100 overflow-hidden">
                {letterSongs.map((song) => {
                  const isFav = favoriteIds.has(song.id);
                  return (
                    <div
                      key={song.id}
                      className="flex items-center gap-1 pr-2 hover:bg-neutral-50 transition-colors"
                    >
                      <button
                        type="button"
                        onClick={() => onSelectSong(song)}
                        className="flex-1 text-left px-5 py-4 min-w-0 cursor-pointer flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <p className="font-medium text-base text-neutral-900 truncate">
                            {song.title}
                          </p>
                          <p className="text-xs text-neutral-500 mt-0.5 truncate">
                            {song.celebrationMoment} · {song.liturgicalSeason}
                            {song.textAuthor ? ` · ${song.textAuthor}` : ''}
                          </p>
                        </div>
                        <ChevronRight className="w-4 h-4 text-neutral-300 shrink-0" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleFavorite(song)}
                        aria-label={isFav ? 'Rimuovi dai preferiti' : 'Salva nei preferiti'}
                        className={`min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center shrink-0 cursor-pointer ${
                          isFav
                            ? 'text-brand'
                            : 'text-neutral-300 hover:text-neutral-500'
                        }`}
                      >
                        <Heart
                          className="w-5 h-5"
                          fill={isFav ? 'currentColor' : 'none'}
                        />
                      </button>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
