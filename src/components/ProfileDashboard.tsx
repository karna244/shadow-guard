import {
  AlertCircle,
  Check,
  CheckCircle2,
  ClipboardList,
  Clock,
  Copy,
  FileWarning,
  History,
  Lock,
  ScanSearch,
  Search,
  Send,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useMemo, useState } from 'react';
import { LEAK_IMPACTS, type LeakDataType } from '../data/leakImpacts';
import type { IncidentStatus, ProfileHistoryResponse, SeverityLevel, User } from '../types';
import { api } from '../utils/api';
import { ShareSafePromptModal } from './ShareSafePromptModal';

interface ProfileDashboardProps {
  user: User | null;
  reducedMotion: boolean;
  onOpenAuth: () => void;
  onOpenScanner: () => void;
}

type ProfileTab = 'prompts' | 'shared' | 'reports' | 'pending' | 'work-history';

const SEVERITY_BADGE: Record<'safe' | SeverityLevel, string> = {
  safe: 'text-emerald-700 bg-emerald-50 border-emerald-200 dark:text-emerald-300 dark:bg-emerald-950/50 dark:border-emerald-900',
  low: 'text-blue-700 bg-blue-50 border-blue-200 dark:text-blue-300 dark:bg-blue-950/50 dark:border-blue-900',
  medium: 'text-amber-700 bg-amber-50 border-amber-200 dark:text-amber-300 dark:bg-amber-950/50 dark:border-amber-900',
  high: 'text-orange-700 bg-orange-50 border-orange-200 dark:text-orange-300 dark:bg-orange-950/50 dark:border-orange-900',
  critical: 'text-rose-700 bg-rose-50 border-rose-200 dark:text-rose-300 dark:bg-rose-950/50 dark:border-rose-900',
};

const INCIDENT_BADGE: Record<IncidentStatus, string> = {
  open: 'text-rose-700 bg-rose-50 border-rose-200 dark:text-rose-300 dark:bg-rose-950/50 dark:border-rose-900',
  investigating: 'text-amber-700 bg-amber-50 border-amber-200 dark:text-amber-300 dark:bg-amber-950/50 dark:border-amber-900',
  resolved: 'text-emerald-700 bg-emerald-50 border-emerald-200 dark:text-emerald-300 dark:bg-emerald-950/50 dark:border-emerald-900',
};

const ACTION_LABEL: Record<string, string> = {
  incident_status: 'Incident Triage',
  incident_deleted: 'Incident Removed',
  tool_created: 'AI Tool Added',
  tool_updated: 'Tool Policy Updated',
  prompt_shared: 'Safe Prompt Shared',
};

