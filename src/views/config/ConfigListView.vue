<template>
  <div class="space-y-3">
    <!-- Page Header -->
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-base font-semibold text-text-primary">{{ t('configuration') }}</h1>
        <p class="text-xs text-text-secondary mt-0.5">{{ t('configurationDesc') }}</p>
      </div>
      <div class="flex items-center gap-2">
        <button @click="handleImport" class="btn btn-secondary">
          <Upload class="w-3.5 h-3.5" />
          {{ t('import') }}
        </button>
        <button
          @click="handleBatchDelete"
          class="btn btn-danger"
          :disabled="selectedIds.length === 0"
        >
          <Trash2 class="w-3.5 h-3.5" />
          {{ t('batchDelete') }}
        </button>
        <button
          @click="handleExport"
          class="btn btn-secondary"
          :disabled="selectedIds.length === 0"
        >
          <Download class="w-3.5 h-3.5" />
          {{ t('export') }}
        </button>
        <button @click="handleExportAll" class="btn btn-secondary">
          <Download class="w-3.5 h-3.5" />
          {{ t('exportAll') }}
        </button>
        <button
          @click="handleCloneSelected"
          class="btn btn-secondary"
          :disabled="selectedIds.length === 0"
        >
          <Copy class="w-3.5 h-3.5" />
          {{ t('cloneSelected') }}
        </button>
        <router-link to="/config/new" class="btn btn-primary">
          <Plus class="w-3.5 h-3.5" />
          {{ t('newConfig') }}
        </router-link>
      </div>
    </div>

    <!-- Statistics Cards -->
    <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
      <div class="card p-3">
        <div class="flex items-center gap-2">
          <div
            class="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950/30 flex items-center justify-center"
          >
            <FileText class="w-4 h-4 text-blue-600 dark:text-blue-400" />
          </div>
          <div>
            <p class="text-lg font-bold text-text-primary">{{ total }}</p>
            <p class="text-[10px] text-text-tertiary">{{ t('totalConfigs') }}</p>
          </div>
        </div>
      </div>
      <div class="card p-3">
        <div class="flex items-center gap-2">
          <div
            class="w-8 h-8 rounded-lg bg-amber-50 dark:bg-amber-950/30 flex items-center justify-center"
          >
            <Lock class="w-4 h-4 text-amber-600 dark:text-amber-400" />
          </div>
          <div>
            <p class="text-lg font-bold text-text-primary">{{ encryptedCount }}</p>
            <p class="text-[10px] text-text-tertiary">{{ t('encrypted') }}</p>
          </div>
        </div>
      </div>
      <div class="card p-3">
        <div class="flex items-center gap-2">
          <div
            class="w-8 h-8 rounded-lg bg-purple-50 dark:bg-purple-950/30 flex items-center justify-center"
          >
            <FlaskConical class="w-4 h-4 text-purple-600 dark:text-purple-400" />
          </div>
          <div>
            <p class="text-lg font-bold text-text-primary">{{ betaCount }}</p>
            <p class="text-[10px] text-text-tertiary">{{ t('beta') }}</p>
          </div>
        </div>
      </div>
      <div class="card p-3">
        <div class="flex items-center gap-2">
          <div
            class="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 flex items-center justify-center"
          >
            <Tags class="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div>
            <p class="text-lg font-bold text-text-primary">{{ groupCount }}</p>
            <p class="text-[10px] text-text-tertiary">{{ t('groups') }}</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Search Bar -->
    <div class="card">
      <div class="p-3">
        <div class="grid grid-cols-1 md:grid-cols-4 gap-2">
          <div>
            <label class="block text-xs font-medium text-text-secondary mb-1">{{
              t('dataId')
            }}</label>
            <input
              v-model="searchParams.dataId"
              type="text"
              class="input"
              :placeholder="t('dataId')"
              @keyup.enter="handleSearch"
            />
          </div>
          <div>
            <label class="block text-xs font-medium text-text-secondary mb-1">{{
              t('group')
            }}</label>
            <input
              v-model="searchParams.groupName"
              type="text"
              class="input"
              :placeholder="t('group')"
              @keyup.enter="handleSearch"
            />
          </div>
          <div>
            <label class="block text-xs font-medium text-text-secondary mb-1">{{
              t('appName')
            }}</label>
            <input
              v-model="searchParams.appName"
              type="text"
              class="input"
              :placeholder="t('appName')"
              @keyup.enter="handleSearch"
            />
          </div>
          <div class="flex items-end gap-1.5">
            <button @click="handleSearch" class="btn btn-primary flex-1">
              <Search class="w-3.5 h-3.5" />
              {{ t('search') }}
            </button>
            <button @click="handleReset" class="btn btn-secondary">
              <RotateCcw class="w-3.5 h-3.5" />
            </button>
            <button @click="showAdvanced = !showAdvanced" class="btn btn-ghost">
              <SlidersHorizontal class="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <!-- Advanced Search -->
        <div
          v-if="showAdvanced"
          class="grid grid-cols-1 md:grid-cols-4 gap-2 mt-3 pt-3 border-t border-border"
        >
          <div>
            <label class="block text-xs font-medium text-text-secondary mb-1">{{
              t('tags')
            }}</label>
            <input
              v-model="searchParams.configTags"
              type="text"
              class="input"
              :placeholder="t('tags')"
            />
          </div>
          <div>
            <label class="block text-xs font-medium text-text-secondary mb-1">{{
              t('configType')
            }}</label>
            <select v-model="searchParams.type" class="input">
              <option value="">{{ t('all') }}</option>
              <option value="json">{{ t('configTypeJson') }}</option>
              <option value="yaml">{{ t('configTypeYaml') }}</option>
              <option value="properties">{{ t('configTypeProperties') }}</option>
              <option value="xml">{{ t('configTypeXml') }}</option>
              <option value="text">{{ t('configTypeText') }}</option>
            </select>
          </div>
          <div>
            <label class="block text-xs font-medium text-text-secondary mb-1">{{
              t('searchByContent')
            }}</label>
            <input
              v-model="searchParams.content"
              type="text"
              class="input"
              :placeholder="t('searchByContent')"
              @keyup.enter="handleSearch"
            />
          </div>
          <div class="flex items-center gap-4 md:col-span-3">
            <div class="flex items-center gap-2">
              <label class="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="radio"
                  v-model="searchParams.search"
                  value="blur"
                  class="w-3.5 h-3.5 text-primary"
                />
                <span class="text-xs text-text-primary">{{ t('fuzzySearch') }}</span>
              </label>
              <label class="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="radio"
                  v-model="searchParams.search"
                  value="accurate"
                  class="w-3.5 h-3.5 text-primary"
                />
                <span class="text-xs text-text-primary">{{ t('exactSearch') }}</span>
              </label>
            </div>
            <label
              class="flex items-center gap-1.5 cursor-pointer border-l pl-4 border-gray-200 dark:border-gray-800"
            >
              <input
                type="checkbox"
                v-model="searchParams.showBetaOnly"
                class="w-3.5 h-3.5 text-purple-600 rounded"
              />
              <FlaskConical class="w-3 h-3 text-purple-500 dark:text-purple-400" />
              <span class="text-xs text-text-primary">{{ t('betaOnly') }}</span>
            </label>
          </div>
        </div>
      </div>
    </div>

    <!-- Config List -->
    <div class="card">
      <div class="overflow-x-auto">
        <table class="table">
          <thead>
            <tr>
              <th class="w-8">
                <input
                  type="checkbox"
                  :checked="isAllSelected"
                  @change="toggleSelectAll"
                  class="w-3.5 h-3.5 rounded"
                />
              </th>
              <th>{{ t('dataId') }}</th>
              <th>{{ t('group') }}</th>
              <th>{{ t('appName') }}</th>
              <th>{{ t('configType') }}</th>
              <th>{{ t('modifyTime') }}</th>
              <th class="w-36">{{ t('actions') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="loading">
              <td colspan="7" class="text-center py-6">
                <Loader2 class="w-5 h-5 animate-spin mx-auto text-primary" />
              </td>
            </tr>
            <tr v-else-if="configs.length === 0">
              <td colspan="7" class="text-center py-6 text-text-secondary">
                {{ t('noData') }}
              </td>
            </tr>
            <tr v-for="config in configs" :key="config.id" class="hover:bg-bg-secondary">
              <td>
                <input
                  type="checkbox"
                  :checked="selectedIds.includes(config.id)"
                  @change="toggleSelect(config.id)"
                  class="w-3.5 h-3.5 rounded"
                />
              </td>
              <td>
                <router-link
                  :to="{
                    name: 'config-detail',
                    query: {
                      dataId: config.dataId,
                      groupName: config.groupName,
                      namespaceId: namespace.namespace,
                    },
                  }"
                  class="text-primary hover:underline font-medium"
                >
                  {{ config.dataId }}
                </router-link>
              </td>
              <td>{{ config.groupName }}</td>
              <td>{{ config.appName || '-' }}</td>
              <td>
                <div class="flex items-center gap-1.5 flex-wrap">
                  <span class="badge badge-info">{{ config.type?.toUpperCase() || 'TEXT' }}</span>
                  <span
                    v-if="config.encryptedDataKey"
                    class="inline-flex items-center gap-0.5 px-1.5 py-0.5 bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-300 text-[10px] font-medium rounded"
                    :title="t('encrypted')"
                  >
                    <Lock class="w-2.5 h-2.5" />
                    {{ t('encrypted') }}
                  </span>
                  <span
                    v-if="isBetaConfig(config)"
                    class="inline-flex items-center gap-0.5 px-1.5 py-0.5 bg-purple-50 dark:bg-purple-950/30 text-purple-700 dark:text-purple-300 text-[10px] font-medium rounded"
                    :title="t('betaConfig')"
                  >
                    <FlaskConical class="w-2.5 h-2.5" />
                    {{ t('beta') }}
                  </span>
                </div>
              </td>
              <td class="text-text-secondary">
                {{ formatTime(config.modifyTime) }}
              </td>
              <td>
                <div class="flex items-center gap-0.5">
                  <router-link
                    :to="{
                      name: 'config-detail',
                      query: {
                        dataId: config.dataId,
                        groupName: config.groupName,
                        namespaceId: namespace.namespace,
                      },
                    }"
                    class="btn btn-ghost btn-sm"
                    :title="t('view')"
                  >
                    <Eye class="w-3.5 h-3.5" />
                  </router-link>
                  <router-link
                    :to="{
                      name: 'config-edit',
                      query: {
                        dataId: config.dataId,
                        groupName: config.groupName,
                        namespaceId: namespace.namespace,
                      },
                    }"
                    class="btn btn-ghost btn-sm"
                    :title="t('edit')"
                  >
                    <Pencil class="w-3.5 h-3.5" />
                  </router-link>
                  <router-link
                    :to="{
                      name: 'config-history',
                      query: {
                        dataId: config.dataId,
                        groupName: config.groupName,
                        namespaceId: namespace.namespace,
                      },
                    }"
                    class="btn btn-ghost btn-sm"
                    :title="t('history')"
                  >
                    <History class="w-3.5 h-3.5" />
                  </router-link>
                  <button
                    @click="handleClone(config)"
                    class="btn btn-ghost btn-sm"
                    :title="t('clone')"
                  >
                    <Copy class="w-3.5 h-3.5" />
                  </button>
                  <button
                    @click="handleShowCode(config)"
                    class="btn btn-ghost btn-sm"
                    :title="t('sampleCode')"
                  >
                    <Code class="w-3.5 h-3.5" />
                  </button>
                  <button
                    v-if="isBetaConfig(config)"
                    @click="handlePromote(config)"
                    class="btn btn-ghost btn-sm text-purple-600 dark:text-purple-400"
                    :title="t('promoteToStable')"
                  >
                    <ArrowUpCircle class="w-3.5 h-3.5" />
                  </button>
                  <button
                    @click="handleDelete(config)"
                    class="btn btn-ghost btn-sm text-danger"
                    :title="t('delete')"
                  >
                    <Trash2 class="w-3.5 h-3.5" />
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <AppPagination
        :current-page="currentPage"
        :page-size="pageSize"
        :total="total"
        @change="handlePageChange"
      />
    </div>

    <!-- Delete Confirm Modal -->
    <ConfirmModal
      v-model="showDeleteModal"
      :title="t('confirmDelete')"
      :message="`${t('confirmDeleteConfig')} ${configToDelete?.dataId}?`"
      :confirm-text="t('delete')"
      danger
      @confirm="confirmDelete"
    />

    <!-- Batch Delete Confirm Modal -->
    <ConfirmModal
      v-model="showBatchDeleteModal"
      :title="t('confirmDelete')"
      :message="`${t('confirmBatchDelete')} ${selectedIds.length} ${t('items')}?`"
      :confirm-text="t('delete')"
      danger
      @confirm="confirmBatchDelete"
    />

    <!-- Import Modal -->
    <FormModal
      v-model="showImportModal"
      :title="t('importConfig')"
      :submit-text="t('import')"
      :submit-disabled="!importFile"
      @submit="confirmImport"
    >
      <div class="space-y-3">
        <div>
          <label class="block text-xs font-medium text-text-secondary mb-1">{{
            t('selectFile')
          }}</label>
          <input
            ref="fileInput"
            type="file"
            accept=".zip"
            @change="handleFileChange"
            class="input"
          />
        </div>
        <div>
          <label class="block text-xs font-medium text-text-secondary mb-1">{{
            t('conflictPolicy')
          }}</label>
          <select v-model="importPolicy" class="input">
            <option value="ABORT">{{ t('policyAbort') }}</option>
            <option value="SKIP">{{ t('policySkip') }}</option>
            <option value="OVERWRITE">{{ t('policyOverwrite') }}</option>
          </select>
          <p class="text-[10px] text-text-tertiary mt-1">
            {{
              importPolicy === 'ABORT'
                ? t('policyAbortDesc')
                : importPolicy === 'SKIP'
                  ? t('policySkipDesc')
                  : t('policyOverwriteDesc')
            }}
          </p>
        </div>
      </div>
    </FormModal>

    <!-- Clone Modal -->
    <FormModal
      v-model="showCloneModal"
      :title="t('cloneConfiguration')"
      :submit-text="t('clone')"
      :submit-disabled="cloneItems.length === 0"
      @submit="confirmClone"
    >
      <div class="space-y-3">
        <div
          v-for="(item, idx) in cloneItems"
          :key="idx"
          class="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700"
        >
          <p class="text-[10px] font-bold uppercase tracking-wider text-text-tertiary mb-2">
            {{ t('sourceConfig') }} #{{ idx + 1 }}
          </p>
          <div class="grid grid-cols-2 gap-2">
            <div>
              <label class="block text-xs font-medium text-text-secondary mb-1">{{
                t('dataId')
              }}</label>
              <input v-model="item.dataId" type="text" class="input" />
            </div>
            <div>
              <label class="block text-xs font-medium text-text-secondary mb-1">{{
                t('group')
              }}</label>
              <input v-model="item.group" type="text" class="input" />
            </div>
          </div>
        </div>
        <div>
          <label class="block text-xs font-medium text-text-secondary mb-1">{{
            t('targetNamespace')
          }}</label>
          <select v-model="cloneTargetNs" class="input">
            <option v-for="ns in namespaces" :key="ns.namespace" :value="ns.namespace">
              {{ ns.namespaceShowName }}
            </option>
          </select>
        </div>
        <div>
          <label class="block text-xs font-medium text-text-secondary mb-1">{{
            t('conflictPolicy')
          }}</label>
          <select v-model="clonePolicy" class="input">
            <option value="ABORT">{{ t('policyAbort') }}</option>
            <option value="SKIP">{{ t('policySkip') }}</option>
            <option value="OVERWRITE">{{ t('policyOverwrite') }}</option>
          </select>
          <p class="text-[10px] text-text-tertiary mt-1">
            {{
              clonePolicy === 'ABORT'
                ? t('policyAbortDesc')
                : clonePolicy === 'SKIP'
                  ? t('policySkipDesc')
                  : t('policyOverwriteDesc')
            }}
          </p>
        </div>
      </div>
    </FormModal>

    <!-- Sample Code Dialog -->
    <ShowCodeDialog
      v-model="showCodeDialog"
      :data-id="codeDialogDataId"
      :group-name="codeDialogGroup"
      mode="config"
    />

    <!-- Promote Modal -->
    <ConfirmModal
      v-model="showPromoteModal"
      :title="t('promoteToStable')"
      :confirm-text="t('promote')"
      :loading="promoting"
      @confirm="confirmPromote"
    >
      <div class="space-y-3">
        <div class="flex items-start gap-3 p-3 bg-purple-50 dark:bg-purple-950/30 rounded-lg">
          <FlaskConical class="w-5 h-5 text-purple-600 dark:text-purple-400 shrink-0 mt-0.5" />
          <div>
            <p class="text-xs font-medium text-purple-900 dark:text-purple-100">
              {{ t('promoteConfirmTitle') }}
            </p>
            <p class="text-xs text-purple-700 dark:text-purple-300 mt-1">
              {{ t('promoteConfirmDesc') }}
            </p>
          </div>
        </div>
        <div class="space-y-2">
          <div class="flex items-center justify-between text-xs">
            <span class="text-text-secondary">{{ t('betaConfig') }}:</span>
            <span class="font-medium text-text-primary">{{ configToPromote?.dataId }}</span>
          </div>
          <div class="flex items-center justify-between text-xs">
            <span class="text-text-secondary">{{ t('stableConfig') }}:</span>
            <span class="font-medium text-emerald-600 dark:text-emerald-400">
              {{ configToPromote?.dataId.replace('-beta', '').replace('.beta', '') }}
            </span>
          </div>
        </div>
      </div>
    </ConfirmModal>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, watch } from 'vue'
