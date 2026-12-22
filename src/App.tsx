import { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signOut, type User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { AdminView } from './components/AdminView';
import { AuthModal } from './components/AuthModal';
import { BottomNav } from './components/BottomNav';
import { FavoritesView } from './components/FavoritesView';
import { Header } from './components/Header';
import { HomeView } from './components/HomeView';
import { IndexView } from './components/IndexView';
import { LiveEditorView } from './components/LiveEditorView';
import { ProfileView } from './components/ProfileView';
import { SongSheetModal } from './components/SongSheetModal';
import { SplashScreen } from './components/SplashScreen';
import {
  DEFAULT_LIVE_SETLIST,
  DEFAULT_SETTINGS,
  STARTER_SONGS,
} from './data/starterSongs';
import {
  auth,
  db,
  handleFirestoreError,
  OperationType,
} from './lib/firebase';
import {
  darkenHex,
  getFirstLetter,
  hexToRgba,
  makeSafeId,
} from './lib/utils';
import {
  ADMIN_EMAIL,
  type AppSettings,
  type AppView,
  type EditorAccess,
  type EditorCode,
  type FavoriteSong,
  type LiveSetlist,
  type Song,
  type UserPrivateInfo,
  type UserProfile,
  type UserRole,
} from './types';

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [activeView, setActiveView] = useState<AppView>('home');
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [cloudSongs, setCloudSongs] = useState<Song[]>([]);
  const [songsLoaded, setSongsLoaded] = useState(false);
  const [liveSetlist, setLiveSetlist] = useState<LiveSetlist>(DEFAULT_LIVE_SETLIST);

  // Auth & user state
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAdminFlag, setIsAdminFlag] = useState(false);
  const [isEditorFlag, setIsEditorFlag] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [privateInfo, setPrivateInfo] = useState<UserPrivateInfo | null>(null);
  const [favorites, setFavorites] = useState<FavoriteSong[]>([]);

  // Admin collections
  const [editorCodes, setEditorCodes] = useState<EditorCode[]>([]);
  const [editorAccessList, setEditorAccessList] = useState<EditorAccess[]>([]);
  const [editingSongRequest, setEditingSongRequest] = useState<Song | null>(null);

  // UI modals & feedback
  const [selectedSong, setSelectedSong] = useState<Song | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authReason, setAuthReason] = useState('');
  const [toast, setToast] = useState('');

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(''), 2600);
  }, []);

  const userRole: UserRole = useMemo(() => {
    if (!user) return 'guest';
    if (isAdminFlag) return 'admin';
    if (isEditorFlag) return 'editor';
    return 'user';
  }, [user, isAdminFlag, isEditorFlag]);

  const effectiveSongs = useMemo(
    () => (cloudSongs.length > 0 ? cloudSongs : STARTER_SONGS),
    [cloudSongs],
  );

  // Apply live admin brand color & document title
  useEffect(() => {
    const root = document.documentElement;
    const color = settings.primaryColor || '#cf3c3c';
    root.style.setProperty('--brand-color', color);
    root.style.setProperty('--brand-color-dark', darkenHex(color, 0.14));
    root.style.setProperty('--brand-color-soft', hexToRgba(color, 0.08));
    root.style.setProperty('--brand-color-border', hexToRgba(color, 0.24));
    document.title = `${settings.appTitle} — ${settings.appSubtitle}`;
  }, [settings.primaryColor, settings.appTitle, settings.appSubtitle]);

  // 1. Live sync: App Settings (single tiny doc, public read)
  useEffect(() => {
    const ref = doc(db, 'settings', 'app');
    const unsubscribe = onSnapshot(
      ref,
      (snap) => {
        if (snap.exists()) {
          const data = snap.data() as Partial<AppSettings>;
          setSettings({
            ...DEFAULT_SETTINGS,
            ...data,
          });
          if (data.splashEnabled === false) {
            setShowSplash(false);
          }
        }
      },
      (err) => {
        console.warn('Settings listener fallback to defaults:', err.message);
      },
    );
    return unsubscribe;
  }, []);

  // 2. Live sync: Live Setlist (single compact doc, public read — real-time during Mass!)
  useEffect(() => {
    const ref = doc(db, 'liveSetlist', 'current');
    const unsubscribe = onSnapshot(
      ref,
      (snap) => {
        if (snap.exists()) {
          const data = snap.data() as LiveSetlist;
          setLiveSetlist({
            ...DEFAULT_LIVE_SETLIST,
            ...data,
            items: Array.isArray(data.items) ? data.items : [],
          });
        }
      },
      (err) => {
        console.warn('Live setlist listener fallback:', err.message);
      },
    );
    return unsubscribe;
  }, []);

  // 3. Load Songs Catalog (one-time bounded read for quota efficiency)
  const loadSongs = useCallback(async () => {
    try {
      const snap = await getDocs(
        query(collection(db, 'songs'), limit(500)),
      );
      const list: Song[] = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<Song, 'id'>),
      }));
      setCloudSongs(list);
    } catch (err) {
      console.warn('Songs load fallback to starter repertoire:', err);
    } finally {
      setSongsLoaded(true);
    }
  }, []);

  useEffect(() => {
    void loadSongs();
  }, [loadSongs]);

  // 4. Auth state observer
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
      if (!currentUser) {
        setIsAdminFlag(false);
        setIsEditorFlag(false);
        setProfile(null);
        setPrivateInfo(null);
        setFavorites([]);
        setEditorCodes([]);
        setEditorAccessList([]);
      }
    });
    return unsubscribe;
  }, []);

  const isEmailOrPhoneVerified = useMemo(() => {
    if (!user) return false;
    if (user.emailVerified) return true;
    return user.providerData.some((p) => p.providerId === 'phone');
  }, [user]);

  // 5. Load user role, profile, private contact & favorites when signed in
  const loadUserData = useCallback(async (currentUser: User) => {
    const uid = currentUser.uid;
    const isBootstrapAdmin =
      currentUser.email === ADMIN_EMAIL && currentUser.emailVerified;

    let adminCheck = isBootstrapAdmin;
    if (!adminCheck) {
      try {
        const adminSnap = await getDoc(doc(db, 'admins', uid));
        adminCheck = adminSnap.exists();
      } catch {
        adminCheck = false;
      }
    }
    setIsAdminFlag(adminCheck);

    let editorCheck = false;
    try {
      const editorSnap = await getDoc(doc(db, 'editorAccess', uid));
      editorCheck =
        editorSnap.exists() && editorSnap.data()?.active === true;
    } catch {
      editorCheck = false;
    }
    setIsEditorFlag(editorCheck);

    // Load base profile
    try {
      const profSnap = await getDoc(doc(db, 'users', uid));
      if (profSnap.exists()) {
        setProfile(profSnap.data() as UserProfile);
      } else {
        const fallbackName =
          currentUser.displayName ||
          currentUser.email?.split('@')[0] ||
          currentUser.phoneNumber ||
          'Fedele';
        const contactType: UserProfile['contactType'] =
          currentUser.providerData.some((p) => p.providerId === 'google.com')
            ? 'google'
            : currentUser.phoneNumber
              ? 'phone'
              : 'email';
        setProfile({
          uid,
          displayName: fallbackName.slice(0, 80),
          contactType,
        });
      }
    } catch {
      // Keep graceful UI fallback
    }

    // Load private contact info (isolated PII collection)
    try {
      const privSnap = await getDoc(doc(db, 'users', uid, 'private', 'info'));
      if (privSnap.exists()) {
        setPrivateInfo(privSnap.data() as UserPrivateInfo);
      } else {
        setPrivateInfo({
          uid,
          email: currentUser.email || '',
          phone: currentUser.phoneNumber || '',
        });
      }
    } catch {
      setPrivateInfo({
        uid,
        email: currentUser.email || '',
        phone: currentUser.phoneNumber || '',
      });
    }

    // Load favorites
    try {
      const favSnap = await getDocs(
        query(collection(db, 'users', uid, 'favorites'), limit(200)),
      );
      setFavorites(
        favSnap.docs.map((d) => d.data() as FavoriteSong),
      );
    } catch {
      setFavorites([]);
    }
  }, []);

  useEffect(() => {
    if (!authReady || !user) return;
    void loadUserData(user);
  }, [authReady, user, loadUserData]);

  // 6. Load Admin-only collections
  const loadAdminData = useCallback(async () => {
    if (!user || !isAdminFlag) return;
    try {
      const [codesSnap, accessSnap] = await Promise.all([
        getDocs(query(collection(db, 'editorCodes'), limit(100))),
        getDocs(query(collection(db, 'editorAccess'), limit(100))),
      ]);
      setEditorCodes(
        codesSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<EditorCode, 'id'>),
        })),
      );
      setEditorAccessList(
        accessSnap.docs.map((d) => d.data() as EditorAccess),
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'editorCodes');
    }
  }, [user, isAdminFlag]);

  useEffect(() => {
    if (isAdminFlag && activeView === 'admin') {
      void loadAdminData();
    }
  }, [isAdminFlag, activeView, loadAdminData]);

  // Keep unauthorized users out of protected views
  useEffect(() => {
    if (activeView === 'admin' && userRole !== 'admin') {
      setActiveView('home');
    }
    if (activeView === 'live-editor' && userRole !== 'editor' && userRole !== 'admin') {
      setActiveView('home');
    }
    if (activeView === 'profile' && userRole === 'guest') {
      setActiveView('home');
    }
  }, [activeView, userRole]);

  // ---- Actions ----
  const handleToggleFavorite = async (song: Song) => {
    if (!user) {
      setAuthReason('Accedi o registrati per salvare questo canto tra i tuoi preferiti.');
      setAuthModalOpen(true);
      return;
    }
    if (!isEmailOrPhoneVerified) {
      showToast('Verifica prima la tua email per salvare i preferiti.');
      return;
    }
    const exists = favorites.some((f) => f.songId === song.id);
    const favPath = `users/${user.uid}/favorites`;
    const favRef = doc(db, favPath, song.id);
    try {
      if (exists) {
        await deleteDoc(favRef);
        setFavorites((prev) => prev.filter((f) => f.songId !== song.id));
        showToast('Rimosso dai preferiti.');
      } else {
        await setDoc(favRef, {
          songId: song.id,
          title: song.title.slice(0, 120),
          savedAt: serverTimestamp(),
        });
        setFavorites((prev) => [
          ...prev,
          { songId: song.id, title: song.title },
        ]);
        showToast('Salvato nei preferiti.');
      }
    } catch (err) {
      handleFirestoreError(
        err,
        exists ? OperationType.DELETE : OperationType.CREATE,
        `${favPath}/${song.id}`,
      );
    }
  };

  const handleSaveSetlist = async (
    next: Omit<LiveSetlist, 'updatedAt' | 'updatedByUid' | 'updatedByName'>,
  ) => {
    if (!user) throw new Error('Non autenticato');
    const path = 'liveSetlist/current';
    try {
      const ref = doc(db, 'liveSetlist', 'current');
      await setDoc(ref, {
        ...next,
        updatedByName: (profile?.displayName || user.displayName || 'Editor').slice(0, 80),
        updatedByUid: user.uid,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, path);
    }
  };

  const handleSaveSong = async (
    songData: Omit<Song, 'createdBy' | 'createdAt' | 'updatedAt'>,
    isNew: boolean,
  ) => {
    if (!user) throw new Error('Non autenticato');
    const songId = isNew || !songData.id ? makeSafeId(songData.title) : songData.id;
    const ref = doc(db, 'songs', songId);
    try {
      if (isNew) {
        await setDoc(ref, {
          title: songData.title,
          firstLetter: songData.firstLetter || getFirstLetter(songData.title),
          textAuthor: songData.textAuthor,
          musicAuthor: songData.musicAuthor,
          lyrics: songData.lyrics,
          liturgicalSeason: songData.liturgicalSeason,
          celebrationMoment: songData.celebrationMoment,
          audioUrl: songData.audioUrl,
          createdBy: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } else {
        await updateDoc(ref, {
          title: songData.title,
          firstLetter: songData.firstLetter || getFirstLetter(songData.title),
          textAuthor: songData.textAuthor,
          musicAuthor: songData.musicAuthor,
          lyrics: songData.lyrics,
          liturgicalSeason: songData.liturgicalSeason,
          celebrationMoment: songData.celebrationMoment,
          audioUrl: songData.audioUrl,
          updatedAt: serverTimestamp(),
        });
      }
      await loadSongs();
    } catch (err) {
      handleFirestoreError(
        err,
        isNew ? OperationType.CREATE : OperationType.UPDATE,
        `songs/${songId}`,
      );
    }
  };

  const handleDeleteSong = async (songId: string) => {
    try {
      await deleteDoc(doc(db, 'songs', songId));
      setCloudSongs((prev) => prev.filter((s) => s.id !== songId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `songs/${songId}`);
    }
  };

  const handleSeedStarterSongs = async () => {
    if (!user) return;
    try {
      const batch = writeBatch(db);
      for (const song of STARTER_SONGS) {
        const ref = doc(db, 'songs', song.id);
        batch.set(ref, {
          title: song.title,
          firstLetter: song.firstLetter,
          textAuthor: song.textAuthor,
          musicAuthor: song.musicAuthor,
          lyrics: song.lyrics,
          liturgicalSeason: song.liturgicalSeason,
          celebrationMoment: song.celebrationMoment,
          audioUrl: song.audioUrl,
          createdBy: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
      await loadSongs();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'songs');
    }
  };

  const handleSaveSettings = async (next: Omit<AppSettings, 'updatedAt'>) => {
    try {
      await setDoc(doc(db, 'settings', 'app'), {
        ...next,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'settings/app');
    }
  };

  const handleCreateCode = async (codeId: string, label: string) => {
    if (!user) return;
    try {
      await setDoc(doc(db, 'editorCodes', codeId), {
        label,
        active: true,
        createdBy: user.uid,
        createdAt: serverTimestamp(),
      });
      await loadAdminData();
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `editorCodes/${codeId}`);
    }
  };

  const handleToggleCode = async (code: EditorCode) => {
    try {
      await updateDoc(doc(db, 'editorCodes', code.id), {
        label: code.label,
        active: !code.active,
      });
      await loadAdminData();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `editorCodes/${code.id}`);
    }
  };

  const handleDeleteCode = async (codeId: string) => {
    try {
      await deleteDoc(doc(db, 'editorCodes', codeId));
      await loadAdminData();
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `editorCodes/${codeId}`);
    }
  };

  const handleRevokeEditor = async (userId: string) => {
    try {
      await deleteDoc(doc(db, 'editorAccess', userId));
      await loadAdminData();
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `editorAccess/${userId}`);
    }
  };

  const handleSaveProfile = async (
    displayName: string,
    email: string,
    phone: string,
  ) => {
    if (!user) return;
    const uid = user.uid;
    const contactType: UserProfile['contactType'] =
      user.providerData.some((p) => p.providerId === 'google.com')
        ? 'google'
        : user.phoneNumber
          ? 'phone'
          : 'email';
    try {
      const profRef = doc(db, 'users', uid);
      const profSnap = await getDoc(profRef);
      if (profSnap.exists()) {
        await updateDoc(profRef, {
          displayName: displayName.slice(0, 80),
          contactType,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(profRef, {
          uid,
          displayName: displayName.slice(0, 80),
          contactType,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await setDoc(doc(db, 'users', uid, 'private', 'info'), {
        uid,
        email: email.slice(0, 160),
        phone: phone.slice(0, 40),
        updatedAt: serverTimestamp(),
      });
      setProfile({
        uid,
        displayName: displayName.slice(0, 80),
        contactType,
      });
      setPrivateInfo({
        uid,
        email: email.slice(0, 160),
        phone: phone.slice(0, 40),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `users/${uid}`);
    }
  };

  const handleRedeemCode = async (code: string) => {
    if (!user) throw new Error('CODE_Devi prima accedere al tuo account.');
    if (!isEmailOrPhoneVerified) {
      throw new Error('CODE_Verifica prima il tuo account email o cellulare.');
    }
    const codeSnap = await getDoc(doc(db, 'editorCodes', code));
    if (!codeSnap.exists() || codeSnap.data()?.active !== true) {
      throw new Error('CODE_Codice non valido o disattivato dall’amministratore.');
    }
    try {
      await setDoc(doc(db, 'editorAccess', user.uid), {
        userId: user.uid,
        displayName: (profile?.displayName || user.displayName || 'Editor').slice(0, 80),
        codeId: code,
        active: true,
        grantedAt: serverTimestamp(),
      });
      setIsEditorFlag(true);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `editorAccess/${user.uid}`);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setActiveView('home');
    showToast('Sei uscito dal tuo account.');
  };

  const handleNavigate = (view: AppView) => {
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const favoriteIds = useMemo(
    () => new Set(favorites.map((f) => f.songId)),
    [favorites],
  );

  // Guard query read inside loadAdminData via getDocs bounded client-side
  void songsLoaded;

  return (
    <div className="min-h-screen bg-[#fafafa] text-neutral-900 flex flex-col">
      {showSplash && settings.splashEnabled && (
        <SplashScreen
          primaryColor={settings.primaryColor}
          durationMs={settings.splashDurationMs}
          appTitle={settings.appTitle}
          appSubtitle={settings.appSubtitle}
          onFinish={() => setShowSplash(false)}
        />
      )}

      <Header
        settings={settings}
        activeView={activeView}
        onNavigate={handleNavigate}
        userRole={userRole}
        displayName={profile?.displayName || user?.displayName || ''}
        onOpenAuth={() => {
          setAuthReason('');
          setAuthModalOpen(true);
        }}
      />

      <main className="flex-1">
        {activeView === 'home' && (
          <HomeView
            settings={settings}
            songs={effectiveSongs}
            liveSetlist={liveSetlist}
            favorites={favorites}
            userRole={userRole}
            onSelectSong={setSelectedSong}
            onToggleFavorite={(song) => void handleToggleFavorite(song)}
            onNavigate={handleNavigate}
            onOpenAuth={() => {
              setAuthReason('');
              setAuthModalOpen(true);
            }}
          />
        )}

        {activeView === 'index' && (
          <IndexView
            songs={effectiveSongs}
            favorites={favorites}
            onSelectSong={setSelectedSong}
            onToggleFavorite={(song) => void handleToggleFavorite(song)}
          />
        )}

        {activeView === 'favorites' && (
          <FavoritesView
            songs={effectiveSongs}
            favorites={favorites}
            userRole={userRole}
            onSelectSong={setSelectedSong}
            onToggleFavorite={(song) => void handleToggleFavorite(song)}
            onOpenAuth={() => {
              setAuthReason('Accedi o registrati per accedere ai tuoi canti salvati.');
              setAuthModalOpen(true);
            }}
            onGoToIndex={() => handleNavigate('index')}
          />
        )}

        {activeView === 'live-editor' &&
          (userRole === 'editor' || userRole === 'admin') && (
            <LiveEditorView
              settings={settings}
              songs={effectiveSongs}
              liveSetlist={liveSetlist}
              onSaveSetlist={handleSaveSetlist}
            />
          )}

        {activeView === 'profile' && userRole !== 'guest' && (
          <ProfileView
            userRole={userRole}
            profile={profile}
            privateInfo={privateInfo}
            onSaveProfile={handleSaveProfile}
            onRedeemCode={handleRedeemCode}
            onSignOut={handleSignOut}
            onNavigate={handleNavigate}
            emailVerified={isEmailOrPhoneVerified}
          />
        )}

        {activeView === 'admin' && userRole === 'admin' && (
          <AdminView
            settings={settings}
            songs={effectiveSongs}
            hasCloudSongs={cloudSongs.length > 0}
            editorCodes={editorCodes}
            editorAccessList={editorAccessList}
            editingSongRequest={editingSongRequest}
            onClearEditRequest={() => setEditingSongRequest(null)}
            onSaveSong={handleSaveSong}
            onDeleteSong={handleDeleteSong}
            onSeedStarterSongs={handleSeedStarterSongs}
            onSaveSettings={handleSaveSettings}
            onCreateCode={handleCreateCode}
            onToggleCode={handleToggleCode}
            onDeleteCode={handleDeleteCode}
            onRevokeEditor={handleRevokeEditor}
            onPreviewSplash={() => setShowSplash(true)}
          />
        )}
      </main>

      <footer className="hidden lg:block border-t border-neutral-200/70 bg-white mt-auto">
        <div className="max-w-6xl mx-auto px-6 py-5 flex items-center justify-between text-xs text-neutral-500">
          <span>
            <strong className="font-display text-base text-brand mr-2 font-normal">
              {settings.appTitle}
            </strong>
            {settings.appSubtitle}
            {settings.parishName && settings.parishName !== 'Parrocchia'
              ? ` · ${settings.parishName}`
              : ''}
          </span>
          <button
            type="button"
            onClick={() => setShowSplash(true)}
            className="hover:text-brand transition-colors cursor-pointer"
          >
            Mostra schermata iniziale
          </button>
        </div>
      </footer>

      <BottomNav
        activeView={activeView}
        onNavigate={handleNavigate}
        userRole={userRole}
      />

      <SongSheetModal
        song={selectedSong}
        onClose={() => setSelectedSong(null)}
        isFavorite={selectedSong ? favoriteIds.has(selectedSong.id) : false}
        onToggleFavorite={(song) => void handleToggleFavorite(song)}
        onEditSong={
          userRole === 'admin'
            ? (song) => {
                setEditingSongRequest(song);
                setActiveView('admin');
              }
            : undefined
        }
      />

      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        appTitle={settings.appTitle}
        reasonMessage={authReason}
      />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-[60] bg-neutral-900 text-white text-sm font-medium px-5 py-3 rounded-2xl shadow-lg whitespace-nowrap"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
