import { Menu, Moon, Sun, X } from 'lucide-react';
import { useState } from 'react';
import { TRANSLATIONS, type AppLanguage } from '../data/i18n';
import type { ThemeMode, User } from '../types';
import { LanguageSelector } from './LanguageSelector';
import { ShadowGuardLogo } from './ShadowGuardLogo';

export type PublicSection = 'home' | 'scanner' | 'tools' | 'report';

interface NavbarProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  language: AppLanguage;
  onChangeLanguage: (lang: AppLanguage) => void;
  user: User | null;
  onNavigateHome: () => void;
  onOpenWorkspace: (tab: 'scanner' | 'tools' | 'report' | 'profile' | 'admin') => void;
  onOpenAuth: () => void;
  onLogout: () => void;
  onOpenVideo?: () => void;
  transparent?: boolean;
}

export function Navbar({
  theme,
  onToggleTheme,
  language,
  onChangeLanguage,
  user,
  onNavigateHome,
  onOpenWorkspace,
  onOpenAuth,
  onLogout,
  onOpenVideo,
  transparent = false,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const t = TRANSLATIONS[language].nav;

  const navTextClass = transparent
    ? 'text-slate-200 hover:text-white'
    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white';

  const handleLink = (tab: 'scanner' | 'tools' | 'report' | 'profile' | 'admin') => {
    setMobileOpen(false);
    onOpenWorkspace(tab);
  };

  return (
    <header
      className={`sticky top-0 z-40 border-b transition-colors ${
        transparent
          ? 'border-white/10 bg-slate-950/80 backdrop-blur-md'
          : 'border-slate-200/80 bg-white/90 backdrop-blur-md dark:border-slate-800/80 dark:bg-[#090D16]/90'
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Zone 1: Responsive Interactive ShadowGuard Brand Logo */}
        <ShadowGuardLogo
          variant="navbar"
          transparent={transparent}
          user={user}
          theme={theme}
          onToggleTheme={onToggleTheme}
          onNavigateHome={onNavigateHome}
          onSelectTab={onOpenWorkspace}
          onOpenVideo={onOpenVideo}
          onClickBeforeAction={() => setMobileOpen(false)}
        />

        {/* Zone 2: Concise single-line navigation links with tactile hover/click effects */}
        <nav className="hidden lg:flex items-center gap-6 text-sm font-medium">
          <button
            type="button"
            onClick={onNavigateHome}
            className={`${navTextClass} rounded-lg px-2 py-1 transition-all duration-150 hover:scale-[1.03] active:scale-105 whitespace-nowrap shrink-0 underline-offset-4 hover:underline`}
          >
            {t.overview}
          </button>
          <button
            type="button"
            onClick={() => handleLink('scanner')}
            className={`${navTextClass} rounded-lg px-2 py-1 transition-all duration-150 hover:scale-[1.03] active:scale-105 whitespace-nowrap shrink-0 underline-offset-4 hover:underline`}
          >
            {t.scanner}
          </button>
          <button
            type="button"
            onClick={() => handleLink('tools')}
            className={`${navTextClass} rounded-lg px-2 py-1 transition-all duration-150 hover:scale-[1.03] active:scale-105 whitespace-nowrap shrink-0 underline-offset-4 hover:underline`}
          >
            {t.tools}
          </button>
          <button
            type="button"
            onClick={() => handleLink(user?.role === 'admin' ? 'admin' : 'report')}
            className={`${navTextClass} rounded-lg px-2 py-1 transition-all duration-150 hover:scale-[1.03] active:scale-105 whitespace-nowrap shrink-0 underline-offset-4 hover:underline`}
          >
            {user?.role === 'admin' ? t.admin : t.report}
          </button>
        </nav>

        {/* Zone 3: Language Switcher + Primary action + Theme toggle + mobile menu */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          <div className="hidden sm:block">
            <LanguageSelector
              language={language}
              onChange={onChangeLanguage}
              variant={transparent ? 'transparent' : 'surface'}
              compact
            />
          </div>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            className={`hidden sm:inline-flex h-9 w-9 items-center justify-center rounded-lg border transition-all duration-150 hover:scale-105 active:scale-95 ${
              transparent
                ? 'border-white/15 bg-white/5 text-slate-200 hover:bg-white/10'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800'
            }`}
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          {user ? (
            <button
              type="button"
              onClick={() => handleLink(user.role === 'admin' ? 'admin' : 'scanner')}
              className="hidden sm:inline-flex items-center justify-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-md shadow-blue-600/25 hover:bg-blue-700 hover:scale-[1.02] active:scale-105 transition-all whitespace-nowrap shrink-0"
            >
              {t.openWorkspace}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenAuth();
              }}
              className="hidden sm:inline-flex items-center justify-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-md shadow-blue-600/25 hover:bg-blue-700 hover:scale-[1.02] active:scale-105 transition-all whitespace-nowrap shrink-0"
            >
              {t.signIn}
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className={`inline-flex h-10 w-10 items-center justify-center rounded-lg border lg:hidden ${
              transparent
                ? 'border-white/15 bg-white/5 text-white hover:bg-white/10'
                : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100'
            }`}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile Drawer */}
      {mobileOpen && (
        <div
          className={`border-t px-4 py-4 lg:hidden ${
            transparent
              ? 'border-white/10 bg-slate-950 text-slate-100'
              : 'border-slate-200 bg-white text-slate-900 dark:border-slate-800 dark:bg-[#0B111E] dark:text-slate-100'
          }`}
        >
          <div className="mb-3 flex items-center justify-between gap-2 pb-2 border-b border-slate-200/15">
            <span className="text-xs font-medium text-slate-400">
              {TRANSLATIONS[language].video.subtitlesLabel}
            </span>
            <LanguageSelector
              language={language}
              onChange={onChangeLanguage}
              variant={transparent ? 'transparent' : 'surface'}
            />
          </div>

          <div className="flex flex-col gap-1">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onNavigateHome();
              }}
              className="flex min-h-[44px] items-center rounded-lg px-3 text-left text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800/70"
            >
              {t.overview}
            </button>
            <button
              type="button"
              onClick={() => handleLink('scanner')}
              className="flex min-h-[44px] items-center rounded-lg px-3 text-left text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800/70"
            >
              {t.scanner}
            </button>
            <button
              type="button"
              onClick={() => handleLink('tools')}
              className="flex min-h-[44px] items-center rounded-lg px-3 text-left text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800/70"
            >
              {t.tools}
            </button>
            <button
              type="button"
              onClick={() => handleLink('report')}
              className="flex min-h-[44px] items-center rounded-lg px-3 text-left text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800/70"
            >
              {t.report}
            </button>
            {user && (
              <button
                type="button"
                onClick={() => handleLink('profile')}
                className="flex min-h-[44px] items-center rounded-lg px-3 text-left text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800/70"
              >
                {t.profile}
              </button>
            )}
            {user?.role === 'admin' && (
              <button
                type="button"
                onClick={() => handleLink('admin')}
                className="flex min-h-[44px] items-center rounded-lg px-3 text-left text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800/70"
              >
                {t.admin}
              </button>
            )}

            <div className="mt-3 flex items-center justify-between gap-3 border-t border-slate-200/20 pt-3">
              <button
                type="button"
                onClick={onToggleTheme}
                className="flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-200/30 px-3 text-sm font-medium dark:border-slate-700"
              >
                {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                <span>{theme === 'dark' ? 'Light Theme' : 'Dark Theme'}</span>
              </button>

              {user ? (
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onLogout();
                  }}
                  className="flex min-h-[44px] items-center rounded-lg bg-slate-800 px-4 text-sm font-medium text-white"
                >
                  {t.signOut}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenAuth();
                  }}
                  className="flex min-h-[44px] items-center rounded-lg bg-blue-600 px-4 text-sm font-medium text-white"
                >
                  {t.signIn}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
