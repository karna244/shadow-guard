import {
  BarChart3,
  FileWarning,
  Home,
  LogOut,
  Menu,
  Moon,
  Play,
  ScanSearch,
  Shield,
  Sun,
  UserCircle2,
  X,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useState, type ReactNode } from 'react';
import { TRANSLATIONS, type AppLanguage } from '../data/i18n';
import type { ThemeMode, User } from '../types';
import { LanguageSelector } from './LanguageSelector';
import { ShadowGuardLogo } from './ShadowGuardLogo';
import type { VideoSpotId } from './VideoAdModal';

export type WorkspaceTab = 'scanner' | 'tools' | 'report' | 'profile' | 'admin';

interface WorkspaceShellProps {
  user: User | null;
  activeTab: WorkspaceTab;
  onSelectTab: (tab: WorkspaceTab) => void;
  onNavigateHome: () => void;
  onOpenAuth: () => void;
  onLogout: () => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  language: AppLanguage;
  onChangeLanguage: (lang: AppLanguage) => void;
  reducedMotion: boolean;
  onToggleReducedMotion: () => void;
  onOpenVideo: (spot: VideoSpotId) => void;
  children: ReactNode;
}

export function WorkspaceShell({
  user,
  activeTab,
  onSelectTab,
  onNavigateHome,
  onOpenAuth,
  onLogout,
  theme,
  onToggleTheme,
  language,
  onChangeLanguage,
  reducedMotion,
  onToggleReducedMotion,
  onOpenVideo,
  children,
}: WorkspaceShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const t = TRANSLATIONS[language].nav;

  const tabLabels: Record<WorkspaceTab, string> = {
    scanner: t.scanner,
    tools: t.tools,
    report: t.report,
    profile: t.profile,
    admin: t.admin,
  };

  const navItems: Array<{ id: WorkspaceTab; label: string; Icon: typeof ScanSearch; adminOnly?: boolean }> = [
    { id: 'scanner', label: t.scanner, Icon: ScanSearch },
    { id: 'tools', label: t.tools, Icon: Shield },
    { id: 'report', label: t.report, Icon: FileWarning },
    { id: 'profile', label: t.profile, Icon: UserCircle2 },
    ...(user?.role === 'admin'
      ? [{ id: 'admin' as const, label: t.admin, Icon: BarChart3, adminOnly: true }]
      : []),
  ];

  const handleNav = (id: WorkspaceTab) => {
    setMobileMenuOpen(false);
    onSelectTab(id);
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between p-4">
      <div>
        <div className="flex items-center justify-between px-1 py-1">
          <ShadowGuardLogo
            variant="sidebar"
            user={user}
            theme={theme}
            onToggleTheme={onToggleTheme}
            onNavigateHome={onNavigateHome}
            onSelectTab={handleNav}
            onOpenVideo={() => onOpenVideo('why')}
            onClickBeforeAction={() => setMobileMenuOpen(false)}
          />
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close sidebar"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 lg:hidden dark:text-slate-400 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="mt-6 space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.Icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`tool-interactive relative flex min-h-[42px] w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? `text-blue-700 dark:text-white shadow-md shadow-blue-600/15 ${
                        reducedMotion ? '' : 'scale-[1.03]'
                      }`
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-white'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId={reducedMotion ? undefined : 'sidebar-active-item'}
                    className="absolute inset-0 rounded-xl bg-blue-50 ring-1 ring-blue-300 shadow-sm dark:bg-blue-600/20 dark:ring-blue-500/50"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  />
                )}
                <Icon className="relative z-10 h-4 w-4 shrink-0" />
                <span className="relative z-10 whitespace-nowrap">{item.label}</span>
              </button>
            );
          })}

          <div className="pt-4">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onNavigateHome();
              }}
              className="tool-interactive flex min-h-[40px] w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-white"
            >
              <Home className="h-4 w-4 shrink-0" />
              <span>{t.publicOverview}</span>
            </button>
          </div>
        </nav>
      </div>

      {/* Bottom Preferences & Profile */}
      <div className="space-y-3 border-t border-slate-200/80 pt-4 dark:border-slate-800">
        <button
          type="button"
          onClick={() => {
            setMobileMenuOpen(false);
            onOpenVideo('how');
          }}
          className="tool-interactive flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-medium text-blue-600 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-950/40"
        >
          <span>{t.watchWalkthrough}</span>
          <Play className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          onClick={onToggleReducedMotion}
          className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800/70"
        >
          <span>{t.reduceMotion}</span>
          <span className="font-mono text-[11px] font-semibold text-slate-900 dark:text-slate-200">
            {reducedMotion ? 'On' : 'Off'}
          </span>
        </button>

        {user ? (
          <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-slate-50 p-2.5 dark:border-slate-800 dark:bg-slate-900/70">
            <button
              type="button"
              onClick={() => handleNav('profile')}
              className="flex items-center gap-2.5 min-w-0 text-left hover:opacity-85 transition-opacity"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-xs font-bold text-white shrink-0">
                {user.name.slice(0, 2).toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-slate-900 dark:text-white">
                  {user.name}
                </p>
                <p className="truncate text-[11px] capitalize text-slate-500 dark:text-slate-400">
                  {user.role} · {user.department}
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={onLogout}
              aria-label={t.signOut}
              title={t.signOut}
              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white shrink-0"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={onOpenAuth}
            className="tool-interactive flex min-h-[42px] w-full items-center justify-center rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
          >
            {t.signIn}
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900 dark:bg-[#090D16] dark:text-slate-100">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-slate-200/80 bg-white lg:block dark:border-slate-800/80 dark:bg-[#0B111E]">
        <div className="sticky top-0 h-screen overflow-y-auto">{sidebarContent}</div>
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 h-full w-72 max-w-[85vw] overflow-y-auto border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0B111E]">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Workspace Top Breadcrumb Header */}
        <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-slate-200/80 bg-white/90 px-4 py-3 backdrop-blur-md sm:px-6 lg:px-8 dark:border-slate-800/80 dark:bg-[#090D16]/90">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 lg:hidden dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
            >
              <Menu className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-2 text-sm truncate">
              <span className="text-slate-400 hidden sm:inline">Workspace</span>
              <span className="text-slate-400 hidden sm:inline" aria-hidden="true">
                /
              </span>
              <span className="font-semibold text-slate-900 dark:text-white truncate">
                {tabLabels[activeTab]}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <LanguageSelector
              language={language}
              onChange={onChangeLanguage}
              variant="surface"
              compact
            />

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 active:scale-95 transition-all dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            {!user && (
              <button
                type="button"
                onClick={onOpenAuth}
                className="rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-blue-700 active:scale-105 transition-all whitespace-nowrap shrink-0"
              >
                {t.signIn}
              </button>
            )}
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          <motion.div
            key={activeTab}
            initial={reducedMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          >
            {children}
          </motion.div>
        </main>
      </div>
    </div>
  );
}