import {
  Search,
  RotateCcw,
  Plus,
  Eye,
  Pencil,
  History,
  Copy,
  Trash2,
  Loader2,
  Upload,
  Download,
  SlidersHorizontal,
  Lock,
  FlaskConical,
  ArrowUpCircle,
  Code,
  FileText,
  Tags,
} from '@lucide/vue'
import { useI18n } from '@/i18n'
import batataApi from '@/api/batata'
import { logger } from '@/utils/logger'
import { toast } from '@/utils/error'
import { useAutoRefreshTick } from '@/composables/useAutoRefresh'
import ConfirmModal from '@/components/common/ConfirmModal.vue'
import FormModal from '@/components/common/FormModal.vue'
import AppPagination from '@/components/common/AppPagination.vue'
import ShowCodeDialog from '@/components/common/ShowCodeDialog.vue'
import type { ConfigInfo, Namespace } from '@/types'

const props = defineProps<{
  namespace: Namespace
}>()

const { t } = useI18n()

// State
const loading = ref(false)
const configs = ref<ConfigInfo[]>([])
const total = ref(0)
const currentPage = ref(1)
const pageSize = ref(10)
const selectedIds = ref<string[]>([])
const showAdvanced = ref(false)
const namespaces = ref<Namespace[]>([])

// Search params
const searchParams = reactive({
  dataId: '',
  groupName: '',
  appName: '',
  configTags: '',
  type: '',
  content: '',
  search: 'blur' as 'accurate' | 'blur',
  showBetaOnly: false,
})

