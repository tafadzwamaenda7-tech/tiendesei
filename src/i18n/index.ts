import AsyncStorage from '@react-native-async-storage/async-storage';
import { en, TranslationKeys } from './en';
import { sn } from './sn';

const LANGUAGES: Record<string, TranslationKeys> = { en, sn };

const STORAGE_KEY = '@tiendesei_language';

class I18nManager {
  currentLang: string = 'en';
  listeners: Set<() => void> = new Set();

  t(key: keyof TranslationKeys): string {
    return LANGUAGES[this.currentLang]?.[key] || en[key] || key;
  }

  async setLanguage(lang: string): Promise<void> {
    if (!LANGUAGES[lang]) return;
    this.currentLang = lang;
    try {
      await AsyncStorage.setItem(STORAGE_KEY, lang);
    } catch {}
    this.notifyListeners();
  }

  async loadLanguage(): Promise<void> {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored && LANGUAGES[stored]) {
        this.currentLang = stored;
        this.notifyListeners();
      }
    } catch {}
  }

  addListener(cb: () => void): () => void {
    this.listeners.add(cb);
    return () => {
      this.listeners.delete(cb);
    };
  }

  notifyListeners(): void {
    this.listeners.forEach((cb) => cb());
  }
}

export const i18n = new I18nManager();
export type Language = 'en' | 'sn';
