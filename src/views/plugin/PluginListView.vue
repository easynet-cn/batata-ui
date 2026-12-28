<template>
  <div class="space-y-3">
    <!-- Page Header -->
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-base font-semibold text-text-primary">{{ t('plugins') }}</h1>
        <p class="text-xs text-text-secondary mt-0.5">{{ t('pluginsDesc') }}</p>
      </div>
      <button @click="handleRefresh" class="btn btn-secondary btn-sm">
        <RotateCcw class="w-3.5 h-3.5" :class="{ 'animate-spin': loading }" />
        {{ t('refresh') }}
      </button>
    </div>

    <!-- Stats Cards -->
    <div class="grid grid-cols-1 md:grid-cols-4 gap-3">
      <div class="card p-4">
        <div class="flex items-center gap-3">
          <div
            class="w-10 h-10 rounded-lg bg-blue-50 dark:bg-blue-950/30 flex items-center justify-center"
          >
            <Puzzle class="w-5 h-5 text-blue-600 dark:text-blue-400" />
          </div>
          <div>
            <p class="text-xs text-text-tertiary">{{ t('totalPlugins') }}</p>
            <p class="text-lg font-semibold text-text-primary">{{ plugins.length }}</p>
          </div>
        </div>
      </div>
      <div class="card p-4">
        <div class="flex items-center gap-3">
          <div
            class="w-10 h-10 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 flex items-center justify-center"
          >
            <CheckCircle class="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div>
            <p class="text-xs text-text-tertiary">{{ t('enabledPlugins') }}</p>
            <p class="text-lg font-semibold text-emerald-600">{{ enabledCount }}</p>
          </div>
        </div>
      </div>
      <div class="card p-4">
        <div class="flex items-center gap-3">
          <div
            class="w-10 h-10 rounded-lg bg-gray-50 dark:bg-gray-800 flex items-center justify-center"
          >
            <Circle class="w-5 h-5 text-gray-400 dark:text-gray-500" />
          </div>
          <div>
            <p class="text-xs text-text-tertiary">{{ t('disabledPlugins') }}</p>
            <p class="text-lg font-semibold text-text-secondary">{{ disabledCount }}</p>
          </div>
        </div>
      </div>
      <div class="card p-4">
        <div class="flex items-center gap-3">
          <div
            class="w-10 h-10 rounded-lg bg-amber-50 dark:bg-amber-950/30 flex items-center justify-center"
          >
            <AlertTriangle class="w-5 h-5 text-amber-600 dark:text-amber-400" />
          </div>
          <div>
            <p class="text-xs text-text-tertiary">{{ t('errorPlugins') }}</p>
            <p class="text-lg font-semibold text-amber-600">{{ errorCount }}</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Search Bar -->
    <div class="card">
      <div class="p-3">
        <div class="flex items-center gap-3">
          <div class="flex-1">
            <input
              v-model="searchKeyword"
              type="text"
              class="input"
              :placeholder="t('searchPlugin')"
              @keyup.enter="handleSearch"
            />
          </div>
          <select v-model="filterType" class="input w-40">
            <option value="">{{ t('allTypes') }}</option>
            <option value="config">{{ t('pluginTypeConfig') }}</option>
            <option value="auth">{{ t('pluginTypeAuth') }}</option>
            <option value="naming">{{ t('pluginTypeNaming') }}</option>
            <option value="datasource">{{ t('pluginTypeDatasource') }}</option>
            <option value="other">{{ t('pluginTypeOther') }}</option>
          </select>
          <select v-model="filterStatus" class="input w-32">
            <option value="">{{ t('allStatus') }}</option>
            <option value="enabled">{{ t('enabled') }}</option>
            <option value="disabled">{{ t('disabled') }}</option>
            <option value="error">{{ t('error') }}</option>
          </select>
          <button @click="handleSearch" class="btn btn-primary">
            <Search class="w-3.5 h-3.5" />
            {{ t('search') }}
          </button>
        </div>
      </div>
    </div>

    <!-- Plugin List -->
    <div class="card">
      <div class="overflow-x-auto">
        <table class="table">
          <thead>
            <tr>
              <th>{{ t('pluginName') }}</th>
              <th>{{ t('pluginType') }}</th>
              <th>{{ t('version') }}</th>
              <th>{{ t('status') }}</th>
              <th>{{ t('description') }}</th>
              <th class="w-36">{{ t('actions') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="loading">
              <td colspan="6" class="text-center py-6">
                <Loader2 class="w-5 h-5 animate-spin mx-auto text-primary" />
              </td>
            </tr>
            <tr v-else-if="filteredPlugins.length === 0">
              <td colspan="6" class="text-center py-6 text-text-secondary">
                {{ t('noData') }}
              </td>
            </tr>
            <tr v-for="plugin in filteredPlugins" :key="plugin.name" class="hover:bg-bg-secondary">
              <td>
                <div class="flex items-center gap-2">
                  <div
                    class="w-8 h-8 rounded-lg flex items-center justify-center"
                    :class="getPluginIconClass(plugin.type)"
                  >
                    <component :is="getPluginIcon(plugin.type)" class="w-4 h-4" />
                  </div>
                  <div>
                    <p class="font-medium text-text-primary">{{ plugin.name }}</p>
                    <p class="text-xs text-text-tertiary">{{ plugin.author || 'Batata Team' }}</p>
                  </div>
                </div>
              </td>
              <td>
                <span class="badge" :class="getTypeClass(plugin.type)">
                  {{ getPluginTypeLabel(plugin.type) }}
                </span>
              </td>
              <td class="font-mono text-sm text-text-secondary">{{ plugin.version }}</td>
              <td>
                <span :class="getStatusClass(plugin.status)">
                  {{ t(plugin.status) }}
                </span>
              </td>
              <td class="text-text-secondary text-sm max-w-xs truncate">
                {{ plugin.description || '-' }}
              </td>
              <td>
                <div class="flex items-center gap-1">
                  <button
                    @click="viewPluginDetail(plugin)"
                    class="btn btn-ghost btn-sm"
                    :title="t('pluginDetail')"
                  >
                    <Eye class="w-3.5 h-3.5" />
                    {{ t('configure') }}
                  </button>
                  <button
                    @click="togglePlugin(plugin, plugin.status === 'enabled', !plugin.localOnly)"
                    class="btn btn-ghost btn-sm"
                    :class="plugin.localOnly ? 'text-amber-600' : ''"
                    :title="t('pluginLocalOnlyToggle')"
                  >
                    <HardDrive class="w-3.5 h-3.5" />
                  </button>
                  <button
                    v-if="plugin.status === 'disabled'"
                    @click="togglePlugin(plugin, true)"
                    class="btn btn-ghost btn-sm text-emerald-600"
                    :title="t('enable')"
                  >
                    <Power class="w-3.5 h-3.5" />
                  </button>
                  <button
                    v-else-if="plugin.status === 'enabled'"
                    @click="togglePlugin(plugin, false)"
                    class="btn btn-ghost btn-sm text-gray-500 dark:text-gray-400"
                    :title="t('disable')"
                  >
                    <PowerOff class="w-3.5 h-3.5" />
                  </button>
                  <button
                    v-if="plugin.configurable"
                    @click="configurePlugin(plugin)"
                    class="btn btn-ghost btn-sm"
                    :title="t('configure')"
                  >
                    <Settings class="w-3.5 h-3.5" />
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Schema-driven Plugin Detail / Config Dialog -->
    <PluginDetailDialog
      v-model="showDetailModal"
      :plugin="selectedPlugin"
      @updated="fetchPlugins"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import {
  Search,
  RotateCcw,
  Loader2,
  Eye,
  Power,
  PowerOff,
  Settings,
  Puzzle,
  CheckCircle,
  Circle,
  AlertTriangle,
  Database,
  Shield,
  FileText,
  Server,
  Box,
  HardDrive,
} from '@lucide/vue'
import { useI18n } from '@/i18n'
import batataApi from '@/api/batata'
import { toast } from '@/utils/error'
import { logger } from '@/utils/logger'
import PluginDetailDialog from '@/components/plugin/PluginDetailDialog.vue'
import type { PluginInfo, PluginBackendInfo, PluginType, Namespace } from '@/types'

defineProps<{
  namespace: Namespace
}>()

const { t } = useI18n()

// State
const loading = ref(false)
const plugins = ref<PluginInfo[]>([])
const searchKeyword = ref('')
const filterType = ref('')
const filterStatus = ref('')

// Modals
const showDetailModal = ref(false)
const selectedPlugin = ref<PluginInfo | null>(null)

// Computed
const filteredPlugins = computed(() => {
  return plugins.value.filter((plugin) => {
    const matchesSearch =
      !searchKeyword.value ||
      plugin.name.toLowerCase().includes(searchKeyword.value.toLowerCase()) ||
      plugin.description?.toLowerCase().includes(searchKeyword.value.toLowerCase())
    const matchesType = !filterType.value || plugin.type === filterType.value
    const matchesStatus = !filterStatus.value || plugin.status === filterStatus.value
    return matchesSearch && matchesType && matchesStatus
  })
})

const enabledCount = computed(() => plugins.value.filter((p) => p.status === 'enabled').length)
const disabledCount = computed(() => plugins.value.filter((p) => p.status === 'disabled').length)
const errorCount = computed(() => plugins.value.filter((p) => p.status === 'error').length)

// Map backend plugin type to frontend PluginType enum
const normalizePluginType = (backendType: string): PluginType => {
  const map: Record<string, PluginType> = {
    auth: 'auth',
    'config-encryption': 'config',
    config: 'config',
    naming: 'naming',
    datasource: 'datasource',
  }
  return map[backendType] || 'other'
}

const mapBackendPlugin = (p: PluginBackendInfo): PluginInfo => ({
  name: p.pluginName,
  type: normalizePluginType(p.pluginType),
  version: p.version,
  status: p.enabled ? 'enabled' : 'disabled',
  description: p.description,
  configurable: p.configurable ?? (p.pluginType === 'auth' || p.pluginType === 'config-encryption'),
  critical: p.critical ?? p.typeCritical,
  executionMode: p.executionMode,
  localOnly: false,
  metadata: { pluginType: p.pluginType },
})

// Methods
const fetchPlugins = async () => {
  loading.value = true
  try {
    const response = await batataApi.getPluginList()
    const list = response.data.data || []
    plugins.value = list.map(mapBackendPlugin)
  } catch (error) {
    logger.error('Failed to fetch plugins:', error)
    toast.apiError(error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  // Filtering is done in computed, just trigger reactivity
}

const handleRefresh = () => {
  fetchPlugins()
}

const viewPluginDetail = (plugin: PluginInfo) => {
  selectedPlugin.value = plugin
  showDetailModal.value = true
}

const togglePlugin = async (plugin: PluginInfo, enable: boolean, localOnly = false) => {
  const backendType = plugin.metadata?.pluginType || plugin.type
  try {
    await batataApi.updatePluginStatus(backendType, plugin.name, enable, localOnly)
    plugin.status = enable ? 'enabled' : 'disabled'
    plugin.localOnly = localOnly
    toast.success(
      localOnly ? t('pluginLocalConfigUpdated') : enable ? t('pluginEnabled') : t('pluginDisabled'),
    )
  } catch (error) {
    logger.error('Failed to toggle plugin:', error)
    toast.apiError(error)
  }
}

const configurePlugin = (plugin: PluginInfo) => {
  selectedPlugin.value = plugin
  showDetailModal.value = true
}

const getPluginTypeLabel = (type: string) => {
  const labels: Record<string, string> = {
    config: t('pluginTypeConfig'),
    auth: t('pluginTypeAuth'),
    naming: t('pluginTypeNaming'),
    datasource: t('pluginTypeDatasource'),
    other: t('pluginTypeOther'),
  }
  return labels[type] || type
}

const getPluginIcon = (type: string) => {
  const icons: Record<string, typeof Puzzle> = {
    config: FileText,
    auth: Shield,
    naming: Server,
    datasource: Database,
    other: Box,
  }
  return icons[type] || Puzzle
}

const getPluginIconClass = (type: string) => {
  const classes: Record<string, string> = {
    config: 'bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400',
    auth: 'bg-purple-50 dark:bg-purple-950/30 text-purple-600 dark:text-purple-400',
    naming: 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400',
    datasource: 'bg-amber-50 dark:bg-amber-950/30 text-amber-600 dark:text-amber-400',
    other: 'bg-gray-50 dark:bg-gray-800 text-gray-600 dark:text-gray-400',
  }
  return classes[type] || 'bg-gray-50 dark:bg-gray-800 text-gray-600 dark:text-gray-400'
}

const getTypeClass = (type: string) => {
  const classes: Record<string, string> = {
    config: 'badge-info',
    auth: 'badge-purple',
    naming: 'badge-success',
    datasource: 'badge-warning',
    other: 'badge-secondary',
  }
  return classes[type] || 'badge-secondary'
}

const getStatusClass = (status: string) => {
  const classes: Record<string, string> = {
    enabled: 'badge badge-success',
    disabled: 'badge badge-secondary',
    error: 'badge badge-danger',
  }
  return classes[status] || 'badge'
}

// Lifecycle
onMounted(() => {
  fetchPlugins()
})
</script>