// Modals
const showDeleteModal = ref(false)
const configToDelete = ref<ConfigInfo | null>(null)
const showImportModal = ref(false)
const importFile = ref<File | null>(null)
const importPolicy = ref<'ABORT' | 'SKIP' | 'OVERWRITE'>('ABORT')
const showCloneModal = ref(false)
const cloneItems = ref<Array<{ cfgId: number; dataId: string; group: string }>>([])
const cloneTargetNs = ref('')
const clonePolicy = ref<'ABORT' | 'SKIP' | 'OVERWRITE'>('ABORT')

// Statistics computed
const encryptedCount = computed(
  () => configs.value.filter((c) => c.encryptedDataKey || c.dataId.startsWith('cipher-')).length,
)
const betaCount = computed(() => {
  let count = 0
  for (const [, val] of betaConfigMap.value) {
    if (val) count++
  }
  return count
})
const groupCount = computed(() => new Set(configs.value.map((c) => c.groupName)).size)

// Computed
const isAllSelected = computed(
  () => configs.value.length > 0 && selectedIds.value.length === configs.value.length,
)

// Methods
const fetchConfigs = async () => {
  loading.value = true
  try {
    const response = await batataApi.getConfigList({
      pageNo: currentPage.value,
      pageSize: pageSize.value,
      namespaceId: props.namespace.namespace,
      ...searchParams,
    })
    configs.value = response.data.data.pageItems || []
    total.value = response.data.data.totalCount || 0
    // Check beta status for configs (non-blocking)
    checkAllBetaConfigs()
  } catch (error) {
    logger.error('Failed to fetch configs', error)
    toast.apiError(error)
  } finally {
    loading.value = false
  }
}

