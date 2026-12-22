import { useMemo, useState } from 'react';
import {
  ChevronRight,
  Heart,
  Radio,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  ALPHABET,
  findLyricSnippet,
  formatItalianDate,
  normalizeText,
} from '../lib/utils';
import type {
  AppSettings,
  AppView,
  FavoriteSong,
  LiveSetlist,
  Song,
  UserRole,
} from '../types';
import { APP_LOGO_PATH } from '../types';

interface HomeViewProps {
  settings: AppSettings;
  songs: Song[];
  liveSetlist: LiveSetlist;
  favorites: FavoriteSong[];
  userRole: UserRole;
  onSelectSong: (song: Song) => void;
  onToggleFavorite: (song: Song) => void;
  onNavigate: (view: AppView) => void;
  onOpenAuth: () => void;
}

export function HomeView({
  settings,
  songs,
  liveSetlist,
  favorites,
  userRole,
  onSelectSong,
  onToggleFavorite,
  onNavigate,
  onOpenAuth,
}: HomeViewProps) {
  const [query, setQuery] = useState('');
  const [selectedSeason, setSelectedSeason] = useState('');
  const [selectedMoment, setSelectedMoment] = useState('');
  const [selectedLetter, setSelectedLetter] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  const favoriteIds = useMemo(
    () => new Set(favorites.map((f) => f.songId)),
    [favorites],
  );

  const hasActiveFilter = Boolean(
    query.trim() || selectedSeason || selectedMoment || selectedLetter,
  );

  const filteredSongs = useMemo(() => {
    const q = normalizeText(query);
    return songs
      .filter((song) => {
        if (selectedSeason && song.liturgicalSeason !== selectedSeason) {
          return false;
        }
        if (selectedMoment && song.celebrationMoment !== selectedMoment) {
          return false;
        }
        if (selectedLetter && song.firstLetter !== selectedLetter) {
          return false;
        }
        if (!q) return true;
        const haystack = normalizeText(
          `${song.title} ${song.textAuthor} ${song.musicAuthor} ${song.liturgicalSeason} ${song.celebrationMoment} ${song.lyrics}`,
        );
        return haystack.includes(q);
      })
      .sort((a, b) => a.title.localeCompare(b.title, 'it'));
  }, [songs, query, selectedSeason, selectedMoment, selectedLetter]);

  const savedSongs = useMemo(
    () => songs.filter((s) => favoriteIds.has(s.id)).slice(0, 6),
    [songs, favoriteIds],
  );

  const availableLetters = useMemo(
    () => new Set(songs.map((s) => s.firstLetter)),
    [songs],
  );

  const clearFilters = () => {
    setQuery('');
    setSelectedSeason('');
    setSelectedMoment('');
    setSelectedLetter('');
  };

  const handleOpenLiveItem = (songId: string, title: string) => {
    const matchById = songId ? songs.find((s) => s.id === songId) : undefined;
    if (matchById) {
      onSelectSong(matchById);
      return;
    }
    const normTitle = normalizeText(title);
    const matchByTitle = songs.find((s) => normalizeText(s.title) === normTitle);
    if (matchByTitle) {
      onSelectSong(matchByTitle);
    } else {
      setQuery(title);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const canEditLive = userRole === 'editor' || userRole === 'admin';
  const updatedTime = formatItalianDate(liveSetlist.updatedAt);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 pb-28 lg:pb-16">
      {/* Brand Intro & Search Hero */}
      <section className="mb-8">
        <div className="flex items-center gap-4 mb-5">
          <img
            src={APP_LOGO_PATH}
            alt={settings.appTitle}
            referrerPolicy="no-referrer"
            className="hidden sm:block w-14 h-14 rounded-full object-contain bg-white border border-neutral-200 shrink-0"
          />
          <div>
            <h1 className="font-display text-4xl sm:text-5xl text-brand leading-none text-balance">
              {settings.appTitle}
            </h1>
            <p className="text-sm sm:text-base text-neutral-600 mt-1">
              {settings.appSubtitle}
              {settings.parishName && settings.parishName !== 'Parrocchia'
                ? ` · ${settings.parishName}`
                : ''}
            </p>
          </div>
        </div>

        {/* Full-Text Search Bar */}
        <div className="bg-white rounded-3xl p-2 shadow-sm border border-neutral-200/80 flex items-center gap-2">
          <div className="pl-3 text-neutral-400 shrink-0">
            <Search className="w-5 h-5" />
          </div>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cerca per titolo, frase del testo o autore…"
            aria-label="Cerca canti a tutto testo"
            className="flex-1 bg-transparent py-3 text-sm sm:text-base text-neutral-900 placeholder:text-neutral-400 focus:outline-none min-w-0"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Cancella ricerca"
              className="min-w-[40px] min-h-[40px] rounded-xl flex items-center justify-center text-neutral-400 hover:text-neutral-700 hover:bg-neutral-100 cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowFilters((v) => !v)}
            aria-expanded={showFilters}
            className={`min-h-[44px] px-3.5 rounded-2xl text-sm font-medium flex items-center gap-2 transition-colors cursor-pointer shrink-0 whitespace-nowrap ${
              showFilters || selectedSeason || selectedMoment || selectedLetter
                ? 'bg-brand text-white'
                : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
            }`}
          >
            <SlidersHorizontal className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">Filtri</span>
          </button>
        </div>

        {/* Expandable Interactive Filter Panel */}
        {showFilters && (
          <div className="mt-3 bg-white rounded-3xl p-5 border border-neutral-200/80 shadow-sm space-y-5">
            <div>
              <p className="text-xs font-medium text-neutral-500 mb-2">
                Tempo dell’anno liturgico
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedSeason('')}
                  className={`px-3 py-2 rounded-xl text-xs font-medium transition-colors min-h-[38px] cursor-pointer whitespace-nowrap ${
                    !selectedSeason
                      ? 'bg-brand text-white'
                      : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
                  }`}
                >
                  Tutti
                </button>
                {settings.liturgicalSeasons.map((season) => (
                  <button
                    key={season}
                    type="button"
                    onClick={() =>
                      setSelectedSeason((prev) => (prev === season ? '' : season))
                    }
                    className={`px-3 py-2 rounded-xl text-xs font-medium transition-colors min-h-[38px] cursor-pointer whitespace-nowrap ${
                      selectedSeason === season
                        ? 'bg-brand text-white'
                        : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
                    }`}
                  >
                    {season}
                  </button>
                ))}
              </div>
            </div>

            <div className="border-t border-neutral-100 pt-4">
              <p className="text-xs font-medium text-neutral-500 mb-2">
                Momento della celebrazione
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedMoment('')}
                  className={`px-3 py-2 rounded-xl text-xs font-medium transition-colors min-h-[38px] cursor-pointer whitespace-nowrap ${
                    !selectedMoment
                      ? 'bg-brand text-white'
                      : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
                  }`}
                >
                  Tutti
                </button>
                {settings.celebrationMoments.map((moment) => (
                  <button
                    key={moment}
                    type="button"
                    onClick={() =>
                      setSelectedMoment((prev) => (prev === moment ? '' : moment))
                    }
                    className={`px-3 py-2 rounded-xl text-xs font-medium transition-colors min-h-[38px] cursor-pointer whitespace-nowrap ${
                      selectedMoment === moment
                        ? 'bg-brand text-white'
                        : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
                    }`}
                  >
                    {moment}
                  </button>
                ))}
              </div>
            </div>

            <div className="border-t border-neutral-100 pt-4">
              <p className="text-xs font-medium text-neutral-500 mb-2">
                Lettera iniziale del titolo
              </p>
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
                <button
                  type="button"
                  onClick={() => setSelectedLetter('')}
                  className={`px-3 min-h-[38px] rounded-xl text-xs font-medium shrink-0 transition-colors cursor-pointer ${
                    !selectedLetter
                      ? 'bg-brand text-white'
                      : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
                  }`}
                >
                  Tutte
                </button>
                {ALPHABET.map((letter) => {
                  const hasSongs = availableLetters.has(letter);
                  return (
                    <button
                      key={letter}
                      type="button"
                      disabled={!hasSongs && selectedLetter !== letter}
                      onClick={() =>
                        setSelectedLetter((prev) => (prev === letter ? '' : letter))
                      }
                      className={`min-w-[38px] min-h-[38px] rounded-xl text-xs font-medium shrink-0 transition-colors ${
                        selectedLetter === letter
                          ? 'bg-brand text-white cursor-pointer'
                          : hasSongs
                            ? 'bg-neutral-100 text-neutral-800 hover:bg-neutral-200 cursor-pointer'
                            : 'bg-neutral-50 text-neutral-300 cursor-not-allowed'
                      }`}
                    >
                      {letter}
                    </button>
                  );
                })}
              </div>
            </div>

            {hasActiveFilter && (
              <div className="flex justify-end pt-1">
                <button
                  type="button"
                  onClick={clearFilters}
                  className="text-xs font-medium text-brand hover:underline cursor-pointer min-h-[36px] px-2"
                >
                  Azzera tutti i filtri
                </button>
              </div>
            )}
          </div>
        )}

        {/* Active filter summary line */}
        {hasActiveFilter && !showFilters && (
          <div className="flex flex-wrap items-center gap-2 mt-3 px-1 text-xs text-neutral-600">
            <span>
              {filteredSongs.length}{' '}
              {filteredSongs.length === 1 ? 'canto trovato' : 'canti trovati'}
            </span>
            {selectedSeason && (
              <>
                <span aria-hidden="true">·</span>
                <span>{selectedSeason}</span>
              </>
            )}
            {selectedMoment && (
              <>
                <span aria-hidden="true">·</span>
                <span>{selectedMoment}</span>
              </>
            )}
            {selectedLetter && (
              <>
                <span aria-hidden="true">·</span>
                <span>Lettera {selectedLetter}</span>
              </>
            )}
            <button
              type="button"
              onClick={clearFilters}
              className="ml-auto text-brand font-medium hover:underline cursor-pointer"
            >
              Azzera
            </button>
          </div>
        )}
      </section>

      {/* Search Results View (shown immediately when user searches or filters) */}
      {hasActiveFilter ? (
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-2xl sm:text-3xl text-neutral-900">
              Risultati ricerca
            </h2>
            <button
              type="button"
              onClick={clearFilters}
              className="text-xs font-medium text-brand hover:underline cursor-pointer min-h-[36px]"
            >
              Torna alla Home
            </button>
          </div>

          {filteredSongs.length === 0 ? (
            <div className="bg-white rounded-3xl p-8 text-center border border-neutral-200/80">
              <p className="text-neutral-700 font-medium mb-1">
                Nessun canto trovato
              </p>
              <p className="text-sm text-neutral-500 mb-5">
                Prova con una parola diversa o rimuovi alcuni filtri.
              </p>
              <button
                type="button"
                onClick={clearFilters}
                className="px-4 py-2.5 rounded-xl bg-brand text-white text-sm font-medium hover:bg-brand-dark cursor-pointer min-h-[44px]"
              >
                Mostra tutti i canti
              </button>
            </div>
          ) : (
            <div className="bg-white rounded-3xl border border-neutral-200/80 divide-y divide-neutral-100 overflow-hidden shadow-sm">
              {filteredSongs.map((song) => {
                const snippet = findLyricSnippet(song, query);
                const isFav = favoriteIds.has(song.id);
                return (
                  <div
                    key={song.id}
                    className="flex items-center gap-2 pr-2 hover:bg-neutral-50 transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => onSelectSong(song)}
                      className="flex-1 text-left px-5 py-4 min-w-0 cursor-pointer"
                    >
                      <p className="font-display text-2xl text-neutral-900 leading-tight truncate">
                        {song.title}
                      </p>
                      <p className="text-xs text-neutral-500 mt-1 truncate">
                        {song.celebrationMoment} · {song.liturgicalSeason}
                        {song.textAuthor ? ` · ${song.textAuthor}` : ''}
                      </p>
                      {snippet && (
                        <p className="text-xs text-brand italic mt-1.5 line-clamp-1">
                          “{snippet}”
                        </p>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleFavorite(song)}
                      aria-label={isFav ? 'Rimuovi dai preferiti' : 'Salva nei preferiti'}
                      className={`min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center shrink-0 cursor-pointer ${
                        isFav ? 'text-brand' : 'text-neutral-300 hover:text-neutral-500'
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
          )}
        </section>
      ) : (
        /* Default Homepage 2-Column Responsive Layout */
        <div className="grid grid-cols-1 lg:grid-cols-[1.25fr_0.95fr] gap-6 lg:gap-8 items-start">
          {/* Primary Focus: Canti in diretta */}
          <section className="bg-white rounded-3xl border border-neutral-200/80 shadow-sm overflow-hidden">
            <div className="px-6 pt-6 pb-4 flex items-start justify-between gap-4 border-b border-neutral-100">
              <div>
                <div className="flex items-center gap-2 text-brand text-xs font-medium mb-1">
                  <Radio className="w-4 h-4 shrink-0" />
                  <span>Canti in diretta</span>
                </div>
                <h2 className="font-display text-3xl text-neutral-900 leading-tight">
                  {liveSetlist.celebrationTitle || 'Celebrazione di oggi'}
                </h2>
                <p className="text-xs text-neutral-500 mt-1">
                  {liveSetlist.celebrationDate}
                  {updatedTime ? ` · Aggiornato ${updatedTime}` : ''}
                </p>
              </div>
              {canEditLive && (
                <button
                  type="button"
                  onClick={() => onNavigate('live-editor')}
                  className="px-3.5 py-2 rounded-xl bg-brand text-white text-xs font-medium hover:bg-brand-dark transition-colors shrink-0 min-h-[40px] cursor-pointer whitespace-nowrap"
                >
                  Modifica
                </button>
              )}
            </div>

            {!liveSetlist.isActive || liveSetlist.items.length === 0 ? (
              <div className="px-6 py-10 text-center">
                <p className="text-sm font-medium text-neutral-700">
                  Nessun canto in diretta al momento
                </p>
                <p className="text-xs text-neutral-500 mt-1">
                  Durante le celebrazioni troverai qui i canti scelti in tempo reale.
                </p>
              </div>
            ) : (
              <ol className="divide-y divide-neutral-100">
                {liveSetlist.items.map((item, idx) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => handleOpenLiveItem(item.songId, item.title)}
                      className="w-full px-6 py-4 flex items-center gap-4 text-left hover:bg-neutral-50 transition-colors cursor-pointer min-h-[64px]"
                    >
                      <span className="text-sm font-bold text-brand tabular-nums w-6 shrink-0">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs text-neutral-500 font-medium">
                          {item.moment || 'Canto'}
                          {item.note ? ` · ${item.note}` : ''}
                        </p>
                        <p className="font-display text-2xl text-neutral-900 leading-tight truncate">
                          {item.title}
                        </p>
                      </div>
                      <ChevronRight className="w-5 h-5 text-neutral-300 shrink-0" />
                    </button>
                  </li>
                ))}
              </ol>
            )}
          </section>

          {/* Secondary Column: Saved Favorites & Quick Index */}
          <div className="space-y-6">
            <section className="bg-white rounded-3xl border border-neutral-200/80 shadow-sm p-6">
              <div className="flex items-center justify-between gap-2 mb-4">
                <h2 className="font-display text-2xl text-neutral-900">
                  I tuoi canti salvati
                </h2>
                {userRole !== 'guest' && savedSongs.length > 0 && (
                  <button
                    type="button"
                    onClick={() => onNavigate('favorites')}
                    className="text-xs font-medium text-brand hover:underline cursor-pointer whitespace-nowrap"
                  >
                    Vedi tutti
                  </button>
                )}
              </div>

              {userRole === 'guest' ? (
                <div>
                  <p className="text-sm text-neutral-600 leading-relaxed mb-4">
                    Registrati gratuitamente con email, cellulare o Google per salvare i tuoi canti preferiti e ritrovarli subito.
                  </p>
                  <button
                    type="button"
                    onClick={onOpenAuth}
                    className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-brand text-white text-sm font-medium hover:bg-brand-dark transition-colors cursor-pointer"
                  >
                    Accedi o registrati
                  </button>
                </div>
              ) : savedSongs.length === 0 ? (
                <p className="text-sm text-neutral-600 leading-relaxed">
                  Non hai ancora salvato nessun canto. Apri una scheda e tocca il cuore per aggiungerla qui.
                </p>
              ) : (
                <ul className="divide-y divide-neutral-100 -mx-2">
                  {savedSongs.map((song) => (
                    <li key={song.id}>
                      <button
                        type="button"
                        onClick={() => onSelectSong(song)}
                        className="w-full px-2 py-3 flex items-center justify-between gap-3 text-left rounded-xl hover:bg-neutral-50 transition-colors cursor-pointer min-h-[52px]"
                      >
                        <div className="min-w-0">
                          <p className="font-medium text-sm text-neutral-900 truncate">
                            {song.title}
                          </p>
                          <p className="text-xs text-neutral-500 truncate">
                            {song.celebrationMoment}
                          </p>
                        </div>
                        <ChevronRight className="w-4 h-4 text-neutral-300 shrink-0" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            {/* Quick Directory Action */}
            <section className="bg-brand text-white rounded-3xl p-6 shadow-sm">
              <h2 className="font-display text-3xl leading-tight mb-1.5">
                Sfoglia il libretto
              </h2>
              <p className="text-sm text-white/90 mb-5 leading-relaxed">
                {songs.length}{' '}
                {songs.length === 1 ? 'canto disponibile' : 'canti disponibili'} in ordine alfabetico con testi completi e ascolto esterno.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('index')}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-white text-brand text-sm font-bold hover:bg-neutral-50 transition-colors cursor-pointer inline-flex items-center gap-2"
              >
                <span>Apri indice A–Z</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </section>
          </div>
        </div>
      )}
    </div>
  );
}
