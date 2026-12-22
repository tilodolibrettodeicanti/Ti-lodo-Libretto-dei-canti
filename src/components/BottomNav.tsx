import {
  BookOpen,
  Heart,
  Home,
  Radio,
  Settings,
} from 'lucide-react';
import type { AppView, UserRole } from '../types';

interface BottomNavProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  userRole: UserRole;
}

export function BottomNav({ activeView, onNavigate, userRole }: BottomNavProps) {
  const canEditLive = userRole === 'editor' || userRole === 'admin';
  const isAdmin = userRole === 'admin';

  const items: {
    id: AppView;
    label: string;
    icon: typeof Home;
  }[] = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'index', label: 'Canti', icon: BookOpen },
    { id: 'favorites', label: 'Preferiti', icon: Heart },
    ...(canEditLive ? [{ id: 'live-editor' as AppView, label: 'Diretta', icon: Radio }] : []),
    ...(isAdmin ? [{ id: 'admin' as AppView, label: 'Admin', icon: Settings }] : []),
  ];

  return (
    <nav
      aria-label="Navigazione inferiore"
      className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-neutral-200/90 pb-safe"
    >
      <div
        className="grid items-center h-[60px]"
        style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}
      >
        {items.map((item) => {
          const Icon = item.icon;
          const active = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`flex flex-col items-center justify-center min-h-[48px] transition-colors cursor-pointer ${
                active ? 'text-brand' : 'text-neutral-500 hover:text-neutral-800'
              }`}
            >
              <Icon
                className="w-5 h-5"
                strokeWidth={active ? 2.4 : 1.8}
              />
              <span
                className={`text-[11px] leading-none mt-1 whitespace-nowrap ${
                  active ? 'font-bold' : 'font-medium'
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
