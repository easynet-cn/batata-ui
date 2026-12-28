import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import batataApi from '@/api/batata'
import { logger } from '@/utils/logger'

export const useServerStore = defineStore('server', () => {
  const version = ref('')
  const authEnabled = ref(true)
  const authSystemType = ref('')
  const consoleUiEnabled = ref(true)
  const loginPageEnabled = ref(true)
  const authAdminRequest = ref(false)
  const functionMode = ref('')
  const aiEnabled = ref(true)
  const copilotEnabled = ref(true)
  const loaded = ref(false)
  const loading = ref(false)

  /** Enabled function-mode tokens (batata uses comma-separated values like "naming,config"). */
  const functionModes = computed(() =>
    functionMode.value
      .split(',')
      .map((item) => item.trim().toLowerCase())
      .filter(Boolean),
  )

  /** Upstream single-mode ("naming" / "config" / "ai" / "microservice") vs batata mode set. */
  const singleMode = computed(() => {
    const restricted = ['naming', 'config', 'ai', 'microservice']
    const matched = functionModes.value.filter((mode) => restricted.includes(mode))
    return matched.length === 1 && functionModes.value.length === 1 ? matched[0] : ''
  })

  const configAvailable = computed(() => {
    if (singleMode.value) return singleMode.value !== 'naming' && singleMode.value !== 'ai'
    return functionModes.value.length === 0 || functionModes.value.includes('config')
  })

  const namingAvailable = computed(() => {
    if (singleMode.value) return singleMode.value !== 'config' && singleMode.value !== 'ai'
    return functionModes.value.length === 0 || functionModes.value.includes('naming')
  })

  const aiAvailable = computed(() => {
    if (singleMode.value) {
      return aiEnabled.value && !['naming', 'config', 'microservice'].includes(singleMode.value)
    }
    return (
      aiEnabled.value &&
      (functionModes.value.length === 0 || functionModes.value.includes('ai')) &&
      !functionModes.value.includes('microservice')
    )
  })

  const pluginAvailable = computed(
    () => !singleMode.value || !['naming', 'config', 'ai'].includes(singleMode.value),
  )

  /** Mirrors console-ui-next getDefaultRoute(aiEnabled, functionMode). */
  function getDefaultRoute(): string {
    if (aiAvailable.value) return '/skills'
    if (configAvailable.value) return '/configs'
    if (namingAvailable.value) return '/services'
    return '/namespaces'
  }

  async function fetchServerState() {
    if (loaded.value) return
    loading.value = true
    try {
      const response = await batataApi.getServerState()
      const state = response.data
      if (state) {
        version.value = state.version || ''
        authEnabled.value = state.auth_enabled !== 'false'
        authSystemType.value = state.auth_system_type || ''
        consoleUiEnabled.value = state.console_ui_enabled !== 'false'
        loginPageEnabled.value = state.login_page_enabled !== 'false'
        authAdminRequest.value = state.auth_admin_request === 'true'
        functionMode.value = state.function_mode || ''
        // Batata server does not emit ai_enabled / copilot_enabled; default to enabled.
        aiEnabled.value = state.ai_enabled === undefined ? true : state.ai_enabled === 'true'
        copilotEnabled.value =
          state.copilot_enabled === undefined ? true : state.copilot_enabled === 'true'
      }
      loaded.value = true
    } catch (err) {
      logger.error('Failed to fetch server state:', err)
      loaded.value = true
    } finally {
      loading.value = false
    }
  }

  return {
    version,
    authEnabled,
    authSystemType,
    consoleUiEnabled,
    loginPageEnabled,
    authAdminRequest,
    functionMode,
    functionModes,
    singleMode,
    aiEnabled,
    copilotEnabled,
    configAvailable,
    namingAvailable,
    aiAvailable,
    pluginAvailable,
    loaded,
    loading,
    fetchServerState,
    getDefaultRoute,
  }
})