const fetchNamespaces = async () => {
  try {
    const response = await batataApi.getNamespaceList()
    namespaces.value = response.data.data || []
  } catch (error) {
    logger.error('Failed to fetch namespaces', error)
  }
}

const handleSearch = () => {
  currentPage.value = 1
  fetchConfigs()
}

const handleReset = () => {
  Object.assign(searchParams, {
    dataId: '',
    groupName: '',
    appName: '',
    configTags: '',
    type: '',
    content: '',
    search: 'blur',
    showBetaOnly: false,
  })
  handleSearch()
}

const handlePageChange = (page: number) => {
  currentPage.value = page
  fetchConfigs()
}

const toggleSelect = (id: string) => {
  const index = selectedIds.value.indexOf(id)
  if (index > -1) {
    selectedIds.value.splice(index, 1)
  } else {
    selectedIds.value.push(id)
  }
}

const toggleSelectAll = () => {
  if (isAllSelected.value) {
    selectedIds.value = []
  } else {
    selectedIds.value = configs.value.map((c) => c.id)
  }
}

const handleDelete = (config: ConfigInfo) => {
  configToDelete.value = config
  showDeleteModal.value = true
}

const confirmDelete = async () => {
  if (!configToDelete.value) return
  try {
    await batataApi.deleteConfig(
      configToDelete.value.dataId,
      configToDelete.value.groupName,
      props.namespace.namespace,
    )
    showDeleteModal.value = false
    fetchConfigs()
  } catch (error) {
    logger.error('Failed to delete config', error)
    toast.apiError(error)
  }
}

