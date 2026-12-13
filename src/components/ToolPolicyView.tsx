import { AlertTriangle, Ban, CheckCircle2, Plus, Search, X } from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { TRANSLATIONS, type AppLanguage } from '../data/i18n';
import type { ToolPolicy, ToolStatus, User } from '../types';
import { api } from '../utils/api';

interface ToolPolicyViewProps {
  user: User | null;
  reducedMotion: boolean;
  language?: AppLanguage;
}

const STATUS_META: Record<
  ToolStatus,
  { badgeClass: string; Icon: typeof CheckCircle2 }
> = {
  approved: {
    badgeClass:
      'text-emerald-700 bg-emerald-50 border-emerald-200 dark:text-emerald-300 dark:bg-emerald-950/50 dark:border-emerald-900',
    Icon: CheckCircle2,
  },
  restricted: {
    badgeClass:
      'text-amber-700 bg-amber-50 border-amber-200 dark:text-amber-300 dark:bg-amber-950/50 dark:border-amber-900',
    Icon: AlertTriangle,
  },
  blocked: {
    badgeClass:
      'text-rose-700 bg-rose-50 border-rose-200 dark:text-rose-300 dark:bg-rose-950/50 dark:border-rose-900',
    Icon: Ban,
  },
};

export function ToolPolicyView({ user, reducedMotion, language = 'en' }: ToolPolicyViewProps) {
  const [tools, setTools] = useState<ToolPolicy[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | ToolStatus>('all');
  const [search, setSearch] = useState('');
  const [selectedToolId, setSelectedToolId] = useState<string | null>(null);
  const [shakenCardId, setShakenCardId] = useState<string | null>(null);

  const [showAddModal, setShowAddModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [newVendor, setNewVendor] = useState('');
  const [newCategory, setNewCategory] = useState('Public LLM');
  const [newStatus, setNewStatus] = useState<ToolStatus>('restricted');
  const [newGuidance, setNewGuidance] = useState('');
  const [modalError, setModalError] = useState<string | null>(null);
  const [modalShake, setModalShake] = useState(0);
  const [saving, setSaving] = useState(false);

  const isAdmin = user?.role === 'admin';
  const t = TRANSLATIONS[language].tools;

  const statusLabels: Record<ToolStatus, string> = {
    approved: t.approved,
    restricted: t.restricted,
    blocked: t.blocked,
  };

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .getTools()
      .then((res) => {
        if (active) setTools(res.tools);
      })
      .catch((err) => {
        if (active) setError((err as Error).message || 'Unable to load tool policies');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredTools = useMemo(() => {
    return tools.filter((tItem) => {
      const matchesTab = filter === 'all' || tItem.status === filter;
      const q = search.trim().toLowerCase();
      const matchesQuery =
        !q ||
        tItem.name.toLowerCase().includes(q) ||
        tItem.vendor.toLowerCase().includes(q) ||
        tItem.category.toLowerCase().includes(q);
      return matchesTab && matchesQuery;
    });
  }, [tools, filter, search]);

  const counts = useMemo(() => {
    return {
      all: tools.length,
      approved: tools.filter((tItem) => tItem.status === 'approved').length,
      restricted: tools.filter((tItem) => tItem.status === 'restricted').length,
      blocked: tools.filter((tItem) => tItem.status === 'blocked').length,
    };
  }, [tools]);

  const handleStatusChange = async (id: string, status: ToolStatus) => {
    try {
      const res = await api.updateTool(id, { status });
      setTools((prev) => prev.map((tItem) => (tItem.id === id ? res.tool : tItem)));
      if (status === 'blocked') {
        setShakenCardId(id);
        window.setTimeout(() => setShakenCardId(null), 450);
      }
    } catch (err) {
      setError((err as Error).message || 'Failed to update tool status');
    }
  };

  const handleAddTool = async (e: FormEvent) => {
    e.preventDefault();
    setModalError(null);
    if (!newName.trim() || !newVendor.trim() || !newGuidance.trim()) {
      setModalError('Fill in tool name, vendor, and policy guidance.');
      setModalShake((k) => k + 1);
      return;
    }
    setSaving(true);
    try {
      const res = await api.createTool({
        name: newName,
        vendor: newVendor,
        category: newCategory,
        status: newStatus,
        guidance: newGuidance,
      });
      setTools((prev) => [...prev, res.tool].sort((a, b) => a.name.localeCompare(b.name)));
      setShowAddModal(false);
      setNewName('');
      setNewVendor('');
      setNewGuidance('');
    } catch (err) {
      setModalError((err as Error).message || 'Failed to add tool');
      setModalShake((k) => k + 1);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            {t.title}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {t.subtitle}
          </p>
        </div>

        {isAdmin && (
          <button
            type="button"
            onClick={() => {
              setModalError(null);
              setShowAddModal(true);
            }}
            className="tool-interactive inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-blue-600/20 hover:bg-blue-700 whitespace-nowrap shrink-0"
          >
            <Plus className="h-4 w-4" />
            <span>{t.addTool}</span>
          </button>
        )}
      </div>

      {/* Filter Tabs + Search */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-1 rounded-xl bg-slate-200/70 p-1 dark:bg-slate-800/80">
          {(
            [
              ['all', `${t.all} (${counts.all})`],
              ['approved', `${t.approved} (${counts.approved})`],
              ['restricted', `${t.restricted} (${counts.restricted})`],
              ['blocked', `${t.blocked} (${counts.blocked})`],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={`relative rounded-lg px-3 py-1.5 text-xs font-semibold transition-all duration-200 active:scale-105 whitespace-nowrap shrink-0 tabular-nums ${
                filter === key
                  ? 'text-slate-900 dark:text-white scale-[1.02]'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              {filter === key && (
                <motion.span
                  layoutId={reducedMotion ? undefined : 'tool-filter-pill'}
                  className="absolute inset-0 rounded-lg bg-white shadow-md dark:bg-slate-900"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                />
              )}
              <span className="relative z-10">{label}</span>
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t.searchPlaceholder}
            className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-800 dark:bg-slate-900 dark:text-white"
          />
        </div>
      </div>

      <p className="text-xs text-slate-500 dark:text-slate-400">{t.tapHint}</p>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
        >
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="h-48 animate-pulse rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
            />
          ))}
        </div>
      ) : filteredTools.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center dark:border-slate-800 dark:bg-[#111827]">
          <p className="font-display text-base font-semibold text-slate-900 dark:text-white">
            No AI tools match this filter
          </p>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Clear your search or switch policy status tabs to view all registered tools.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredTools.map((tool) => {
            const meta = STATUS_META[tool.status];
            const StatusIcon = meta.Icon;
            const isShaking = shakenCardId === tool.id && !reducedMotion;
            const isSelected = selectedToolId === tool.id;

            return (
              <article
                key={tool.id}
                onClick={() => {
                  setSelectedToolId((prev) => (prev === tool.id ? null : tool.id));
                  if (tool.status === 'blocked' && !isAdmin) {
                    setShakenCardId(tool.id);
                    window.setTimeout(() => setShakenCardId(null), 420);
                  }
                }}
                className={`tool-interactive cursor-pointer flex flex-col justify-between rounded-2xl border p-5 transition-all duration-200 ${
                  isSelected
                    ? `border-blue-500/70 bg-white dark:border-blue-400/70 dark:bg-[#141E33] shadow-floating ring-2 ring-blue-500/35 ${
                        reducedMotion ? '' : 'scale-[1.03] z-10'
                      }`
                    : 'border-slate-200/80 bg-white shadow-elevated dark:border-slate-800 dark:bg-[#111827]'
                } ${isShaking ? 'animate-micro-shake' : ''}`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        {tool.vendor} · {tool.category}
                      </p>
                      <h2 className="mt-1 font-display text-lg font-semibold text-slate-900 dark:text-white">
                        {tool.name}
                      </h2>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-semibold whitespace-nowrap shrink-0 ${meta.badgeClass}`}
                    >
                      <StatusIcon className="h-3.5 w-3.5" />
                      <span>{statusLabels[tool.status]}</span>
                    </span>
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {tool.guidance}
                  </p>
                </div>

                {isAdmin && (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="mt-5 flex items-center justify-between gap-3 border-t border-slate-200/80 pt-3.5 dark:border-slate-800"
                  >
                    <label
                      htmlFor={`status-${tool.id}`}
                      className="text-xs font-medium text-slate-500 dark:text-slate-400"
                    >
                      Policy Tier
                    </label>
                    <select
                      id={`status-${tool.id}`}
                      value={tool.status}
                      onChange={(e) => handleStatusChange(tool.id, e.target.value as ToolStatus)}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-800 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                    >
                      <option value="approved">{t.approved}</option>
                      <option value="restricted">{t.restricted}</option>
                      <option value="blocked">{t.blocked}</option>
                    </select>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {/* Add Tool Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
          <div
            key={modalShake}
            className={`w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-floating dark:border-slate-800 dark:bg-[#111827] ${
              modalError && !reducedMotion ? 'animate-shake' : ''
            }`}
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                Register AI Tool Policy
              </h2>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                aria-label="Close modal"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {modalError && (
              <div
                role="alert"
                className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
              >
                {modalError}
              </div>
            )}

            <form onSubmit={handleAddTool} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Tool Name
                </label>
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Cursor Pro"
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Vendor
                  </label>
                  <input
                    type="text"
                    value={newVendor}
                    onChange={(e) => setNewVendor(e.target.value)}
                    placeholder="e.g. Anysphere"
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Category
                  </label>
                  <input
                    type="text"
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Policy Status
                </label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value as ToolStatus)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                >
                  <option value="approved">{t.approved}</option>
                  <option value="restricted">{t.restricted}</option>
                  <option value="blocked">{t.blocked}</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Usage Guidance
                </label>
                <textarea
                  rows={3}
                  value={newGuidance}
                  onChange={(e) => setNewGuidance(e.target.value)}
                  placeholder="Describe permitted data scope and guardrails..."
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                >
                  {saving ? 'Saving...' : 'Save Tool Policy'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
