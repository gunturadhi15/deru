import ID_BUNDLE from './locales/id';
import type { LanguageCode, LocaleBundle } from './types';

type NonDefaultLanguageCode = Exclude<LanguageCode, 'id'>;

const LOCALE_LOADERS: Record<
  NonDefaultLanguageCode,
  () => Promise<{ default: LocaleBundle }>
> = {
  en: () => import('./locales/en'),
  zh: () => import('./locales/zh'),
  ja: () => import('./locales/ja'),
  ko: () => import('./locales/ko'),
  fr: () => import('./locales/fr'),
  es: () => import('./locales/es'),
  de: () => import('./locales/de'),
  it: () => import('./locales/it'),
  pt: () => import('./locales/pt'),
  nl: () => import('./locales/nl'),
  ru: () => import('./locales/ru'),
  ar: () => import('./locales/ar'),
  hi: () => import('./locales/hi'),
  th: () => import('./locales/th'),
};

const localeCache = new Map<LanguageCode, LocaleBundle>([['id', ID_BUNDLE]]);
const inFlightLoads = new Map<LanguageCode, Promise<LocaleBundle>>();

export function getCachedLocale(lang: LanguageCode): LocaleBundle | undefined {
  return localeCache.get(lang);
}

export async function loadLocaleBundle(lang: LanguageCode): Promise<LocaleBundle> {
  const cached = localeCache.get(lang);
  if (cached) return cached;

  const existing = inFlightLoads.get(lang);
  if (existing) return existing;

  const loader = LOCALE_LOADERS[lang as NonDefaultLanguageCode];
  if (!loader) return ID_BUNDLE;

  const promise = loader()
    .then((mod) => {
      const bundle = mod.default;
      localeCache.set(lang, bundle);
      return bundle;
    })
    .finally(() => {
      inFlightLoads.delete(lang);
    });

  inFlightLoads.set(lang, promise);
  return promise;
}
