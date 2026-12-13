import {
  BarChart3,
  ChevronDown,
  Home,
  Moon,
  Play,
  ScanSearch,
  Shield,
  Sun,
  UserCircle2,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { ThemeMode, User } from '../types';

export type LogoTargetTab = 'scanner' | 'tools' | 'report' | 'profile' | 'admin';

interface ShadowGuardLogoProps {
  variant?: 'navbar' | 'sidebar' | 'footer';
  transparent?: boolean;
  user?: User | null;
  theme?: ThemeMode;
  onToggleTheme?: () => void;
  onNavigateHome?: () => void;
  onSelectTab?: (tab: LogoTargetTab) => void;
  onOpenVideo?: () => void;
  onClickBeforeAction?: () => void;
}

export function ShadowGuardLogo({
  variant = 'navbar',
  transparent = false,
  user = null,
  theme = 'dark',
  onToggleTheme,
  onNavigateHome,
  onSelectTab,
  onOpenVideo,
  onClickBeforeAction,
}: ShadowGuardLogoProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [menuOpen]);

  const scrollTopSmooth = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogoRedirect = () => {
    setMenuOpen(false);
    onClickBeforeAction?.();
    onNavigateHome?.();
    scrollTopSmooth();
  };

  const handleAction = (cb?: () => void) => {
    setMenuOpen(false);
    onClickBeforeAction?.();
    cb?.();
    scrollTopSmooth();
  };

  const titleColor =
    variant === 'navbar' && transparent
      ? 'text-white'
      : 'text-slate-900 dark:text-white';
  const subColor =
    variant === 'navbar' && transparent
      ? 'text-blue-300/90'
      : 'text-blue-600 dark:text-blue-400';

  return (
    <div ref={containerRef} className="relative inline-flex items-center gap-0.5">
      <button
        type="button"
        onClick={handleLogoRedirect}
        aria-label="ShadowGuard — Go to top of home page"
        title="Go to Home Top"
        className="group inline-flex items-center gap-2 sm:gap-2.5 rounded-xl px-1.5 py-1 text-left transition-all duration-200 hover:scale-[1.02] hover:bg-blue-600/10 active:scale-[1.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
      >
        {/* Custom Responsive Shield Emblem */}
        <span className="relative flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 via-blue-700 to-slate-900 shadow-md shadow-blue-600/30 ring-1 ring-white/25 transition-all duration-200 group-hover:scale-105 group-hover:shadow-lg group-hover:shadow-blue-500/40 group-active:scale-95">
          <svg
            viewBox="0 0 32 32"
            fill="none"
            className="h-5 w-5 sm:h-5.5 sm:w-5.5"
            aria-hidden="true"
          >
            <path
              d="M16 3.5L6.5 7.4V15.1C6.5 21.3 10.6 26.8 16 28.7C21.4 26.8 25.5 21.3 25.5 15.1V7.4L16 3.5Z"
              stroke="white"
              strokeWidth="2"
              strokeLinejoin="round"
              fill="rgba(255,255,255,0.12)"
            />
            <rect x="10.5" y="12" width="11" height="2.4" rx="1.2" fill="#93C5FD" />
            <rect x="10.5" y="16.2" width="8.5" height="2.4" rx="1.2" fill="white" />
            <circle cx="21" cy="17.4" r="1.4" fill="#FBBF24" />
          </svg>
        </span>

        <span className="flex flex-col leading-none min-w-0">
          <span className={`font-display text-base sm:text-lg font-bold tracking-tight truncate ${titleColor}`}>
            ShadowGuard
          </span>
          <span className={`hidden sm:block text-[10px] font-semibold tracking-wider uppercase mt-0.5 ${subColor}`}>
            AI Leak Shield
          </span>
        </span>
      </button>

      {variant !== 'footer' && (
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-haspopup="menu"
          aria-label="Open ShadowGuard quick navigation menu"
          className={`inline-flex h-7 w-7 items-center justify-center rounded-lg transition-colors hover:bg-blue-600/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
            variant === 'navbar' && transparent ? 'text-slate-300 hover:text-white' : 'text-slate-400 hover:text-slate-700 dark:hover:text-white'
          }`}
        >
          <ChevronDown
            className={`h-3.5 w-3.5 shrink-0 transition-transform duration-200 ${
              menuOpen ? 'rotate-180' : ''
            }`}
          />
        </button>
      )}

      {/* Interactive Brand Quick-Command Menu */}
      {menuOpen && variant !== 'footer' && (
        <div
          role="menu"
          className="absolute left-0 top-full z-50 mt-2 w-60 rounded-2xl border border-slate-200/90 bg-white p-1.5 text-slate-900 shadow-floating dark:border-slate-800 dark:bg-[#111827] dark:text-slate-100"
        >
          <div className="border-b border-slate-200/80 px-3 py-2 dark:border-slate-800">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Quick Navigation
            </p>
          </div>

          <div className="mt-1 space-y-0.5">
            {onNavigateHome && (
              <button
                type="button"
                role="menuitem"
                onClick={() => handleAction(onNavigateHome)}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <Home className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                <span>Home Overview (Top)</span>
              </button>
            )}

            {onSelectTab && (
              <>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => handleAction(() => onSelectTab('scanner'))}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <ScanSearch className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                  <span>Scan a Prompt</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => handleAction(() => onSelectTab('tools'))}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <Shield className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  <span>AI Tool Policy</span>
                </button>
                {user && (
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => handleAction(() => onSelectTab('profile'))}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <UserCircle2 className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                    <span>Profile &amp; Prompt History</span>
                  </button>
                )}
                {user?.role === 'admin' && (
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => handleAction(() => onSelectTab('admin'))}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <BarChart3 className="h-4 w-4 text-rose-600 dark:text-rose-400" />
                    <span>Admin Dashboard</span>
                  </button>
                )}
              </>
            )}

            {onOpenVideo && (
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setMenuOpen(false);
                  onClickBeforeAction?.();
                  onOpenVideo();
                }}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <Play className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                <span>Watch Sheru Bhai Ad</span>
              </button>
            )}

            {onToggleTheme && (
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setMenuOpen(false);
                  onToggleTheme();
                }}
                className="flex w-full items-center gap-2.5 rounded-xl border-t border-slate-200/80 px-3 py-2 mt-1 pt-2 text-xs font-medium hover:bg-slate-100 dark:border-slate-800 dark:hover:bg-slate-800"
              >
                {theme === 'dark' ? (
                  <Sun className="h-4 w-4 text-amber-400" />
                ) : (
                  <Moon className="h-4 w-4 text-slate-600" />
                )}
                <span>Switch to {theme === 'dark' ? 'Light' : 'Dark'} Mode</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
