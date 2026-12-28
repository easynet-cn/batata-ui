<template>
  <div class="space-y-3">
    <!-- Page Header -->
    <div>
      <h1 class="text-base font-semibold text-text-primary">{{ t('settings') }}</h1>
      <p class="text-xs text-text-secondary mt-0.5">{{ t('settingsDesc') }}</p>
    </div>

    <!-- Settings Sections -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <!-- Left Column - Settings List -->
      <div class="lg:col-span-2 space-y-3">
        <!-- Consul Access Token (upstream settings.hbs) -->
        <div v-if="isConsul" class="card">
          <div class="p-4 border-b border-border">
            <h3 class="text-sm font-medium text-text-primary flex items-center gap-2">
              <KeyRound class="w-5 h-5 text-fuchsia-500" />
              {{ t('consulYourAccessToken') }}
            </h3>
          </div>
          <div class="p-4 space-y-3">
            <p class="text-xs text-text-secondary">{{ t('consulLocalStorageDesc') }}</p>
            <div v-if="tokenError" class="text-xs text-status-error">
              {{ t('consulTokenLoadError') }}: {{ tokenError }}
            </div>
            <div v-else-if="!currentToken" class="text-xs text-text-secondary">
              {{ t('consulNoToken') }}
            </div>
            <template v-else>
              <div class="flex items-center justify-between gap-3">
                <span class="text-xs text-text-secondary shrink-0">{{ t('accessorId') }}</span>
                <div class="flex items-center gap-1.5 min-w-0">
                  <code class="font-mono text-xs text-text-primary truncate max-w-md">{{
                    currentToken.AccessorID || '-'
                  }}</code>
                  <button
                    class="btn btn-ghost btn-sm p-1"
                    :title="t('copy')"
                    @click="copyToClipboard(currentToken.AccessorID)"
                  >
                    <Copy class="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <div class="flex items-center justify-between gap-3">
                <span class="text-xs text-text-secondary shrink-0">{{ t('secretId') }}</span>
                <div class="flex items-center gap-1.5 min-w-0">
                  <code class="font-mono text-xs text-text-primary truncate max-w-md">{{
                    showSecret ? secretValue : '••••••••••••••••'
                  }}</code>
                  <button
                    class="btn btn-ghost btn-sm p-1"
                    :title="showSecret ? t('consulHideSecretId') : t('consulShowSecretId')"
                    @click="showSecret = !showSecret"
                  >
                    <Eye v-if="showSecret" class="w-3.5 h-3.5" />
                    <EyeOff v-else class="w-3.5 h-3.5" />
                  </button>
                  <button
                    class="btn btn-ghost btn-sm p-1"
                    :title="t('copySecretId')"
                    @click="copyToClipboard(secretValue)"
                  >
                    <ClipboardCopy class="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </template>
          </div>
        </div>

        <!-- Appearance -->
        <div class="card">
          <div class="p-4 border-b border-border">
            <h3 class="text-sm font-medium text-text-primary flex items-center gap-2">
              <Palette class="w-5 h-5 text-primary" />
              {{ t('appearance') }}
            </h3>
          </div>
          <div class="p-4 space-y-3">
            <div class="flex items-center justify-between">
              <div>
                <p class="font-medium text-text-primary">{{ t('theme') }}</p>
                <p class="text-sm text-text-secondary">{{ t('themeDesc') }}</p>
              </div>
              <select v-model="theme" class="input w-40">
                <option value="light">{{ t('light') }}</option>
                <option value="dark">{{ t('dark') }}</option>
                <option value="system">{{ t('system') }}</option>
              </select>
            </div>

            <div class="flex items-center justify-between">
              <div>
                <p class="font-medium text-text-primary">{{ t('language') }}</p>
                <p class="text-sm text-text-secondary">{{ t('languageDesc') }}</p>
              </div>
              <select v-model="language" class="input w-40">
                <option value="zh-CN">简体中文</option>
                <option value="en-US">English</option>
              </select>
            </div>

            <div class="flex items-center justify-between">
              <div>
                <p class="font-medium text-text-primary">{{ t('namespaceDisplayMode') }}</p>
                <p class="text-sm text-text-secondary">{{ t('namespaceDisplayModeDesc') }}</p>
              </div>
              <select v-model="namespaceDisplayMode" class="input w-40">
                <option value="name">{{ t('nsDisplayName') }}</option>
                <option value="id">{{ t('nsDisplayId') }}</option>
                <option value="both">{{ t('nsDisplayBoth') }}</option>
              </select>
            </div>

            <div class="flex items-center justify-between">
              <div>
                <p class="font-medium text-text-primary">{{ t('sidebarCollapsed') }}</p>
                <p class="text-sm text-text-secondary">{{ t('sidebarCollapsedDesc') }}</p>
              </div>
              <label class="relative inline-flex items-center cursor-pointer">
                <input v-model="sidebarCollapsed" type="checkbox" class="sr-only peer" />
                <div
                  class="w-11 h-6 bg-bg-tertiary peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-primary rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 dark:after:border-gray-600 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"
                ></div>
              </label>
            </div>
          </div>
        </div>

        <!-- Editor Settings -->
        <div class="card">
          <div class="p-4 border-b border-border">
            <h3 class="text-sm font-medium text-text-primary flex items-center gap-2">
              <Code class="w-5 h-5 text-primary" />
              {{ t('editorSettings') }}
            </h3>
          </div>
          <div class="p-4 space-y-3">
            <div class="flex items-center justify-between">
              <div>
                <p class="font-medium text-text-primary">{{ t('editorFontSize') }}</p>
                <p class="text-sm text-text-secondary">{{ t('editorFontSizeDesc') }}</p>
              </div>
              <select v-model="editorFontSize" class="input w-40">
                <option :value="12">12px</option>
                <option :value="14">14px</option>
                <option :value="16">16px</option>
                <option :value="18">18px</option>
              </select>
            </div>

            <div class="flex items-center justify-between">
              <div>
                <p class="font-medium text-text-primary">{{ t('tabSize') }}</p>
                <p class="text-sm text-text-secondary">{{ t('tabSizeDesc') }}</p>
              </div>
              <select v-model="tabSize" class="input w-40">
                <option :value="2">2 {{ t('spaces') }}</option>
                <option :value="4">4 {{ t('spaces') }}</option>
              </select>
            </div>

            <div class="flex items-center justify-between">
              <div>
                <p class="font-medium text-text-primary">{{ t('wordWrap') }}</p>
                <p class="text-sm text-text-secondary">{{ t('wordWrapDesc') }}</p>
              </div>
              <label class="relative inline-flex items-center cursor-pointer">
                <input v-model="wordWrap" type="checkbox" class="sr-only peer" />
                <div
                  class="w-11 h-6 bg-bg-tertiary peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-primary rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 dark:after:border-gray-600 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"
                ></div>
              </label>
            </div>

            <div class="flex items-center justify-between">
              <div>
                <p class="font-medium text-text-primary">{{ t('showLineNumbers') }}</p>
                <p class="text-sm text-text-secondary">{{ t('showLineNumbersDesc') }}</p>
              </div>
              <label class="relative inline-flex items-center cursor-pointer">
                <input v-model="showLineNumbers" type="checkbox" class="sr-only peer" />
                <div
                  class="w-11 h-6 bg-bg-tertiary peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-primary rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 dark:after:border-gray-600 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"
                ></div>
              </label>
            </div>
          </div>
        </div>

        <!-- Notifications -->
        <div class="card">
          <div class="p-4 border-b border-border">
            <h3 class="text-sm font-medium text-text-primary flex items-center gap-2">
              <Bell class="w-5 h-5 text-primary" />
              {{ t('notifications') }}
            </h3>
          </div>
          <div class="p-4 space-y-3">
            <div class="flex items-center justify-between">
              <div>
                <p class="font-medium text-text-primary">{{ t('enableNotifications') }}</p>
                <p class="text-sm text-text-secondary">{{ t('enableNotificationsDesc') }}</p>
              </div>
              <label class="relative inline-flex items-center cursor-pointer">
                <input v-model="enableNotifications" type="checkbox" class="sr-only peer" />
                <div
                  class="w-11 h-6 bg-bg-tertiary peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-primary rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 dark:after:border-gray-600 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"
                ></div>
              </label>
            </div>

            <div class="flex items-center justify-between">
              <div>
                <p class="font-medium text-text-primary">{{ t('autoRefresh') }}</p>
                <p class="text-sm text-text-secondary">{{ t('autoRefreshDesc') }}</p>
              </div>
              <select v-model="autoRefreshInterval" class="input w-40">
                <option :value="0">{{ t('disabled') }}</option>
                <option :value="5000">5 {{ t('seconds') }}</option>
                <option :value="10000">10 {{ t('seconds') }}</option>
                <option :value="30000">30 {{ t('seconds') }}</option>
                <option :value="60000">60 {{ t('seconds') }}</option>
              </select>
            </div>

            <div class="flex items-center justify-between">
              <div>
                <p class="font-medium text-text-primary">{{ t('consulBlockingQueries') }}</p>
                <p class="text-sm text-text-secondary">{{ t('consulBlockingQueriesDesc') }}</p>
              </div>
              <label class="relative inline-flex items-center cursor-pointer">
                <input v-model="blockingQueriesEnabled" type="checkbox" class="sr-only peer" />
                <div
                  class="w-11 h-6 bg-bg-tertiary peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-primary rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 dark:after:border-gray-600 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"
                ></div>
              </label>
            </div>
          </div>
        </div>
      </div>

      <!-- Right Column - Server Info -->
      <div class="space-y-3">
        <!-- Server Status -->
        <div class="card">
          <div class="p-4 border-b border-border">
            <h3 class="text-sm font-medium text-text-primary flex items-center gap-2">
              <Server class="w-5 h-5 text-primary" />
              {{ t('serverInfo') }}
            </h3>
          </div>
          <div class="p-4 space-y-3">
            <div v-if="loadingServer" class="text-center py-4">
              <Loader2 class="w-5 h-5 animate-spin mx-auto text-primary" />
            </div>
            <template v-else>
              <div class="flex justify-between">
                <span class="text-text-secondary">{{ t('nacosVersion') }}</span>
                <span class="font-mono text-text-primary">{{
                  serverInfo.nacosVersion || '-'
                }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-text-secondary">{{ t('consulVersion') }}</span>
                <span class="font-mono text-text-primary">{{
                  serverInfo.consulVersion || '-'
                }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-text-secondary">{{ t('batataVersion') }}</span>
                <span class="font-mono text-text-primary">{{
                  serverInfo.batataVersion || '-'
                }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-text-secondary">{{ t('mode') }}</span>
                <span class="badge badge-info">{{ serverInfo.mode || 'standalone' }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-text-secondary">{{ t('status') }}</span>
                <span class="badge badge-success">{{ t('running') }}</span>
              </div>
            </template>
          </div>
        </div>

        <!-- Actions -->
        <div class="card">
          <div class="p-4 space-y-3">
            <button @click="handleSave" class="btn btn-primary w-full" :disabled="saving">
              <Loader2 v-if="saving" class="w-3.5 h-3.5 animate-spin" />
              <Save v-else class="w-3.5 h-3.5" />
              {{ t('saveSettings') }}
            </button>
            <button @click="handleReset" class="btn btn-secondary w-full">
              <RotateCcw class="w-3.5 h-3.5" />
              {{ t('resetToDefault') }}
            </button>
          </div>
        </div>

        <!-- About -->
        <div class="card">
          <div class="p-4 border-b border-border">
            <h3 class="text-sm font-medium text-text-primary flex items-center gap-2">
              <Info class="w-5 h-5 text-primary" />
              {{ t('about') }}
            </h3>
          </div>
          <div class="p-4 space-y-3">
            <div class="flex justify-between">
              <span class="text-text-secondary">{{ t('uiVersion') }}</span>
              <span class="font-mono text-text-primary">1.0.0</span>
            </div>
            <div class="flex justify-between">
              <span class="text-text-secondary">{{ t('license') }}</span>
              <span class="text-text-primary">Apache-2.0</span>
            </div>
            <a
              href="https://github.com/easynet-cn/batata"
              target="_blank"
              class="btn btn-ghost btn-sm w-full justify-start"
            >
              <ExternalLink class="w-3.5 h-3.5" />
              {{ t('viewOnGithub') }}
            </a>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, reactive, onMounted } from 'vue'
import {
  Palette,
  Code,
  Bell,
  Server,
  Save,
  RotateCcw,
  Info,
  ExternalLink,
  Loader2,
  KeyRound,
  Copy,
  ClipboardCopy,
  Eye,
  EyeOff,
} from '@lucide/vue'
import { useI18n } from '@/i18n'
import { useProvider } from '@/composables/useProvider'
import { useConsulACLStore } from '@/stores/consul-acl'
import {
  settings,
  updateSettings,
  resetSettings,
  type AppSettings,
} from '@/composables/useSettings'
import { logger } from '@/utils/logger'
import { toast } from '@/utils/error'
import batataApi from '@/api/batata'
import type { Namespace } from '@/types'

defineProps<{
  namespace: Namespace
}>()

const { t } = useI18n()
const { isConsul } = useProvider()

// Settings are shared with the layout, editor, i18n, notifications and polling
// layers through a single reactive source. Each control writes through
// updateSettings so changes take effect immediately and persist together.
function settingField<K extends keyof AppSettings>(key: K) {
  return computed({
    get: () => settings[key],
    set: (value: AppSettings[K]) => updateSettings({ [key]: value } as Partial<AppSettings>),
  })
}

const theme = settingField('theme')
const language = settingField('language')
const namespaceDisplayMode = settingField('namespaceDisplayMode')
const sidebarCollapsed = settingField('sidebarCollapsed')
const editorFontSize = settingField('editorFontSize')
const tabSize = settingField('tabSize')
const wordWrap = settingField('wordWrap')
const showLineNumbers = settingField('showLineNumbers')
const enableNotifications = settingField('enableNotifications')
const autoRefreshInterval = settingField('autoRefreshInterval')
const blockingQueriesEnabled = settingField('blockingQueriesEnabled')

// State
const saving = ref(false)
const loadingServer = ref(false)

// Consul current token (upstream `settings://consul:token`)
const aclStore = useConsulACLStore()
const currentToken = computed(() => aclStore.currentToken)
const tokenError = computed(() => aclStore.currentTokenError)
const showSecret = ref(false)
const secretValue = computed(() => currentToken.value?.SecretID || '')

const copyToClipboard = async (value: string) => {
  if (!value) return
  try {
    await navigator.clipboard.writeText(value)
    toast.success(t('copiedToClipboard'))
  } catch (err) {
    logger.error('Failed to copy:', err)
    toast.error(t('copyFailed'))
  }
}

const serverInfo = reactive({
  version: '',
  nacosVersion: '',
  consulVersion: '',
  batataVersion: '',
  mode: '',
})

// Methods
const handleSave = async () => {
  saving.value = true
  try {
    updateSettings({ ...settings })
    toast.success(t('settingsSaved'))
  } catch (error) {
    logger.error('Failed to save settings:', error)
  } finally {
    saving.value = false
  }
}

const handleReset = () => {
  resetSettings()
  toast.info(t('settingsReset'))
}

const fetchServerInfo = async () => {
  loadingServer.value = true
  try {
    const response = await batataApi.getServerState()
    const state = response.data
    serverInfo.version = state.version || ''
    serverInfo.nacosVersion = state.nacos_version || ''
    serverInfo.consulVersion = state.consul_version || ''
    serverInfo.batataVersion = state.batata_version || ''
    serverInfo.mode = state.startup_mode || 'standalone'
  } catch (error) {
    logger.error('Failed to fetch server info:', error)
  } finally {
    loadingServer.value = false
  }
}

// Lifecycle
onMounted(() => {
  fetchServerInfo()
  if (isConsul.value) aclStore.fetchCurrentToken()
})
</script>
