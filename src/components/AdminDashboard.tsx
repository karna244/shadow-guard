import { AlertCircle, CheckCircle2, Clock, Database, Lock, Search, Trash2 } from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useMemo, useState } from 'react';
import type { AnalyticsSummary, Incident, IncidentStatus, SeverityLevel, User } from '../types';
import { api } from '../utils/api';
import { ToolPolicyView } from './ToolPolicyView';

interface AdminDashboardProps {
  user: User | null;
  reducedMotion: boolean;
  onOpenAuth: () => void;
}

const SEVERITY_COLORS: Record<SeverityLevel, { bar: string; label: string }> = {
  critical: { bar: 'bg-rose-600', label: 'Critical' },
  high: { bar: 'bg-orange-500', label: 'High' },
  medium: { bar: 'bg-amber-500', label: 'Medium' },
  low: { bar: 'bg-blue-500', label: 'Low' },
};

const INCIDENT_STATUS_BADGE: Record<IncidentStatus, { label: string; cls: string }> = {
  open: {
    label: 'Open',
    cls: 'text-rose-700 bg-rose-50 border-rose-200 dark:text-rose-300 dark:bg-rose-950/50 dark:border-rose-900',
  },
  investigating: {
    label: 'Investigating',
    cls: 'text-amber-700 bg-amber-50 border-amber-200 dark:text-amber-300 dark:bg-amber-950/50 dark:border-amber-900',
  },
  resolved: {
    label: 'Resolved',
    cls: 'text-emerald-700 bg-emerald-50 border-emerald-200 dark:text-emerald-300 dark:bg-emerald-950/50 dark:border-emerald-900',
  },
};

