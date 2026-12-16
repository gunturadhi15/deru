import { Check, ChevronDown, Globe, Loader2 } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { LANGUAGE_OPTIONS } from '../i18n/translations';
import { useLanguage } from '../i18n/useLanguage';
import { EASE_EDITORIAL } from '../utils/motionTokens';

export function LanguageSwitcher() {
  const { lang, loadingLang, setLang, t } = useLanguage();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const current =
    LANGUAGE_OPTIONS.find((opt) => opt.code === lang) ?? LANGUAGE_OPTIONS[0];

  useEffect(() => {
    if (!open) return;
    function handlePointerDown(e: PointerEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false);
    }
    window.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={t.languageLabel}
        className="btn-press inline-flex items-center gap-1 rounded-full border border-[#F3E9D2]/25 px-2.5 py-2 text-xs font-semibold text-[#F3E9D2] hover:bg-[#F3E9D2]/10 sm:gap-1.5 sm:px-3"
      >
        {loadingLang ? (
          <Loader2
            className="h-3.5 w-3.5 shrink-0 animate-spin opacity-85"
            aria-hidden="true"
          />
        ) : (
          <Globe className="h-3.5 w-3.5 shrink-0 opacity-85" aria-hidden="true" />
        )}
        <span>{current.shortLabel}</span>
        <ChevronDown
          className={`h-3 w-3 opacity-75 transition-transform duration-200 ${
            open ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      <AnimatePresence>
        {open ? (
          <motion.ul
            role="listbox"
            aria-label={t.languageLabel}
            initial={{ opacity: 0, y: 6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.97 }}
            transition={{ duration: 0.2, ease: EASE_EDITORIAL }}
            className="absolute start-0 z-50 mt-2 max-h-72 w-52 max-w-[calc(100vw-2rem)] origin-top-start overflow-y-auto overscroll-contain rounded-2xl border border-[#24301F]/12 bg-[#FFFDF7] p-1.5 text-[#24301F] shadow-xl sm:start-auto sm:end-0 sm:origin-top-end"
          >
            {LANGUAGE_OPTIONS.map((option) => {
              const selected = option.code === lang;
              return (
                <li key={option.code} role="option" aria-selected={selected}>
                  <button
                    type="button"
                    onClick={() => {
                      setLang(option.code);
                      setOpen(false);
                    }}
                    className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-start text-xs transition-colors ${
                      selected
                        ? 'bg-[#F3E9D2] font-bold text-[#1F2B18]'
                        : 'font-medium text-[#24301F] hover:bg-[#F6F1E6]'
                    }`}
                  >
                    <span dir={option.dir}>{option.nativeName}</span>
                    {selected ? (
                      <Check
                        className="h-3.5 w-3.5 text-[#4C6B32]"
                        aria-hidden="true"
                      />
                    ) : (
                      <span className="text-[11px] text-[#5A6652]">
                        {option.shortLabel}
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </motion.ul>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