// Batch delete
const showBatchDeleteModal = ref(false)

const handleBatchDelete = () => {
  if (selectedIds.value.length === 0) return
  showBatchDeleteModal.value = true
}

const confirmBatchDelete = async () => {
  try {
    await batataApi.batchDeleteConfig(selectedIds.value, props.namespace.namespace)
    showBatchDeleteModal.value = false
    selectedIds.value = []
    fetchConfigs()
  } catch (error) {
    logger.error('Failed to batch delete configs', error)
    toast.apiError(error)
  }
}

const handleImport = () => {
  showImportModal.value = true
}

const handleFileChange = (event: Event) => {
  const target = event.target as HTMLInputElement
  importFile.value = target.files?.[0] || null
}

const confirmImport = async () => {
  if (!importFile.value) return
  try {
    await batataApi.importConfig(importFile.value, props.namespace.namespace, importPolicy.value)
    showImportModal.value = false
    fetchConfigs()
  } catch (error) {
    logger.error('Failed to import config', error)
    toast.apiError(error)
  }
}

const handleExport = async () => {
  if (selectedIds.value.length === 0) return
  try {
    // `selectedIds` holds config IDs, but `ExportRequest.dataIds` filters by
    // dataId. Resolve them first or the backend finds nothing to export.
    const dataIds = configs.value
      .filter((config) => selectedIds.value.includes(config.id))
      .map((config) => config.dataId)
    const url = batataApi.exportConfigUrl(dataIds, props.namespace.namespace)
    triggerDownload(url, `batata_config_export_${Date.now()}.zip`)
  } catch (error) {
    logger.error('Failed to export config', error)
    toast.apiError(error)
  }
}

