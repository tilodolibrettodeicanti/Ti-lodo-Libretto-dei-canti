import { useEffect, useState } from 'react';
import { APP_LOGO_PATH } from '../types';

interface SplashScreenProps {
  primaryColor: string;
  durationMs: number;
  appTitle: string;
  appSubtitle: string;
  onFinish: () => void;
}

export function SplashScreen({
  primaryColor,
  durationMs,
  appTitle,
  appSubtitle,
  onFinish,
}: SplashScreenProps) {
  const [fading, setFading] = useState(false);

  useEffect(() => {
    const safeDuration = Math.min(Math.max(durationMs || 1600, 600), 5000);
    const fadeTimer = window.setTimeout(() => {
      setFading(true);
    }, Math.max(300, safeDuration - 350));

    const endTimer = window.setTimeout(() => {
      onFinish();
    }, safeDuration);

    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(endTimer);
    };
  }, [durationMs, onFinish]);

  const handleSkip = () => {
    setFading(true);
    window.setTimeout(onFinish, 200);
  };

  return (
    <div
      role="dialog"
      aria-label={`Benvenuti in ${appTitle}`}
      onClick={handleSkip}
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center p-8 cursor-pointer select-none transition-opacity duration-300 ${
        fading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      style={{ backgroundColor: primaryColor || '#cf3c3c' }}
    >
      <div className="flex flex-col items-center justify-center animate-splash-logo">
        <div className="w-44 h-44 sm:w-52 sm:h-52 md:w-56 md:h-56 rounded-full bg-white shadow-2xl shadow-black/20 flex items-center justify-center overflow-hidden p-2">
          <img
            src={APP_LOGO_PATH}
            alt={appTitle}
            referrerPolicy="no-referrer"
            className="w-full h-full object-contain rounded-full"
          />
        </div>
        <h1 className="font-display text-white text-5xl sm:text-6xl mt-6 tracking-wide text-center leading-none">
          {appTitle}
        </h1>
        <p className="text-white/90 text-base sm:text-lg mt-2 tracking-wide font-normal text-center">
          {appSubtitle}
        </p>
      </div>
    </div>
  );
}
