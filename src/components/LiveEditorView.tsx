import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Plus,
  Radio,
  Trash2,
} from 'lucide-react';
import { getFirebaseErrorMessage, normalizeText } from '../lib/utils';
import type {
  AppSettings,
  LiveSetlist,
  LiveSetlistItem,
  Song,
} from '../types';
import { LIMITS } from '../types';

interface LiveEditorViewProps {
  settings: AppSettings;
  songs: Song[];
  liveSetlist: LiveSetlist;
  onSaveSetlist: (next: Omit<LiveSetlist, 'updatedAt' | 'updatedByUid' | 'updatedByName'>) => Promise<void>;
}

export function LiveEditorView({
  settings,
  songs,
  liveSetlist,
  onSaveSetlist,
}: LiveEditorViewProps) {
  const [celebrationTitle, setCelebrationTitle] = useState(
    liveSetlist.celebrationTitle,
  );
  const [celebrationDate, setCelebrationDate] = useState(
    liveSetlist.celebrationDate,
  );
  const [isActive, setIsActive] = useState(liveSetlist.isActive);
  const [items, setItems] = useState<LiveSetlistItem[]>(liveSetlist.items);

  // Keyboard-first quick add state
  const [momentInput, setMomentInput] = useState('Ingresso');
  const [titleInput, setTitleInput] = useState('');
  const [selectedSongId, setSelectedSongId] = useState('');
  const [noteInput, setNoteInput] = useState('');

  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    if (!dirty) {
      setCelebrationTitle(liveSetlist.celebrationTitle);
      setCelebrationDate(liveSetlist.celebrationDate);
      setIsActive(liveSetlist.isActive);
      setItems(liveSetlist.items);
    }
  }, [liveSetlist, dirty]);

  const suggestions = useMemo(() => {
    const q = normalizeText(titleInput);
    if (!q || q.length < 1) return [];
    return songs
      .filter(
        (s) =>
          normalizeText(s.title).includes(q) ||
          normalizeText(s.lyrics).includes(q),
      )
      .slice(0, 6);
  }, [songs, titleInput]);

  const quickMoments = useMemo(
    () => settings.celebrationMoments.slice(0, 10),
    [settings.celebrationMoments],
  );

  const persistNow = async (
    nextItems: LiveSetlistItem[],
    nextTitle = celebrationTitle,
    nextDate = celebrationDate,
    nextActive = isActive,
  ) => {
    setSaving(true);
    setErrorMsg('');
    setStatusMsg('');
    try {
      await onSaveSetlist({
        celebrationTitle: nextTitle.trim().slice(0, LIMITS.liveTitle),
        celebrationDate: nextDate.trim().slice(0, LIMITS.liveDate),
        isActive: nextActive,
        items: nextItems.slice(0, LIMITS.liveItemsMax),
      });
      setDirty(false);
      setStatusMsg('Canti in diretta aggiornati.');
      window.setTimeout(() => setStatusMsg(''), 3000);
    } catch (err) {
      setErrorMsg(getFirebaseErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleAddItem = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const cleanTitle = titleInput.trim();
    if (!cleanTitle) {
      setErrorMsg('Scrivi il titolo del canto prima di aggiungerlo.');
      return;
    }
    if (items.length >= LIMITS.liveItemsMax) {
      setErrorMsg(`Puoi inserire al massimo ${LIMITS.liveItemsMax} canti.`);
      return;
    }

    // Match exact catalog title if user typed it directly without clicking a suggestion
    const autoMatch =
      selectedSongId
        ? songs.find((s) => s.id === selectedSongId)
        : songs.find(
            (s) => normalizeText(s.title) === normalizeText(cleanTitle),
          );

    const newItem: LiveSetlistItem = {
      id: `live-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      moment: momentInput.trim().slice(0, LIMITS.category) || 'Canto',
      title: cleanTitle.slice(0, LIMITS.songTitle),
      songId: autoMatch ? autoMatch.id : '',
      note: noteInput.trim().slice(0, LIMITS.liveNote),
    };

    const nextItems = [...items, newItem];
    setItems(nextItems);
    setTitleInput('');
    setSelectedSongId('');
    setNoteInput('');
    setErrorMsg('');
    setDirty(true);

    // Advance moment naturally for quick entry during Mass
    const currentIdx = quickMoments.indexOf(momentInput);
    if (currentIdx >= 0 && currentIdx < quickMoments.length - 1) {
      setMomentInput(quickMoments[currentIdx + 1]);
    }

    await persistNow(nextItems);
  };

  const handlePickSuggestion = (song: Song) => {
    setTitleInput(song.title);
    setSelectedSongId(song.id);
    if (!momentInput.trim()) {
      setMomentInput(song.celebrationMoment);
    }
  };

  const handleMove = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= items.length) return;
    const copy = [...items];
    [copy[index], copy[target]] = [copy[target], copy[index]];
    setItems(copy);
    setDirty(true);
  };

  const handleRemove = (id: string) => {
    const next = items.filter((it) => it.id !== id);
    setItems(next);
    setDirty(true);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-6 pb-28 lg:pb-16">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2 text-brand text-xs font-medium mb-1">
            <Radio className="w-4 h-4" />
            <span>Area autorizzati</span>
          </div>
          <h1 className="font-display text-4xl sm:text-5xl text-brand leading-none">
            Canti in diretta
          </h1>
          <p className="text-sm text-neutral-600 mt-1.5">
            Scrivi il titolo da tastiera per aggiungerlo subito alla homepage di tutti i fedeli.
          </p>
        </div>

        <button
          type="button"
          disabled={saving}
          onClick={() => void persistNow(items)}
          className="min-h-[48px] px-5 py-3 rounded-xl bg-brand text-white text-sm font-medium hover:bg-brand-dark disabled:opacity-60 transition-colors cursor-pointer flex items-center gap-2 whitespace-nowrap"
        >
          <Check className="w-4 h-4" />
          <span>{saving ? 'Salvataggio...' : 'Pubblica in diretta'}</span>
        </button>
      </div>

      {statusMsg && (
        <div className="mb-4 px-4 py-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-medium">
          {statusMsg}
        </div>
      )}
      {errorMsg && (
        <div className="mb-4 px-4 py-3 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-sm">
          {errorMsg}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_1fr] gap-6 items-start">
        {/* Left: Keyboard-First Quick Entry */}
        <section className="bg-white rounded-3xl border border-neutral-200/80 shadow-sm p-6 space-y-5">
          <h2 className="font-display text-2xl text-neutral-900">
            Inserimento rapido canto
          </h2>

          <form onSubmit={handleAddItem} className="space-y-4">
            {/* Moment selection: quick tap buttons + free keyboard input */}
            <div>
              <label className="block text-xs font-medium text-neutral-600 mb-2">
                Momento della celebrazione
              </label>
              <div className="flex flex-wrap gap-1.5 mb-2">
                {quickMoments.map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMomentInput(m)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer min-h-[34px] whitespace-nowrap ${
                      momentInput === m
                        ? 'bg-brand text-white'
                        : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
              <input
                type="text"
                value={momentInput}
                onChange={(e) => setMomentInput(e.target.value)}
                maxLength={LIMITS.category}
                placeholder="Oppure scrivi un momento personalizzato"
                className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand min-h-[44px]"
              />
            </div>

            {/* Song title keyboard input with live suggestion chips (no dropdown select!) */}
            <div>
              <label className="block text-xs font-medium text-neutral-600 mb-1.5">
                Titolo del canto (inserimento da tastiera)
              </label>
              <input
                type="text"
                value={titleInput}
                onChange={(e) => {
                  setTitleInput(e.target.value);
                  setSelectedSongId('');
                }}
                maxLength={LIMITS.songTitle}
                placeholder="Inizia a scrivere il titolo…"
                className="w-full px-3.5 py-3 rounded-xl border border-neutral-300 text-base focus:outline-none focus:ring-2 focus:ring-brand min-h-[48px]"
              />

              {suggestions.length > 0 && (
                <div className="mt-2 bg-neutral-50 rounded-2xl p-2 border border-neutral-200/80 space-y-1">
                  <p className="text-[11px] font-medium text-neutral-500 px-2 pt-0.5">
                    Tocca un suggerimento per collegare il testo completo:
                  </p>
                  {suggestions.map((song) => (
                    <button
                      key={song.id}
                      type="button"
                      onClick={() => handlePickSuggestion(song)}
                      className={`w-full text-left px-3 py-2 rounded-xl text-sm flex items-center justify-between gap-2 transition-colors cursor-pointer min-h-[40px] ${
                        selectedSongId === song.id
                          ? 'bg-brand text-white'
                          : 'hover:bg-white text-neutral-900'
                      }`}
                    >
                      <span className="font-medium truncate">{song.title}</span>
                      <span
                        className={`text-xs shrink-0 ${
                          selectedSongId === song.id
                            ? 'text-white/85'
                            : 'text-neutral-500'
                        }`}
                      >
                        {song.celebrationMoment}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-neutral-600 mb-1.5">
                Nota breve (facoltativa)
              </label>
              <input
                type="text"
                value={noteInput}
                onChange={(e) => setNoteInput(e.target.value)}
                maxLength={LIMITS.liveNote}
                placeholder="Es. strofe 1 e 3, tonalità Fa"
                className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand min-h-[44px]"
              />
            </div>

            <button
              type="submit"
              disabled={saving || !titleInput.trim()}
              className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-brand text-white text-sm font-medium hover:bg-brand-dark disabled:opacity-50 transition-colors cursor-pointer flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4" />
              <span>Aggiungi e aggiorna in diretta</span>
            </button>
          </form>

          {/* Celebration header info */}
          <div className="border-t border-neutral-100 pt-5 space-y-3">
            <h3 className="text-sm font-bold text-neutral-800">
              Dettagli celebrazione
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-neutral-500 mb-1">
                  Nome celebrazione
                </label>
                <input
                  type="text"
                  value={celebrationTitle}
                  onChange={(e) => {
                    setCelebrationTitle(e.target.value);
                    setDirty(true);
                  }}
                  maxLength={LIMITS.liveTitle}
                  placeholder="Santa Messa"
                  className="w-full px-3 py-2 rounded-xl border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand min-h-[42px]"
                />
              </div>
              <div>
                <label className="block text-xs text-neutral-500 mb-1">
                  Data o ricorrenza
                </label>
                <input
                  type="text"
                  value={celebrationDate}
                  onChange={(e) => {
                    setCelebrationDate(e.target.value);
                    setDirty(true);
                  }}
                  maxLength={LIMITS.liveDate}
                  placeholder="Domenica IV di Avvento"
                  className="w-full px-3 py-2 rounded-xl border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand min-h-[42px]"
                />
              </div>
            </div>
            <label className="flex items-center gap-2.5 text-sm text-neutral-700 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => {
                  setIsActive(e.target.checked);
                  setDirty(true);
                }}
                className="w-4 h-4 accent-[#cf3c3c]"
              />
              <span>Mostra la scaletta in diretta nella homepage</span>
            </label>
          </div>
        </section>

        {/* Right: Current Live Setlist Preview & Reorder */}
        <section className="bg-white rounded-3xl border border-neutral-200/80 shadow-sm overflow-hidden">
          <div className="px-6 py-5 border-b border-neutral-100 flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-2xl text-neutral-900">
                Scaletta attiva ({items.length})
              </h2>
              <p className="text-xs text-neutral-500 mt-0.5">
                {dirty ? 'Modifiche non ancora pubblicate' : 'Sincronizzata con tutti i dispositivi'}
              </p>
            </div>
            {items.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setItems([]);
                  setDirty(true);
                }}
                className="text-xs font-medium text-neutral-500 hover:text-red-600 cursor-pointer min-h-[36px] px-2"
              >
                Svuota
              </button>
            )}
          </div>

          {items.length === 0 ? (
            <div className="p-8 text-center text-sm text-neutral-500">
              Nessun canto in scaletta. Usa il modulo qui accanto per iniziare.
            </div>
          ) : (
            <ul className="divide-y divide-neutral-100">
              {items.map((item, idx) => (
                <li
                  key={item.id}
                  className="px-5 py-3.5 flex items-center gap-3"
                >
                  <span className="text-xs font-bold text-brand tabular-nums w-5 shrink-0">
                    {idx + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-neutral-500 font-medium truncate">
                      {item.moment}
                      {item.note ? ` · ${item.note}` : ''}
                      {!item.songId ? ' · Solo titolo' : ''}
                    </p>
                    <p className="font-medium text-sm text-neutral-900 truncate">
                      {item.title}
                    </p>
                  </div>
                  <div className="flex items-center gap-0.5 shrink-0">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => handleMove(idx, -1)}
                      aria-label="Sposta su"
                      className="min-w-[36px] min-h-[36px] rounded-lg flex items-center justify-center text-neutral-500 hover:bg-neutral-100 disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowUp className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === items.length - 1}
                      onClick={() => handleMove(idx, 1)}
                      aria-label="Sposta giù"
                      className="min-w-[36px] min-h-[36px] rounded-lg flex items-center justify-center text-neutral-500 hover:bg-neutral-100 disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowDown className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemove(item.id)}
                      aria-label="Rimuovi canto"
                      className="min-w-[36px] min-h-[36px] rounded-lg flex items-center justify-center text-neutral-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
