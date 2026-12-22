import React, { useEffect, useState } from 'react';
import { KeyRound, LogOut, Radio, Settings } from 'lucide-react';
import { CODE_ID_REGEX, LIMITS, type AppView, type UserPrivateInfo, type UserProfile, type UserRole } from '../types';
import { getFirebaseErrorMessage } from '../lib/utils';

interface ProfileViewProps {
  userRole: UserRole;
  profile: UserProfile | null;
  privateInfo: UserPrivateInfo | null;
  onSaveProfile: (displayName: string, email: string, phone: string) => Promise<void>;
  onRedeemCode: (code: string) => Promise<void>;
  onSignOut: () => Promise<void>;
  onNavigate: (view: AppView) => void;
  emailVerified: boolean;
}

export function ProfileView({
  userRole,
  profile,
  privateInfo,
  onSaveProfile,
  onRedeemCode,
  onSignOut,
  onNavigate,
  emailVerified,
}: ProfileViewProps) {
  const [displayName, setDisplayName] = useState(profile?.displayName || '');
  const [email, setEmail] = useState(privateInfo?.email || '');
  const [phone, setPhone] = useState(privateInfo?.phone || '');
  const [codeInput, setCodeInput] = useState('');

  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState('');
  const [profileErr, setProfileErr] = useState('');

  const [redeeming, setRedeeming] = useState(false);
  const [codeMsg, setCodeMsg] = useState('');
  const [codeErr, setCodeErr] = useState('');

  useEffect(() => {
    setDisplayName(profile?.displayName || '');
    setEmail(privateInfo?.email || '');
    setPhone(privateInfo?.phone || '');
  }, [profile, privateInfo]);

  const roleLabel =
    userRole === 'admin'
      ? 'Amministratore'
      : userRole === 'editor'
        ? 'Autorizzato canti in diretta'
        : 'Fedele registrato';

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileMsg('');
    setProfileErr('');
    if (!displayName.trim()) {
      setProfileErr('Inserisci il tuo nome.');
      return;
    }
    setSavingProfile(true);
    try {
      await onSaveProfile(displayName.trim(), email.trim(), phone.trim());
      setProfileMsg('Profilo salvato correttamente.');
      window.setTimeout(() => setProfileMsg(''), 3000);
    } catch (err) {
      setProfileErr(getFirebaseErrorMessage(err));
    } finally {
      setSavingProfile(false);
    }
  };

  const handleRedeem = async (e: React.FormEvent) => {
    e.preventDefault();
    setCodeMsg('');
    setCodeErr('');
    const normalized = codeInput.trim().toUpperCase();
    if (!CODE_ID_REGEX.test(normalized)) {
      setCodeErr('Il codice deve avere tra 4 e 32 caratteri (lettere, numeri, - o _).');
      return;
    }
    setRedeeming(true);
    try {
      await onRedeemCode(normalized);
      setCodeInput('');
      setCodeMsg('Codice valido! Ora puoi modificare i canti in diretta.');
    } catch (err) {
      setCodeErr(
        err instanceof Error && err.message.startsWith('CODE_')
          ? err.message.replace(/^CODE_/, '')
          : getFirebaseErrorMessage(err),
      );
    } finally {
      setRedeeming(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-6 pb-28 lg:pb-16 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-neutral-500 mb-1">
            {roleLabel}
          </p>
          <h1 className="font-display text-4xl sm:text-5xl text-brand leading-none">
            Il tuo profilo
          </h1>
        </div>
        <button
          type="button"
          onClick={() => void onSignOut()}
          className="min-h-[42px] px-4 py-2 rounded-xl border border-neutral-300 text-neutral-700 text-sm font-medium hover:bg-neutral-100 transition-colors cursor-pointer flex items-center gap-2"
        >
          <LogOut className="w-4 h-4" />
          <span>Esci</span>
        </button>
      </div>

      {!emailVerified && userRole !== 'guest' && (
        <div className="px-4 py-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-sm leading-relaxed">
          Verifica la tua email dal link ricevuto nella casella di posta per abilitare il salvataggio dei preferiti e del profilo.
        </div>
      )}

      {/* Quick Role Shortcuts */}
      {(userRole === 'editor' || userRole === 'admin') && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => onNavigate('live-editor')}
            className="bg-brand text-white rounded-2xl p-5 text-left hover:bg-brand-dark transition-colors cursor-pointer flex items-center gap-3.5"
          >
            <Radio className="w-6 h-6 shrink-0" />
            <div>
              <p className="font-bold text-sm">Canti in diretta</p>
              <p className="text-xs text-white/85">Aggiorna la scaletta live</p>
            </div>
          </button>
          {userRole === 'admin' && (
            <button
              type="button"
              onClick={() => onNavigate('admin')}
              className="bg-neutral-900 text-white rounded-2xl p-5 text-left hover:bg-neutral-800 transition-colors cursor-pointer flex items-center gap-3.5"
            >
              <Settings className="w-6 h-6 shrink-0" />
              <div>
                <p className="font-bold text-sm">Pannello Admin</p>
                <p className="text-xs text-white/80">Canti, codici e grafica</p>
              </div>
            </button>
          )}
        </div>
      )}

      {/* Personal Info Card */}
      <section className="bg-white rounded-3xl border border-neutral-200/80 shadow-sm p-6">
        <h2 className="font-display text-2xl text-neutral-900 mb-4">
          Dati personali
        </h2>
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-neutral-600 mb-1">
              Nome visualizzato
            </label>
            <input
              type="text"
              required
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              maxLength={LIMITS.displayName}
              className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand min-h-[44px]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-neutral-600 mb-1">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                maxLength={LIMITS.email}
                placeholder="nome@esempio.it"
                className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand min-h-[44px]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-neutral-600 mb-1">
                Numero di cellulare
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                maxLength={LIMITS.phone}
                placeholder="+39 333 123 4567"
                className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand min-h-[44px]"
              />
            </div>
          </div>

          {profileErr && (
            <p className="text-xs text-red-700 bg-red-50 rounded-xl px-3.5 py-2.5">
              {profileErr}
            </p>
          )}
          {profileMsg && (
            <p className="text-xs text-emerald-800 bg-emerald-50 rounded-xl px-3.5 py-2.5">
              {profileMsg}
            </p>
          )}

          <button
            type="submit"
            disabled={savingProfile}
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-brand text-white text-sm font-medium hover:bg-brand-dark disabled:opacity-60 transition-colors cursor-pointer"
          >
            {savingProfile ? 'Salvataggio...' : 'Salva dati'}
          </button>
        </form>
      </section>

      {/* Redeem Editor Authorization Code */}
      {userRole === 'user' && (
        <section className="bg-white rounded-3xl border border-neutral-200/80 shadow-sm p-6">
          <div className="flex items-center gap-2.5 mb-2">
            <KeyRound className="w-5 h-5 text-brand" />
            <h2 className="font-display text-2xl text-neutral-900">
              Codice per canti in diretta
            </h2>
          </div>
          <p className="text-sm text-neutral-600 mb-4 leading-relaxed">
            Se sei stato autorizzato dall’amministratore della parrocchia, inserisci qui il tuo codice per sbloccare la schermata di aggiornamento live.
          </p>

          <form onSubmit={handleRedeem} className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              value={codeInput}
              onChange={(e) => setCodeInput(e.target.value.toUpperCase())}
              maxLength={32}
              placeholder="Es. CORO-2026"
              className="flex-1 px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm uppercase tracking-wider focus:outline-none focus:ring-2 focus:ring-brand min-h-[44px]"
            />
            <button
              type="submit"
              disabled={redeeming || !codeInput.trim()}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-neutral-900 text-white text-sm font-medium hover:bg-neutral-800 disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap"
            >
              {redeeming ? 'Verifica...' : 'Attiva codice'}
            </button>
          </form>

          {codeErr && (
            <p className="text-xs text-red-700 bg-red-50 rounded-xl px-3.5 py-2.5 mt-3">
              {codeErr}
            </p>
          )}
          {codeMsg && (
            <p className="text-xs text-emerald-800 bg-emerald-50 rounded-xl px-3.5 py-2.5 mt-3">
              {codeMsg}
            </p>
          )}
        </section>
      )}
    </div>
  );
}
