import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { LanguageContext } from './languageContextDef';
import {
  LANGUAGE_OPTIONS,
  TRANSLATIONS,
  type LanguageCode,
} from './translations';

const LANG_STORAGE_KEY = 'deru_lang_v1';

function getInitialLanguage(): LanguageCode {
  if (typeof window === 'undefined') return 'id';
  try {
    const stored = window.localStorage.getItem(LANG_STORAGE_KEY);
    if (
      stored &&
      LANGUAGE_OPTIONS.some((opt) => opt.code === (stored as LanguageCode))
    ) {
      return stored as LanguageCode;
    }
  } catch {
    // Abaikan jika localStorage tidak tersedia
  }
  return 'id';
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<LanguageCode>(getInitialLanguage);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = lang;
    }
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // Abaikan jika penyimpanan diblokir
    }
  }, [lang]);

  const value = useMemo(
    () => ({
      lang,
      setLang: setLangState,
      t: TRANSLATIONS[lang],
    }),
    [lang],
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}
