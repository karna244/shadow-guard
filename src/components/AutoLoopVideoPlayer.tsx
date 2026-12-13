import { Maximize2, Pause, Play, ShieldAlert, ShieldCheck, Volume2, VolumeX } from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { TRANSLATIONS, WALKTHROUGH_SCENE_I18N, type AppLanguage } from '../data/i18n';
import { SHERU_CHARACTER_IMAGE, VIDEO_SPOTS, type VideoSpotId } from './VideoAdModal';

interface AutoLoopVideoPlayerProps {
  spotId: VideoSpotId;
  reducedMotion: boolean;
  language: AppLanguage;
  onExpand?: (spotId: VideoSpotId) => void;
  startOffsetSec?: number;
}

const ACCENT_SURFACE: Record<'rose' | 'amber' | 'blue' | 'emerald', string> = {
  rose: 'border-rose-500/40 bg-rose-500/15 text-rose-200',
  amber: 'border-amber-500/40 bg-amber-500/15 text-amber-200',
  blue: 'border-blue-500/40 bg-blue-500/15 text-blue-200',
  emerald: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-200',
};

export function AutoLoopVideoPlayer({
  spotId,
  reducedMotion,
  language,
  onExpand,
  startOffsetSec = 0,
}: AutoLoopVideoPlayerProps) {
  const spot = VIDEO_SPOTS[spotId];
  const [elapsed, setElapsed] = useState(startOffsetSec % spot.durationSec);
  const [playing, setPlaying] = useState(true);
  const [muted, setMuted] = useState(true);
  const lastSceneIdRef = useRef('');
  const audioCtxRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    if (!playing) return;
    const interval = window.setInterval(() => {
      setElapsed((prev) => {
        const next = prev + 0.1;
        return next >= spot.durationSec ? 0 : next;
      });
    }, 100);
    return () => window.clearInterval(interval);
  }, [playing, spot.durationSec]);

  const currentScene =
    spot.scenes.find((s) => elapsed >= s.startSec && elapsed < s.endSec) ??
    spot.scenes[spot.scenes.length - 1];

  const localizedScene = WALKTHROUGH_SCENE_I18N[language][currentScene.id];
  const sceneKicker = localizedScene?.kicker ?? currentScene.kicker;
  const sceneHeadline = localizedScene?.headline ?? currentScene.headline;
  const sceneSpeech = localizedScene?.sheruSpeech ?? currentScene.sheruSpeech;
  const sceneCaption = localizedScene?.caption ?? currentScene.caption;
  const videoCopy = TRANSLATIONS[language].video;

  useEffect(() => {
    if (muted || !playing) return;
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
      const freq =
        currentScene.accent === 'rose' ? 293.66 : currentScene.accent === 'emerald' ? 440 : 349.23;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.25, ctx.currentTime + 0.16);
      gain.gain.setValueAtTime(0.001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.035, ctx.currentTime + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.28);
    } catch {
      // Ignore audio blocks
    }
  }, [currentScene, muted, playing]);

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
    <article className="overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-950 text-white shadow-elevated tool-interactive dark:border-slate-800">
      {/* Auto-Looping Ad Stage with Sheru Bhai Character */}
      <div className="relative min-h-[340px] sm:aspect-video w-full overflow-hidden bg-gradient-to-br from-slate-950 via-[#0C1527] to-slate-950">
        <div className="relative z-10 flex h-full flex-col justify-between p-4 sm:p-5">
          <div className="flex items-center justify-between gap-3">
            <span className="font-mono text-[11px] font-medium tracking-wide text-amber-300">
              {sceneKicker}
            </span>
            <span className="font-mono text-[11px] text-slate-400 tabular-nums">
              {formatTime(elapsed)} / {formatTime(spot.durationSec)}
            </span>
          </div>

          <div className="my-auto grid grid-cols-1 items-center gap-4 py-2 sm:grid-cols-12">
            {/* Story & Live Redaction Panel */}
            <motion.div
              key={`${currentScene.id}-${language}-copy`}
              initial={reducedMotion ? false : { opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3 }}
              className="sm:col-span-7"
            >
              <h3 className="font-display text-base font-bold leading-snug text-white sm:text-xl [text-wrap:balance]">
                {sceneHeadline}
              </h3>

              {currentScene.demoTokens && (
                <div
                  className={`mt-2.5 rounded-xl border border-white/15 bg-slate-900/90 p-2.5 font-mono text-[11px] text-slate-200 break-words [overflow-wrap:anywhere] ${
                    !tokensRedacted && !reducedMotion && currentScene.accent === 'rose'
                      ? 'animate-micro-shake'
                      : ''
                  }`}
                >
                  <div className="mb-1 flex items-center gap-1.5 text-[10px] font-medium text-slate-400">
                    {tokensRedacted ? (
                      <ShieldCheck className="h-3 w-3 text-emerald-400" />
                    ) : (
                      <ShieldAlert className="h-3 w-3 text-rose-400" />
                    )}
                    <span>{tokensRedacted ? 'Redacted' : 'Leak Caught'}</span>
                  </div>
                  {currentScene.demoTokens.map((tok, i) =>
                    !tok.masked ? (
                      <span key={i}>{tok.text}</span>
                    ) : (
                      <span
                        key={i}
                        className={`mx-0.5 inline-block max-w-full break-all rounded px-1 py-0.5 transition-all duration-300 ${
                          tokensRedacted
                            ? 'bg-slate-950 text-transparent ring-1 ring-emerald-400/60 select-none'
                            : 'bg-rose-500/25 text-rose-200 ring-1 ring-rose-500/60'
                        }`}
                      >
                        {tokensRedacted ? '████████' : tok.text}
                      </span>
                    ),
                  )}
                </div>
              )}

              {currentScene.stats && (
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {currentScene.stats.map((st) => (
                    <div
                      key={st.label}
                      className={`rounded-lg border px-2.5 py-1 backdrop-blur-md ${ACCENT_SURFACE[currentScene.accent]}`}
                    >
                      <p className="text-[10px] opacity-80">{st.label}</p>
                      <p className="font-mono text-xs font-semibold tabular-nums">{st.value}</p>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>

            {/* Sheru Bhai Character Visual + Dialogue */}
            <div className="flex flex-col items-center sm:col-span-5">
              <motion.div
                key={`${currentScene.id}-${language}-speech`}
                initial={reducedMotion ? false : { opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-2 max-w-[220px] rounded-xl border border-amber-300/60 bg-white px-2.5 py-1.5 text-center text-[11px] font-semibold text-slate-900 shadow-md"
              >
                “{sceneSpeech}”
              </motion.div>

              <motion.div
                key={`${currentScene.id}-char`}
                animate={
                  reducedMotion
                    ? {}
                    : currentScene.characterPose === 'alert-shake'
                      ? { x: [0, -3, 3, -2, 2, 0], transition: { repeat: Infinity, duration: 0.9 } }
                      : currentScene.characterPose === 'zoom-phone'
                        ? { scale: [1, 1.04, 1], transition: { repeat: Infinity, duration: 3.5, ease: 'easeInOut' } }
                        : { y: [0, -4, 0], transition: { repeat: Infinity, duration: 2.8, ease: 'easeInOut' } }
                }
                className="relative aspect-[3/4] w-32 sm:w-36 overflow-hidden rounded-xl border border-amber-400/40 shadow-xl shadow-black/70"
              >
                <img
                  src={SHERU_CHARACTER_IMAGE}
                  alt="Sheru Bhai white lion character"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover object-top"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-transparent" />
              </motion.div>
            </div>
          </div>

          <div className="rounded-lg bg-slate-900/90 px-3 py-1.5 text-[11px] sm:text-xs leading-relaxed text-slate-200 ring-1 ring-white/10 line-clamp-2">
            {sceneCaption}
          </div>
        </div>
      </div>

      {/* Loop Controls */}
      <div className="border-t border-slate-800 bg-slate-900 px-4 py-3">
        <div
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
            setElapsed(ratio * spot.durationSec);
          }}
          role="slider"
          aria-label={`${spot.title} timeline`}
          aria-valuemin={0}
          aria-valuemax={spot.durationSec}
          aria-valuenow={Math.round(elapsed)}
          tabIndex={0}
          className="h-1.5 w-full cursor-pointer overflow-hidden rounded-full bg-slate-800"
        >
          <div
            style={{ width: `${progressPct}%` }}
            className="h-full bg-blue-500 transition-[width] duration-100"
          />
        </div>

        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="font-display text-sm font-semibold text-white truncate">
              {videoCopy.howTab}
            </p>
            <p className="text-[11px] text-slate-400 truncate">
              {videoCopy.loopSubtitle}
            </p>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              aria-label={playing ? `Pause ${spot.title}` : `Play ${spot.title}`}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700 active:scale-105 transition-all"
            >
              {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            </button>
            <button
              type="button"
              onClick={() => setMuted((m) => !m)}
              aria-label={muted ? 'Unmute audio cues' : 'Mute audio cues'}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700 active:scale-105 transition-all"
            >
              {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
            </button>
            {onExpand && (
              <button
                type="button"
                onClick={() => onExpand(spotId)}
                aria-label={`Expand ${spot.title}`}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700 active:scale-105 transition-all"
              >
                <Maximize2 className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
