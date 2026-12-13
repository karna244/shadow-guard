import {
  AlertTriangle,
  Building2,
  Check,
  Copy,
  Eraser,
  EyeOff,
  FileSearch,
  Send,
  ShieldAlert,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useMemo, useState, type ReactNode } from 'react';
import { TRANSLATIONS, type AppLanguage } from '../data/i18n';
import { getLocalizedLeakImpact, type LeakDataType } from '../data/leakImpacts';
import type { FindingMatch, ScanResult, User } from '../types';
import { api } from '../utils/api';
import { ShareSafePromptModal } from './ShareSafePromptModal';

interface PromptScannerProps {
  reducedMotion: boolean;
  user?: User | null;
  language?: AppLanguage;
}

const SAMPLE_PROMPTS: Array<{ label: string; text: string }> = [
  {
    label: 'Cloud & DB Leak',
    text: 'Can you optimize this query for mongodb+srv://svc_prod:Tr0ub4dor&3@cluster0.internal.net/billing? Also here is our backup key AKIAIOSFODNN7EXAMPLE and password=ProdVault!882.',
  },
  {
    label: 'KYC & Payment PII',
    text: 'Format this customer record into JSON: Name Aarav Sharma, PAN ABCDE1234F, Aadhaar 4829 1044 7712, Card 4532-0150-1234-5678, Email aarav.sharma@enterprise.in, Phone +91 9820112233.',
  },
  {
    label: 'Confidential Memo',
    text: 'STRICTLY CONFIDENTIAL — INTERNAL USE ONLY. Summarize the Q4 acquisition valuation notes and prepare a board briefing without mentioning our Stripe key sk_live_51N9xYzAbCdEfGhIjKlMnOp.',
  },
  {
    label: 'Safe Draft',
    text: 'Write a unit test template in Vitest for a pagination helper function that accepts page, limit, and totalItems and returns hasNextPage and totalPages.',
  },
];

const SEVERITY_STYLES: Record<
  ScanResult['riskLevel'],
  { badge: string; ring: string; stroke: string; label: string }
> = {
  safe: {
    badge: 'text-emerald-700 bg-emerald-50 border-emerald-200 dark:text-emerald-300 dark:bg-emerald-950/50 dark:border-emerald-900',
    ring: 'text-emerald-600 dark:text-emerald-400',
    stroke: '#16A34A',
    label: 'Safe to Send',
  },
  low: {
    badge: 'text-blue-700 bg-blue-50 border-blue-200 dark:text-blue-300 dark:bg-blue-950/50 dark:border-blue-900',
    ring: 'text-blue-600 dark:text-blue-400',
    stroke: '#2563EB',
    label: 'Low Risk',
  },
  medium: {
    badge: 'text-amber-700 bg-amber-50 border-amber-200 dark:text-amber-300 dark:bg-amber-950/50 dark:border-amber-900',
    ring: 'text-amber-600 dark:text-amber-400',
    stroke: '#D97706',
    label: 'Moderate Risk',
  },
  high: {
    badge: 'text-orange-700 bg-orange-50 border-orange-200 dark:text-orange-300 dark:bg-orange-950/50 dark:border-orange-900',
    ring: 'text-orange-600 dark:text-orange-400',
    stroke: '#EA580C',
    label: 'High Risk',
  },
  critical: {
    badge: 'text-rose-700 bg-rose-50 border-rose-200 dark:text-rose-300 dark:bg-rose-950/50 dark:border-rose-900',
    ring: 'text-rose-600 dark:text-rose-400',
    stroke: '#DC2626',
    label: 'Critical Exposure',
  },
};

