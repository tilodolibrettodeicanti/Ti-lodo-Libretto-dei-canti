import React, { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  Database,
  KeyRound,
  Music2,
  Palette,
  Pencil,
  Plus,
  RotateCcw,
  Tags,
  Trash2,
} from 'lucide-react';
import { getFirebaseErrorMessage, getFirstLetter } from '../lib/utils';
import {
  CODE_ID_REGEX,
  HEX_COLOR_REGEX,
  LIMITS,
  type AppSettings,
  type EditorAccess,
  type EditorCode,
  type Song,
} from '../types';

interface AdminViewProps {
  settings: AppSettings;
  songs: Song[];
  hasCloudSongs: boolean;
  editorCodes: EditorCode[];
  editorAccessList: EditorAccess[];
  editingSongRequest: Song | null;
  onClearEditRequest: () => void;
  onSaveSong: (song: Omit<Song, 'createdBy' | 'createdAt' | 'updatedAt'>, isNew: boolean) => Promise<void>;
  onDeleteSong: (songId: string) => Promise<void>;
  onSeedStarterSongs: () => Promise<void>;
  onSaveSettings: (next: Omit<AppSettings, 'updatedAt'>) => Promise<void>;
  onCreateCode: (codeId: string, label: string) => Promise<void>;
  onToggleCode: (code: EditorCode) => Promise<void>;
  onDeleteCode: (codeId: string) => Promise<void>;
  onRevokeEditor: (userId: string) => Promise<void>;
  onPreviewSplash: () => void;
}

type AdminTab = 'songs' | 'codes' | 'branding' | 'categories';

