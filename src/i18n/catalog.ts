import type { LanguageCode, LanguageOption, TextDirection } from './types';

export const DEFAULT_LANGUAGE: LanguageCode = 'id';

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  { code: 'id', shortLabel: 'ID', nativeName: 'Bahasa Indonesia', dir: 'ltr' },
  { code: 'en', shortLabel: 'EN', nativeName: 'English', dir: 'ltr' },
  { code: 'zh', shortLabel: 'ZH', nativeName: '中文', dir: 'ltr' },
  { code: 'ja', shortLabel: 'JA', nativeName: '日本語', dir: 'ltr' },
  { code: 'ko', shortLabel: 'KO', nativeName: '한국어', dir: 'ltr' },
  { code: 'fr', shortLabel: 'FR', nativeName: 'Français', dir: 'ltr' },
  { code: 'es', shortLabel: 'ES', nativeName: 'Español', dir: 'ltr' },
  { code: 'de', shortLabel: 'DE', nativeName: 'Deutsch', dir: 'ltr' },
  { code: 'it', shortLabel: 'IT', nativeName: 'Italiano', dir: 'ltr' },
  { code: 'pt', shortLabel: 'PT', nativeName: 'Português', dir: 'ltr' },
  { code: 'nl', shortLabel: 'NL', nativeName: 'Nederlands', dir: 'ltr' },
  { code: 'ru', shortLabel: 'RU', nativeName: 'Русский', dir: 'ltr' },
  { code: 'ar', shortLabel: 'AR', nativeName: 'العربية', dir: 'rtl' },
  { code: 'hi', shortLabel: 'HI', nativeName: 'हिन्दी', dir: 'ltr' },
  { code: 'th', shortLabel: 'TH', nativeName: 'ไทย', dir: 'ltr' },
];

export function isSupportedLanguage(value: string | null): value is LanguageCode {
  return (
    value !== null &&
    LANGUAGE_OPTIONS.some((option) => option.code === value)
  );
}

export function getLanguageOption(lang: LanguageCode): LanguageOption {
  return (
    LANGUAGE_OPTIONS.find((option) => option.code === lang) ??
    LANGUAGE_OPTIONS[0]
  );
}

export function getLanguageDirection(lang: LanguageCode): TextDirection {
  return getLanguageOption(lang).dir;
}
