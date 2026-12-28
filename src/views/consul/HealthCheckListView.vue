<template>
  <div class="space-y-3">
    <!-- Page Header -->
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-base font-semibold text-text-primary">{{ t('healthChecks') }}</h1>
        <p class="text-xs text-text-secondary mt-0.5">{{ t('healthChecksDesc') }}</p>
      </div>
      <button @click="handleRefresh" class="btn btn-secondary btn-sm" :disabled="loading">
        <RefreshCw class="w-3.5 h-3.5" :class="{ 'animate-spin': loading }" />
        {{ t('refresh') }}
      </button>
    </div>

    <!-- Search & Filter -->
    <div class="card">
      <div class="p-3 space-y-2">
        <div class="relative">
          <Search class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-tertiary" />
          <input
            v-model="searchQuery"
            type="text"
            class="input pl-10"
            :placeholder="t('searchHealthChecks')"
          />
        </div>
        <div class="flex items-center gap-1">
          <button
            v-for="tab in filterTabs"
            :key="tab.value"
            @click="activeFilter = tab.value"
            class="px-4 py-2 text-sm font-bold rounded-xl transition-colors"
            :class="
              activeFilter === tab.value
                ? 'bg-fuchsia-600 text-white shadow-md'
                : 'text-text-secondary hover:bg-bg-secondary hover:text-text-primary'
            "
          >
            {{ tab.label }}
            <span
              v-if="tab.count !== undefined"
              class="ml-1.5 px-1.5 py-0.5 text-xs rounded-md"
              :class="
                activeFilter === tab.value
                  ? 'bg-white/20 text-white'
                  : 'bg-bg-tertiary text-text-tertiary'
              "
            >
              {{ tab.count }}
            </span>
          </button>
        </div>
      </div>
    </div>

    <!-- Health Checks Table -->
    <div class="card">
      <div class="overflow-x-auto">
        <table class="table">
          <thead>
            <tr>
              <th>{{ t('checkId') }}</th>
              <th>{{ t('node') }}</th>
              <th>{{ t('service') }}</th>
              <th>{{ t('status') }}</th>
              <th>{{ t('output') }}</th>
              <th>{{ t('checkType') }}</th>
              <th class="w-32">{{ t('actions') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="loading">
              <td colspan="7" class="text-center py-6">
                <Loader2 class="w-5 h-5 animate-spin mx-auto text-fuchsia-600" />
              </td>
            </tr>
            <tr v-else-if="filteredChecks.length === 0">
              <td colspan="7" class="text-center py-6 text-text-secondary">
                {{ t('noHealthChecks') }}
              </td>
            </tr>
            <tr
              v-for="check in filteredChecks"
              :key="`${check.Node}-${check.CheckID}`"
              class="hover:bg-bg-secondary"
            >
              <td class="font-medium text-text-primary text-xs">
                {{ check.CheckID }}
              </td>
              <td>
                <router-link
                  :to="{ name: 'consul-node-detail', params: { name: check.Node } }"
                  class="text-fuchsia-600 hover:text-fuchsia-700 hover:underline font-medium dark:text-fuchsia-400 dark:hover:text-fuchsia-300"
                >
                  {{ check.Node }}
                </router-link>
              </td>
              <td>
                <template v-if="check.ServiceName">
                  <router-link
                    :to="{
                      name: 'consul-service-detail',
                      params: { name: check.ServiceName },
                    }"
                    class="text-fuchsia-600 hover:text-fuchsia-700 hover:underline font-medium dark:text-fuchsia-400 dark:hover:text-fuchsia-300"
                  >
                    {{ check.ServiceName }}
                  </router-link>
                </template>
                <span v-else class="text-text-tertiary">-</span>
              </td>
              <td>
                <span :class="statusBadgeClass(check.Status)" class="badge">
                  {{ statusLabel(check.Status) }}
                </span>
              </td>
              <td>
                <span
                  class="text-xs text-text-secondary max-w-xs block"
                  :class="{ truncate: !expandedOutputs.has(`${check.Node}-${check.CheckID}`) }"
                >
                  {{ check.Output || '-' }}
                </span>
                <button
                  v-if="check.Output && check.Output.length > 60"
                  @click="toggleOutput(`${check.Node}-${check.CheckID}`)"
                  class="text-xs text-fuchsia-600 hover:text-fuchsia-700 dark:text-fuchsia-400 mt-0.5"
                >
                  {{
                    expandedOutputs.has(`${check.Node}-${check.CheckID}`)
                      ? t('close')
                      : t('viewDetails')
                  }}
                </button>
              </td>
              <td class="text-text-secondary text-xs">{{ check.Type || '-' }}</td>
              <td>
                <button
                  @click="showCheckDetail(check)"
                  class="btn btn-ghost btn-sm"
                  :title="t('viewDetails')"
                >
                  <Eye class="w-3.5 h-3.5" />
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Footer -->
      <div class="flex items-center justify-between p-4 border-t border-border">
        <div class="text-sm text-text-secondary">
          {{ t('total') }}: {{ filteredChecks.length }} {{ t('items') }}
        </div>
      </div>
    </div>

    <!-- Check Detail Modal -->
    <ConfirmModal
      v-model="showDetailModal"
      :title="t('details')"
      :confirm-text="t('close')"
      @confirm="showDetailModal = false"
    >
      <div v-if="detailCheck" class="space-y-4">
        <div>
          <label class="block text-xs font-bold uppercase tracking-wider text-text-tertiary mb-1">
            {{ t('checkId') }}
          </label>
          <p class="text-sm text-text-primary font-mono">{{ detailCheck.CheckID }}</p>
        </div>
        <div>
          <label class="block text-xs font-bold uppercase tracking-wider text-text-tertiary mb-1">
            {{ t('node') }}
          </label>
          <p class="text-sm text-text-primary">{{ detailCheck.Node }}</p>
        </div>
        <div>
          <label class="block text-xs font-bold uppercase tracking-wider text-text-tertiary mb-1">
            {{ t('service') }}
          </label>
          <p class="text-sm text-text-primary">{{ detailCheck.ServiceName || '-' }}</p>
        </div>
        <div>
          <label class="block text-xs font-bold uppercase tracking-wider text-text-tertiary mb-1">
            {{ t('status') }}
          </label>
          <span :class="statusBadgeClass(detailCheck.Status)" class="badge">
            {{ statusLabel(detailCheck.Status) }}
          </span>
        </div>
        <div>
          <label class="block text-xs font-bold uppercase tracking-wider text-text-tertiary mb-1">
            {{ t('checkType') }}
          </label>
          <p class="text-sm text-text-primary">{{ detailCheck.Type || '-' }}</p>
        </div>
        <div>
          <label class="block text-xs font-bold uppercase tracking-wider text-text-tertiary mb-1">
            {{ t('output') }}
          </label>
          <pre
            class="text-xs text-text-secondary bg-bg-secondary rounded-xl p-3 whitespace-pre-wrap break-words max-h-48 overflow-auto"
            >{{ detailCheck.Output || '-' }}</pre>
        </div>
        <div v-if="detailCheck.Notes">
          <label class="block text-xs font-bold uppercase tracking-wider text-text-tertiary mb-1">
            Notes
          </label>
          <p class="text-sm text-text-secondary">{{ detailCheck.Notes }}</p>
        </div>
      </div>
    </ConfirmModal>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { RefreshCw, Eye, Loader2, Search } from '@lucide/vue'
import { useI18n } from '@/i18n'
import { useConsulStore } from '@/stores/consul'
import { useConsulCatalogStore } from '@/stores/consul-catalog'
import { useConsulLiveList } from '@/composables/useConsulLiveList'
import { toast } from '@/utils/error'
import { logger } from '@/utils/logger'
import ConfirmModal from '@/components/common/ConfirmModal.vue'
import type { ConsulHealthCheck, ConsulHealthStatus } from '@/types/consul'

const { t } = useI18n()
const consulStore = useConsulStore()

// State
const loading = ref(false)
const activeFilter = ref<string>('any')
const searchQuery = ref('')
const expandedOutputs = ref<Set<string>>(new Set())
const showDetailModal = ref(false)
const detailCheck = ref<ConsulHealthCheck | null>(null)

// Filter tabs
const filterTabs = computed(() => [
  { label: t('consulFilterAll'), value: 'any', count: allChecks.value.length },
  { label: t('consulFilterPassing'), value: 'passing', count: countByStatus('passing') },
  { label: t('consulFilterWarning'), value: 'warning', count: countByStatus('warning') },
  { label: t('consulFilterCritical'), value: 'critical', count: countByStatus('critical') },
])

// All checks fetched
const allChecks = ref<ConsulHealthCheck[]>([])

// Computed
const filteredChecks = computed(() => {
  let checks = allChecks.value
  if (activeFilter.value !== 'any') {
    checks = checks.filter((check) => check.Status === activeFilter.value)
  }
  if (searchQuery.value) {
    const q = searchQuery.value.toLowerCase()
    checks = checks.filter(
      (c) =>
        c.CheckID.toLowerCase().includes(q) ||
        c.Node.toLowerCase().includes(q) ||
        c.ServiceName.toLowerCase().includes(q) ||
        (c.Output || '').toLowerCase().includes(q),
    )
  }
  return checks
})

// Methods
const countByStatus = (status: string): number => {
  return allChecks.value.filter((check) => check.Status === status).length
}

const statusBadgeClass = (status: ConsulHealthStatus) => {
  switch (status) {
    case 'passing':
      return 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400'
    case 'warning':
      return 'bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400'
    case 'critical':
      return 'bg-red-50 text-red-700 dark:bg-red-950/30 dark:text-red-400'
    case 'maintenance':
      return 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400'
    default:
      return 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400'
  }
}

const statusLabel = (status: ConsulHealthStatus): string => {
  switch (status) {
    case 'passing':
      return t('passing')
    case 'warning':
      return t('warning')
    case 'critical':
      return t('critical')
    case 'maintenance':
      return t('maintenance')
    default:
      return status
  }
}

const toggleOutput = (key: string) => {
  if (expandedOutputs.value.has(key)) {
    expandedOutputs.value.delete(key)
  } else {
    expandedOutputs.value.add(key)
  }
}

const showCheckDetail = (check: ConsulHealthCheck) => {
  detailCheck.value = check
  showDetailModal.value = true
}

const fetchHealthChecks = async () => {
  loading.value = true
  try {
    // Always fetch all states so we can show counts per tab
    const result = await consulStore.fetchHealthChecks('any')
    allChecks.value = result || []
  } catch (err) {
    logger.error('Failed to fetch health checks:', err)
    toast.apiError(err)
  } finally {
    loading.value = false
  }
}

const handleRefresh = () => {
  fetchHealthChecks()
}

const catalogStore = useConsulCatalogStore()
const liveList = useConsulLiveList({
  indexKey: 'health-checks',
  queryFn: (params, signal) => catalogStore.fetchHealthChecks('any', undefined, params, signal),
  onPlainFetch: fetchHealthChecks,
  onData: (data) => {
    allChecks.value = data || []
  },
})

// Lifecycle
onMounted(() => {
  liveList.initialize()
})
</script>
