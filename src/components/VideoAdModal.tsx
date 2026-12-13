import {
  Captions,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import {
  SHERU_MP4_CAPTIONS,
  TRANSLATIONS,
  WALKTHROUGH_SCENE_I18N,
  type AppLanguage,
} from '../data/i18n';
import { SHERU_AD_VIDEO_URL } from './CommercialVideoCard';

export type VideoSpotId = 'why' | 'how';

export const SHERU_CHARACTER_IMAGE = '/assets/aistudio/image_189d15b3.png';

export interface VideoScene {
  id: string;
  startSec: number;
  endSec: number;
  kicker: string;
  headline: string;
  caption: string;
  accent: 'rose' | 'amber' | 'blue' | 'emerald';
  sheruSpeech: string;
  characterPose: 'zoom-phone' | 'alert-shake' | 'boss-glow' | 'royal-nod';
  demoTokens?: Array<{ text: string; masked?: boolean }>;
  stats?: Array<{ label: string; value: string }>;
}

export interface VideoSpot {
  id: VideoSpotId;
  title: string;
  subtitle: string;
  durationSec: number;
  scenes: VideoScene[];
}

export const VIDEO_SPOTS: Record<VideoSpotId, VideoSpot> = {
  why: {
    id: 'why',
    title: 'Sheru Bhai & The Shadow AI Trap',
    subtitle: 'TV Commercial · Why ShadowGuard Exists',
    durationSec: 32,
    scenes: [
      {
        id: 'why-1',
        startSec: 0,
        endSec: 8,
        kicker: 'Scene 01 · The Boss Move',
        headline: 'Sheru Bhai runs an empire from his phone—almost too fast.',
        caption:
          'Even sharp leaders get tempted to paste live database strings and client PAN numbers straight into a public AI chat on mobile.',
        accent: 'rose',
        sheruSpeech: 'Fix this API bug fast—let me paste our Mongo URL right here!',
        characterPose: 'zoom-phone',
        demoTokens: [
          { text: 'Check ' },
          { text: 'mongodb+srv://prod:secret@vault', masked: true },
          { text: ' + ' },
          { text: 'AKIAIOSFODNN7EXAMPLE', masked: true },
        ],
      },
      {
        id: 'why-2',
        startSec: 8,
        endSec: 16,
        kicker: 'Scene 02 · The 2023 Wake-Up',
        headline: 'Public AI remembers what you paste—just ask 2023.',
        caption:
          'Samsung, Apple, JPMorgan, and Amazon restricted public AI tools after confidential code and internal memos leaked out.',
        accent: 'amber',
        sheruSpeech: 'Whoa! If that leaks outside, even a lion loses his crown!',
        characterPose: 'alert-shake',
        stats: [
          { label: 'Raw Exposure', value: '92 / 100 Risk' },
          { label: 'At Stake', value: 'Keys · PAN · NDAs' },
        ],
      },
      {
        id: 'why-3',
        startSec: 16,
        endSec: 24,
        kicker: 'Scene 03 · Enter ShadowGuard',
        headline: 'Sheru Bhai blacks out secrets before hitting send.',
        caption:
          'ShadowGuard intercepts API keys, DB URLs, cards, Aadhaar, and PAN locally—replacing them with clean redactions in one tap.',
        accent: 'blue',
        sheruSpeech: 'ShadowGuard caught every secret. Now only black bars go out!',
        characterPose: 'boss-glow',
        demoTokens: [
          { text: 'Check ' },
          { text: 'mongodb+srv://prod:secret@vault', masked: true },
          { text: ' safely.' },
        ],
      },
      {
        id: 'why-4',
        startSec: 24,
        endSec: 32,
        kicker: 'Scene 04 · Rule Like a Boss',
        headline: 'AI speed without the leak. Be smart like Sheru Bhai.',
        caption:
          'Zero prompt text saved on the server—only numeric risk scores and policy governance so your team works fast and stays protected.',
        accent: 'emerald',
        sheruSpeech: 'Risk score zero. Prompt clean. That is how a boss uses AI!',
        characterPose: 'royal-nod',
        stats: [
          { label: 'Prompt Text Saved', value: '0 Bytes' },
          { label: 'Final Risk Score', value: '0 / 100' },
        ],
      },
    ],
  },
  how: {
    id: 'how',
    title: 'How Sheru Bhai Uses ShadowGuard',
    subtitle: 'Product Walkthrough · Step-by-Step',
    durationSec: 32,
    scenes: [
      {
        id: 'how-1',
        startSec: 0,
        endSec: 8,
        kicker: 'Step 01 · Paste & Scan',
        headline: 'First rule: drop the draft into ShadowGuard Scanner.',
        caption:
          'Sheru Bhai scans drafts across 9 leak categories—API keys, passwords, DB URLs, cards, Aadhaar, PAN, emails, phones, and confidentiality tags.',
        accent: 'blue',
        sheruSpeech: 'Step 1: Scan before pasting into any AI app!',
        characterPose: 'zoom-phone',
        demoTokens: [
          { text: 'PAN ' },
          { text: 'ABCDE1234F', masked: true },
          { text: ' · Aadhaar ' },
          { text: '4829 1044 7712', masked: true },
        ],
      },
      {
        id: 'how-2',
        startSec: 8,
        endSec: 16,
        kicker: 'Step 02 · Blackout & Copy',
        headline: 'One click generates a clean redacted copy.',
        caption:
          'High-risk matches trigger instant visual alerts and swap secrets for safe placeholders. Your original text never leaves memory.',
        accent: 'emerald',
        sheruSpeech: 'Risk dropped 92 to 0! One click and my draft is spotless.',
        characterPose: 'boss-glow',
        stats: [
          { label: 'Before Scan', value: '92 / 100' },
          { label: 'Redacted Copy', value: '0 / 100' },
        ],
      },
      {
        id: 'how-3',
        startSec: 16,
        endSec: 24,
        kicker: 'Step 03 · Tool Policy Registry',
        headline: 'Check Approved, Restricted, and Blocked AI tools.',
        caption:
          'Sheru Bhai sticks to Approved enterprise suites and avoids Blocked public tools that retain sensitive business inputs.',
        accent: 'amber',
        sheruSpeech: 'Approved tools get the green light—blocked bots stay out!',
        characterPose: 'alert-shake',
        stats: [
          { label: 'Approved', value: 'Claude · Copilot · Gemini' },
          { label: 'Blocked', value: 'Unverified Bots' },
        ],
      },
      {
        id: 'how-4',
        startSec: 24,
        endSec: 32,
        kicker: 'Step 04 · Incident & Admin Charts',
        headline: 'Log slips fast and monitor 30-day exposure trends.',
        caption:
          'Employees report accidental shares in seconds while admins track 30-day MongoDB aggregation charts by severity, tool, and department.',
        accent: 'blue',
        sheruSpeech: 'Full visibility, zero drama. ShadowGuard runs the show!',
        characterPose: 'royal-nod',
        stats: [
          { label: 'Analytics Window', value: '30-Day Aggregations' },
          { label: 'Access Control', value: 'JWT + Role Guard' },
        ],
      },
    ],
  },
};

interface VideoAdModalProps {
  isOpen: boolean;
  initialSpot: VideoSpotId;
  reducedMotion: boolean;
  language: AppLanguage;
  onClose: () => void;
  onLaunchScanner: () => void;
}

const ACCENT_RING: Record<VideoScene['accent'], string> = {
  rose: 'border-rose-500/40 bg-rose-500/15 text-rose-200',
  amber: 'border-amber-500/40 bg-amber-500/15 text-amber-200',
  blue: 'border-blue-500/40 bg-blue-500/15 text-blue-200',
  emerald: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-200',
};

export function VideoAdModal({
  isOpen,
  initialSpot,
  reducedMotion,
  language,
  onClose,
  onLaunchScanner,
}: VideoAdModalProps) {
  const [spotId, setSpotId] = useState<VideoSpotId>(initialSpot);
  const [elapsed, setElapsed] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [muted, setMuted] = useState(true);
  const [captionsOn, setCaptionsOn] = useState(true);
  const [mp4Time, setMp4Time] = useState(0);
  const lastSceneIdRef = useRef<string>('');
  const audioCtxRef = useRef<AudioContext | null>(null);

  const videoCopy = TRANSLATIONS[language].video;

  useEffect(() => {
    if (isOpen) {
      setSpotId(initialSpot);
      setElapsed(0);
      setPlaying(true);
    }
  }, [isOpen, initialSpot]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  const spot = VIDEO_SPOTS[spotId];

  useEffect(() => {
    if (!isOpen || spotId !== 'how' || !playing) return;
    const interval = window.setInterval(() => {
      setElapsed((prev) => {
        const next = prev + 0.1;
        return next >= spot.durationSec ? 0 : next;
      });
    }, 100);
    return () => window.clearInterval(interval);
  }, [isOpen, spotId, playing, spot.durationSec]);

  const currentScene =
    spot.scenes.find((s) => elapsed >= s.startSec && elapsed < s.endSec) ??
    spot.scenes[spot.scenes.length - 1];

  const localizedScene = WALKTHROUGH_SCENE_I18N[language][currentScene.id];
  const sceneKicker = localizedScene?.kicker ?? currentScene.kicker;
  const sceneHeadline = localizedScene?.headline ?? currentScene.headline;
  const sceneSpeech = localizedScene?.sheruSpeech ?? currentScene.sheruSpeech;
  const sceneCaption = localizedScene?.caption ?? currentScene.caption;

  useEffect(() => {
    if (!isOpen || spotId !== 'how' || muted || !playing) return;
    if (lastSceneIdRef.current === currentScene.id) return;
    lastSceneIdRef.current = currentScene.id;

    try {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtxRef.current) {
        audioCtxRef.current = new Ctx();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const baseFreq =
        currentScene.accent === 'rose' ? 293.66 : currentScene.accent === 'emerald' ? 440 : 349.23;
      osc.frequency.setValueAtTime(baseFreq, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.25, ctx.currentTime + 0.18);
      gain.gain.setValueAtTime(0.001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.04, ctx.currentTime + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.28);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.3);
    } catch {
      // Ignore audio blocks
    }
  }, [currentScene, isOpen, spotId, muted, playing]);

  if (!isOpen) return null;

  const mp4Cues = SHERU_MP4_CAPTIONS[language];
  const activeMp4Cue =
    mp4Cues.find((c) => mp4Time >= c.startSec && mp4Time < c.endSec) ?? mp4Cues[mp4Cues.length - 1];

  const progressPct = Math.min(100, (elapsed / spot.durationSec) * 100);
  const sceneLocalProgress = Math.min(
    1,
    Math.max(
      0,
      (elapsed - currentScene.startSec) / Math.max(1, currentScene.endSec - currentScene.startSec),
    ),
  );
  const tokensRedacted = sceneLocalProgress > 0.42;

  const formatTime = (sec: number) => {
    const s = Math.floor(sec);
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return `${m}:${rem.toString().padStart(2, '0')}`;
  };

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/85 p-3 sm:p-6 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label={spot.title}
    >
      <div className="flex min-h-full items-center justify-center">
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          className="my-auto w-full max-w-4xl overflow-hidden rounded-2xl border border-slate-700/80 bg-slate-950 text-white shadow-2xl shadow-black/80"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 bg-slate-900/90 px-4 py-3 sm:px-6">
            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  ['why', videoCopy.whyTab],
                  ['how', videoCopy.howTab],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    setSpotId(id);
                    setElapsed(0);
                    setPlaying(true);
                  }}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all active:scale-105 whitespace-nowrap shrink-0 ${
                    spotId === id
                      ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close video player"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {spotId === 'why' ? (
            <div className="relative aspect-video w-full bg-black">
              <video
                src={SHERU_AD_VIDEO_URL}
                autoPlay
                loop
                controls
                playsInline
                onTimeUpdate={(e) => setMp4Time(e.currentTarget.currentTime)}
                className="h-full w-full object-contain"
              />

              {captionsOn && (
                <div className="pointer-events-none absolute inset-x-4 bottom-14 z-10 flex justify-center">
                  <div className="max-w-2xl rounded-xl border border-white/15 bg-slate-950/90 px-4 py-2 text-center text-xs sm:text-sm font-medium text-white shadow-xl backdrop-blur-md">
                    {activeMp4Cue.text}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <>
              {/* Commercial Stage Featuring Sheru Bhai Image */}
              <div className="relative min-h-[360px] sm:aspect-video w-full overflow-hidden bg-gradient-to-br from-slate-950 via-[#0C1527] to-slate-950">
                <div className="relative z-10 flex h-full flex-col justify-between p-4 sm:p-8">
                  <div className="flex items-center justify-between gap-4">
                    <span className="font-mono text-xs font-medium tracking-wide text-amber-300">
                      {sceneKicker}
                    </span>
                    <span className="font-mono text-xs text-slate-400 tabular-nums">
                      {formatTime(elapsed)} / {formatTime(spot.durationSec)}
                    </span>
                  </div>

                  <div className="my-auto grid grid-cols-1 items-center gap-6 py-3 sm:grid-cols-12">
                    {/* Left Story Copy + Demo */}
                    <motion.div
                      key={`${currentScene.id}-${language}-copy`}
                      initial={reducedMotion ? false : { opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.35 }}
                      className="sm:col-span-7"
                    >
                      <h2 className="font-display text-lg font-bold leading-tight text-white sm:text-2xl md:text-3xl [text-wrap:balance]">
                        {sceneHeadline}
                      </h2>

                      {currentScene.demoTokens && (
                        <div
                          className={`mt-4 rounded-xl border border-white/15 bg-slate-900/90 p-3 font-mono text-xs text-slate-200 shadow-lg ${
                            !tokensRedacted && !reducedMotion && currentScene.accent === 'rose'
                              ? 'animate-micro-shake'
                              : ''
                          }`}
                        >
                          <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-medium text-slate-400">
                            {tokensRedacted ? (
                              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                            ) : (
                              <ShieldAlert className="h-3.5 w-3.5 text-rose-400" />
                            )}
                            <span>
                              {tokensRedacted ? 'Redacted Copy Ready' : 'Sensitive Leak Intercepted'}
                            </span>
                          </div>
                          {currentScene.demoTokens.map((tok, i) =>
                            !tok.masked ? (
                              <span key={i}>{tok.text}</span>
                            ) : (
                              <span
                                key={i}
                                className={`mx-1 inline-block rounded px-1.5 py-0.5 transition-all duration-300 ${
                                  tokensRedacted
                                    ? 'bg-slate-950 text-transparent ring-1 ring-emerald-400/60 select-none'
                                    : 'bg-rose-500/25 text-rose-200 ring-1 ring-rose-500/60'
                                }`}
                              >
                                {tokensRedacted ? '████████████' : tok.text}
                              </span>
                            ),
                          )}
                        </div>
                      )}

                      {currentScene.stats && (
                        <div className="mt-4 flex flex-wrap gap-2.5">
                          {currentScene.stats.map((st) => (
                            <div
                              key={st.label}
                              className={`rounded-xl border px-3 py-2 backdrop-blur-md ${ACCENT_RING[currentScene.accent]}`}
                            >
                              <p className="text-[10px] opacity-80">{st.label}</p>
                              <p className="font-mono text-xs sm:text-sm font-semibold tabular-nums">
                                {st.value}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}

                      {currentScene.id.endsWith('-4') && (
                        <div className="mt-4">
                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              onLaunchScanner();
                            }}
                            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs sm:text-sm font-semibold text-white shadow-lg hover:bg-blue-500 active:scale-105 transition-all"
                          >
                            <span>{videoCopy.tryScanner}</span>
                            <ChevronRight className="h-4 w-4" />
                          </button>
                        </div>
                      )}
                    </motion.div>

                    {/* Right Star Character: Sheru Bhai */}
                    <div className="flex flex-col items-center sm:col-span-5">
                      <motion.div
                        key={`${currentScene.id}-${language}-speech`}
                        initial={reducedMotion ? false : { opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mb-2.5 max-w-[260px] rounded-xl border border-amber-300/60 bg-white px-3.5 py-2 text-center text-xs font-semibold text-slate-900 shadow-lg"
                      >
                        “{sceneSpeech}”
                      </motion.div>

                      <motion.div
                        key={`${currentScene.id}-char`}
                        animate={
                          reducedMotion
                            ? {}
                            : currentScene.characterPose === 'alert-shake'
                              ? { x: [0, -4, 4, -2, 2, 0], transition: { repeat: Infinity, duration: 0.9 } }
                              : currentScene.characterPose === 'zoom-phone'
                                ? { scale: [1, 1.04, 1], transition: { repeat: Infinity, duration: 3.5, ease: 'easeInOut' } }
                                : { y: [0, -5, 0], transition: { repeat: Infinity, duration: 2.8, ease: 'easeInOut' } }
                        }
                        className="relative aspect-[3/4] w-44 sm:w-52 overflow-hidden rounded-2xl border border-amber-400/40 shadow-2xl shadow-black/70"
                      >
                        <img
                          src={SHERU_CHARACTER_IMAGE}
                          alt="Sheru Bhai white lion character using smartphone"
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover object-top"
                        />
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-transparent" />
                        <p className="absolute bottom-2.5 left-3 right-3 text-center font-display text-xs font-semibold text-amber-200">
                          Sheru Bhai · ShadowGuard
                        </p>
                      </motion.div>
                    </div>
                  </div>

                  {captionsOn ? (
                    <div className="rounded-lg bg-slate-900/90 px-3.5 py-2 text-xs sm:text-sm leading-relaxed text-slate-200 ring-1 ring-white/10">
                      {sceneCaption}
                    </div>
                  ) : (
                    <div />
                  )}
                </div>
              </div>

              <div className="border-t border-slate-800 bg-slate-900 px-4 py-3 sm:px-6">
                <div
                  onClick={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
                    setElapsed(ratio * spot.durationSec);
                  }}
                  role="slider"
                  aria-label="Video playback progress"
                  aria-valuemin={0}
                  aria-valuemax={spot.durationSec}
                  aria-valuenow={Math.round(elapsed)}
                  tabIndex={0}
                  className="h-2 w-full cursor-pointer overflow-hidden rounded-full bg-slate-800"
                >
                  <div
                    style={{ width: `${progressPct}%` }}
                    className="h-full bg-blue-500 transition-[width] duration-100"
                  />
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setPlaying((p) => !p)}
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-white px-3 text-xs font-semibold text-slate-900 hover:bg-slate-200"
                    >
                      {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                      <span>{playing ? 'Pause' : 'Play'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setElapsed(0);
                        setPlaying(true);
                      }}
                      aria-label="Restart video"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => setMuted((m) => !m)}
                      aria-label={muted ? 'Unmute audio cues' : 'Mute audio cues'}
                      className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold transition-colors ${
                        muted
                          ? 'border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white'
                          : 'border-blue-500/60 bg-blue-600/20 text-blue-300'
                      }`}
                    >
                      {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                      <span className="hidden sm:inline">{muted ? videoCopy.soundOff : videoCopy.soundOn}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setCaptionsOn((c) => !c)}
                      aria-label={captionsOn ? 'Hide captions' : 'Show captions'}
                      className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border transition-colors ${
                        captionsOn
                          ? 'border-blue-500/60 bg-blue-600/20 text-blue-300'
                          : 'border-slate-700 bg-slate-800 text-slate-400'
                      }`}
                    >
                      <Captions className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {spot.scenes.map((sc, idx) => (
                      <button
                        key={sc.id}
                        type="button"
                        onClick={() => {
                          setElapsed(sc.startSec);
                          setPlaying(true);
                        }}
                        className={`rounded-md px-2.5 py-1 font-mono text-[11px] font-medium transition-all active:scale-105 ${
                          sc.id === currentScene.id
                            ? 'bg-blue-600/30 text-blue-200 ring-1 ring-blue-500/50 scale-105'
                            : 'bg-slate-800 text-slate-400 hover:text-white'
                        }`}
                      >
                        0{idx + 1}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}
        </motion.div>
      </div>
    </div>
  );
}
