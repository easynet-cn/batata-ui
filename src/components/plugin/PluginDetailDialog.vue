<template>
  <Teleport to="body">
    <div v-if="modelValue" class="modal-backdrop" @click="handleClose" role="presentation">
      <div
        class="modal max-w-3xl max-h-[88vh] overflow-y-auto"
        role="dialog"
        aria-modal="true"
        :aria-label="t('pluginDetail')"
        @click.stop
        @keydown.escape="handleClose"
      >
        <div class="modal-header">
          <h3 class="text-sm font-semibold text-text-primary">
            {{ t('pluginDetail') }}
            <span v-if="plugin" class="font-mono text-xs text-text-tertiary ml-2">
              {{ plugin.name }}
            </span>
          </h3>
          <button @click="handleClose" class="btn btn-ghost btn-sm" :aria-label="t('close')">
            <X class="w-3.5 h-3.5" />
          </button>
        </div>

        <div class="modal-body space-y-4">
          <div v-if="loading" class="text-center py-6">
            <Loader2 class="w-5 h-5 animate-spin mx-auto text-primary" />
          </div>
          <template v-else-if="detail">
            <!-- Plugin metadata -->
            <div class="grid grid-cols-2 md:grid-cols-4 gap-3 border-b border-border pb-4 text-xs">
              <div>
                <div class="text-text-tertiary">{{ t('status') }}</div>
                <div class="mt-1 font-medium">
                  {{ detail.enabled ? t('enabled') : t('disabled') }}
                </div>
              </div>
              <div>
                <div class="text-text-tertiary">{{ t('pluginExecutionMode') }}</div>
                <div class="mt-1 font-medium">{{ detail.executionMode || '-' }}</div>
              </div>
              <div>
                <div class="text-text-tertiary">{{ t('pluginCritical') }}</div>
                <div class="mt-1 font-medium">
                  {{ detail.critical ? t('pluginYes') : t('pluginNo') }}
                </div>
              </div>
              <div>
                <div class="text-text-tertiary">{{ t('pluginConfigurable') }}</div>
                <div class="mt-1 font-medium">
                  {{
                    (detail.configurable ?? plugin?.configurable) ? t('pluginYes') : t('pluginNo')
                  }}
                </div>
              </div>
            </div>

            <!-- Availability -->
            <div v-if="Object.keys(availability).length > 0" class="space-y-1">
              <label class="block text-xs font-medium text-text-secondary">
                {{ t('pluginAvailability') }}
              </label>
              <div class="flex flex-wrap gap-2">
                <span
                  v-for="(available, node) in availability"
                  :key="node"
                  class="badge text-xs"
                  :class="available ? 'badge-success' : 'badge-danger'"
                >
                  {{ node }}: {{ available ? t('enabled') : t('disabled') }}
                </span>
              </div>
            </div>

            <!-- Local-only status toggle -->
            <label class="flex items-center gap-2 text-xs text-text-primary">
              <input v-model="localOnly" type="checkbox" class="w-3.5 h-3.5" />
              {{ t('pluginLocalOnlyToggle') }}
            </label>

            <!-- Schema-driven config -->
            <template v-if="runtimeDefinitions.length > 0">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <div class="flex rounded-lg bg-bg-tertiary p-0.5">
                  <button
                    type="button"
                    class="px-3 py-1.5 text-xs font-medium rounded-md transition-colors"
                    :class="
                      targetSource === 'RUNTIME_PERSISTED'
                        ? 'bg-white dark:bg-gray-800 shadow-sm text-primary'
                        : 'text-text-secondary'
                    "
                    @click="resetEditingState('RUNTIME_PERSISTED')"
                  >
                    {{ t('pluginClusterConfig') }}
                  </button>
                  <button
                    type="button"
                    class="px-3 py-1.5 text-xs font-medium rounded-md transition-colors"
                    :class="
                      targetSource === 'LOCAL_ONLY'
                        ? 'bg-white dark:bg-gray-800 shadow-sm text-primary'
                        : 'text-text-secondary'
                    "
                    @click="resetEditingState('LOCAL_ONLY')"
                  >
                    {{ t('pluginLocalOnlyConfig') }}
                  </button>
                </div>
                <button
                  v-if="localOnlyActive"
                  type="button"
                  class="btn btn-secondary btn-sm"
                  @click="clearLocalOnlyConfig"
                  :disabled="saving"
                >
                  <RotateCcw class="w-3.5 h-3.5" />
                  {{ t('pluginClearLocalOnly') }}
                </button>
              </div>

              <div
                v-for="def in detail.configDefinitions || []"
                :key="def.key"
                class="grid grid-cols-1 md:grid-cols-2 gap-3 border-b border-border py-3 last:border-b-0"
              >
                <div class="min-w-0 space-y-1">
                  <div class="flex flex-wrap items-center gap-1.5">
                    <span class="text-sm font-medium text-text-primary">
                      {{ def.name || def.key
                      }}<span v-if="def.required" class="text-danger"> *</span>
                    </span>
                    <span class="badge badge-secondary text-[9px]">
                      {{ t(getSourceLabelKey(detail.configValueMetas?.[def.key]?.source)) }}
                    </span>
                    <span
                      class="badge text-[9px]"
                      :class="def.effectMode === 'RUNTIME' ? 'badge-success' : 'badge-warning'"
                      :title="def.effectMode === 'RESTART' ? t('pluginRestartHint') : ''"
                    >
                      {{ def.effectMode === 'RUNTIME' ? t('pluginRuntime') : t('pluginRestart') }}
                    </span>
                    <span
                      v-if="detail.configValueMetas?.[def.key]?.overridden"
                      class="badge badge-info text-[9px]"
                    >
                      {{ t('pluginOverridden') }}
                    </span>
                    <Lock
                      v-if="def.sensitive"
                      :size="13"
                      class="text-text-tertiary"
                      :title="t('pluginSensitive')"
                    />
                  </div>
                  <div class="font-mono text-[11px] text-text-tertiary">{{ def.key }}</div>
                  <p v-if="def.description" class="text-xs text-text-secondary">
                    {{ def.description }}
                  </p>
                </div>
                <div class="flex items-start gap-2">
                  <div class="flex-1 space-y-1">
                    <input
                      v-if="def.type === 'BOOLEAN'"
                      :checked="draft[def.key] === 'true'"
                      type="checkbox"
                      class="w-4 h-4"
                      :disabled="def.effectMode !== 'RUNTIME' || resetKeys.has(def.key)"
                      @change="updateBooleanDraft(def.key, $event)"
                    />
                    <select
                      v-else-if="def.type === 'ENUM' && def.enumValues?.length"
                      :value="draft[def.key]"
                      class="input text-xs"
                      :disabled="def.effectMode !== 'RUNTIME' || resetKeys.has(def.key)"
                      @change="updateDraft(def.key, ($event.target as HTMLSelectElement).value)"
                    >
                      <option v-for="option in def.enumValues" :key="option" :value="option">
                        {{ option }}
                      </option>
                    </select>
                    <input
                      v-else
                      :value="draft[def.key]"
                      :type="def.type === 'NUMBER' ? 'number' : 'text'"
                      class="input text-xs"
                      :autocomplete="def.sensitive ? 'new-password' : undefined"
                      :disabled="def.effectMode !== 'RUNTIME' || resetKeys.has(def.key)"
                      @input="updateDraft(def.key, ($event.target as HTMLInputElement).value)"
                    />
                    <p v-if="resetKeys.has(def.key)" class="text-xs text-amber-600">
                      {{ t('pluginResetPending') }}
                    </p>
                    <p v-if="errors[def.key]" class="text-xs text-danger">
                      {{ t(validationLabelKey(errors[def.key])) }}
                    </p>
                  </div>
                  <button
                    v-if="canReset(def.key)"
                    type="button"
                    class="btn btn-ghost btn-sm"
                    :title="
                      resetKeys.has(def.key) ? t('pluginUndoReset') : t('pluginResetOverride')
                    "
                    @click="toggleReset(def.key)"
                  >
                    <RotateCcw class="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </template>

            <!-- Fallback raw JSON editor when backend omits configDefinitions -->
            <div v-else>
              <label class="block text-xs font-medium text-text-secondary mb-1">
                {{ t('pluginConfig') }}
              </label>
              <textarea
                v-model="configJson"
                rows="8"
                class="input font-mono text-xs"
                :placeholder="t('pluginConfigPlaceholder')"
              />
              <p class="text-xs text-text-tertiary mt-1">{{ t('pluginConfigHint') }}</p>
            </div>
          </template>
        </div>

        <div class="modal-footer">
          <button @click="handleClose" class="btn btn-secondary" :disabled="saving">
            {{ t('close') }}
          </button>
          <button v-if="detail" @click="handleSave" class="btn btn-primary" :disabled="saving">
            <Loader2 v-if="saving" class="w-3.5 h-3.5 animate-spin" />
            {{ t('save') }}
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { Loader2, Lock, RotateCcw, X } from '@lucide/vue'
import { useI18n } from '@/i18n'
import batataApi from '@/api/batata'
import { toast } from '@/utils/error'
import { logger } from '@/utils/logger'
import {
  buildSourceUpdate,
  createEffectiveDraft,
  getRuntimeDefinitions,
  getSourceLabelKey,
  getSourceSnapshot,
  hasLocalOnlyOverrides,
  validatePluginConfigValue,
  type PluginConfigValidationError,
  type UpdatablePluginConfigSource,
} from '@/composables/usePluginConfig'
import type { PluginBackendDetail, PluginInfo } from '@/types'

