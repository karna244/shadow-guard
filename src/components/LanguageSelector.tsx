import { Languages } from 'lucide-react';
import { LANGUAGE_OPTIONS, type AppLanguage } from '../data/i18n';

interface LanguageSelectorProps {
  language: AppLanguage;
  onChange: (lang: AppLanguage) => void;
  variant?: 'transparent' | 'surface' | 'dark';
  compact?: boolean;
}

export function LanguageSelector({
  language,
  onChange,
  variant = 'surface',
  compact = false,
}: LanguageSelectorProps) {
  const wrapperClass =
    variant === 'transparent'
      ? 'border-white/15 bg-white/5 text-slate-100'
      : variant === 'dark'
        ? 'border-slate-700 bg-slate-800/90 text-slate-200'
        : 'border-slate-200 bg-white text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200';

  return (
    <div
      className={`inline-flex items-center gap-1 rounded-lg border p-0.5 shadow-xs ${wrapperClass}`}
      role="group"
      aria-label="Select language"
    >
      <Languages className="ml-1.5 h-3.5 w-3.5 opacity-70 shrink-0 hidden sm:block" />
      {LANGUAGE_OPTIONS.map((opt) => {
        const active = language === opt.code;
        return (
          <button
            key={opt.code}
            type="button"
            onClick={() => onChange(opt.code)}
            aria-pressed={active}
            className={`rounded-md px-2 py-1 text-[11px] font-semibold transition-all duration-150 whitespace-nowrap shrink-0 ${
              active
                ? 'bg-blue-600 text-white shadow-sm scale-[1.03]'
                : variant === 'transparent'
                  ? 'text-slate-300 hover:bg-white/10 hover:text-white'
                  : variant === 'dark'
                    ? 'text-slate-300 hover:bg-slate-700 hover:text-white'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            {compact ? opt.shortLabel : opt.label}
          </button>
        );
      })}
    </div>
  );
}
