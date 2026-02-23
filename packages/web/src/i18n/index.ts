import i18next from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './locales/en.json';
import zh from './locales/zh.json';

/** Detect browser language and fallback to English */
function detectLanguage(): string {
  const stored = localStorage.getItem('i18n-lang');
  if (stored) return stored;

  const browser = navigator.language.toLowerCase();
  if (browser.startsWith('zh')) return 'zh';
  return 'en';
}

export async function initI18n() {
  await i18next.use(initReactI18next).init({
    resources: {
      en: { translation: en },
      zh: { translation: zh },
    },
    lng: detectLanguage(),
    fallbackLng: 'en',
    interpolation: { escapeValue: false },
  });
}

/** Switch language and persist */
export function setLanguage(lang: string) {
  localStorage.setItem('i18n-lang', lang);
  void i18next.changeLanguage(lang);
}