export function AdminView({
  settings,
  songs,
  hasCloudSongs,
  editorCodes,
  editorAccessList,
  editingSongRequest,
  onClearEditRequest,
  onSaveSong,
  onDeleteSong,
  onSeedStarterSongs,
  onSaveSettings,
  onCreateCode,
  onToggleCode,
  onDeleteCode,
  onRevokeEditor,
  onPreviewSplash,
}: AdminViewProps) {
  const [tab, setTab] = useState<AdminTab>('songs');
  const [feedback, setFeedback] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [busy, setBusy] = useState(false);

  // Song form state
  const [editingSongId, setEditingSongId] = useState<string | null>(null);
  const [songTitle, setSongTitle] = useState('');
  const [textAuthor, setTextAuthor] = useState('');
  const [musicAuthor, setMusicAuthor] = useState('');
  const [liturgicalSeason, setLiturgicalSeason] = useState(
    settings.liturgicalSeasons[0] || 'Tutti i tempi',
  );
  const [celebrationMoment, setCelebrationMoment] = useState(
    settings.celebrationMoments[0] || 'Ingresso',
  );
  const [audioUrl, setAudioUrl] = useState('');
  const [lyrics, setLyrics] = useState('');

  // Code form state
  const [newCodeId, setNewCodeId] = useState('');
  const [newCodeLabel, setNewCodeLabel] = useState('');
  const [copiedCode, setCopiedCode] = useState('');

  // Branding form state
  const [appTitle, setAppTitle] = useState(settings.appTitle);
  const [appSubtitle, setAppSubtitle] = useState(settings.appSubtitle);
  const [parishName, setParishName] = useState(settings.parishName);
  const [welcomeMessage, setWelcomeMessage] = useState(settings.welcomeMessage);
  const [primaryColor, setPrimaryColor] = useState(settings.primaryColor);
  const [splashEnabled, setSplashEnabled] = useState(settings.splashEnabled);
  const [splashDurationMs, setSplashDurationMs] = useState(
    settings.splashDurationMs,
  );

  // Categories form state
  const [newSeason, setNewSeason] = useState('');
  const [newMoment, setNewMoment] = useState('');

  useEffect(() => {
    setAppTitle(settings.appTitle);
    setAppSubtitle(settings.appSubtitle);
    setParishName(settings.parishName);
    setWelcomeMessage(settings.welcomeMessage);
    setPrimaryColor(settings.primaryColor);
    setSplashEnabled(settings.splashEnabled);
    setSplashDurationMs(settings.splashDurationMs);
  }, [settings]);

  useEffect(() => {
    if (editingSongRequest) {
      setTab('songs');
      loadSongIntoForm(editingSongRequest);
      onClearEditRequest();
    }
  }, [editingSongRequest, onClearEditRequest]);

  const showToast = (msg: string) => {
    setErrorMsg('');
    setFeedback(msg);
    window.setTimeout(() => setFeedback(''), 3200);
  };

  const resetSongForm = () => {
    setEditingSongId(null);
    setSongTitle('');
    setTextAuthor('');
    setMusicAuthor('');
    setLiturgicalSeason(settings.liturgicalSeasons[0] || 'Tutti i tempi');
    setCelebrationMoment(settings.celebrationMoments[0] || 'Ingresso');
    setAudioUrl('');
    setLyrics('');
  };

  const loadSongIntoForm = (song: Song) => {
    setEditingSongId(song.isStarter ? null : song.id);
    setSongTitle(song.title);
    setTextAuthor(song.textAuthor);
    setMusicAuthor(song.musicAuthor);
    setLiturgicalSeason(song.liturgicalSeason);
    setCelebrationMoment(song.celebrationMoment);
    setAudioUrl(song.audioUrl);
    setLyrics(song.lyrics);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSongSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!songTitle.trim() || !lyrics.trim()) {
      setErrorMsg('Titolo e testo del canto sono obbligatori.');
      return;
    }
    const cleanUrl = audioUrl.trim();
    if (cleanUrl && !/^https?:\/\/.+/.test(cleanUrl)) {
      setErrorMsg('Il link di ascolto deve iniziare con https:// oppure http://');
      return;
    }
    setBusy(true);
    try {
      await onSaveSong(
        {
          id: editingSongId || '',
          title: songTitle.trim().slice(0, LIMITS.songTitle),
          firstLetter: getFirstLetter(songTitle.trim()),
          textAuthor: textAuthor.trim().slice(0, LIMITS.author),
          musicAuthor: musicAuthor.trim().slice(0, LIMITS.author),
          lyrics: lyrics.trim().slice(0, LIMITS.lyrics),
          liturgicalSeason: liturgicalSeason.slice(0, LIMITS.category),
          celebrationMoment: celebrationMoment.slice(0, LIMITS.category),
          audioUrl: cleanUrl.slice(0, LIMITS.audioUrl),
        },
        !editingSongId,
      );
      showToast(editingSongId ? 'Canto aggiornato.' : 'Nuovo canto aggiunto al libretto.');
      resetSongForm();
    } catch (err) {
      setErrorMsg(getFirebaseErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const handleCodeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    const code = newCodeId.trim().toUpperCase();
    if (!CODE_ID_REGEX.test(code)) {
      setErrorMsg('Il codice deve contenere da 4 a 32 caratteri (A–Z, 0–9, - o _).');
      return;
    }
    if (!newCodeLabel.trim()) {
      setErrorMsg('Aggiungi una descrizione (es. "Coro parrocchiale").');
      return;
    }
    setBusy(true);
    try {
      await onCreateCode(code, newCodeLabel.trim().slice(0, LIMITS.codeLabel));
      setNewCodeId('');
      setNewCodeLabel('');
      showToast(`Codice ${code} creato.`);
    } catch (err) {
      setErrorMsg(getFirebaseErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const handleBrandingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!HEX_COLOR_REGEX.test(primaryColor)) {
      setErrorMsg('Inserisci un colore esadecimale valido, es. #cf3c3c.');
      return;
    }
    setBusy(true);
    try {
      await onSaveSettings({
        appTitle: appTitle.trim().slice(0, LIMITS.appTitle) || 'Ti lodo!',
        appSubtitle: appSubtitle.trim().slice(0, LIMITS.appSubtitle) || 'Libretto dei canti',
        parishName: parishName.trim().slice(0, LIMITS.parishName),
        welcomeMessage: welcomeMessage.trim().slice(0, LIMITS.welcomeMessage),
        primaryColor,
        splashEnabled,
        splashDurationMs: Math.min(Math.max(Number(splashDurationMs) || 1600, 500), 5000),
        liturgicalSeasons: settings.liturgicalSeasons,
        celebrationMoments: settings.celebrationMoments,
      });
      showToast('Grafica e impostazioni aggiornate per tutti i dispositivi.');
    } catch (err) {
      setErrorMsg(getFirebaseErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const handleUpdateCategories = async (
    nextSeasons: string[],
    nextMoments: string[],
  ) => {
    setBusy(true);
    setErrorMsg('');
    try {
      await onSaveSettings({
        ...settings,
        liturgicalSeasons: nextSeasons.slice(0, LIMITS.seasonsMax),
        celebrationMoments: nextMoments.slice(0, LIMITS.momentsMax),
      });
      showToast('Categorie aggiornate.');
    } catch (err) {
      setErrorMsg(getFirebaseErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const tabs: { id: AdminTab; label: string; icon: typeof Music2 }[] = [
    { id: 'songs', label: 'Canti', icon: Music2 },
    { id: 'codes', label: 'Codici', icon: KeyRound },
    { id: 'branding', label: 'Grafica', icon: Palette },
    { id: 'categories', label: 'Categorie', icon: Tags },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 pb-28 lg:pb-16">
      <div className="mb-6">
        <h1 className="font-display text-4xl sm:text-5xl text-brand leading-none">
          Pannello Admin
        </h1>
        <p className="text-sm text-neutral-600 mt-1.5">
          Gestisci canti, codici autorizzati, colori, testi e categorie dell’app.
        </p>
      </div>

      {/* Tab Navigation */}
      <div className="flex items-center gap-1 p-1 bg-neutral-200/70 rounded-2xl mb-6 overflow-x-auto no-scrollbar">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setTab(t.id);
                setErrorMsg('');
              }}
              className={`flex-1 min-w-[92px] min-h-[42px] px-3 py-2 rounded-xl text-sm font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                active
                  ? 'bg-white text-neutral-900 shadow-sm'
                  : 'text-neutral-600 hover:text-neutral-900'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {feedback && (
        <div className="mb-4 px-4 py-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-medium flex items-center gap-2">
          <Check className="w-4 h-4 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}
      {errorMsg && (
        <div className="mb-4 px-4 py-3 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-sm">
          {errorMsg}
        </div>
      )}

      {/* TAB 1: SONGS */}
      {tab === 'songs' && (
        <div className="space-y-6">
          {!hasCloudSongs && (
            <div className="bg-brand-soft rounded-3xl p-5 flex flex-wrap items-center justify-between gap-4 border border-brand-soft">
              <div>
                <p className="font-bold text-sm text-neutral-900">
                  Database canti vuoto
                </p>
                <p className="text-xs text-neutral-700 mt-0.5">
                  Stai visualizzando 10 canti di esempio. Vuoi salvarli nel cloud per poterli modificare?
                </p>
              </div>
              <button
                type="button"
                disabled={busy}
                onClick={async () => {
                  setBusy(true);
                  try {
                    await onSeedStarterSongs();
                    showToast('10 canti iniziali salvati nel database.');
                  } catch (err) {
                    setErrorMsg(getFirebaseErrorMessage(err));
                  } finally {
                    setBusy(false);
                  }
                }}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-brand text-white text-sm font-medium hover:bg-brand-dark disabled:opacity-60 cursor-pointer flex items-center gap-2 whitespace-nowrap"
              >
                <Database className="w-4 h-4" />
                <span>Salva repertorio iniziale</span>
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_0.9fr] gap-6 items-start">
            {/* Song Editor Form */}
            <section className="bg-white rounded-3xl border border-neutral-200/80 shadow-sm p-6">
              <div className="flex items-center justify-between gap-2 mb-4">
                <h2 className="font-display text-2xl text-neutral-900">
                  {editingSongId ? 'Modifica canto' : 'Aggiungi nuovo canto'}
                </h2>
                {editingSongId && (
                  <button
                    type="button"
                    onClick={resetSongForm}
                    className="text-xs font-medium text-neutral-500 hover:text-neutral-900 cursor-pointer"
                  >
                    Annulla modifica
                  </button>
                )}
              </div>

              <form onSubmit={handleSongSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-neutral-600 mb-1">
                    Titolo del canto *
                  </label>
                  <input
                    type="text"
                    required
                    value={songTitle}
                    onChange={(e) => setSongTitle(e.target.value)}
                    maxLength={LIMITS.songTitle}
                    placeholder="Es. Ecco quel che abbiamo"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand min-h-[44px]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-neutral-600 mb-1">
                      Autore del testo
                    </label>
                    <input
                      type="text"
                      value={textAuthor}
                      onChange={(e) => setTextAuthor(e.target.value)}
                      maxLength={LIMITS.author}
                      placeholder="Es. G. Pieri"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand min-h-[44px]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-neutral-600 mb-1">
                      Autore della musica
                    </label>
                    <input
                      type="text"
                      value={musicAuthor}
                      onChange={(e) => setMusicAuthor(e.target.value)}
                      maxLength={LIMITS.author}
                      placeholder="Es. M. Frisina"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand min-h-[44px]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-neutral-600 mb-1">
                      Tempo liturgico
                    </label>
                    <select
                      value={liturgicalSeason}
                      onChange={(e) => setLiturgicalSeason(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand min-h-[44px]"
                    >
                      {settings.liturgicalSeasons.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-neutral-600 mb-1">
                      Momento della celebrazione
                    </label>
                    <select
                      value={celebrationMoment}
                      onChange={(e) => setCelebrationMoment(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand min-h-[44px]"
                    >
                      {settings.celebrationMoments.map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-neutral-600 mb-1">
                    Link esterno di riproduzione (YouTube, Spotify, ecc.)
                  </label>
                  <input
                    type="url"
                    value={audioUrl}
                    onChange={(e) => setAudioUrl(e.target.value)}
                    maxLength={LIMITS.audioUrl}
                    placeholder="https://www.youtube.com/watch?v=..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand min-h-[44px]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-neutral-600 mb-1">
                    Testo completo * (inizia il ritornello con “Rit.” per evidenziarlo)
                  </label>
                  <textarea
                    required
                    rows={8}
                    value={lyrics}
                    onChange={(e) => setLyrics(e.target.value)}
                    maxLength={LIMITS.lyrics}
                    placeholder={'Strofa 1...\n\nRit. Ritornello...'}
                    className="w-full px-3.5 py-3 rounded-xl border border-neutral-300 text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-brand"
                  />
                </div>

                <button
                  type="submit"
                  disabled={busy}
                  className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-brand text-white text-sm font-medium hover:bg-brand-dark disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {busy
                    ? 'Salvataggio...'
                    : editingSongId
                      ? 'Salva modifiche canto'
                      : 'Aggiungi canto al libretto'}
                </button>
              </form>
            </section>

            {/* Song Catalog List */}
            <section className="bg-white rounded-3xl border border-neutral-200/80 shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-neutral-100">
                <h2 className="font-display text-2xl text-neutral-900">
                  Catalogo ({songs.length})
                </h2>
              </div>
              <ul className="divide-y divide-neutral-100 max-h-[640px] overflow-y-auto">
                {[...songs]
                  .sort((a, b) => a.title.localeCompare(b.title, 'it'))
                  .map((song) => (
                    <li
                      key={song.id}
                      className="px-5 py-3.5 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <p className="font-medium text-sm text-neutral-900 truncate">
                          {song.title}
                        </p>
                        <p className="text-xs text-neutral-500 truncate">
                          {song.celebrationMoment} · {song.liturgicalSeason}
                        </p>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => loadSongIntoForm(song)}
                          aria-label="Modifica canto"
                          className="min-w-[38px] min-h-[38px] rounded-lg flex items-center justify-center text-neutral-600 hover:bg-neutral-100 cursor-pointer"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        {!song.isStarter && (
                          <button
                            type="button"
                            onClick={async () => {
                              setBusy(true);
                              try {
                                await onDeleteSong(song.id);
                                showToast('Canto eliminato.');
                              } catch (err) {
                                setErrorMsg(getFirebaseErrorMessage(err));
                              } finally {
                                setBusy(false);
                              }
                            }}
                            aria-label="Elimina canto"
                            className="min-w-[38px] min-h-[38px] rounded-lg flex items-center justify-center text-neutral-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </li>
                  ))}
              </ul>
            </section>
          </div>
        </div>
      )}

      {/* TAB 2: AUTHORIZATION CODES & EDITORS */}
      {tab === 'codes' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          <section className="bg-white rounded-3xl border border-neutral-200/80 shadow-sm p-6 space-y-5">
            <div>
              <h2 className="font-display text-2xl text-neutral-900">
                Codici di autorizzazione
              </h2>
              <p className="text-xs text-neutral-500 mt-1">
                Condividi un codice con organisti o membri del coro: lo inseriranno nel loro profilo per sbloccare l’aggiornamento dei canti in diretta.
              </p>
            </div>

            <form onSubmit={handleCodeSubmit} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-neutral-600 mb-1">
                    Codice
                  </label>
                  <input
                    type="text"
                    required
                    value={newCodeId}
                    onChange={(e) => setNewCodeId(e.target.value.toUpperCase())}
                    maxLength={32}
                    placeholder="CORO-2026"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm uppercase tracking-wider focus:outline-none focus:ring-2 focus:ring-brand min-h-[44px]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-600 mb-1">
                    Descrizione
                  </label>
                  <input
                    type="text"
                    required
                    value={newCodeLabel}
                    onChange={(e) => setNewCodeLabel(e.target.value)}
                    maxLength={LIMITS.codeLabel}
                    placeholder="Coro domenica"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand min-h-[44px]"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={busy}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-brand text-white text-sm font-medium hover:bg-brand-dark disabled:opacity-60 cursor-pointer inline-flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                <span>Crea codice</span>
              </button>
            </form>

            <ul className="divide-y divide-neutral-100 border-t border-neutral-100 pt-2">
              {editorCodes.length === 0 ? (
                <li className="py-6 text-center text-sm text-neutral-500">
                  Nessun codice creato.
                </li>
              ) : (
                editorCodes.map((code) => (
                  <li
                    key={code.id}
                    className="py-3.5 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="font-mono text-sm font-bold text-neutral-900">
                        {code.id}
                      </p>
                      <p className="text-xs text-neutral-500 truncate">
                        {code.label} · {code.active ? 'Attivo' : 'Disattivato'}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          void navigator.clipboard?.writeText(code.id);
                          setCopiedCode(code.id);
                          window.setTimeout(() => setCopiedCode(''), 1800);
                        }}
                        className="min-h-[36px] px-2.5 rounded-lg text-xs font-medium text-neutral-600 hover:bg-neutral-100 flex items-center gap-1 cursor-pointer"
                      >
                        {copiedCode === code.id ? (
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                        <span>{copiedCode === code.id ? 'Copiato' : 'Copia'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await onToggleCode(code);
                          showToast(code.active ? 'Codice disattivato.' : 'Codice riattivato.');
                        }}
                        className="min-h-[36px] px-2.5 rounded-lg text-xs font-medium text-neutral-700 hover:bg-neutral-100 cursor-pointer"
                      >
                        {code.active ? 'Disattiva' : 'Attiva'}
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await onDeleteCode(code.id);
                          showToast('Codice eliminato.');
                        }}
                        aria-label="Elimina codice"
                        className="min-w-[36px] min-h-[36px] rounded-lg flex items-center justify-center text-neutral-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </li>
                ))
              )}
            </ul>
          </section>

          <section className="bg-white rounded-3xl border border-neutral-200/80 shadow-sm p-6">
            <h2 className="font-display text-2xl text-neutral-900 mb-1">
              Utenti autorizzati ({editorAccessList.length})
            </h2>
            <p className="text-xs text-neutral-500 mb-4">
              Puoi revocare in qualsiasi momento l’accesso di un account ai canti in diretta.
            </p>
            <ul className="divide-y divide-neutral-100">
              {editorAccessList.length === 0 ? (
                <li className="py-6 text-center text-sm text-neutral-500">
                  Nessun editor ha ancora riscattato un codice.
                </li>
              ) : (
                editorAccessList.map((ed) => (
                  <li
                    key={ed.userId}
                    className="py-3.5 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="font-medium text-sm text-neutral-900 truncate">
                        {ed.displayName}
                      </p>
                      <p className="text-xs text-neutral-500 truncate">
                        Codice: {ed.codeId} · {ed.active ? 'Abilitato' : 'Revocato'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await onRevokeEditor(ed.userId);
                        showToast('Autorizzazione revocata.');
                      }}
                      className="min-h-[36px] px-3 rounded-lg text-xs font-medium text-red-700 hover:bg-red-50 cursor-pointer shrink-0"
                    >
                      Revoca
                    </button>
                  </li>
                ))
              )}
            </ul>
          </section>
        </div>
      )}

      {/* TAB 3: BRANDING & SPLASH */}
      {tab === 'branding' && (
        <section className="max-w-2xl bg-white rounded-3xl border border-neutral-200/80 shadow-sm p-6">
          <h2 className="font-display text-2xl text-neutral-900 mb-4">
            Grafica, colori e testi dell’app
          </h2>
          <form onSubmit={handleBrandingSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-neutral-600 mb-1">
                  Nome dell’app
                </label>
                <input
                  type="text"
                  required
                  value={appTitle}
                  onChange={(e) => setAppTitle(e.target.value)}
                  maxLength={LIMITS.appTitle}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand min-h-[44px]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-neutral-600 mb-1">
                  Sottotitolo
                </label>
                <input
                  type="text"
                  required
                  value={appSubtitle}
                  onChange={(e) => setAppSubtitle(e.target.value)}
                  maxLength={LIMITS.appSubtitle}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand min-h-[44px]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-neutral-600 mb-1">
                Nome della parrocchia
              </label>
              <input
                type="text"
                value={parishName}
                onChange={(e) => setParishName(e.target.value)}
                maxLength={LIMITS.parishName}
                placeholder="Es. Parrocchia San Marco"
                className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand min-h-[44px]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-neutral-600 mb-1">
                Colore principale identitario
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={HEX_COLOR_REGEX.test(primaryColor) ? primaryColor : '#cf3c3c'}
                  onChange={(e) => setPrimaryColor(e.target.value)}
                  className="w-12 h-11 rounded-xl border border-neutral-300 cursor-pointer p-1 bg-white"
                />
                <input
                  type="text"
                  value={primaryColor}
                  onChange={(e) => setPrimaryColor(e.target.value)}
                  maxLength={7}
                  className="w-32 px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-brand min-h-[44px]"
                />
                <button
                  type="button"
                  onClick={() => setPrimaryColor('#cf3c3c')}
                  className="min-h-[40px] px-3 rounded-xl text-xs font-medium text-neutral-600 hover:bg-neutral-100 cursor-pointer inline-flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Ripristina #cf3c3c
                </button>
              </div>
            </div>

            <div className="border-t border-neutral-100 pt-4 space-y-3">
              <label className="flex items-center gap-2.5 text-sm text-neutral-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={splashEnabled}
                  onChange={(e) => setSplashEnabled(e.target.checked)}
                  className="w-4 h-4 accent-[#cf3c3c]"
                />
                <span>Mostra schermata rossa iniziale con logo all’apertura</span>
              </label>

              <div className="flex flex-wrap items-center gap-3">
                <label className="text-xs font-medium text-neutral-600">
                  Durata (ms):
                </label>
                <input
                  type="number"
                  min={500}
                  max={5000}
                  step={100}
                  value={splashDurationMs}
                  onChange={(e) => setSplashDurationMs(Number(e.target.value))}
                  className="w-28 px-3 py-2 rounded-xl border border-neutral-300 text-sm tabular-nums min-h-[40px]"
                />
                <button
                  type="button"
                  onClick={onPreviewSplash}
                  className="min-h-[40px] px-3.5 rounded-xl border border-neutral-300 text-xs font-medium text-neutral-700 hover:bg-neutral-50 cursor-pointer"
                >
                  Anteprima schermata iniziale
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={busy}
              className="min-h-[48px] px-6 py-3 rounded-xl bg-brand text-white text-sm font-medium hover:bg-brand-dark disabled:opacity-60 cursor-pointer"
            >
              {busy ? 'Salvataggio...' : 'Salva grafica per tutti'}
            </button>
          </form>
        </section>
      )}

      {/* TAB 4: CATEGORIES */}
      {tab === 'categories' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          <section className="bg-white rounded-3xl border border-neutral-200/80 shadow-sm p-6 space-y-4">
            <h2 className="font-display text-2xl text-neutral-900">
              Tempi dell’anno liturgico
            </h2>
            <div className="flex gap-2">
              <input
                type="text"
                value={newSeason}
                onChange={(e) => setNewSeason(e.target.value)}
                maxLength={LIMITS.category}
                placeholder="Nuovo tempo liturgico"
                className="flex-1 px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand min-h-[44px]"
              />
              <button
                type="button"
                disabled={busy || !newSeason.trim()}
                onClick={async () => {
                  const val = newSeason.trim();
                  if (settings.liturgicalSeasons.includes(val)) return;
                  await handleUpdateCategories(
                    [...settings.liturgicalSeasons, val],
                    settings.celebrationMoments,
                  );
                  setNewSeason('');
                }}
                className="min-h-[44px] px-4 rounded-xl bg-brand text-white text-sm font-medium hover:bg-brand-dark disabled:opacity-50 cursor-pointer"
              >
                Aggiungi
              </button>
            </div>
            <ul className="divide-y divide-neutral-100">
              {settings.liturgicalSeasons.map((s) => (
                <li
                  key={s}
                  className="py-2.5 flex items-center justify-between text-sm"
                >
                  <span>{s}</span>
                  <button
                    type="button"
                    disabled={settings.liturgicalSeasons.length <= 1}
                    onClick={() =>
                      void handleUpdateCategories(
                        settings.liturgicalSeasons.filter((x) => x !== s),
                        settings.celebrationMoments,
                      )
                    }
                    className="min-w-[36px] min-h-[36px] rounded-lg flex items-center justify-center text-neutral-400 hover:text-red-600 disabled:opacity-30 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </li>
              ))}
            </ul>
          </section>

          <section className="bg-white rounded-3xl border border-neutral-200/80 shadow-sm p-6 space-y-4">
            <h2 className="font-display text-2xl text-neutral-900">
              Momenti della celebrazione
            </h2>
            <div className="flex gap-2">
              <input
                type="text"
                value={newMoment}
                onChange={(e) => setNewMoment(e.target.value)}
                maxLength={LIMITS.category}
                placeholder="Nuovo momento"
                className="flex-1 px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand min-h-[44px]"
              />
              <button
                type="button"
                disabled={busy || !newMoment.trim()}
                onClick={async () => {
                  const val = newMoment.trim();
                  if (settings.celebrationMoments.includes(val)) return;
                  await handleUpdateCategories(
                    settings.liturgicalSeasons,
                    [...settings.celebrationMoments, val],
                  );
                  setNewMoment('');
                }}
                className="min-h-[44px] px-4 rounded-xl bg-brand text-white text-sm font-medium hover:bg-brand-dark disabled:opacity-50 cursor-pointer"
              >
                Aggiungi
              </button>
            </div>
            <ul className="divide-y divide-neutral-100">
              {settings.celebrationMoments.map((m) => (
                <li
                  key={m}
                  className="py-2.5 flex items-center justify-between text-sm"
                >
                  <span>{m}</span>
                  <button
                    type="button"
                    disabled={settings.celebrationMoments.length <= 1}
                    onClick={() =>
                      void handleUpdateCategories(
                        settings.liturgicalSeasons,
                        settings.celebrationMoments.filter((x) => x !== m),
                      )
                    }
                    className="min-w-[36px] min-h-[36px] rounded-lg flex items-center justify-center text-neutral-400 hover:text-red-600 disabled:opacity-30 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </li>
              ))}
            </ul>
          </section>
        </div>
      )}
    </div>
  );
}
