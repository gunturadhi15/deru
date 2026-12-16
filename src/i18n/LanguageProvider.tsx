import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  DEFAULT_LANGUAGE,
  getLanguageDirection,
  isSupportedLanguage,
} from './catalog';
import { LanguageContext } from './languageContextDef';
import { getCachedLocale, loadLocaleBundle } from './loader';
import { ID_BUNDLE } from './locales/id';
import type { LanguageCode, LocaleBundle } from './types';

const LANG_STORAGE_KEY = 'deru_lang_v1';

function readStoredLanguage(): LanguageCode {
  if (typeof window === 'undefined') return DEFAULT_LANGUAGE;
  try {
    const stored = window.localStorage.getItem(LANG_STORAGE_KEY);
    if (isSupportedLanguage(stored)) {
      return stored;
    }
  } catch {
    // Abaikan jika localStorage tidak tersedia
  }
  return DEFAULT_LANGUAGE;
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [active, setActive] = useState<{
    lang: LanguageCode;
    bundle: LocaleBundle;
  }>(() => ({
    lang: DEFAULT_LANGUAGE,
    bundle: ID_BUNDLE,
  }));
  const [loadingLang, setLoadingLang] = useState<LanguageCode | null>(null);
  const requestSeqRef = useRef(0);

  const setLang = useCallback((target: LanguageCode) => {
    const seq = ++requestSeqRef.current;
    const cached = getCachedLocale(target);
    if (cached) {
      setActive({ lang: target, bundle: cached });
      setLoadingLang(null);
      return;
    }

    setLoadingLang(target);
    void loadLocaleBundle(target)
      .then((bundle) => {
        if (requestSeqRef.current !== seq) return;
        setActive({ lang: target, bundle });
      })
      .catch(() => {
        // Pertahankan bahasa aktif saat ini jika gagal memuat chunk
      })
      .finally(() => {
        if (requestSeqRef.current === seq) {
          setLoadingLang(null);
        }
      });
  }, []);

  useEffect(() => {
    const stored = readStoredLanguage();
    if (stored !== DEFAULT_LANGUAGE && requestSeqRef.current === 0) {
      void setLang(stored);
    }
  }, [setLang]);

  useEffect(() => {
    const dir = getLanguageDirection(active.lang);
    if (typeof document !== 'undefined') {
      document.documentElement.lang = active.lang;
      document.documentElement.dir = dir;
    }
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, active.lang);
    } catch {
      // Abaikan jika penyimpanan diblokir
    }
  }, [active.lang]);

  const value = useMemo(
    () => ({
      lang: active.lang,
      dir: getLanguageDirection(active.lang),
      loadingLang,
      setLang,
      t: active.bundle.dictionary,
      productDescriptions: active.bundle.productDescriptions,
    }),
    [active, loadingLang, setLang],
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}