export function ProfileDashboard({
  user,
  reducedMotion,
  onOpenAuth,
  onOpenScanner,
}: ProfileDashboardProps) {
  const [data, setData] = useState<ProfileHistoryResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<ProfileTab>('prompts');
  const [promptQuery, setPromptQuery] = useState('');
  const [riskFilter, setRiskFilter] = useState<'all' | 'safe' | SeverityLevel>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [shareModalPrompt, setShareModalPrompt] = useState<string | null>(null);

  const loadHistory = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.getProfileHistory();
      setData(res);
    } catch (err) {
      setError((err as Error).message || 'Could not load profile history');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      loadHistory();
    }
  }, [user]);

  useEffect(() => {
    if (user?.role !== 'admin' && (activeTab === 'pending' || activeTab === 'work-history')) {
      setActiveTab('prompts');
    }
  }, [user, activeTab]);

  const filteredScans = useMemo(() => {
    const list = data?.scanHistory ?? [];
    const q = promptQuery.trim().toLowerCase();
    return list.filter((s) => {
      const matchesRisk = riskFilter === 'all' || s.severity === riskFilter;
      const matchesQuery =
        !q ||
        (s.redactedPreview ?? '').toLowerCase().includes(q) ||
        s.findingTypes.some((ft) => ft.toLowerCase().includes(q));
      return matchesRisk && matchesQuery;
    });
  }, [data, promptQuery, riskFilter]);

  const handleCopyPreview = async (id: string, text?: string) => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      setError('Clipboard unavailable in this browser context.');
    }
  };

  const handleResolvePending = async (incidentId: string, nextStatus: IncidentStatus) => {
    setUpdatingId(incidentId);
    setError(null);
    try {
      await api.updateIncidentStatus(incidentId, nextStatus);
      await loadHistory();
    } catch (err) {
      setError((err as Error).message || 'Failed to update pending work');
    } finally {
      setUpdatingId(null);
    }
  };

  if (!user) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 text-center shadow-elevated dark:border-slate-800 dark:bg-[#111827]">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-blue-600/10 text-blue-600 dark:text-blue-400">
          <Lock className="h-6 w-6" />
        </div>
        <h1 className="mt-4 font-display text-2xl font-bold text-slate-900 dark:text-white">
          Sign in to View Your Profile &amp; Prompt History
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          Access your past sanitized prompt scans, submitted incident reports, and administrator pending tasks.
        </p>
        <button
          type="button"
          onClick={onOpenAuth}
          className="mt-6 inline-flex min-h-[44px] items-center rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition-colors"
        >
          Sign In or Register
        </button>
      </div>
    );
  }

  const profile = data?.profile ?? user;
  const stats = data?.stats;
  const isAdmin = user.role === 'admin';

  const tabs: Array<{ id: ProfileTab; label: string; count?: number }> = [
    { id: 'prompts', label: 'Prompt History', count: stats?.totalScans ?? 0 },
    { id: 'shared', label: 'Safe Prompts', count: stats?.sharedPromptsCount ?? 0 },
    { id: 'reports', label: 'My Reports', count: stats?.incidentsSubmitted ?? 0 },
    ...(isAdmin
      ? [
          { id: 'pending' as const, label: 'Pending Works', count: stats?.pendingWorksCount ?? 0 },
          {
            id: 'work-history' as const,
            label: 'Admin Work History',
            count: stats?.completedActionsCount ?? 0,
          },
        ]
      : []),
  ];

  return (
    <div className="space-y-6">
      {/* Profile Identity Card */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-elevated dark:border-slate-800 dark:bg-[#111827]">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4 min-w-0">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-blue-600 font-display text-lg font-bold text-white shadow-md shadow-blue-600/20">
              {profile.name.slice(0, 2).toUpperCase()}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white truncate">
                  {profile.name}
                </h1>
                <span
                  className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-semibold capitalize ${
                    isAdmin
                      ? 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-300'
                      : 'border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-900/60 dark:bg-blue-950/40 dark:text-blue-300'
                  }`}
                >
                  <UserCheck className="h-3 w-3" />
                  <span>{isAdmin ? 'Administrator' : 'Employee'}</span>
                </span>
              </div>
              <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-400 truncate">
                {profile.email} · {profile.department}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenScanner}
            className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs sm:text-sm font-semibold text-white shadow-sm hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0"
          >
            <ScanSearch className="h-4 w-4" />
            <span>New Prompt Scan</span>
          </button>
        </div>

        {/* Summary Metrics */}
        <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 border-t border-slate-200/80 pt-5 dark:border-slate-800">
          <div className="rounded-xl border border-slate-200/70 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-900/60">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Prompts Checked</p>
            <p className="mt-1.5 font-mono text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
              {loading ? '—' : stats?.totalScans ?? 0}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200/70 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-900/60">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Avg Risk Score</p>
            <p className="mt-1.5 font-mono text-2xl font-bold text-blue-600 dark:text-blue-400 tabular-nums">
              {loading ? '—' : `${stats?.avgRiskScore ?? 0}/100`}
            </p>
          </div>
          {isAdmin ? (
            <>
              <div className="rounded-xl border border-slate-200/70 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-900/60">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Pending Works
                </p>
                <p className="mt-1.5 font-mono text-2xl font-bold text-rose-600 dark:text-rose-400 tabular-nums">
                  {loading ? '—' : stats?.pendingWorksCount ?? 0}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200/70 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-900/60">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Admin Actions Done
                </p>
                <p className="mt-1.5 font-mono text-2xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                  {loading ? '—' : stats?.completedActionsCount ?? 0}
                </p>
              </div>
            </>
          ) : (
            <>
              <div className="rounded-xl border border-slate-200/70 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-900/60">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  High / Critical Caught
                </p>
                <p className="mt-1.5 font-mono text-2xl font-bold text-amber-600 dark:text-amber-400 tabular-nums">
                  {loading ? '—' : stats?.highRiskScans ?? 0}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200/70 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-900/60">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Incidents Reported
                </p>
                <p className="mt-1.5 font-mono text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
                  {loading ? '—' : stats?.incidentsSubmitted ?? 0}
                </p>
              </div>
            </>
          )}
        </div>
      </section>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-1 rounded-xl bg-slate-200/70 p-1 w-full sm:w-fit dark:bg-slate-800/80">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setActiveTab(t.id)}
            className={`relative rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 tabular-nums ${
              activeTab === t.id
                ? 'text-slate-900 dark:text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            {activeTab === t.id && (
              <motion.span
                layoutId={reducedMotion ? undefined : 'profile-tab-pill'}
                className="absolute inset-0 rounded-lg bg-white shadow-xs dark:bg-slate-900"
                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
              />
            )}
            <span className="relative z-10">
              {t.label} ({t.count})
            </span>
          </button>
        ))}
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
        >
          {error}
        </div>
      )}

      {/* TAB 1: Prompt Scan History (All Users) */}
      {activeTab === 'prompts' && (
        <section className="rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-6 shadow-elevated dark:border-slate-800 dark:bg-[#111827]">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                Sanitized Prompt Scan History
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Every prompt you scan is saved here with all sensitive secrets automatically redacted.
              </p>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <select
                aria-label="Filter prompt history by severity"
                value={riskFilter}
                onChange={(e) => setRiskFilter(e.target.value as 'all' | 'safe' | SeverityLevel)}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              >
                <option value="all">All Risk Levels</option>
                <option value="critical">Critical</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
                <option value="safe">Safe</option>
              </select>

              <div className="relative w-full sm:w-64">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={promptQuery}
                  onChange={(e) => setPromptQuery(e.target.value)}
                  placeholder="Search prompt text or tag..."
                  className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-xs sm:text-sm text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              </div>
            </div>
          </div>

          {loading ? (
            <div className="mt-5 space-y-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="h-24 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
              ))}
            </div>
          ) : filteredScans.length === 0 ? (
            <div className="mt-6 rounded-xl border border-dashed border-slate-200 p-8 text-center dark:border-slate-800">
              <History className="mx-auto h-7 w-7 text-slate-400" />
              <p className="mt-3 text-sm font-medium text-slate-800 dark:text-slate-200">
                No prompt history recorded yet
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Scan a draft prompt while signed in to track your risk scores and sanitized prompts here.
              </p>
              <button
                type="button"
                onClick={onOpenScanner}
                className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
              >
                <ScanSearch className="h-3.5 w-3.5" />
                <span>Go to Prompt Scanner</span>
              </button>
            </div>
          ) : (
            <div className="mt-5 space-y-3">
              {filteredScans.map((scan) => (
                <article
                  key={scan.id}
                  className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/50"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold capitalize ${SEVERITY_BADGE[scan.severity]}`}
                      >
                        {scan.severity} · {scan.score}/100
                      </span>
                      <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                        {new Date(scan.createdAt).toLocaleString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {scan.redactedPreview && (
                        <button
                          type="button"
                          onClick={() => handleCopyPreview(scan.id, scan.redactedPreview)}
                          className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                        >
                          {copiedId === scan.id ? (
                            <Check className="h-3 w-3 text-emerald-500" />
                          ) : (
                            <Copy className="h-3 w-3" />
                          )}
                          <span>{copiedId === scan.id ? 'Copied' : 'Copy Safe Text'}</span>
                        </button>
                      )}
                      {isAdmin && scan.redactedPreview && (
                        <button
                          type="button"
                          onClick={() => setShareModalPrompt(scan.redactedPreview || '')}
                          className="inline-flex items-center gap-1 rounded-md bg-blue-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-blue-700"
                        >
                          <Send className="h-3 w-3" />
                          <span>Send to Interns/Staff</span>
                        </button>
                      )}
                    </div>
                  </div>

                  <p className="mt-3 rounded-lg border border-slate-200/80 bg-white p-3 font-mono text-xs leading-relaxed text-slate-800 break-words [overflow-wrap:anywhere] dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200">
                    {scan.redactedPreview || 'Score telemetry logged prior to sanitized preview history.'}
                  </p>

                  {scan.findingTypes.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-600 dark:text-slate-400">
                      <span className="font-semibold text-slate-700 dark:text-slate-300">
                        Caught:
                      </span>
                      {scan.findingTypes.map((ft) => {
                        const info = LEAK_IMPACTS[ft as LeakDataType];
                        return (
                          <span
                            key={ft}
                            className="rounded border border-slate-200 bg-white px-1.5 py-0.5 font-medium dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                          >
                            {info?.title || ft}
                          </span>
                        );
                      })}
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {/* TAB 2: Shared Safe Prompts (Admin sends -> Interns & Employees receive) */}
      {activeTab === 'shared' && (
        <section className="rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-6 shadow-elevated dark:border-slate-800 dark:bg-[#111827]">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                Safe Prompts for Interns &amp; Employees
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Pre-sanitized prompt templates shared by administrators for safe day-to-day AI use.
              </p>
            </div>
            {isAdmin && (
              <button
                type="button"
                onClick={() => setShareModalPrompt('')}
                className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700 whitespace-nowrap shrink-0"
              >
                <Send className="h-3.5 w-3.5" />
                <span>Send Safe Prompt</span>
              </button>
            )}
          </div>

          {(data?.sharedPrompts ?? []).length === 0 ? (
            <div className="mt-6 rounded-xl border border-dashed border-slate-200 p-8 text-center dark:border-slate-800">
              <Send className="mx-auto h-7 w-7 text-slate-400" />
              <p className="mt-3 text-sm font-medium text-slate-800 dark:text-slate-200">
                No safe prompts shared yet
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {isAdmin
                  ? 'Click "Send Safe Prompt" above or share any scanned prompt from Prompt Scanner.'
                  : 'Safe prompts sent by your security admin to your team or account appear here.'}
              </p>
            </div>
          ) : (
            <div className="mt-5 space-y-3">
              {(data?.sharedPrompts ?? []).map((item) => {
                const targetLabel =
                  item.recipientScope === 'all'
                    ? 'All Interns & Employees'
                    : item.recipientScope === 'department'
                      ? `${item.recipientDepartment} Dept`
                      : item.recipientName || 'Direct Recipient';
                return (
                  <article
                    key={item.id}
                    className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/50"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <h3 className="font-display text-sm sm:text-base font-semibold text-slate-900 dark:text-white">
                          {item.title}
                        </h3>
                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                          From {item.senderName} · To: {targetLabel} ·{' '}
                          {new Date(item.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopyPreview(item.id, item.safePrompt)}
                        className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                      >
                        {copiedId === item.id ? (
                          <Check className="h-3 w-3 text-emerald-500" />
                        ) : (
                          <Copy className="h-3 w-3" />
                        )}
                        <span>{copiedId === item.id ? 'Copied' : 'Copy Prompt'}</span>
                      </button>
                    </div>

                    {item.note && (
                      <p className="mt-2 text-xs text-blue-700 dark:text-blue-300">{item.note}</p>
                    )}

                    <p className="mt-2.5 rounded-lg border border-slate-200/80 bg-white p-3 font-mono text-xs leading-relaxed text-slate-800 break-words [overflow-wrap:anywhere] dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200">
                      {item.safePrompt}
                    </p>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* TAB 2: User's Own Submitted Reports */}
      {activeTab === 'reports' && (
        <section className="rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-6 shadow-elevated dark:border-slate-800 dark:bg-[#111827]">
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
            Your Submitted Exposure Reports
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Track triage progress on shadow AI incidents you disclosed.
          </p>

          {(data?.myIncidents ?? []).length === 0 ? (
            <div className="mt-6 rounded-xl border border-dashed border-slate-200 p-8 text-center dark:border-slate-800">
              <FileWarning className="mx-auto h-7 w-7 text-slate-400" />
              <p className="mt-3 text-sm font-medium text-slate-800 dark:text-slate-200">
                You have not submitted any incident reports
              </p>
            </div>
          ) : (
            <div className="mt-4 divide-y divide-slate-200/80 dark:divide-slate-800">
              {(data?.myIncidents ?? []).map((inc) => (
                <article key={inc.id} className="py-4 first:pt-0 last:pb-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-semibold text-slate-900 dark:text-white">
                        {inc.toolName}
                      </span>{' '}
                      · {inc.dataCategory} · <span className="capitalize">{inc.severity}</span>
                    </div>
                    <span
                      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-semibold capitalize ${INCIDENT_BADGE[inc.status]}`}
                    >
                      {inc.status}
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm text-slate-700 dark:text-slate-300">{inc.summary}</p>
                  <p className="mt-1 font-mono text-[11px] text-slate-400 tabular-nums">
                    {new Date(inc.createdAt).toLocaleDateString()} · {inc.department}
                  </p>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {/* TAB 3: Pending Works (Admin Only) */}
      {isAdmin && activeTab === 'pending' && (
        <section className="rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-6 shadow-elevated dark:border-slate-800 dark:bg-[#111827]">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                Pending Works Queue
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Open and in-progress incident disclosures awaiting your investigation or resolution.
              </p>
            </div>
            <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {(data?.pendingWorks ?? []).length} pending item
              {(data?.pendingWorks ?? []).length === 1 ? '' : 's'}
            </span>
          </div>

          {(data?.pendingWorks ?? []).length === 0 ? (
            <div className="mt-6 rounded-xl border border-dashed border-emerald-200 bg-emerald-50/40 p-8 text-center dark:border-emerald-900/50 dark:bg-emerald-950/20">
              <ShieldCheck className="mx-auto h-8 w-8 text-emerald-600 dark:text-emerald-400" />
              <p className="mt-3 text-sm font-semibold text-slate-900 dark:text-white">
                All caught up — zero pending works
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Every employee exposure report has been resolved.
              </p>
            </div>
          ) : (
            <div className="mt-5 space-y-3">
              {(data?.pendingWorks ?? []).map((inc) => {
                const isBusy = updatingId === inc.id;
                return (
                  <article
                    key={inc.id}
                    className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/50"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-semibold text-slate-900 dark:text-white">
                            {inc.toolName}
                          </span>
                          <span
                            className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold capitalize ${SEVERITY_BADGE[inc.severity]}`}
                          >
                            {inc.severity}
                          </span>
                          <span
                            className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold capitalize ${INCIDENT_BADGE[inc.status]}`}
                          >
                            {inc.status}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                          Reported by {inc.reporterName} ({inc.department}) · {inc.dataCategory} ·{' '}
                          {new Date(inc.createdAt).toLocaleDateString()}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        {inc.status === 'open' && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleResolvePending(inc.id, 'investigating')}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800 hover:bg-amber-100 disabled:opacity-50 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-300"
                          >
                            <Clock className="h-3.5 w-3.5" />
                            <span>Start Investigating</span>
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleResolvePending(inc.id, 'resolved')}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>{isBusy ? 'Updating...' : 'Mark Resolved'}</span>
                        </button>
                      </div>
                    </div>

                    <p className="mt-2.5 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                      {inc.summary}
                    </p>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* TAB 4: Admin Work History (Admin Only) */}
      {isAdmin && activeTab === 'work-history' && (
        <section className="rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-6 shadow-elevated dark:border-slate-800 dark:bg-[#111827]">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                Admin Work History
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Chronological audit log of incident reviews and AI tool policy updates completed by your account.
              </p>
            </div>
            <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {(data?.adminWorkHistory ?? []).length} action
              {(data?.adminWorkHistory ?? []).length === 1 ? '' : 's'}
            </span>
          </div>

          {(data?.adminWorkHistory ?? []).length === 0 ? (
            <div className="mt-6 rounded-xl border border-dashed border-slate-200 p-8 text-center dark:border-slate-800">
              <ClipboardList className="mx-auto h-7 w-7 text-slate-400" />
              <p className="mt-3 text-sm font-medium text-slate-800 dark:text-slate-200">
                No admin actions recorded yet
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Whenever you resolve a pending incident, delete a record, or update an AI tool policy, it appears here automatically.
              </p>
            </div>
          ) : (
            <div className="mt-5 divide-y divide-slate-200/80 dark:divide-slate-800">
              {(data?.adminWorkHistory ?? []).map((act) => (
                <article
                  key={act.id}
                  className="flex flex-col justify-between gap-2 py-3.5 first:pt-0 last:pb-0 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                        <AlertCircle className="h-3 w-3 text-blue-500" />
                        <span>{ACTION_LABEL[act.actionType] || act.actionType}</span>
                      </span>
                      <span className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                        {act.targetLabel}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{act.detail}</p>
                  </div>

                  <span className="font-mono text-[11px] text-slate-400 whitespace-nowrap shrink-0 tabular-nums">
                    {new Date(act.createdAt).toLocaleString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {isAdmin && shareModalPrompt !== null && (
        <ShareSafePromptModal
          isOpen={shareModalPrompt !== null}
          initialPrompt={shareModalPrompt}
          onClose={() => setShareModalPrompt(null)}
          onSent={loadHistory}
        />
      )}
    </div>
  );
}
