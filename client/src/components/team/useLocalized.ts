import { useTranslation } from 'react-i18next';
import type { Localized } from '../../data/team';

/** Picks the active-language string from a { en, ar } pair. */
export function useLocalized(): (value: Localized) => string {
  const { i18n } = useTranslation();
  const lang: keyof Localized = i18n.language?.startsWith('ar') ? 'ar' : 'en';
  return (value) => value[lang];
}
