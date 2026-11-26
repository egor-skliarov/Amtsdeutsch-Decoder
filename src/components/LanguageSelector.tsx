import type { ExplanationLanguage } from '../types.ts';
import { LANGUAGE_OPTIONS } from '../lib/i18n.ts';

interface LanguageSelectorProps {
  value: ExplanationLanguage;
  onChange: (lang: ExplanationLanguage) => void;
  label: string;
  disabled?: boolean;
}

export function LanguageSelector({
  value,
  onChange,
  label,
  disabled = false,
}: LanguageSelectorProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-4">
      <span className="text-sm font-medium text-stone-600 whitespace-nowrap shrink-0">
        {label}
      </span>
      <div
        role="tablist"
        aria-label={label}
        className="flex items-center gap-1 p-1 bg-stone-100 border border-stone-200 rounded-xl overflow-x-auto max-w-full"
      >
        {LANGUAGE_OPTIONS.map((option) => {
          const isActive = option.id === value;
          return (
            <button
              key={option.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              disabled={disabled}
              onClick={() => onChange(option.id)}
              className={`min-h-[44px] px-3.5 py-2 rounded-lg text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer disabled:opacity-50 ${
                isActive
                  ? 'bg-white text-stone-900 shadow-xs border border-stone-200/80'
                  : 'text-stone-600 hover:text-stone-900 hover:bg-stone-200/50'
              }`}
            >
              {option.nativeLabel}
            </button>
          );
        })}
      </div>
    </div>
  );
}
