import { ArrowLeft, Eye, EyeOff, Lock, ShieldCheck } from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useState, type FormEvent } from 'react';
import type { User } from '../types';
import { api, setInMemoryToken } from '../utils/api';
import { BackgroundVideoCanvas } from './BackgroundVideoCanvas';

interface AuthViewProps {
  reducedMotion: boolean;
  onSuccess: (user: User) => void;
  onBackHome: () => void;
}

type AuthTab = 'login' | 'register' | 'setup-admin';

const DEPARTMENTS = [
  'Engineering',
  'Security Operations',
  'Finance',
  'Human Resources',
  'Legal',
  'Sales',
  'Operations',
  'Marketing',
];

export function AuthView({ reducedMotion, onSuccess, onBackHome }: AuthViewProps) {
  const [tab, setTab] = useState<AuthTab>('login');
  const [adminExists, setAdminExists] = useState<boolean>(true);
  const [loadingBootstrap, setLoadingBootstrap] = useState<boolean>(true);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [department, setDepartment] = useState('Engineering');
  const [showPassword, setShowPassword] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [shakeKey, setShakeKey] = useState(0);
  const [unlockingUser, setUnlockingUser] = useState<User | null>(null);

  useEffect(() => {
    let active = true;
    api
      .getBootstrapStatus()
      .then((res) => {
        if (!active) return;
        setAdminExists(res.adminExists);
        if (!res.adminExists) {
          setTab('setup-admin');
          setDepartment('Security Operations');
        }
      })
      .catch(() => {
        if (active) setAdminExists(true);
      })
      .finally(() => {
        if (active) setLoadingBootstrap(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const triggerShakeError = (message: string) => {
    setError(message);
    setShakeKey((k) => k + 1);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !password) {
      triggerShakeError('Please enter your email address and password.');
      return;
    }

    if ((tab === 'register' || tab === 'setup-admin') && !name.trim()) {
      triggerShakeError('Please provide your full name.');
      return;
    }

    setSubmitting(true);
    try {
      let res: { token: string; user: User };
      if (tab === 'setup-admin') {
        res = await api.setupAdmin({ name, email, password, department });
      } else if (tab === 'register') {
        res = await api.register({ name, email, password, department });
      } else {
        res = await api.login({ email, password });
      }

      setInMemoryToken(res.token);
      setUnlockingUser(res.user);

      // Post-login unlock transition effect
      const delay = reducedMotion ? 180 : 850;
      window.setTimeout(() => {
        onSuccess(res.user);
      }, delay);
    } catch (err) {
      triggerShakeError((err as Error).message || 'Authentication failed');
      setSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-[calc(100vh-64px)] items-center justify-center overflow-hidden bg-slate-950 px-4 py-12 sm:px-6">
      <BackgroundVideoCanvas reducedMotion={reducedMotion} />

      <div className="relative z-10 w-full max-w-md">
        <button
          type="button"
          onClick={onBackHome}
          className="mb-4 inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-white transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Overview</span>
        </button>

        {unlockingUser ? (
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="rounded-2xl border border-emerald-500/30 bg-slate-900/95 p-8 text-center text-white shadow-floating backdrop-blur-xl"
          >
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/40">
              <ShieldCheck className="h-7 w-7" />
            </div>
            <h2 className="mt-5 font-display text-2xl font-bold">Workspace Unlocked</h2>
            <p className="mt-2 text-sm text-slate-300">
              Signed in as <span className="font-semibold text-white">{unlockingUser.name}</span> ·{' '}
              {unlockingUser.role === 'admin' ? 'Security Administrator' : unlockingUser.department}
            </p>
            <div className="mt-6 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
              <motion.div
                initial={{ width: '0%' }}
                animate={{ width: '100%' }}
                transition={{ duration: reducedMotion ? 0.1 : 0.75, ease: 'easeOut' }}
                className="h-full bg-emerald-500"
              />
            </div>
          </motion.div>
        ) : (
          <motion.div
            key={shakeKey}
            initial={reducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className={`rounded-2xl border border-slate-200/80 bg-white/95 p-6 sm:p-8 shadow-floating backdrop-blur-xl dark:border-slate-800 dark:bg-[#111827]/95 ${
              error && !reducedMotion ? 'animate-shake' : ''
            }`}
          >
            <div className="flex items-center justify-between">
              <div>
                <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                  {tab === 'setup-admin'
                    ? 'Initialize Admin Account'
                    : tab === 'register'
                      ? 'Create Employee Account'
                      : 'Sign in to ShadowGuard'}
                </h1>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {tab === 'setup-admin'
                    ? 'Claim the initial administrator role for this workspace.'
                    : 'JWT-authenticated access with role-enforced governance.'}
                </p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600/10 text-blue-600 dark:text-blue-400 shrink-0">
                <Lock className="h-5 w-5" />
              </div>
            </div>

            {/* Auth Mode Tabs */}
            <div className="mt-5 flex items-center gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800/80">
              {!loadingBootstrap && !adminExists && (
                <button
                  type="button"
                  onClick={() => {
                    setError(null);
                    setTab('setup-admin');
                  }}
                  className={`flex-1 rounded-lg px-2.5 py-2 text-xs font-semibold transition-all whitespace-nowrap ${
                    tab === 'setup-admin'
                      ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-white'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
                  }`}
                >
                  Admin Setup
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setTab('login');
                }}
                className={`flex-1 rounded-lg px-2.5 py-2 text-xs font-semibold transition-all whitespace-nowrap ${
                  tab === 'login'
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setTab('register');
                }}
                className={`flex-1 rounded-lg px-2.5 py-2 text-xs font-semibold transition-all whitespace-nowrap ${
                  tab === 'register'
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
                }`}
              >
                Register
              </button>
            </div>

            {error && (
              <div
                role="alert"
                className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-300"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              {(tab === 'register' || tab === 'setup-admin') && (
                <>
                  <div>
                    <label
                      htmlFor="auth-name"
                      className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                    >
                      Full Name
                    </label>
                    <input
                      id="auth-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Jordan Patel"
                      className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 shadow-xs outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                      required
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="auth-dept"
                      className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                    >
                      Department
                    </label>
                    <select
                      id="auth-dept"
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 shadow-xs outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                    >
                      {DEPARTMENTS.map((dept) => (
                        <option key={dept} value={dept}>
                          {dept}
                        </option>
                      ))}
                    </select>
                  </div>
                </>
              )}

              <div>
                <label
                  htmlFor="auth-email"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  Work Email
                </label>
                <input
                  id="auth-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 shadow-xs outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="auth-password"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  Password
                </label>
                <div className="relative mt-1.5">
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={tab === 'login' ? 'current-password' : 'new-password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={tab === 'setup-admin' ? 'Minimum 8 characters' : 'Enter password'}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 pr-10 text-sm text-slate-900 shadow-xs outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute inset-y-0 right-2 flex items-center px-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="mt-2 flex min-h-[44px] w-full items-center justify-center rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-blue-600/25 transition-all hover:bg-blue-700 disabled:opacity-60"
              >
                {submitting
                  ? 'Verifying...'
                  : tab === 'setup-admin'
                    ? 'Claim Admin Workspace'
                    : tab === 'register'
                      ? 'Create Employee Account'
                      : 'Sign In'}
              </button>
            </form>
          </motion.div>
        )}
      </div>
    </div>
  );
}