const handleExportAll = async () => {
  try {
    const url = batataApi.exportConfigUrl([], props.namespace.namespace)
    triggerDownload(url, `batata_config_export_all_${Date.now()}.zip`)
  } catch (error) {
    logger.error('Failed to export all configs', error)
    toast.apiError(error)
  }
}

// Trigger a real browser download via a same-origin anchor. The token is
// embedded in the URL (see exportConfigUrl), so the request is authenticated
// without a custom header and Playwright can capture the download event.
const triggerDownload = (url: string, filename: string) => {
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  setTimeout(() => {
    if (a.parentNode) {
      a.parentNode.removeChild(a)
    }
  }, 1000)
}

const handleClone = (config: ConfigInfo) => {
  cloneItems.value = [
    {
      cfgId: Number(config.id),
      dataId: config.dataId,
      group: config.groupName,
    },
  ]
  cloneTargetNs.value = namespaces.value[0]?.namespace || ''
  showCloneModal.value = true
}

const handleCloneSelected = () => {
  if (selectedIds.value.length === 0) return
  const selected = configs.value.filter((c) => selectedIds.value.includes(c.id))
  cloneItems.value = selected.map((c) => ({
    cfgId: Number(c.id),
    dataId: c.dataId,
    group: c.groupName,
  }))
  cloneTargetNs.value = namespaces.value[0]?.namespace || ''
  showCloneModal.value = true
}

