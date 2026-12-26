import { describe, it, expect, beforeEach, vi } from 'vitest'

describe('useSettings', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.resetModules()
  })

  it('falls back to defaults on a clean storage', async () => {
    const { settings, DEFAULT_SETTINGS } = await import('../useSettings')
    expect({ ...settings }).toEqual(DEFAULT_SETTINGS)
  })

  it('migrates legacy language, theme and blocking-query keys', async () => {
    localStorage.setItem('batata_lang', 'en')
    localStorage.setItem('batata_theme', 'dark')
    localStorage.setItem('consul_blocking_queries', 'true')

    vi.resetModules()
    const { settings } = await import('../useSettings')
    expect(settings.language).toBe('en')
    expect(settings.theme).toBe('dark')
    expect(settings.blockingQueriesEnabled).toBe(true)
  })

  it('persists updates and mirrors legacy keys for tooling', async () => {
    const { settings, updateSettings } = await import('../useSettings')
    updateSettings({
      language: 'en',
      theme: 'system',
      editorFontSize: 18,
      autoRefreshInterval: 5000,
    })
    expect(settings.language).toBe('en')
    expect(settings.theme).toBe('system')
    expect(localStorage.getItem('batata_lang')).toBe('en')
    expect(localStorage.getItem('consul_blocking_queries')).toBe('false')

    vi.resetModules()
    const reloaded = await import('../useSettings')
    expect(reloaded.settings.editorFontSize).toBe(18)
    expect(reloaded.settings.autoRefreshInterval).toBe(5000)

    reloaded.resetSettings()
    expect(reloaded.settings.editorFontSize).toBe(14)
    expect(reloaded.settings.autoRefreshInterval).toBe(0)
  })

  it('ignores invalid persisted values', async () => {
    localStorage.setItem(
      'batata-settings',
      JSON.stringify({ theme: 'neon', language: 'fr', tabSize: 99, wordWrap: 'yes' }),
    )
    vi.resetModules()
    const { settings, DEFAULT_SETTINGS } = await import('../useSettings')
    expect(settings.theme).toBe(DEFAULT_SETTINGS.theme)
    expect(settings.language).toBe(DEFAULT_SETTINGS.language)
    expect(settings.tabSize).toBe(DEFAULT_SETTINGS.tabSize)
    expect(settings.wordWrap).toBe(DEFAULT_SETTINGS.wordWrap)
  })
})