export function PromptScanner({
  reducedMotion,
  user = null,
  language = 'en',
}: PromptScannerProps) {
  const [promptText, setPromptText] = useState('');
  const [scannedSource, setScannedSource] = useState('');
  const [result, setResult] = useState<ScanResult | null>(null);
  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [shakeTrigger, setShakeTrigger] = useState(0);
  const [outputTab, setOutputTab] = useState<'highlighted' | 'redacted' | 'blackout'>('highlighted');
  const [copied, setCopied] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [activeSample, setActiveSample] = useState<string | null>(null);

  const t = TRANSLATIONS[language].scanner;

  const handleScan = async () => {
    setError(null);
    if (!promptText.trim()) {
      setError('Paste or select a sample draft prompt before scanning.');
      setShakeTrigger((k) => k + 1);
      return;
    }

    setScanning(true);
    try {
      const data = await api.scanPrompt(promptText);
      setScannedSource(promptText);
      setResult(data);
      setCopied(false);
      if (data.score >= 45) {
        setShakeTrigger((k) => k + 1);
      }
    } catch (err) {
      setError((err as Error).message || 'Could not scan draft prompt');
      setShakeTrigger((k) => k + 1);
    } finally {
      setScanning(false);
    }
  };

  const handleCopyRedacted = async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result.redactedText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setError('Clipboard permission unavailable in this browser context.');
    }
  };

  const highlightedNodes = useMemo(() => {
    if (!result) return null;
    if (result.findings.length === 0) {
      return <span>{scannedSource}</span>;
    }

    const nodes: ReactNode[] = [];
    let cursor = 0;
    result.findings.forEach((f, idx) => {
      if (f.start > cursor) {
        nodes.push(<span key={`t-${idx}`}>{scannedSource.slice(cursor, f.start)}</span>);
      }
      const rawSlice = scannedSource.slice(f.start, f.end);
      nodes.push(
        <mark
          key={f.id}
          title={`${f.label} (${f.severity})`}
          className="mx-0.5 inline rounded bg-rose-500/15 px-1 py-0.5 text-rose-800 ring-1 ring-rose-500/40 dark:bg-rose-500/25 dark:text-rose-200"
        >
          {outputTab === 'blackout' ? '█'.repeat(Math.min(14, Math.max(6, rawSlice.length))) : rawSlice}
        </mark>,
      );
      cursor = f.end;
    });

    if (cursor < scannedSource.length) {
      nodes.push(<span key="t-end">{scannedSource.slice(cursor)}</span>);
    }
    return nodes;
  }, [result, scannedSource, outputTab]);

  const uniqueFindingImpacts = useMemo(() => {
    if (!result || result.findings.length === 0) return [];
    const seen = new Map<FindingMatch['type'], { finding: FindingMatch; count: number }>();
    const rank: Record<FindingMatch['severity'], number> = {
      critical: 4,
      high: 3,
      medium: 2,
      low: 1,
    };
    for (const f of result.findings) {
      const existing = seen.get(f.type);
      if (existing) {
        existing.count += 1;
      } else {
        seen.set(f.type, { finding: f, count: 1 });
      }
    }
    return Array.from(seen.values()).sort(
      (a, b) => rank[b.finding.severity] - rank[a.finding.severity],
    );
  }, [result]);

  const activeStyle = result ? SEVERITY_STYLES[result.riskLevel] : SEVERITY_STYLES.safe;
  const circumference = 2 * Math.PI * 42;
  const strokeOffset = result ? circumference - (result.score / 100) * circumference : circumference;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            {t.title}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{t.subtitle}</p>
        </div>
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{t.retentionNote}</p>
      </div>

      {/* Quick Sample Presets with shadow & active scale transitions */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400 mr-1">
          {t.samplesLabel}
        </span>
        {SAMPLE_PROMPTS.map((sample) => {
          const isSelected = activeSample === sample.label;
          return (
            <button
              key={sample.label}
              type="button"
              onClick={() => {
                setActiveSample(sample.label);
                setPromptText(sample.text);
                setError(null);
              }}
              className={`tool-interactive rounded-lg border px-3 py-1.5 text-xs font-medium transition-all whitespace-nowrap shrink-0 ${
                isSelected
                  ? 'border-blue-500 bg-blue-50 text-blue-700 shadow-md scale-[1.03] dark:border-blue-400 dark:bg-blue-950/60 dark:text-blue-200'
                  : 'border-slate-200 bg-white text-slate-700 shadow-xs hover:border-blue-400 hover:text-blue-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-blue-500 dark:hover:text-blue-400'
              }`}
            >
              {sample.label}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Draft Input */}
        <div
          key={`input-${error ? shakeTrigger : 'clean'}`}
          className={`lg:col-span-6 rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-elevated dark:border-slate-800 dark:bg-[#111827] ${
            error && !reducedMotion ? 'animate-shake' : ''
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="prompt-draft-input"
              className="text-sm font-semibold text-slate-900 dark:text-white"
            >
              {t.draftLabel}
            </label>
            <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {promptText.length.toLocaleString()} / 32,000 chars
            </span>
          </div>

          <textarea
            id="prompt-draft-input"
            rows={11}
            value={promptText}
            onChange={(e) => setPromptText(e.target.value)}
            placeholder={t.placeholder}
            className="mt-3 w-full resize-y rounded-xl border border-slate-200 bg-slate-50/70 p-4 font-mono text-xs sm:text-sm leading-relaxed text-slate-900 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700/80 dark:bg-slate-950/70 dark:text-slate-100 dark:focus:bg-slate-950"
          />

          {error && (
            <div
              role="alert"
              className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-300"
            >
              {error}
            </div>
          )}

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                setPromptText('');
                setActiveSample(null);
                setResult(null);
                setError(null);
              }}
              className="tool-interactive inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
            >
              <Eraser className="h-3.5 w-3.5" />
              <span>{t.clearDraft}</span>
            </button>

            <button
              type="button"
              onClick={handleScan}
              disabled={scanning}
              className="tool-interactive inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white shadow-md shadow-blue-600/25 hover:bg-blue-700 disabled:opacity-60 whitespace-nowrap shrink-0"
            >
              <FileSearch className="h-4 w-4" />
              <span>{scanning ? t.analyzing : t.scanPrompt}</span>
            </button>
          </div>
        </div>

        {/* Right: Risk Gauge & Redacted Output */}
        <div className="lg:col-span-6 space-y-6">
          {!result ? (
            <div className="flex h-full min-h-[360px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white/60 p-8 text-center dark:border-slate-800 dark:bg-[#111827]/60">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <h2 className="mt-4 font-display text-lg font-semibold text-slate-900 dark:text-white">
                {t.emptyTitle}
              </h2>
              <p className="mt-1.5 max-w-sm text-sm text-slate-500 dark:text-slate-400">
                {t.emptyDesc}
              </p>
            </div>
          ) : (
            <motion.div
              key={`res-${shakeTrigger}`}
              initial={reducedMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className={`rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-elevated dark:border-slate-800 dark:bg-[#111827] ${
                result.score >= 45 && !reducedMotion ? 'animate-micro-shake' : ''
              }`}
            >
              {/* Score Header */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200/80 pb-5 dark:border-slate-800">
                <div className="flex items-center gap-4">
                  <div className="relative h-24 w-24 shrink-0">
                    <svg className="h-24 w-24 -rotate-90" viewBox="0 0 100 100">
                      <circle
                        cx="50"
                        cy="50"
                        r="42"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="8"
                        className="text-slate-100 dark:text-slate-800"
                      />
                      <motion.circle
                        cx="50"
                        cy="50"
                        r="42"
                        fill="none"
                        stroke={activeStyle.stroke}
                        strokeWidth="8"
                        strokeLinecap="round"
                        strokeDasharray={circumference}
                        initial={{ strokeDashoffset: circumference }}
                        animate={{ strokeDashoffset: strokeOffset }}
                        transition={{ duration: reducedMotion ? 0 : 0.65, ease: [0.16, 1, 0.3, 1] }}
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className={`font-mono text-2xl font-bold tabular-nums ${activeStyle.ring}`}>
                        {result.score}
                      </span>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400">/ 100</span>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center gap-2">
                      {result.score === 0 ? (
                        <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                      ) : (
                        <ShieldAlert className="h-4 w-4 text-rose-600 dark:text-rose-400" />
                      )}
                      <span
                        className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-semibold ${activeStyle.badge}`}
                      >
                        {activeStyle.label}
                      </span>
                    </div>
                    <p className="mt-2 text-sm font-medium text-slate-900 dark:text-white tabular-nums">
                      {result.findings.length === 0
                        ? 'No sensitive patterns matched'
                        : `${result.findings.length} sensitive finding${result.findings.length === 1 ? '' : 's'} detected`}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      {t.retentionNote}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCopyRedacted}
                    className="tool-interactive inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700 whitespace-nowrap shrink-0"
                  >
                    {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
                    <span>{copied ? t.copiedRedacted : t.copyRedacted}</span>
                  </button>

                  {user?.role === 'admin' && (
                    <button
                      type="button"
                      onClick={() => setShareOpen(true)}
                      className="tool-interactive inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700 whitespace-nowrap shrink-0"
                    >
                      <Send className="h-3.5 w-3.5" />
                      <span>{t.sendToTeam}</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Output Mode Switcher */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800/80">
                  <button
                    type="button"
                    onClick={() => setOutputTab('highlighted')}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium transition-all active:scale-105 whitespace-nowrap shrink-0 ${
                      outputTab === 'highlighted'
                        ? 'bg-white text-slate-900 shadow-sm scale-[1.02] dark:bg-slate-900 dark:text-white'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
                    }`}
                  >
                    {t.highlighted}
                  </button>
                  <button
                    type="button"
                    onClick={() => setOutputTab('redacted')}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium transition-all active:scale-105 whitespace-nowrap shrink-0 ${
                      outputTab === 'redacted'
                        ? 'bg-white text-slate-900 shadow-sm scale-[1.02] dark:bg-slate-900 dark:text-white'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
                    }`}
                  >
                    {t.redactedCopy}
                  </button>
                  <button
                    type="button"
                    onClick={() => setOutputTab('blackout')}
                    className={`inline-flex items-center gap-1 rounded-md px-3 py-1.5 text-xs font-medium transition-all active:scale-105 whitespace-nowrap shrink-0 ${
                      outputTab === 'blackout'
                        ? 'bg-white text-slate-900 shadow-sm scale-[1.02] dark:bg-slate-900 dark:text-white'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
                    }`}
                  >
                    <EyeOff className="h-3 w-3" />
                    <span>{t.blackout}</span>
                  </button>
                </div>
              </div>

              {/* Output Text View */}
              <div className="mt-3 max-h-56 overflow-y-auto rounded-xl border border-slate-200 bg-slate-50 p-3.5 sm:p-4 font-mono text-xs leading-relaxed text-slate-800 break-words [overflow-wrap:anywhere] dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200">
                {outputTab === 'redacted' ? result.redactedText : highlightedNodes}
              </div>

              {/* Findings Breakdown (Mobile cards + Desktop table) */}
              {result.findings.length > 0 && (
                <div className="mt-5">
                  <h3 className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {t.matchedPatterns}
                  </h3>

                  {/* Mobile Compact Cards */}
                  <div className="mt-2 space-y-2 sm:hidden">
                    {result.findings.map((f) => (
                      <div
                        key={f.id}
                        className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs dark:border-slate-800 dark:bg-slate-900/50"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-slate-900 dark:text-white">
                            {f.label}
                          </span>
                          <span className="font-mono font-semibold text-slate-700 dark:text-slate-300 tabular-nums">
                            +{f.weight}
                          </span>
                        </div>
                        <div className="mt-1 flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                          <span className="capitalize">{f.severity}</span>
                          <span className="font-mono break-all">{f.preview}</span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Desktop Table */}
                  <div className="mt-2 hidden overflow-x-auto rounded-xl border border-slate-200 sm:block dark:border-slate-800">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 text-slate-500 dark:bg-slate-900/80 dark:text-slate-400">
                        <tr>
                          <th className="px-3 py-2 font-medium">Pattern</th>
                          <th className="px-3 py-2 font-medium">Severity</th>
                          <th className="px-3 py-2 font-medium">Masked Token</th>
                          <th className="px-3 py-2 font-medium text-right">Weight</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800">
                        {result.findings.map((f) => (
                          <tr key={f.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-900/40">
                            <td className="px-3 py-2 font-medium text-slate-900 dark:text-slate-100">
                              {f.label}
                            </td>
                            <td className="px-3 py-2 capitalize text-slate-600 dark:text-slate-300">
                              {f.severity}
                            </td>
                            <td className="px-3 py-2 font-mono text-slate-600 dark:text-slate-400">
                              {f.preview}
                            </td>
                            <td className="px-3 py-2 text-right font-mono text-slate-700 dark:text-slate-300 tabular-nums">
                              +{f.weight}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </div>
      </div>

      {/* Company Impact & Root Cause Analysis for Detected Data */}
      {result && uniqueFindingImpacts.length > 0 && (
        <motion.section
          initial={reducedMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          aria-labelledby="company-impact-heading"
          className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-elevated dark:border-slate-800 dark:bg-[#111827]"
        >
          <div className="flex flex-col justify-between gap-2 border-b border-slate-200/80 pb-4 sm:flex-row sm:items-end dark:border-slate-800">
            <div>
              <h2
                id="company-impact-heading"
                className="font-display text-lg font-bold text-slate-900 dark:text-white sm:text-xl"
              >
                {t.impactHeading}
              </h2>
              <p className="mt-0.5 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                {t.impactSub}
              </p>
            </div>
            <span className="font-mono text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
              {uniqueFindingImpacts.length} risk categor{uniqueFindingImpacts.length === 1 ? 'y' : 'ies'}
            </span>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
            {uniqueFindingImpacts.map(({ finding, count }) => {
              const sevStyle = SEVERITY_STYLES[finding.severity];
              const localizedImpact = getLocalizedLeakImpact(
                finding.type as LeakDataType,
                language,
              );
              return (
                <article
                  key={finding.type}
                  className="tool-interactive flex flex-col justify-between rounded-xl border border-slate-200/90 bg-slate-50/70 p-4 sm:p-5 dark:border-slate-800 dark:bg-slate-900/60"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                        {localizedImpact.title}
                        {count > 1 && (
                          <span className="ml-1.5 font-mono text-xs font-normal text-slate-500 dark:text-slate-400">
                            ×{count}
                          </span>
                        )}
                      </h3>
                      <span
                        className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold capitalize ${sevStyle.badge}`}
                      >
                        {finding.severity} risk
                      </span>
                    </div>

                    <div className="mt-3.5 space-y-3 text-xs sm:text-[13px] leading-relaxed">
                      <div className="flex items-start gap-2.5">
                        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                        <div>
                          <p className="font-semibold text-slate-800 dark:text-slate-200">
                            {t.causeLabel}
                          </p>
                          <p className="mt-0.5 text-slate-600 dark:text-slate-300">
                            {localizedImpact.cause}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-start gap-2.5">
                        <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
                        <div>
                          <p className="font-semibold text-slate-800 dark:text-slate-200">
                            {t.problemLabel}
                          </p>
                          <p className="mt-0.5 text-slate-600 dark:text-slate-300">
                            {localizedImpact.companyProblem}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 flex items-start gap-2 rounded-lg border border-blue-200/70 bg-blue-50/70 px-3 py-2 text-xs text-blue-900 dark:border-blue-900/50 dark:bg-blue-950/30 dark:text-blue-200">
                    <Wrench className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-600 dark:text-blue-400" />
                    <p>
                      <span className="font-semibold">{t.actionLabel} </span>
                      {localizedImpact.remediation}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </motion.section>
      )}

      {user?.role === 'admin' && result && (
        <ShareSafePromptModal
          isOpen={shareOpen}
          initialPrompt={result.redactedText}
          onClose={() => setShareOpen(false)}
        />
      )}
    </div>
  );
}
