import React, { useEffect, useRef, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  RecaptchaVerifier,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signInWithPhoneNumber,
  signInWithPopup,
  updateProfile,
  type ConfirmationResult,
} from 'firebase/auth';
import { Mail, Phone, X } from 'lucide-react';
import { auth, googleProvider } from '../lib/firebase';
import { getFirebaseErrorMessage } from '../lib/utils';
import { APP_LOGO_PATH } from '../types';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  appTitle: string;
  reasonMessage?: string;
}

type AuthTab = 'google' | 'email' | 'phone';

export function AuthModal({
  isOpen,
  onClose,
  appTitle,
  reasonMessage,
}: AuthModalProps) {
  const [tab, setTab] = useState<AuthTab>('google');
  const [isRegister, setIsRegister] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('+39 ');
  const [otpCode, setOtpCode] = useState('');
  const [confirmationResult, setConfirmationResult] =
    useState<ConfirmationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const recaptchaRef = useRef<RecaptchaVerifier | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setError('');
      setInfo('');
      setLoading(false);
    }
  }, [isOpen]);

  useEffect(() => {
    return () => {
      if (recaptchaRef.current) {
        recaptchaRef.current.clear();
        recaptchaRef.current = null;
      }
    };
  }, []);

  if (!isOpen) return null;

  const handleGoogleSignIn = async () => {
    setError('');
    setInfo('');
    setLoading(true);
    try {
      await signInWithPopup(auth, googleProvider);
      onClose();
    } catch (err) {
      setError(getFirebaseErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfo('');
    if (!email.trim() || !password) {
      setError('Inserisci email e password.');
      return;
    }
    setLoading(true);
    try {
      if (isRegister) {
        const cred = await createUserWithEmailAndPassword(
          auth,
          email.trim(),
          password,
        );
        if (name.trim()) {
          await updateProfile(cred.user, { displayName: name.trim() });
        }
        try {
          await sendEmailVerification(cred.user);
          setInfo(
            'Account creato! Ti abbiamo inviato un’email di conferma per attivare il salvataggio dei preferiti.',
          );
        } catch {
          onClose();
        }
      } else {
        await signInWithEmailAndPassword(auth, email.trim(), password);
        onClose();
      }
    } catch (err) {
      setError(getFirebaseErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleSendPhoneCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfo('');
    const formatted = phone.replace(/\s+/g, '');
    if (!/^\+[0-9]{8,15}$/.test(formatted)) {
      setError('Inserisci il numero con prefisso internazionale, es. +393331234567.');
      return;
    }
    setLoading(true);
    try {
      if (!recaptchaRef.current) {
        recaptchaRef.current = new RecaptchaVerifier(auth, 'recaptcha-container', {
          size: 'invisible',
        });
      }
      const result = await signInWithPhoneNumber(
        auth,
        formatted,
        recaptchaRef.current,
      );
      setConfirmationResult(result);
      setInfo('Ti abbiamo inviato un codice SMS. Inseriscilo qui sotto.');
    } catch (err) {
      if (recaptchaRef.current) {
        recaptchaRef.current.clear();
        recaptchaRef.current = null;
      }
      setError(getFirebaseErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!confirmationResult || !otpCode.trim()) return;
    setError('');
    setLoading(true);
    try {
      const cred = await confirmationResult.confirm(otpCode.trim());
      if (name.trim()) {
        await updateProfile(cred.user, { displayName: name.trim() });
      }
      onClose();
    } catch {
      setError('Codice SMS non valido o scaduto. Riprova.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Accesso e registrazione"
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl max-h-[92vh] overflow-y-auto p-6"
      >
        <div className="w-10 h-1 bg-neutral-200 rounded-full mx-auto mb-4 sm:hidden" />

        <div className="flex items-start justify-between gap-4 mb-5">
          <div className="flex items-center gap-3">
            <img
              src={APP_LOGO_PATH}
              alt={appTitle}
              referrerPolicy="no-referrer"
              className="w-11 h-11 rounded-full border border-neutral-200 object-contain shrink-0"
            />
            <div>
              <h2 className="font-display text-2xl text-brand leading-tight">
                {appTitle}
              </h2>
              <p className="text-xs text-neutral-500">
                Accedi o registrati per salvare i preferiti
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Chiudi"
            className="min-w-[40px] min-h-[40px] rounded-xl flex items-center justify-center text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {reasonMessage && (
          <p className="text-sm text-neutral-700 bg-brand-soft rounded-xl px-4 py-3 mb-4">
            {reasonMessage}
          </p>
        )}

        {/* Segmented Auth Method Selector */}
        <div className="grid grid-cols-3 gap-1 p-1 bg-neutral-100 rounded-xl mb-5">
          <button
            type="button"
            onClick={() => {
              setTab('google');
              setError('');
              setInfo('');
            }}
            className={`py-2 px-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap min-h-[40px] cursor-pointer ${
              tab === 'google'
                ? 'bg-white text-neutral-900 shadow-sm'
                : 'text-neutral-600 hover:text-neutral-900'
            }`}
          >
            Google
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('email');
              setError('');
              setInfo('');
            }}
            className={`py-2 px-2 rounded-lg text-xs font-medium transition-colors flex items-center justify-center gap-1 whitespace-nowrap min-h-[40px] cursor-pointer ${
              tab === 'email'
                ? 'bg-white text-neutral-900 shadow-sm'
                : 'text-neutral-600 hover:text-neutral-900'
            }`}
          >
            <Mail className="w-3.5 h-3.5" />
            Email
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('phone');
              setError('');
              setInfo('');
            }}
            className={`py-2 px-2 rounded-lg text-xs font-medium transition-colors flex items-center justify-center gap-1 whitespace-nowrap min-h-[40px] cursor-pointer ${
              tab === 'phone'
                ? 'bg-white text-neutral-900 shadow-sm'
                : 'text-neutral-600 hover:text-neutral-900'
            }`}
          >
            <Phone className="w-3.5 h-3.5" />
            Cellulare
          </button>
        </div>

        {error && (
          <div className="text-sm text-red-800 bg-red-50 border border-red-200 rounded-xl px-4 py-3 mb-4 leading-relaxed">
            {error}
          </div>
        )}

        {info && (
          <div className="text-sm text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3 mb-4 leading-relaxed">
            {info}
          </div>
        )}

        {tab === 'google' && (
          <div className="space-y-4">
            <p className="text-sm text-neutral-600 leading-relaxed">
              È il metodo più rapido: accedi con il tuo account Google per salvare i tuoi canti preferiti e ritrovarli su tutti i dispositivi.
            </p>
            <button
              type="button"
              disabled={loading}
              onClick={handleGoogleSignIn}
              className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-brand text-white font-medium text-sm hover:bg-brand-dark disabled:opacity-60 transition-colors cursor-pointer flex items-center justify-center gap-2"
            >
              {loading ? 'Accesso in corso...' : 'Continua con Google'}
            </button>
          </div>
        )}

        {tab === 'email' && (
          <form onSubmit={handleEmailSubmit} className="space-y-3.5">
            <div className="flex items-center justify-between text-xs text-neutral-600 pb-1">
              <span>{isRegister ? 'Crea nuovo account' : 'Hai già un account?'}</span>
              <button
                type="button"
                onClick={() => {
                  setIsRegister((v) => !v);
                  setError('');
                  setInfo('');
                }}
                className="text-brand font-medium hover:underline cursor-pointer"
              >
                {isRegister ? 'Accedi invece' : 'Registrati invece'}
              </button>
            </div>

            {isRegister && (
              <div>
                <label className="block text-xs font-medium text-neutral-700 mb-1">
                  Nome (facoltativo)
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  maxLength={80}
                  placeholder="Es. Marco Rossi"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand min-h-[44px]"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-neutral-700 mb-1">
                Indirizzo email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                maxLength={160}
                placeholder="nome@esempio.it"
                className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand min-h-[44px]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-neutral-700 mb-1">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={6}
                placeholder="Almeno 6 caratteri"
                className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand min-h-[44px]"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-brand text-white font-medium text-sm hover:bg-brand-dark disabled:opacity-60 transition-colors cursor-pointer"
            >
              {loading
                ? 'Attendere...'
                : isRegister
                  ? 'Registrati con email'
                  : 'Accedi con email'}
            </button>
          </form>
        )}

        {tab === 'phone' && (
          <div className="space-y-3.5">
            {!confirmationResult ? (
              <form onSubmit={handleSendPhoneCode} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-medium text-neutral-700 mb-1">
                    Nome (facoltativo)
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    maxLength={80}
                    placeholder="Es. Lucia Bianchi"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand min-h-[44px]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-700 mb-1">
                    Numero di cellulare
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    maxLength={25}
                    placeholder="+39 333 123 4567"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand min-h-[44px]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-brand text-white font-medium text-sm hover:bg-brand-dark disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {loading ? 'Invio SMS...' : 'Invia codice SMS'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-medium text-neutral-700 mb-1">
                    Codice ricevuto via SMS
                  </label>
                  <input
                    type="text"
                    required
                    inputMode="numeric"
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    maxLength={8}
                    placeholder="123456"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm text-center tracking-widest tabular-nums focus:outline-none focus:ring-2 focus:ring-brand min-h-[44px]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-brand text-white font-medium text-sm hover:bg-brand-dark disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {loading ? 'Verifica...' : 'Conferma codice'}
                </button>
              </form>
            )}
            <div id="recaptcha-container" />
          </div>
        )}

        <p className="text-xs text-neutral-500 text-center mt-5 pt-4 border-t border-neutral-100">
          Puoi consultare tutti i canti e quelli in diretta anche senza registrarti.
        </p>
      </div>
    </div>
  );
}
