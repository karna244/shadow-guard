import { Maximize2, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { useRef, useState } from 'react';
import { SHERU_MP4_CAPTIONS, TRANSLATIONS, type AppLanguage } from '../data/i18n';
import type { VideoSpotId } from './VideoAdModal';

export const SHERU_AD_VIDEO_URL =
  '/assets/aistudio/Suggesting_shadowguard_using_she__bb21c0c9_aea90aba.mp4';

interface CommercialVideoCardProps {
  language: AppLanguage;
  onExpand?: (spotId: VideoSpotId) => void;
}

export function CommercialVideoCard({ language, onExpand }: CommercialVideoCardProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [playing, setPlaying] = useState(true);
  const [muted, setMuted] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);

  const t = TRANSLATIONS[language].video;
  const cues = SHERU_MP4_CAPTIONS[language];
  const activeCue =
    cues.find((c) => currentTime >= c.startSec && currentTime < c.endSec) ?? cues[cues.length - 1];

  const togglePlay = () => {
    const vid = videoRef.current;
    if (!vid) return;
    if (vid.paused) {
      vid.play().catch(() => {});
      setPlaying(true);
    } else {
      vid.pause();
      setPlaying(false);
    }
  };

  const toggleMute = () => {
    const vid = videoRef.current;
    if (!vid) return;
    vid.muted = !vid.muted;
    setMuted(vid.muted);
  };

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-950 text-white shadow-elevated tool-interactive dark:border-slate-800">
      <div className="relative aspect-video w-full overflow-hidden bg-slate-950">
        <video
          ref={videoRef}
          src={SHERU_AD_VIDEO_URL}
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          onTimeUpdate={() => {
            if (videoRef.current) setCurrentTime(videoRef.current.currentTime);
          }}
          className="h-full w-full object-cover"
        />

        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-slate-950/95 via-slate-950/55 to-transparent" />

        <div className="pointer-events-none absolute inset-x-3 bottom-3 z-10 flex justify-center">
          <div className="max-w-xl rounded-lg border border-white/15 bg-slate-950/85 px-3 py-1.5 text-center text-xs sm:text-[13px] font-medium leading-snug text-white backdrop-blur-md shadow-lg">
            {activeCue.text}
          </div>
        </div>
      </div>

      <div className="border-t border-slate-800 bg-slate-900 px-4 py-3.5 sm:px-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="font-display text-sm sm:text-base font-semibold text-white truncate">
              {t.officialAdTitle}
            </p>
            <p className="text-xs text-slate-400">
              {t.loopSubtitle} · {muted ? t.tapForAudio : t.audioOn}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={togglePlay}
              aria-label={playing ? 'Pause ad video' : 'Play ad video'}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700 active:scale-105 transition-all"
            >
              {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={toggleMute}
              aria-label={muted ? 'Unmute ad video' : 'Mute ad video'}
              className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium active:scale-105 transition-all ${
                muted
                  ? 'border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700'
                  : 'border-blue-500/60 bg-blue-600/20 text-blue-300'
              }`}
            >
              {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              <span className="hidden sm:inline">{muted ? t.soundOff : t.soundOn}</span>
            </button>

            {onExpand && (
              <button
                type="button"
                onClick={() => onExpand('why')}
                aria-label="Expand ad video"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700 active:scale-105 transition-all"
              >
                <Maximize2 className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