const confirmClone = async () => {
  if (cloneItems.value.length === 0) return
  try {
    const response = await batataApi.cloneConfig({
      configBeans: cloneItems.value.map((item) => ({
        cfgId: item.cfgId,
        dataId: item.dataId,
        group: item.group,
      })),
      namespaceId: props.namespace.namespace,
      targetNamespaceId: cloneTargetNs.value,
      policy: clonePolicy.value,
    })
    const result = response.data.data
    if (!result || result.successCount === 0) {
      toast.error(result?.failData?.[0]?.reason || t('cloneError'))
      return
    }
    showCloneModal.value = false
    toast.success(t('cloneSuccess'))
    selectedIds.value = []
    fetchConfigs()
  } catch (error) {
    logger.error('Failed to clone config', error)
    toast.apiError(error)
  }
}

const formatTime = (timestamp: number) => {
  if (!timestamp) return '-'
  return new Date(timestamp).toLocaleString()
}

// Sample code dialog
const showCodeDialog = ref(false)
const codeDialogDataId = ref('')
const codeDialogGroup = ref('')

const handleShowCode = (config: ConfigInfo) => {
  codeDialogDataId.value = config.dataId
  codeDialogGroup.value = config.groupName
  showCodeDialog.value = true
}

// Track which configs have beta versions
const betaConfigMap = ref<Map<string, boolean>>(new Map())

// Check if config has a beta version using the API
const checkBetaConfig = async (config: ConfigInfo) => {
  const key = `${config.dataId}:${config.groupName}`
  if (betaConfigMap.value.has(key)) return betaConfigMap.value.get(key)

  try {
    const response = await batataApi.getBetaConfig(
      config.dataId,
      config.groupName,
      props.namespace.namespace,
    )
    const hasBeta = !!response.data.data
    betaConfigMap.value.set(key, hasBeta)
    return hasBeta
  } catch {
    betaConfigMap.value.set(key, false)
    return false
  }
}

// Check if config is a beta config (by naming convention or has gray config)
const isBetaConfig = (config: ConfigInfo) => {
  const hasBetaTag = config.dataId.includes('-beta') || config.dataId.includes('.beta')
  const key = `${config.dataId}:${config.groupName}`
  return hasBetaTag || betaConfigMap.value.get(key) === true
}

// Check beta status for all configs after loading (concurrent)
const checkAllBetaConfigs = async () => {
  await Promise.all(configs.value.map((config) => checkBetaConfig(config)))
}

// Promote modal
const showPromoteModal = ref(false)
const configToPromote = ref<ConfigInfo | null>(null)
const promoting = ref(false)

const handlePromote = (config: ConfigInfo) => {
  configToPromote.value = config
  showPromoteModal.value = true
}

const confirmPromote = async () => {
  if (!configToPromote.value) return
  promoting.value = true
  try {
    await batataApi.promoteBetaConfig(
      configToPromote.value.dataId,
      configToPromote.value.groupName,
      props.namespace.namespace,
    )

    showPromoteModal.value = false
    betaConfigMap.value.clear()
    fetchConfigs()
  } catch (error) {
    logger.error('Failed to promote config', error)
    toast.apiError(error)
  } finally {
    promoting.value = false
  }
}

// Watch namespace change
watch(
  () => props.namespace,
  () => {
    currentPage.value = 1
    fetchConfigs()
  },
)

// Lifecycle
useAutoRefreshTick(fetchConfigs)

onMounted(() => {
  fetchConfigs()
  fetchNamespaces()
})
</script>
