import { computed } from 'vue'
import { translations, type Language, type TranslationKeys } from './translations'
import { settings, updateSettings } from '@/composables/useSettings'

export function useI18n() {
  const language = computed(() => settings.language)

  const setLanguage = (lang: Language) => {
    updateSettings({ language: lang })
  }

  const t = (key: TranslationKeys): string => {
    return translations[settings.language][key] || key
  }

  return {
    language,
    setLanguage,
    t,
  }
}

export type { Language, TranslationKeys }
