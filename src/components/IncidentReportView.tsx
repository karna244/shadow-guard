import { AlertCircle, CheckCircle2, Clock, Lock, Send } from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useState, type FormEvent } from 'react';
import type { Incident, IncidentStatus, SeverityLevel, ToolPolicy, User } from '../types';
import { api } from '../utils/api';

interface IncidentReportViewProps {
  user: User | null;
  reducedMotion: boolean;
  onOpenAuth: () => void;
}

const DATA_CATEGORIES = [
  'API Key / Secret Token',
  'Database URL / Credentials',
  'Payment Card / Financial Data',
  'Aadhaar / PAN / National ID',
  'Customer PII (Emails / Phones)',
  'Confidential Source Code / IP',
  'Internal Strategy / M&A Document',
];

const STATUS_STYLE: Record<IncidentStatus, { label: string; className: string; Icon: typeof Clock }> = {
  open: {
    label: 'Open',
    className:
      'text-rose-700 bg-rose-50 border-rose-200 dark:text-rose-300 dark:bg-rose-950/50 dark:border-rose-900',
    Icon: AlertCircle,
  },
  investigating: {
    label: 'Investigating',
    className:
      'text-amber-700 bg-amber-50 border-amber-200 dark:text-amber-300 dark:bg-amber-950/50 dark:border-amber-900',
    Icon: Clock,
  },
  resolved: {
    label: 'Resolved',
    className:
      'text-emerald-700 bg-emerald-50 border-emerald-200 dark:text-emerald-300 dark:bg-emerald-950/50 dark:border-emerald-900',
    Icon: CheckCircle2,
  },
};

export function IncidentReportView({ user, reducedMotion, onOpenAuth }: IncidentReportViewProps) {
  const [tools, setTools] = useState<ToolPolicy[]>([]);
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [loading, setLoading] = useState(false);

  const [toolName, setToolName] = useState('ChatGPT Free / Plus');
  const [department, setDepartment] = useState(user?.department || 'Engineering');
  const [dataCategory, setDataCategory] = useState(DATA_CATEGORIES[0]);
  const [severity, setSeverity] = useState<SeverityLevel>('high');
  const [summary, setSummary] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [shakeKey, setShakeKey] = useState(0);

  useEffect(() => {
    api
      .getTools()
      .then((res) => {
        setTools(res.tools);
        if (res.tools.length > 0 && !toolName) {
          setToolName(res.tools[0].name);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!user) return;
    setDepartment(user.department || 'Engineering');
    setLoading(true);
    api
      .getIncidents()
      .then((res) => setIncidents(res.incidents))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    if (!toolName.trim() || !summary.trim()) {
      setError('Specify the AI tool involved and a short summary of the shared data.');
      setShakeKey((k) => k + 1);
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.createIncident({
        toolName,
        department,
        dataCategory,
        severity,
        summary,
      });
      setIncidents((prev) => [res.incident, ...prev]);
      setSummary('');
      setSuccessMsg('Incident logged for security triage. Do not paste the exposed secret again.');
    } catch (err) {
      setError((err as Error).message || 'Unable to submit incident report');
      setShakeKey((k) => k + 1);
    } finally {
      setSubmitting(false);
    }
  };

  if (!user) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-elevated dark:border-slate-800 dark:bg-[#111827]">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-blue-600/10 text-blue-600 dark:text-blue-400">
          <Lock className="h-6 w-6" />
        </div>
        <h1 className="mt-4 font-display text-2xl font-bold text-slate-900 dark:text-white">
          Sign in to Report an AI Exposure
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          Employee incident reporting is authenticated so your security team can track remediation without exposing reports publicly.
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

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
          Report Shadow AI Exposure
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Log confidential data that was already pasted into an AI tool so security can rotate keys or notify stakeholders. Never paste the actual secret here.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Form */}
        <div
          key={shakeKey}
          className={`lg:col-span-5 rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-6 shadow-elevated dark:border-slate-800 dark:bg-[#111827] ${
            error && !reducedMotion ? 'animate-shake' : ''
          }`}
        >
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
            New Incident Disclosure
          </h2>

          {error && (
            <div
              role="alert"
              className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-300"
            >
              {error}
            </div>
          )}

          {successMsg && (
            <motion.div
              initial={reducedMotion ? false : { opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/50 dark:text-emerald-300"
            >
              {successMsg}
            </motion.div>
          )}

          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                AI Tool Involved
              </label>
              <select
                value={toolName}
                onChange={(e) => setToolName(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              >
                {tools.map((t) => (
                  <option key={t.id} value={t.name}>
                    {t.name} ({t.status})
                  </option>
                ))}
                <option value="Other Unlisted AI Tool">Other Unlisted AI Tool</option>
              </select>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Department
                </label>
                <input
                  type="text"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Data Category
                </label>
                <select
                  value={dataCategory}
                  onChange={(e) => setDataCategory(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                >
                  {DATA_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Estimated Severity
              </span>
              <div className="mt-1.5 grid grid-cols-2 sm:grid-cols-4 gap-2">
                {(['low', 'medium', 'high', 'critical'] as const).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setSeverity(lvl)}
                    className={`rounded-lg border py-2 text-xs font-semibold capitalize transition-colors ${
                      severity === lvl
                        ? 'border-blue-600 bg-blue-600 text-white shadow-xs'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Incident Summary (describe what happened, not the secret itself)
              </label>
              <textarea
                rows={4}
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="e.g. Accidentally pasted staging database config while debugging a connection error..."
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white p-3.5 text-sm text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-blue-600/20 hover:bg-blue-700 disabled:opacity-60 transition-colors"
            >
              <Send className="h-4 w-4" />
              <span>{submitting ? 'Submitting...' : 'Submit Incident Report'}</span>
            </button>
          </form>
        </div>

        {/* User's Incident History */}
        <div className="lg:col-span-7 rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-6 shadow-elevated dark:border-slate-800 dark:bg-[#111827]">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              {user.role === 'admin' ? 'Recent Workspace Reports' : 'Your Submitted Reports'}
            </h2>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
              {incidents.length} record{incidents.length === 1 ? '' : 's'}
            </span>
          </div>

          {loading ? (
            <div className="mt-4 space-y-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-16 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
              ))}
            </div>
          ) : incidents.length === 0 ? (
            <div className="mt-6 rounded-xl border border-dashed border-slate-200 p-8 text-center dark:border-slate-800">
              <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                No incidents reported yet
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Reports you submit appear here with live triage status updates from security administrators.
              </p>
            </div>
          ) : (
            <div className="mt-4 divide-y divide-slate-200/80 dark:divide-slate-800">
              {incidents.slice(0, 8).map((inc) => {
                const st = STATUS_STYLE[inc.status];
                const StIcon = st.Icon;
                return (
                  <div key={inc.id} className="py-4 first:pt-0 last:pb-0">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-semibold text-slate-900 dark:text-white">
                          {inc.toolName}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{inc.dataCategory}</span>
                        <span aria-hidden="true">·</span>
                        <span className="capitalize">{inc.severity}</span>
                      </div>

                      <span
                        className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-semibold ${st.className}`}
                      >
                        <StIcon className="h-3 w-3" />
                        <span>{st.label}</span>
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm text-slate-700 dark:text-slate-300">
                      {inc.summary}
                    </p>
                    <p className="mt-1 font-mono text-[11px] text-slate-400 tabular-nums">
                      {new Date(inc.createdAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}{' '}
                      · {inc.department}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