const props = defineProps<{
  modelValue: boolean
  plugin: PluginInfo | null
}>()

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  updated: []
}>()

const { t } = useI18n()
const detail = ref<PluginBackendDetail | null>(null)
const availability = ref<Record<string, boolean>>({})
const loading = ref(false)
const saving = ref(false)
const localOnly = ref(false)
const targetSource = ref<UpdatablePluginConfigSource>('RUNTIME_PERSISTED')
const draft = ref<Record<string, string>>({})
const dirtyKeys = ref<Set<string>>(new Set())
const resetKeys = ref<Set<string>>(new Set())
const errors = ref<Record<string, PluginConfigValidationError>>({})
const configJson = ref('{}')

const runtimeDefinitions = computed(() => (detail.value ? getRuntimeDefinitions(detail.value) : []))
const localOnlyActive = computed(() => (detail.value ? hasLocalOnlyOverrides(detail.value) : false))
const clusterUpdateBlocked = computed(
  () => targetSource.value === 'RUNTIME_PERSISTED' && localOnlyActive.value,
)

const backendType = () => props.plugin?.metadata?.pluginType || props.plugin?.type || 'other'

const loadDetail = async () => {
  if (!props.plugin) return
  loading.value = true
  try {
    const res = await batataApi.getPluginDetail(backendType(), props.plugin.name)
    detail.value = res.data.data || null
    if (detail.value) {
      localOnly.value = detail.value.localOnly ?? false
      draft.value = createEffectiveDraft(detail.value)
      configJson.value = JSON.stringify(detail.value.config || {}, null, 2)
    }
    dirtyKeys.value = new Set()
    resetKeys.value = new Set()
    errors.value = {}
    try {
      const av = await batataApi.getPluginAvailability(backendType(), props.plugin.name)
      availability.value = av.data.data || {}
    } catch {
      availability.value = {}
    }
  } catch (err) {
    logger.error('Failed to fetch plugin detail:', err)
    detail.value = null
    availability.value = {}
  } finally {
    loading.value = false
  }
}

