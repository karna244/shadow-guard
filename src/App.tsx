import { useEffect, useState } from 'react';
import { AdminDashboard } from './components/AdminDashboard';
import { AuthView } from './components/AuthView';
import { IncidentReportView } from './components/IncidentReportView';
import { LandingPage } from './components/LandingPage';
import { Navbar } from './components/Navbar';
import { ProfileDashboard } from './components/ProfileDashboard';
import { PromptScanner } from './components/PromptScanner';
import { ToolPolicyView } from './components/ToolPolicyView';
import { VideoAdModal, type VideoSpotId } from './components/VideoAdModal';
import { WorkspaceShell, type WorkspaceTab } from './components/WorkspaceShell';
import type { AppLanguage } from './data/i18n';
import type { ThemeMode, User } from './types';
import { api, setInMemoryToken } from './utils/api';

type AppRoute = 'landing' | 'auth' | 'workspace';

export default function App() {
  const [route, setRoute] = useState<AppRoute>('landing');
  const [workspaceTab, setWorkspaceTab] = useState<WorkspaceTab>('scanner');
  const [user, setUser] = useState<User | null>(null);
  const [bootChecked, setBootChecked] = useState(false);
  const [videoSpot, setVideoSpot] = useState<VideoSpotId | null>(null);

  const [language, setLanguage] = useState<AppLanguage>(() => {
    try {
      const saved = window.localStorage.getItem('sg_lang');
      if (saved === 'en' || saved === 'kn' || saved === 'hi') return saved;
    } catch {}
    return 'en';
  });

  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      const saved = window.localStorage.getItem('sg_theme');
      if (saved === 'light' || saved === 'dark') return saved;
    } catch {}
    return 'dark';
  });

  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    try {
      const saved = window.localStorage.getItem('sg_reduced_motion');
      if (saved === 'true') return true;
      if (saved === 'false') return false;
    } catch {}
    return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  });

  useEffect(() => {
    document.documentElement.lang = language;
    try {
      window.localStorage.setItem('sg_lang', language);
    } catch {}
  }, [language]);

  // Sync dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
    try {
      window.localStorage.setItem('sg_theme', theme);
    } catch {}
  }, [theme]);

  // Sync reduced-motion class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (reducedMotion) root.classList.add('reduced-motion');
    else root.classList.remove('reduced-motion');
    try {
      window.localStorage.setItem('sg_reduced_motion', String(reducedMotion));
    } catch {}
  }, [reducedMotion]);

  // Restore session from HttpOnly cookie on reload if available
  useEffect(() => {
    api
      .getMe()
      .then((res) => {
        if (res.user) setUser(res.user);
      })
      .catch(() => {})
      .finally(() => setBootChecked(true));
  }, []);

  const toggleTheme = () => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));

  const openWorkspace = (tab: WorkspaceTab) => {
    setWorkspaceTab(tab);
    setRoute('workspace');
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  const handleSelectWorkspaceTab = (tab: WorkspaceTab) => {
    setWorkspaceTab(tab);
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  const handleAuthSuccess = (signedInUser: User) => {
    setUser(signedInUser);
    setWorkspaceTab(signedInUser.role === 'admin' ? 'admin' : 'scanner');
    setRoute('workspace');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleLogout = async () => {
    await api.logout().catch(() => {});
    setInMemoryToken(null);
    setUser(null);
    setRoute('landing');
  };

  if (!bootChecked) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-[#090D16]">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />
      </div>
    );
  }

  if (route === 'workspace') {
    return (
      <>
        <WorkspaceShell
          user={user}
          activeTab={workspaceTab}
          onSelectTab={handleSelectWorkspaceTab}
          onNavigateHome={() => {
            setRoute('landing');
            window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
          }}
          onOpenAuth={() => setRoute('auth')}
          onLogout={handleLogout}
          theme={theme}
          onToggleTheme={toggleTheme}
          language={language}
          onChangeLanguage={setLanguage}
          reducedMotion={reducedMotion}
          onToggleReducedMotion={() => setReducedMotion((prev) => !prev)}
          onOpenVideo={(spot) => setVideoSpot(spot)}
        >
          {workspaceTab === 'scanner' && (
            <PromptScanner reducedMotion={reducedMotion} user={user} language={language} />
          )}
          {workspaceTab === 'tools' && (
            <ToolPolicyView user={user} reducedMotion={reducedMotion} language={language} />
          )}
          {workspaceTab === 'report' && (
            <IncidentReportView
              user={user}
              reducedMotion={reducedMotion}
              onOpenAuth={() => setRoute('auth')}
            />
          )}
          {workspaceTab === 'profile' && (
            <ProfileDashboard
              user={user}
              reducedMotion={reducedMotion}
              onOpenAuth={() => setRoute('auth')}
              onOpenScanner={() => setWorkspaceTab('scanner')}
            />
          )}
          {workspaceTab === 'admin' && (
            <AdminDashboard
              user={user}
              reducedMotion={reducedMotion}
              onOpenAuth={() => setRoute('auth')}
            />
          )}
        </WorkspaceShell>

        <VideoAdModal
          isOpen={videoSpot !== null}
          initialSpot={videoSpot ?? 'why'}
          reducedMotion={reducedMotion}
          language={language}
          onClose={() => setVideoSpot(null)}
          onLaunchScanner={() => openWorkspace('scanner')}
        />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#090D16]">
      <Navbar
        theme={theme}
        onToggleTheme={toggleTheme}
        language={language}
        onChangeLanguage={setLanguage}
        user={user}
        onNavigateHome={() => {
          setRoute('landing');
          window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
        }}
        onOpenWorkspace={openWorkspace}
        onOpenAuth={() => setRoute('auth')}
        onLogout={handleLogout}
        onOpenVideo={() => setVideoSpot('why')}
        transparent
      />

      {route === 'auth' ? (
        <AuthView
          reducedMotion={reducedMotion}
          onSuccess={handleAuthSuccess}
          onBackHome={() => setRoute('landing')}
        />
      ) : (
        <LandingPage
          reducedMotion={reducedMotion}
          language={language}
          onLaunchScanner={() => openWorkspace('scanner')}
          onOpenTools={() => openWorkspace('tools')}
          onOpenAuth={() => setRoute('auth')}
          onOpenVideo={(spot) => setVideoSpot(spot)}
          isAuthenticated={Boolean(user)}
        />
      )}

      <VideoAdModal
        isOpen={videoSpot !== null}
        initialSpot={videoSpot ?? 'why'}
        reducedMotion={reducedMotion}
        language={language}
        onClose={() => setVideoSpot(null)}
        onLaunchScanner={() => openWorkspace('scanner')}
      />
    </div>
  );
}
