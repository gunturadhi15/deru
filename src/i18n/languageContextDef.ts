import { createContext } from 'react';
import { ID_BUNDLE } from './locales/id';
import type {
  LanguageCode,
  TextDirection,
  TranslationDictionary,
} from './types';

export interface LanguageContextValue {
  lang: LanguageCode;
  dir: TextDirection;
  loadingLang: LanguageCode | null;
  setLang: (next: LanguageCode) => void;
  t: TranslationDictionary;
  productDescriptions: Record<string, string>;
}

export const LanguageContext = createContext<LanguageContextValue>({
  lang: 'id',
  dir: 'ltr',
  loadingLang: null,
  setLang: () => {},
  t: ID_BUNDLE.dictionary,
  productDescriptions: ID_BUNDLE.productDescriptions,
});
