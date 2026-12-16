import { createContext } from 'react';
import {
  TRANSLATIONS,
  type LanguageCode,
  type TranslationDictionary,
} from './translations';

export interface LanguageContextValue {
  lang: LanguageCode;
  setLang: (next: LanguageCode) => void;
  t: TranslationDictionary;
}

export const LanguageContext = createContext<LanguageContextValue>({
  lang: 'id',
  setLang: () => {},
  t: TRANSLATIONS.id,
});
