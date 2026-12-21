import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import enCommon from '../locales/en/common.json';
import esCommon from '../locales/es/common.json';

export const SUPPORTED_LANGUAGES = ['en', 'es'] as const;
export type SupportedLanguage = (typeof SUPPORTED_LANGUAGES)[number];

const STORAGE_KEY = 'svdp-members-lang';

export function normalizeLanguage(lng: string | null | undefined): SupportedLanguage {
  if (lng && lng.toLowerCase().startsWith('es')) {
    return 'es';
  }
  return 'en';
}

function getInitialLanguage(): SupportedLanguage {
  if (typeof window === 'undefined') {
    return 'en';
  }

  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === 'en' || stored === 'es') {
      return stored;
    }
  } catch {
    // Ignore storage access restrictions
  }

  return normalizeLanguage(window.navigator?.language);
}

function syncDocumentLanguage(lng: SupportedLanguage): void {
  if (typeof document !== 'undefined') {
    document.documentElement.lang = lng;
  }

  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STORAGE_KEY, lng);
    } catch {
      // Ignore storage access restrictions
    }
  }
}

const initialLanguage = getInitialLanguage();

void i18n.use(initReactI18next).init({
  resources: {
    en: { common: enCommon },
    es: { common: esCommon },
  },
  lng: initialLanguage,
  fallbackLng: 'en',
  supportedLngs: SUPPORTED_LANGUAGES,
  defaultNS: 'common',
  interpolation: {
    escapeValue: false,
  },
});

syncDocumentLanguage(initialLanguage);

i18n.on('languageChanged', (lng) => {
  syncDocumentLanguage(normalizeLanguage(lng));
});

export default i18n;
