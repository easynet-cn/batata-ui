import { computed, watchEffect } from 'vue'
import { settings, updateSettings, type ThemeMode } from './useSettings'

export type Theme = ThemeMode

const prefersDark =
  typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-color-scheme: dark)')
    : null

function resolveTheme(mode: ThemeMode): 'light' | 'dark' {
  if (mode === 'system') {
    return prefersDark?.matches ? 'dark' : 'light'
  }
  return mode
}

function applyTheme(mode: ThemeMode) {
  const resolved = resolveTheme(mode)
  if (typeof document === 'undefined') return
  document.documentElement.classList.toggle('dark', resolved === 'dark')
  document.documentElement.dataset.theme = resolved
}

watchEffect(() => {
  applyTheme(settings.theme)
})

prefersDark?.addEventListener('change', () => {
  applyTheme(settings.theme)
})

export function useTheme() {
  const isDark = computed(() => resolveTheme(settings.theme) === 'dark')

  function toggleTheme() {
    updateSettings({ theme: isDark.value ? 'light' : 'dark' })
  }

  function setTheme(t: ThemeMode) {
    updateSettings({ theme: t })
  }

  return {
    theme: computed(() => settings.theme),
    isDark,
    toggleTheme,
    setTheme,
  }
}
