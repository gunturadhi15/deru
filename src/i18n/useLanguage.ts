import { useContext } from 'react';
import { LanguageContext } from './languageContextDef';

export function useLanguage() {
  return useContext(LanguageContext);
}
