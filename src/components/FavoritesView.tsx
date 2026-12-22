import { useMemo } from 'react';
import { ChevronRight, Heart } from 'lucide-react';
import type { FavoriteSong, Song, UserRole } from '../types';

interface FavoritesViewProps {
  songs: Song[];
  favorites: FavoriteSong[];
  userRole: UserRole;
  onSelectSong: (song: Song) => void;
  onToggleFavorite: (song: Song) => void;
  onOpenAuth: () => void;
  onGoToIndex: () => void;
}

export function FavoritesView({
  songs,
  favorites,
  userRole,
  onSelectSong,
  onToggleFavorite,
  onOpenAuth,
  onGoToIndex,
}: FavoritesViewProps) {
  const savedSongs = useMemo(() => {
    const songMap = new Map(songs.map((s) => [s.id, s]));
    return favorites
      .map((fav) => songMap.get(fav.songId))
      .filter((s): s is Song => Boolean(s))
      .sort((a, b) => a.title.localeCompare(b.title, 'it'));
  }, [songs, favorites]);

  if (userRole === 'guest') {
    return (
      <div className="max-w-xl mx-auto px-4 sm:px-6 pt-12 pb-28 text-center">
        <div className="bg-white rounded-3xl border border-neutral-200/80 shadow-sm p-8">
          <div className="w-14 h-14 rounded-full bg-brand-soft text-brand flex items-center justify-center mx-auto mb-4">
            <Heart className="w-7 h-7" />
          </div>
          <h1 className="font-display text-3xl text-neutral-900 mb-2">
            I tuoi canti salvati
          </h1>
          <p className="text-sm text-neutral-600 leading-relaxed mb-6">
            Per creare e sincronizzare la tua lista di canti preferiti accedi o registrati gratuitamente con Google, email o numero di cellulare.
          </p>
          <button
            type="button"
            onClick={onOpenAuth}
            className="min-h-[48px] px-6 py-3 rounded-xl bg-brand text-white text-sm font-medium hover:bg-brand-dark transition-colors cursor-pointer"
          >
            Accedi o registrati
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-6 pb-28 lg:pb-16">
      <div className="mb-6">
        <h1 className="font-display text-4xl sm:text-5xl text-brand leading-none">
          Preferiti
        </h1>
        <p className="text-sm text-neutral-600 mt-1.5">
          {savedSongs.length}{' '}
          {savedSongs.length === 1 ? 'canto salvato' : 'canti salvati'} nel tuo account.
        </p>
      </div>

      {savedSongs.length === 0 ? (
        <div className="bg-white rounded-3xl border border-neutral-200/80 shadow-sm p-8 text-center">
          <p className="text-base font-medium text-neutral-800 mb-1">
            La tua raccolta è ancora vuota
          </p>
          <p className="text-sm text-neutral-500 mb-5">
            Sfoglia il libretto e tocca il cuore accanto ai canti che vuoi tenere sempre a portata di mano.
          </p>
          <button
            type="button"
            onClick={onGoToIndex}
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-brand text-white text-sm font-medium hover:bg-brand-dark transition-colors cursor-pointer"
          >
            Esplora i canti
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-neutral-200/80 shadow-sm divide-y divide-neutral-100 overflow-hidden">
          {savedSongs.map((song) => (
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
                  </p>
                </div>
                <ChevronRight className="w-4 h-4 text-neutral-300 shrink-0" />
              </button>
              <button
                type="button"
                onClick={() => onToggleFavorite(song)}
                aria-label="Rimuovi dai preferiti"
                className="min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center text-brand shrink-0 cursor-pointer hover:bg-brand-soft"
              >
                <Heart className="w-5 h-5" fill="currentColor" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
