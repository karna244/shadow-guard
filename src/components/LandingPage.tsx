import {
  AlertTriangle,
  ArrowRight,
  Building2,
  CheckCircle2,
  Lock,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { TRANSLATIONS, type AppLanguage } from '../data/i18n';
import { getLocalizedLeakImpact, LEAK_IMPACT_LIST, type LeakDataType } from '../data/leakImpacts';
import { AutoLoopVideoPlayer } from './AutoLoopVideoPlayer';
import { BackgroundVideoCanvas } from './BackgroundVideoCanvas';
import { CommercialVideoCard } from './CommercialVideoCard';
import { ShadowGuardLogo } from './ShadowGuardLogo';
import type { VideoSpotId } from './VideoAdModal';

interface DemoScenario {
  id: string;
  label: string;
  tool: string;
  score: number;
  companyRisk: string;
  segments: Array<{ text: string; sensitive?: boolean; tag?: string }>;
}

const DEMO_SCENARIOS: DemoScenario[] = [
  {
    id: 'cloud',
    label: 'Cloud & DB Leak',
    tool: 'ChatGPT Public',
    score: 92,
    companyRisk:
      'Cause: Live DB credentials + AWS key bypass login walls -> Problem: Direct database breach & runaway cloud bills.',
    segments: [
      { text: 'Debug timeout on ' },
      { text: 'mongodb+srv://admin:P@ssw0rd99@prod.internal.net/ledger', sensitive: true, tag: 'DB_URL' },
      { text: ' using key ' },
      { text: 'AKIAIOSFODNN7EXAMPLE', sensitive: true, tag: 'API_KEY' },
      { text: ' before deploy.' },
    ],
  },
  {
    id: 'kyc',
    label: 'KYC Identity PII',
    tool: 'PDF Summarizer',
    score: 84,
    companyRisk:
      'Cause: Permanent national IDs & work emails saved in third-party logs -> Problem: DPDP/KYC penalties & spear-phishing.',
    segments: [
      { text: 'Verify applicant PAN ' },
      { text: 'ABCDE1234F', sensitive: true, tag: 'PAN' },
      { text: ' and Aadhaar ' },
      { text: '4829 1044 7712', sensitive: true, tag: 'AADHAAR' },
      { text: ' sent to ' },
      { text: 'priya.nair@corp.in', sensitive: true, tag: 'EMAIL' },
      { text: '.' },
    ],
  },
  {
    id: 'memo',
    label: 'Confidential Memo',
    tool: 'Public LLM',
    score: 68,
    companyRisk:
      'Cause: Unmasked payment card + NDA strategy text -> Problem: PCI-DSS compliance fines & competitor IP exposure.',
    segments: [
      { text: 'Summarize ' },
      { text: 'STRICTLY CONFIDENTIAL', sensitive: true, tag: 'CONFIDENTIAL' },
      { text: ' Q4 acquisition terms and settle card ' },
      { text: '4532-0150-1234-5678', sensitive: true, tag: 'CARD' },
      { text: '.' },
    ],
  },
];

interface LandingPageProps {
  reducedMotion: boolean;
  language: AppLanguage;
  onLaunchScanner: () => void;
  onOpenTools: () => void;
  onOpenAuth: () => void;
  onOpenVideo: (spot: VideoSpotId) => void;
  isAuthenticated: boolean;
}

export function LandingPage({
  reducedMotion,
  language,
  onLaunchScanner,
  onOpenTools,
  onOpenAuth,
  onOpenVideo,
  isAuthenticated,
}: LandingPageProps) {
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [redactedPhase, setRedactedPhase] = useState(true);
  const [impactFilter, setImpactFilter] = useState<'all' | 'critical' | 'high' | 'medium-low'>('all');
  const [selectedImpactType, setSelectedImpactType] = useState<LeakDataType | null>(null);

  const tHero = TRANSLATIONS[language].hero;
  const tLanding = TRANSLATIONS[language].landing;
  const tNav = TRANSLATIONS[language].nav;

  useEffect(() => {
    if (reducedMotion) {
      setRedactedPhase(true);
      return;
    }

    const cycle = window.setInterval(() => {
      setRedactedPhase((prev) => {
        if (!prev) return true;
        setScenarioIdx((idx) => (idx + 1) % DEMO_SCENARIOS.length);
        return false;
      });
    }, 2800);

    return () => window.clearInterval(cycle);
  }, [reducedMotion]);

  const activeScenario = DEMO_SCENARIOS[scenarioIdx];
  const visibleImpacts = LEAK_IMPACT_LIST.filter((item) => {
    if (impactFilter === 'all') return true;
    if (impactFilter === 'critical') return item.severity === 'critical';
    if (impactFilter === 'high') return item.severity === 'high';
    return item.severity === 'medium' || item.severity === 'low';
  });

  return (
    <div className="bg-slate-50 text-slate-900 dark:bg-[#090D16] dark:text-slate-100">
      {/* Hero Section with Looping Background Video Canvas */}
      <section className="relative overflow-hidden bg-slate-950 text-white">
        <BackgroundVideoCanvas reducedMotion={reducedMotion} />

        <div className="relative z-10 mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
          <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-12">
            {/* Left Proposition */}
            <motion.div
              initial={reducedMotion ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col justify-center lg:col-span-6"
            >
              <p className="text-xs sm:text-sm font-medium tracking-wide text-blue-300">
                {tHero.kicker}
              </p>

              <h1
                className="mt-3 sm:mt-4 font-display font-bold tracking-tight text-white [text-wrap:balance]"
                style={{ fontSize: 'clamp(1.85rem, 4vw, 3.65rem)', lineHeight: 1.08 }}
              >
                {tHero.title}
              </h1>

              <p className="mt-4 sm:mt-5 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base lg:text-lg">
                {tHero.subtitle}
              </p>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
                <button
                  type="button"
                  onClick={onLaunchScanner}
                  className="tool-interactive cursor-pointer inline-flex min-h-[46px] w-full sm:w-auto items-center justify-center gap-2 rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-950/50 hover:bg-blue-500 whitespace-nowrap shrink-0"
                >
                  <span>{tHero.launchScanner}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={isAuthenticated ? onOpenTools : onOpenAuth}
                  className="tool-interactive cursor-pointer inline-flex min-h-[46px] w-full sm:w-auto items-center justify-center gap-2 rounded-lg border border-white/20 bg-white/5 px-5 py-3 text-sm font-medium text-white backdrop-blur-sm hover:bg-white/10 whitespace-nowrap shrink-0"
                >
                  <span>{isAuthenticated ? tHero.browseTools : tHero.signInConsole}</span>
                </button>
              </div>
            </motion.div>

            {/* Right Interactive Live Redaction Demo */}
            <motion.div
              initial={reducedMotion ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col justify-center lg:col-span-6"
            >
              <div
                key={`${activeScenario.id}-${redactedPhase ? 'masked' : 'raw'}`}
                className={`rounded-2xl border border-slate-700/80 bg-slate-900/90 p-5 sm:p-6 shadow-2xl shadow-black/60 backdrop-blur-md ${
                  !redactedPhase && !reducedMotion ? 'animate-micro-shake' : ''
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
                  <div>
                    <p className="text-xs font-medium text-slate-400">
                      Live Redaction Preview · {activeScenario.tool}
                    </p>
                    <p className="mt-0.5 font-display text-base font-semibold text-white">
                      {activeScenario.label}
                    </p>
                  </div>

                  <div className="flex items-center gap-1 rounded-lg bg-slate-800/90 p-1">
                    {DEMO_SCENARIOS.map((sc, idx) => (
                      <button
                        key={sc.id}
                        type="button"
                        onClick={() => {
                          setScenarioIdx(idx);
                          setRedactedPhase(true);
                        }}
                        className={`cursor-pointer rounded-md px-2.5 py-1 text-xs font-medium transition-all active:scale-105 whitespace-nowrap shrink-0 ${
                          idx === scenarioIdx
                            ? 'bg-blue-600 text-white shadow-sm scale-[1.03]'
                            : 'text-slate-300 hover:text-white'
                        }`}
                      >
                        {sc.label.split(' ')[0]}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Animated Prompt Body */}
                <div className="mt-5 rounded-xl border border-slate-800 bg-slate-950/90 p-3.5 sm:p-4 font-mono text-xs sm:text-sm leading-relaxed text-slate-200 break-words">
                  {activeScenario.segments.map((seg, i) => {
                    if (!seg.sensitive) {
                      return <span key={i}>{seg.text}</span>;
                    }
                    return (
                      <span
                        key={i}
                        className={`mx-0.5 inline-block max-w-full break-all rounded px-1.5 py-0.5 transition-all duration-300 ${
                          redactedPhase
                            ? 'bg-slate-950 text-transparent select-none ring-1 ring-amber-400/50 shadow-inner'
                            : 'bg-rose-500/20 text-rose-200 ring-1 ring-rose-500/50'
                        }`}
                        title={seg.tag}
                      >
                        {redactedPhase ? '████████████' : seg.text}
                      </span>
                    );
                  })}
                </div>

                {/* Risk Bar & Phase Control */}
                <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    {redactedPhase ? (
                      <ShieldCheck className="h-5 w-5 text-emerald-400 shrink-0" />
                    ) : (
                      <ShieldAlert className="h-5 w-5 text-rose-400 shrink-0" />
                    )}
                    <div>
                      <p className="text-xs font-medium text-slate-300">
                        {redactedPhase
                          ? 'Sensitive tokens blacked out before leaving browser'
                          : 'Exposure caught — high risk prompt detected'}
                      </p>
                      <p className="text-xs text-slate-400 tabular-nums">
                        Risk Score: {redactedPhase ? '0 / 100 (Sanitized)' : `${activeScenario.score} / 100 (Critical)`}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setRedactedPhase((prev) => !prev)}
                    className="tool-interactive cursor-pointer rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700 whitespace-nowrap shrink-0"
                  >
                    {redactedPhase ? 'Show Raw Leak' : 'Apply Blackout'}
                  </button>
                </div>

                <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950/70 px-3.5 py-2.5 text-xs leading-relaxed text-slate-300">
                  <span className="font-semibold text-amber-300">{tHero.whyMatters} </span>
                  {activeScenario.companyRisk}
                </div>
              </div>
            </motion.div>
          </div>

          {/* 4-Column Risk & Industry Context Strip */}
          <div className="mt-14 grid grid-cols-1 gap-4 border-t border-white/10 pt-8 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
              <p className="font-mono text-2xl font-semibold text-white tabular-nums">9 Patterns</p>
              <p className="mt-1 text-xs leading-relaxed text-slate-300">
                Catches API keys, DB URLs, passwords, cards, Aadhaar, PAN, emails, phones, and confidentiality tags.
              </p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
              <p className="font-mono text-2xl font-semibold text-white tabular-nums">0 Secrets</p>
              <p className="mt-1 text-xs leading-relaxed text-slate-300">
                Raw credentials are purged immediately; only sanitized prompt history and numeric risk scores are saved.
              </p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
              <p className="font-mono text-2xl font-semibold text-white tabular-nums">3 Tiers</p>
              <p className="mt-1 text-xs leading-relaxed text-slate-300">
                Clear AI tool governance across Approved, Restricted, and Blocked corporate policies.
              </p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
              <p className="font-mono text-2xl font-semibold text-white tabular-nums">2023 Shift</p>
              <p className="mt-1 text-xs leading-relaxed text-slate-300">
                Inspired by enterprise bans at firms like Samsung, Apple, JPMorgan, and Amazon over public AI leaks.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Auto-Looping Broadcast Spots & Product Walkthroughs — Prominently Above the Fold/Top */}
      <section
        id="featured-videos"
        className="mx-auto max-w-7xl px-4 pt-12 pb-6 sm:px-6 sm:pt-16 sm:pb-8 lg:px-8"
      >
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-blue-600 dark:text-blue-400">
              {tLanding.videoSectionKicker}
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl [text-wrap:balance]">
              {tLanding.videoSectionTitle}
            </h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">{tLanding.videoLoopNote}</p>
        </div>

        <div className="mt-7 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <CommercialVideoCard
            language={language}
            onExpand={onOpenVideo}
          />
          <AutoLoopVideoPlayer
            spotId="how"
            reducedMotion={reducedMotion}
            language={language}
            onExpand={onOpenVideo}
            startOffsetSec={0}
          />
        </div>
      </section>

      {/* Mechanism-to-Outcome Capability Grid */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold text-blue-600 dark:text-blue-400">
            {tLanding.howProtects}
          </p>
          <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl [text-wrap:balance]">
            {tLanding.howProtectsTitle}
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <article
            onClick={onLaunchScanner}
            className="tool-interactive cursor-pointer lg:col-span-6 flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-7 sm:p-8 dark:border-slate-800 dark:bg-[#111827] shadow-elevated"
          >
            <div>
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600/10 text-blue-600 dark:text-blue-400">
                <Lock className="h-5 w-5" />
              </div>
              <div className="mt-5 flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                <span>01. Pre-Prompt Inspection</span>
                <span aria-hidden="true">·</span>
                <span>Zero Secret Retention</span>
              </div>
              <h3 className="mt-2 font-display text-2xl font-semibold text-slate-900 dark:text-white">
                Catch secrets and PII before hitting send
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Paste any draft query into the scanner to compute an instant risk score, highlight
                exact matches across API keys, database URLs, Aadhaar, PAN, and cards, and generate
                a sanitized copy ready to paste safely.
              </p>
            </div>
            <div className="mt-6 border-t border-slate-200/80 pt-4 text-xs font-medium text-blue-600 dark:border-slate-800 dark:text-blue-400 tabular-nums">
              9 detection rules · Open Prompt Scanner →
            </div>
          </article>

          <div className="flex flex-col gap-6 lg:col-span-6">
            <article
              onClick={onOpenTools}
              className="tool-interactive cursor-pointer flex-1 rounded-2xl border border-slate-200/80 bg-white p-6 sm:p-7 dark:border-slate-800 dark:bg-[#111827] shadow-elevated"
            >
              <div className="flex items-start gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="h-5 w-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                    <span>02. Tool Governance</span>
                    <span aria-hidden="true">·</span>
                    <span>Policy Registry</span>
                  </div>
                  <h3 className="mt-1.5 font-display text-lg font-semibold text-slate-900 dark:text-white">
                    Approved, restricted, and blocked AI clarity
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    Employees always know which tools are cleared for work and which consumer
                    platforms prohibit company data.
                  </p>
                </div>
              </div>
            </article>

            <article
              onClick={isAuthenticated ? onOpenTools : onOpenAuth}
              className="tool-interactive cursor-pointer flex-1 rounded-2xl border border-slate-200/80 bg-white p-6 sm:p-7 dark:border-slate-800 dark:bg-[#111827] shadow-elevated"
            >
              <div className="flex items-start gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                    <span>03. Incident Aggregation</span>
                    <span aria-hidden="true">·</span>
                    <span>MongoDB Pipeline</span>
                  </div>
                  <h3 className="mt-1.5 font-display text-lg font-semibold text-slate-900 dark:text-white">
                    30-day exposure trends and triage queues
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    Security administrators monitor department exposure, involved tools, and incident
                    resolution status in real time.
                  </p>
                </div>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* Cause & Company Impact Matrix by Prompt Data Type */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 sm:pb-20 lg:px-8">
        <div className="flex flex-col justify-between gap-4 border-t border-slate-200/80 pt-12 sm:pt-14 lg:flex-row lg:items-end dark:border-slate-800/80">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-blue-600 dark:text-blue-400">
              {tLanding.leakSectionKicker}
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl [text-wrap:balance]">
              {tLanding.leakSectionTitle}
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              {tLanding.leakSectionDesc}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1 rounded-xl bg-slate-200/70 p-1 w-full sm:w-fit dark:bg-slate-800/80">
            {(
              [
                ['all', 'All Patterns (9)'],
                ['critical', 'Critical (4)'],
                ['high', 'High (2)'],
                ['medium-low', 'Medium & Low (3)'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setImpactFilter(key)}
                className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition-all active:scale-105 whitespace-nowrap shrink-0 ${
                  impactFilter === key
                    ? 'bg-white text-slate-900 shadow-md scale-[1.02] dark:bg-slate-900 dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {visibleImpacts.map((baseItem) => {
            const item = getLocalizedLeakImpact(baseItem.type, language);
            const isSelected = selectedImpactType === item.type;
            const sevBadge =
              item.severity === 'critical'
                ? 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900/70 dark:bg-rose-950/50 dark:text-rose-300'
                : item.severity === 'high'
                  ? 'border-orange-200 bg-orange-50 text-orange-700 dark:border-orange-900/70 dark:bg-orange-950/50 dark:text-orange-300'
                  : item.severity === 'medium'
                    ? 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900/70 dark:bg-amber-950/50 dark:text-amber-300'
                    : 'border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-900/70 dark:bg-blue-950/50 dark:text-blue-300';

            return (
              <article
                key={item.type}
                onClick={() => setSelectedImpactType((prev) => (prev === item.type ? null : item.type))}
                className={`tool-interactive cursor-pointer flex flex-col justify-between rounded-2xl border p-5 sm:p-6 transition-all duration-200 ${
                  isSelected
                    ? `border-blue-500/70 bg-white dark:border-blue-400/70 dark:bg-[#141E33] shadow-floating ring-2 ring-blue-500/35 ${
                        reducedMotion ? '' : 'scale-[1.03] z-10'
                      }`
                    : 'border-slate-200/80 bg-white shadow-elevated dark:border-slate-800 dark:bg-[#111827]'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-display text-base sm:text-lg font-semibold text-slate-900 dark:text-white">
                      {item.title}
                    </h3>
                    <span
                      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold capitalize shrink-0 ${sevBadge}`}
                    >
                      {item.severity}
                    </span>
                  </div>

                  <div className="mt-4 space-y-3 text-xs sm:text-[13px] leading-relaxed">
                    <div className="flex items-start gap-2">
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                      <div>
                        <p className="font-semibold text-slate-800 dark:text-slate-200">
                          {tLanding.reasonCause}
                        </p>
                        <p className="mt-0.5 text-slate-600 dark:text-slate-300">{item.cause}</p>
                      </div>
                    </div>

                    <div className="flex items-start gap-2">
                      <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
                      <div>
                        <p className="font-semibold text-slate-800 dark:text-slate-200">
                          {tLanding.companyProblem}
                        </p>
                        <p className="mt-0.5 text-slate-600 dark:text-slate-300">
                          {item.companyProblem}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-4 border-t border-slate-200/80 pt-3 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                    {tLanding.fixLabel}{' '}
                  </span>
                  {item.remediation}
                </div>
              </article>
            );
          })}
        </div>
      </section>


      {/* Quiet Footer */}
      <footer className="border-t border-slate-200/80 bg-white dark:border-slate-800/80 dark:bg-[#0B111E]">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 py-8 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-3">
            <ShadowGuardLogo
              variant="footer"
              onNavigateHome={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            />
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Enterprise Shadow AI Prevention &amp; Policy Console
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-slate-600 dark:text-slate-400">
            <button
              type="button"
              onClick={onLaunchScanner}
              className="cursor-pointer hover:text-slate-900 dark:hover:text-white hover:underline underline-offset-4"
            >
              {tNav.scanner}
            </button>
            <button
              type="button"
              onClick={onOpenTools}
              className="cursor-pointer hover:text-slate-900 dark:hover:text-white hover:underline underline-offset-4"
            >
              {tNav.tools}
            </button>
            <button
              type="button"
              onClick={onOpenAuth}
              className="cursor-pointer hover:text-slate-900 dark:hover:text-white hover:underline underline-offset-4"
            >
              {tNav.signIn}
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