export function AdminDashboard({ user, reducedMotion, onOpenAuth }: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<'charts' | 'incidents' | 'tools'>('charts');
  const [analytics, setAnalytics] = useState<AnalyticsSummary | null>(null);
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [statusFilter, setStatusFilter] = useState<'all' | IncidentStatus>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [hoveredDayIdx, setHoveredDayIdx] = useState<number | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const loadAdminData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [agg, inc] = await Promise.all([api.getAnalytics(), api.getIncidents()]);
      setAnalytics(agg);
      setIncidents(inc.incidents);
    } catch (err) {
      setError((err as Error).message || 'Failed to load admin analytics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.role === 'admin') {
      loadAdminData();
    }
  }, [user]);

  const filteredIncidents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return incidents.filter((inc) => {
      const matchesStatus = statusFilter === 'all' || inc.status === statusFilter;
      const matchesSearch =
        !q ||
        inc.toolName.toLowerCase().includes(q) ||
        inc.department.toLowerCase().includes(q) ||
        inc.reporterName.toLowerCase().includes(q) ||
        inc.summary.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [incidents, statusFilter, searchQuery]);

  const handleIncidentStatus = async (id: string, status: IncidentStatus) => {
    try {
      const res = await api.updateIncidentStatus(id, status);
      setIncidents((prev) => prev.map((i) => (i.id === id ? res.incident : i)));
      const refreshed = await api.getAnalytics();
      setAnalytics(refreshed);
    } catch (err) {
      setError((err as Error).message || 'Could not update incident');
    }
  };

  const handleDeleteIncident = async (id: string) => {
    try {
      await api.deleteIncident(id);
      setIncidents((prev) => prev.filter((i) => i.id !== id));
      setConfirmDeleteId(null);
      const refreshed = await api.getAnalytics();
      setAnalytics(refreshed);
    } catch (err) {
      setError((err as Error).message || 'Could not delete incident');
    }
  };

  if (!user || user.role !== 'admin') {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-elevated dark:border-slate-800 dark:bg-[#111827]">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
          <Lock className="h-6 w-6" />
        </div>
        <h1 className="mt-4 font-display text-2xl font-bold text-slate-900 dark:text-white">
          Administrator Access Required
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          Organization-wide incident queues, 30-day aggregation charts, and tool policy overrides are enforced on the server for administrators only.
        </p>
        {!user && (
          <button
            type="button"
            onClick={onOpenAuth}
            className="mt-6 inline-flex min-h-[44px] items-center rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Sign In as Admin
          </button>
        )}
      </div>
    );
  }

  // Compute SVG chart geometry for 30-day trend
  const trend = analytics?.dailyTrend ?? [];
  const maxDaily = Math.max(2, ...trend.map((d) => d.count));
  const svgW = 720;
  const svgH = 210;
  const padX = 24;
  const padY = 20;
  const plotW = svgW - padX * 2;
  const plotH = svgH - padY * 2;

  const points = trend.map((d, idx) => {
    const x = padX + (trend.length > 1 ? (idx / (trend.length - 1)) * plotW : plotW / 2);
    const y = padY + plotH - (d.count / maxDaily) * plotH;
    return { x, y, ...d };
  });

  const linePath = points
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');
  const areaPath =
    points.length > 0
      ? `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${(padY + plotH).toFixed(1)} L ${points[0].x.toFixed(1)} ${(padY + plotH).toFixed(1)} Z`
      : '';

  const totalSevCount = Math.max(
    1,
    (analytics?.bySeverity ?? []).reduce((acc, s) => acc + s.count, 0),
  );
  const maxToolCount = Math.max(1, ...(analytics?.byTool ?? []).map((t) => t.count));
  const maxDeptCount = Math.max(1, ...(analytics?.byDepartment ?? []).map((d) => d.count));

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            Security Governance Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Aggregated 30-day shadow AI exposure analytics, incident triage queue, and tool policy controls.
          </p>
        </div>

        {analytics && (
          <div className="inline-flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
            <Database className="h-3.5 w-3.5" />
            <span>
              Aggregation engine: {analytics.databaseEngine === 'mongodb' ? 'MongoDB' : 'Local Store'}
            </span>
          </div>
        )}
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-5 shadow-elevated dark:border-slate-800 dark:bg-[#111827]">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Total Incidents</p>
          <p className="mt-2 font-mono text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tabular-nums">
            {loading ? '—' : analytics?.kpis.totalIncidents ?? 0}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-5 shadow-elevated dark:border-slate-800 dark:bg-[#111827]">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Open Queue</p>
          <p className="mt-2 font-mono text-2xl sm:text-3xl font-bold text-rose-600 dark:text-rose-400 tabular-nums">
            {loading ? '—' : analytics?.kpis.openIncidents ?? 0}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-5 shadow-elevated dark:border-slate-800 dark:bg-[#111827]">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">High &amp; Critical</p>
          <p className="mt-2 font-mono text-2xl sm:text-3xl font-bold text-amber-600 dark:text-amber-400 tabular-nums">
            {loading ? '—' : analytics?.kpis.highCriticalIncidents ?? 0}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-5 shadow-elevated dark:border-slate-800 dark:bg-[#111827]">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Avg Prompt Scan Risk
          </p>
          <p className="mt-2 font-mono text-2xl sm:text-3xl font-bold text-blue-600 dark:text-blue-400 tabular-nums">
            {loading ? '—' : `${analytics?.kpis.avgScanScore ?? 0}/100`}
          </p>
        </div>
      </div>

      {/* Sub-Tabs */}
      <div className="flex flex-wrap items-center gap-1 rounded-xl bg-slate-200/70 p-1 w-full sm:w-fit dark:bg-slate-800/80">
        {(
          [
            ['charts', 'Analytics Charts'],
            ['incidents', `Incident Queue (${incidents.length})`],
            ['tools', 'Tool Policy'],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setActiveTab(key)}
            className={`relative rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 tabular-nums ${
              activeTab === key
                ? 'text-slate-900 dark:text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            {activeTab === key && (
              <motion.span
                layoutId={reducedMotion ? undefined : 'admin-subtab-pill'}
                className="absolute inset-0 rounded-lg bg-white shadow-xs dark:bg-slate-900"
                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
              />
            )}
            <span className="relative z-10">{label}</span>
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

      {activeTab === 'charts' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* 30-Day Trend Chart */}
          <div className="lg:col-span-8 rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-6 shadow-elevated dark:border-slate-800 dark:bg-[#111827]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                  Incidents Over Last 30 Days
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Daily shadow AI exposure reports grouped by submission date
                </p>
              </div>
              {hoveredDayIdx !== null && points[hoveredDayIdx] && (
                <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 tabular-nums">
                  {points[hoveredDayIdx].label}: {points[hoveredDayIdx].count} incident
                  {points[hoveredDayIdx].count === 1 ? '' : 's'}
                </div>
              )}
            </div>

            <div className="mt-5 w-full">
              <svg viewBox={`0 0 ${svgW} ${svgH}`} className="h-44 sm:h-52 w-full">
                <defs>
                  <linearGradient id="sgTrendFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#2563EB" stopOpacity="0.28" />
                    <stop offset="100%" stopColor="#2563EB" stopOpacity="0.01" />
                  </linearGradient>
                </defs>

                {[0, 0.5, 1].map((ratio, idx) => {
                  const y = padY + plotH * ratio;
                  return (
                    <line
                      key={idx}
                      x1={padX}
                      x2={svgW - padX}
                      y1={y}
                      y2={y}
                      stroke="currentColor"
                      className="text-slate-200 dark:text-slate-800"
                      strokeDasharray="4 4"
                    />
                  );
                })}

                {areaPath && <path d={areaPath} fill="url(#sgTrendFill)" />}
                {linePath && (
                  <path
                    d={linePath}
                    fill="none"
                    stroke="#2563EB"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                )}

                {points.map((pt, idx) => (
                  <g
                    key={pt.date}
                    onMouseEnter={() => setHoveredDayIdx(idx)}
                    onMouseLeave={() => setHoveredDayIdx(null)}
                    className="cursor-pointer"
                  >
                    <rect
                      x={pt.x - 10}
                      y={padY}
                      width={20}
                      height={plotH}
                      fill="transparent"
                    />
                    {(pt.count > 0 || hoveredDayIdx === idx) && (
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={hoveredDayIdx === idx ? 5 : 3.5}
                        fill="#2563EB"
                        stroke="#FFFFFF"
                        strokeWidth="1.5"
                      />
                    )}
                  </g>
                ))}
              </svg>
              <div className="mt-1 flex justify-between px-4 font-mono text-[11px] text-slate-400">
                <span>{trend[0]?.label || ''}</span>
                <span>{trend[Math.floor(trend.length / 2)]?.label || ''}</span>
                <span>{trend[trend.length - 1]?.label || ''}</span>
              </div>
            </div>
          </div>

          {/* Severity Breakdown */}
          <div className="lg:col-span-4 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-elevated dark:border-slate-800 dark:bg-[#111827]">
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              Severity Distribution
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Breakdown across all logged exposure reports
            </p>

            {/* Stacked proportion bar */}
            <div className="mt-5 flex h-3 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
              {(analytics?.bySeverity ?? []).map((item) => {
                const pct = (item.count / totalSevCount) * 100;
                return (
                  <div
                    key={item.severity}
                    style={{ width: `${pct}%` }}
                    className={SEVERITY_COLORS[item.severity].bar}
                    title={`${item.severity}: ${item.count}`}
                  />
                );
              })}
            </div>

            <div className="mt-6 space-y-3.5">
              {(analytics?.bySeverity ?? []).map((item) => {
                const pct = Math.round((item.count / totalSevCount) * 100);
                return (
                  <div key={item.severity} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`h-2.5 w-2.5 rounded-xs ${SEVERITY_COLORS[item.severity].bar}`}
                      />
                      <span className="font-medium text-slate-700 dark:text-slate-200">
                        {SEVERITY_COLORS[item.severity].label}
                      </span>
                    </div>
                    <div className="font-mono text-xs text-slate-600 dark:text-slate-400 tabular-nums">
                      <span className="font-semibold text-slate-900 dark:text-white">
                        {item.count}
                      </span>{' '}
                      ({pct}%)
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Most Involved AI Tools */}
          <div className="lg:col-span-6 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-elevated dark:border-slate-800 dark:bg-[#111827]">
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              Most Involved AI Tools
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Tools most frequently cited in incident disclosures
            </p>

            <div className="mt-5 space-y-4">
              {(analytics?.byTool ?? []).map((row) => (
                <div key={row.toolName}>
                  <div className="flex items-center justify-between text-xs font-medium">
                    <span className="text-slate-800 dark:text-slate-200">{row.toolName}</span>
                    <span className="font-mono text-slate-600 dark:text-slate-400 tabular-nums">
                      {row.count}
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${(row.count / maxToolCount) * 100}%` }}
                      transition={{ duration: reducedMotion ? 0 : 0.5, ease: [0.16, 1, 0.3, 1] }}
                      className="h-full rounded-full bg-blue-600"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Department Exposure */}
          <div className="lg:col-span-6 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-elevated dark:border-slate-800 dark:bg-[#111827]">
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              Incidents by Department
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Teams requiring targeted training or approved enterprise AI seats
            </p>

            <div className="mt-5 space-y-4">
              {(analytics?.byDepartment ?? []).map((row) => (
                <div key={row.department}>
                  <div className="flex items-center justify-between text-xs font-medium">
                    <span className="text-slate-800 dark:text-slate-200">{row.department}</span>
                    <span className="font-mono text-slate-600 dark:text-slate-400 tabular-nums">
                      {row.count}
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${(row.count / maxDeptCount) * 100}%` }}
                      transition={{ duration: reducedMotion ? 0 : 0.5, ease: [0.16, 1, 0.3, 1] }}
                      className="h-full rounded-full bg-slate-700 dark:bg-slate-300"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'incidents' && (
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-6 shadow-elevated dark:border-slate-800 dark:bg-[#111827]">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex flex-wrap items-center gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800/80">
              {(['all', 'open', 'investigating', 'resolved'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition-colors ${
                    statusFilter === st
                      ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter by tool, team, reporter..."
                className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>
          </div>

          {/* Mobile Incident Cards */}
          <div className="mt-5 space-y-3 md:hidden">
            {filteredIncidents.map((inc) => {
              const badge = INCIDENT_STATUS_BADGE[inc.status];
              const isConfirming = confirmDeleteId === inc.id;
              return (
                <article
                  key={inc.id}
                  className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-900/50"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">
                        {inc.toolName}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {inc.reporterName} · {inc.department}
                      </p>
                    </div>
                    <span className="text-xs font-semibold capitalize text-slate-700 dark:text-slate-300">
                      {inc.severity}
                    </span>
                  </div>

                  <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {inc.summary}
                  </p>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/80 pt-3 dark:border-slate-800">
                    <select
                      aria-label={`Change status for ${inc.toolName} incident`}
                      value={inc.status}
                      onChange={(e) =>
                        handleIncidentStatus(inc.id, e.target.value as IncidentStatus)
                      }
                      className={`rounded-md border px-2.5 py-1.5 text-xs font-semibold outline-none ${badge.cls}`}
                    >
                      <option value="open">Open</option>
                      <option value="investigating">Investigating</option>
                      <option value="resolved">Resolved</option>
                    </select>

                    {isConfirming ? (
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleDeleteIncident(inc.id)}
                          className="rounded-md bg-rose-600 px-2.5 py-1.5 text-xs font-semibold text-white"
                        >
                          Confirm
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="rounded-md border border-slate-200 px-2.5 py-1.5 text-xs text-slate-600 dark:border-slate-700 dark:text-slate-300"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(inc.id)}
                        aria-label="Delete incident"
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40 dark:hover:text-rose-400"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
            {filteredIncidents.length === 0 && (
              <div className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                No incidents match the current search or status filter.
              </div>
            )}
          </div>

          {/* Desktop Incident Table */}
          <div className="mt-5 hidden overflow-x-auto md:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                <tr>
                  <th className="py-3 pr-4 font-medium">Reporter &amp; Dept</th>
                  <th className="py-3 px-4 font-medium">Tool &amp; Data</th>
                  <th className="py-3 px-4 font-medium">Severity</th>
                  <th className="py-3 px-4 font-medium">Status</th>
                  <th className="py-3 pl-4 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800">
                {filteredIncidents.map((inc) => {
                  const badge = INCIDENT_STATUS_BADGE[inc.status];
                  const isConfirming = confirmDeleteId === inc.id;
                  return (
                    <tr
                      key={inc.id}
                      className="align-top hover:bg-slate-50/70 dark:hover:bg-slate-900/40"
                    >
                      <td className="py-3.5 pr-4">
                        <p className="font-medium text-slate-900 dark:text-white">
                          {inc.reporterName}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {inc.department} ·{' '}
                          <span className="font-mono tabular-nums">
                            {new Date(inc.createdAt).toLocaleDateString()}
                          </span>
                        </p>
                      </td>
                      <td className="py-3.5 px-4 max-w-md">
                        <p className="font-medium text-slate-900 dark:text-white">
                          {inc.toolName} · <span className="text-slate-500 dark:text-slate-400">{inc.dataCategory}</span>
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                          {inc.summary}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 capitalize text-xs font-semibold text-slate-700 dark:text-slate-200">
                        {inc.severity}
                      </td>
                      <td className="py-3.5 px-4">
                        <select
                          aria-label={`Change status for ${inc.toolName} incident`}
                          value={inc.status}
                          onChange={(e) =>
                            handleIncidentStatus(inc.id, e.target.value as IncidentStatus)
                          }
                          className={`rounded-md border px-2 py-1 text-xs font-semibold outline-none ${badge.cls}`}
                        >
                          <option value="open">Open</option>
                          <option value="investigating">Investigating</option>
                          <option value="resolved">Resolved</option>
                        </select>
                      </td>
                      <td className="py-3.5 pl-4 text-right">
                        {isConfirming ? (
                          <div
                            className={`inline-flex items-center gap-1.5 ${
                              !reducedMotion ? 'animate-micro-shake' : ''
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => handleDeleteIncident(inc.id)}
                              className="rounded-md bg-rose-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-rose-700"
                            >
                              Confirm
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="rounded-md border border-slate-200 px-2 py-1 text-xs text-slate-600 dark:border-slate-700 dark:text-slate-300"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(inc.id)}
                            aria-label="Delete incident"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40 dark:hover:text-rose-400"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {filteredIncidents.length === 0 && (
              <div className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
                No incidents match the current search or status filter.
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'tools' && <ToolPolicyView user={user} reducedMotion={reducedMotion} />}
    </div>
  );
}