watch(
  () => props.modelValue,
  (open) => {
    if (open) {
      targetSource.value = 'RUNTIME_PERSISTED'
      loadDetail()
    } else {
      detail.value = null
      availability.value = {}
    }
  },
)

const handleClose = () => emit('update:modelValue', false)

const validationLabelKey = (error?: PluginConfigValidationError) => {
  switch (error) {
    case 'required':
      return 'pluginValidationRequired'
    case 'number':
      return 'pluginValidationNumber'
    case 'boolean':
      return 'pluginValidationBoolean'
    case 'enum':
      return 'pluginValidationEnum'
    default:
      return 'pluginValidationRequired'
  }
}

const resetEditingState = (source: UpdatablePluginConfigSource) => {
  targetSource.value = source
  if (detail.value) draft.value = createEffectiveDraft(detail.value)
  dirtyKeys.value = new Set()
  resetKeys.value = new Set()
  errors.value = {}
}

const updateDraft = (key: string, value: string) => {
  draft.value = { ...draft.value, [key]: value }
  dirtyKeys.value = new Set(dirtyKeys.value).add(key)
  const nextReset = new Set(resetKeys.value)
  nextReset.delete(key)
  resetKeys.value = nextReset
  const nextErrors = { ...errors.value }
  delete nextErrors[key]
  errors.value = nextErrors
}

