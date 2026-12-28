import { reactive } from 'vue'
import { storage } from '@/composables/useStorage'
import type { Language } from '@/i18n/translations'

export type ThemeMode = 'light' | 'dark' | 'system'
export type NamespaceDisplayMode = 'name' | 'id' | 'both'

export interface AppSettings {
  theme: ThemeMode
  language: Language
  sidebarCollapsed: boolean
  namespaceDisplayMode: NamespaceDisplayMode
  editorFontSize: number
  tabSize: number
  wordWrap: boolean
  showLineNumbers: boolean
  enableNotifications: boolean
  autoRefreshInterval: number
  blockingQueriesEnabled: boolean
}

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'light',
  language: 'zh',
  sidebarCollapsed: false,
  namespaceDisplayMode: 'name',
  editorFontSize: 14,
  tabSize: 2,
  wordWrap: true,
  showLineNumbers: true,
  enableNotifications: true,
  autoRefreshInterval: 0,
  blockingQueriesEnabled: false,
}

const STORAGE_KEY = 'batata-settings'
const THEME_KEY = 'batata_theme'
const LANG_KEY = 'batata_lang'
const BLOCKING_KEY = 'consul_blocking_queries'

function isThemeMode(value: unknown): value is ThemeMode {
  return value === 'light' || value === 'dark' || value === 'system'
}

function isLanguage(value: unknown): value is Language {
  return value === 'zh' || value === 'en' || value === 'ru'
}

function isNamespaceDisplayMode(value: unknown): value is NamespaceDisplayMode {
  return value === 'name' || value === 'id' || value === 'both'
}

function numberOr(value: unknown, fallback: number, allowed?: number[]): number {
  const num = typeof value === 'number' ? value : Number(value)
  if (!Number.isFinite(num)) return fallback
  return allowed ? (allowed.includes(num) ? num : fallback) : num
}

function loadSettings(): AppSettings {
  const saved = storage.getJSON<Partial<AppSettings>>(STORAGE_KEY) ?? {}
  const legacyLang = storage.get(LANG_KEY)
  const legacyTheme = storage.get(THEME_KEY)
  const legacyBlocking = storage.get(BLOCKING_KEY)

  return {
    theme: isThemeMode(saved.theme)
      ? saved.theme
      : isThemeMode(legacyTheme)
        ? legacyTheme
        : DEFAULT_SETTINGS.theme,
    language: isLanguage(saved.language)
      ? saved.language
      : isLanguage(legacyLang)
        ? legacyLang
        : DEFAULT_SETTINGS.language,
    sidebarCollapsed:
      typeof saved.sidebarCollapsed === 'boolean'
        ? saved.sidebarCollapsed
        : DEFAULT_SETTINGS.sidebarCollapsed,
    namespaceDisplayMode: isNamespaceDisplayMode(saved.namespaceDisplayMode)
      ? saved.namespaceDisplayMode
      : DEFAULT_SETTINGS.namespaceDisplayMode,
    editorFontSize: numberOr(
      saved.editorFontSize,
      DEFAULT_SETTINGS.editorFontSize,
      [12, 14, 16, 18],
    ),
    tabSize: numberOr(saved.tabSize, DEFAULT_SETTINGS.tabSize, [2, 4]),
    wordWrap: typeof saved.wordWrap === 'boolean' ? saved.wordWrap : DEFAULT_SETTINGS.wordWrap,
    showLineNumbers:
      typeof saved.showLineNumbers === 'boolean'
        ? saved.showLineNumbers
        : DEFAULT_SETTINGS.showLineNumbers,
    enableNotifications:
      typeof saved.enableNotifications === 'boolean'
        ? saved.enableNotifications
        : DEFAULT_SETTINGS.enableNotifications,
    autoRefreshInterval: numberOr(
      saved.autoRefreshInterval,
      DEFAULT_SETTINGS.autoRefreshInterval,
      [0, 5000, 10000, 30000, 60000],
    ),
    blockingQueriesEnabled:
      typeof saved.blockingQueriesEnabled === 'boolean'
        ? saved.blockingQueriesEnabled
        : legacyBlocking === 'true'
          ? true
          : DEFAULT_SETTINGS.blockingQueriesEnabled,
  }
}

export const settings = reactive<AppSettings>(loadSettings())

function persist(): void {
  storage.setJSON(STORAGE_KEY, { ...settings })
  // Keep legacy keys in sync for external tooling, screenshot scripts and e2e fixtures.
  storage.set(LANG_KEY, settings.language)
  if (settings.theme !== 'system') {
    storage.set(THEME_KEY, settings.theme)
  }
  storage.set(BLOCKING_KEY, settings.blockingQueriesEnabled ? 'true' : 'false')
}

export function updateSettings(patch: Partial<AppSettings>): void {
  Object.assign(settings, patch)
  persist()
}

export function resetSettings(): void {
  Object.assign(settings, DEFAULT_SETTINGS)
  persist()
}

export function useSettings() {
  return {
    settings,
    updateSettings,
    resetSettings,
  }
}
