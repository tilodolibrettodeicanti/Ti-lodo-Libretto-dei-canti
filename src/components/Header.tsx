import { User as UserIcon } from 'lucide-react';
import type { AppSettings, AppView, UserRole } from '../types';
import { APP_LOGO_PATH } from '../types';

interface HeaderProps {
  settings: AppSettings;
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  userRole: UserRole;
  displayName: string;
  onOpenAuth: () => void;
}

export function Header({
  settings,
  activeView,
  onNavigate,
  userRole,
  displayName,
  onOpenAuth,
}: HeaderProps) {
  const isLoggedIn = userRole !== 'guest';
  const canEditLive = userRole === 'editor' || userRole === 'admin';
  const isAdmin = userRole === 'admin';

  const navLinks: { id: AppView; label: string }[] = [
    { id: 'home', label: 'Home' },
    { id: 'index', label: 'Indice A–Z' },
    { id: 'favorites', label: 'Preferiti' },
    ...(canEditLive ? [{ id: 'live-editor' as AppView, label: 'Diretta' }] : []),
    ...(isAdmin ? [{ id: 'admin' as AppView, label: 'Admin' }] : []),
  ];

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-neutral-200/80">
      {/* Desktop 3-Zone Top Bar */}
      <div className="hidden lg:flex max-w-6xl mx-auto px-6 h-16 items-center justify-between gap-8">
        {/* Zone 1: Single-line brand wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="font-display text-3xl text-brand whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand rounded-lg cursor-pointer"
        >
          {settings.appTitle}
        </button>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav
          aria-label="Navigazione principale"
          className="flex items-center gap-7 text-sm font-medium text-neutral-600"
        >
          {navLinks.map((link) => {
            const active = activeView === link.id;
            return (
              <button
                key={link.id}
                type="button"
                onClick={() => onNavigate(link.id)}
                className={`relative py-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand rounded ${
                  active
                    ? 'text-brand font-bold'
                    : 'text-neutral-600 hover:text-neutral-900'
                }`}
              >
                {link.label}
                {active && (
                  <span className="absolute left-0 right-0 -bottom-[1px] h-0.5 bg-brand rounded-full" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center shrink-0">
          {isLoggedIn ? (
            <button
              type="button"
              onClick={() => onNavigate('profile')}
              className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap shrink-0 transition-colors min-h-[40px] flex items-center gap-2 cursor-pointer ${
                activeView === 'profile'
                  ? 'bg-brand text-white'
                  : 'bg-neutral-100 text-neutral-800 hover:bg-neutral-200'
              }`}
            >
              <UserIcon className="w-4 h-4 shrink-0" />
              <span className="max-w-[140px] truncate">{displayName || 'Profilo'}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="px-4 py-2 rounded-xl bg-brand text-white text-sm font-medium hover:bg-brand-dark transition-colors whitespace-nowrap shrink-0 min-h-[40px] cursor-pointer"
            >
              Accedi
            </button>
          )}
        </div>
      </div>

      {/* Mobile Compact Top Bar (52px) */}
      <div className="flex lg:hidden items-center justify-between h-[52px] px-4 gap-3">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="flex items-center gap-2.5 min-w-0 cursor-pointer"
        >
          <img
            src={APP_LOGO_PATH}
            alt={settings.appTitle}
            referrerPolicy="no-referrer"
            className="w-8 h-8 rounded-full object-contain bg-white border border-neutral-200 shrink-0"
          />
          <span className="font-display text-2xl text-brand leading-none truncate">
            {settings.appTitle}
          </span>
        </button>

        <button
          type="button"
          onClick={() => (isLoggedIn ? onNavigate('profile') : onOpenAuth())}
          aria-label={isLoggedIn ? 'Apri profilo' : 'Accedi'}
          className="min-h-[40px] min-w-[40px] px-3 rounded-xl flex items-center justify-center gap-1.5 text-sm font-medium transition-colors cursor-pointer shrink-0 whitespace-nowrap bg-neutral-100 text-neutral-800 hover:bg-neutral-200"
        >
          <UserIcon className="w-4 h-4 shrink-0" />
          <span className="text-xs font-medium">
            {isLoggedIn ? 'Profilo' : 'Accedi'}
          </span>
        </button>
      </div>
    </header>
  );
}