const updateBooleanDraft = (key: string, event: Event) => {
  updateDraft(key, (event.target as HTMLInputElement).checked ? 'true' : 'false')
}

const canReset = (key: string) => {
  if (!detail.value) return false
  const def = (detail.value.configDefinitions || []).find((d) => d.key === key)
  if (def?.effectMode !== 'RUNTIME') return false
  return (
    Object.prototype.hasOwnProperty.call(
      getSourceSnapshot(detail.value, targetSource.value),
      key,
    ) ||
    dirtyKeys.value.has(key) ||
    resetKeys.value.has(key)
  )
}

const toggleReset = (key: string) => {
  if (!detail.value) return
  if (resetKeys.value.has(key)) {
    const next = new Set(resetKeys.value)
    next.delete(key)
    resetKeys.value = next
    return
  }
  if (
    Object.prototype.hasOwnProperty.call(getSourceSnapshot(detail.value, targetSource.value), key)
  ) {
    resetKeys.value = new Set(resetKeys.value).add(key)
    const nextDirty = new Set(dirtyKeys.value)
    nextDirty.delete(key)
    dirtyKeys.value = nextDirty
    return
  }
  const nextDirty = new Set(dirtyKeys.value)
  nextDirty.delete(key)
  dirtyKeys.value = nextDirty
  draft.value = { ...draft.value, [key]: String(detail.value.config?.[key] ?? '') }
}

const validateDirtyValues = () => {
  if (!detail.value) return false
  const nextErrors: Record<string, PluginConfigValidationError> = {}
  for (const def of runtimeDefinitions.value) {
    if (!dirtyKeys.value.has(def.key) || resetKeys.value.has(def.key)) continue
    const error = validatePluginConfigValue(def, draft.value[def.key] ?? '')
    if (error) nextErrors[def.key] = error
  }
  errors.value = nextErrors
  return Object.keys(nextErrors).length === 0
}

const handleSave = async () => {
  if (!detail.value || !props.plugin) return
  saving.value = true
  try {
    // Status / localOnly toggle
    await batataApi.updatePluginStatus(
      backendType(),
      props.plugin.name,
      detail.value.enabled,
      localOnly.value,
    )

    if (runtimeDefinitions.value.length > 0) {
      if (clusterUpdateBlocked.value || !validateDirtyValues()) return
      const config = buildSourceUpdate(
        detail.value,
        targetSource.value,
        draft.value,
        dirtyKeys.value,
        resetKeys.value,
      )
      await batataApi.updatePluginConfig(
        backendType(),
        props.plugin.name,
        config,
        targetSource.value === 'LOCAL_ONLY',
      )
      toast.success(
        targetSource.value === 'LOCAL_ONLY'
          ? t('pluginLocalConfigUpdated')
          : t('pluginConfigUpdated'),
      )
    } else {
      const parsed = JSON.parse(configJson.value)
      await batataApi.updatePluginConfig(backendType(), props.plugin.name, parsed, localOnly.value)
      toast.success(t('configSaved'))
    }
    emit('updated')
    await loadDetail()
  } catch (err) {
    logger.error('Failed to save plugin config:', err)
    toast.apiError(err)
  } finally {
    saving.value = false
  }
}

const clearLocalOnlyConfig = async () => {
  if (!detail.value || !props.plugin) return
  saving.value = true
  try {
    await batataApi.updatePluginConfig(backendType(), props.plugin.name, {}, true)
    toast.success(t('pluginLocalConfigCleared'))
    emit('updated')
    await loadDetail()
  } catch (err) {
    logger.error('Failed to clear local-only config:', err)
    toast.apiError(err)
  } finally {
    saving.value = false
  }
}
</script>
