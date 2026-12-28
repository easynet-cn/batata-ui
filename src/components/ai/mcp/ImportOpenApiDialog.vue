<template>
  <Teleport to="body">
    <div v-if="modelValue" class="modal-backdrop" @click="handleClose" role="presentation">
      <div
        class="modal"
        role="dialog"
        aria-modal="true"
        :aria-label="t('mcpImportFromOpenAPI')"
        @click.stop
        @keydown.escape="handleClose"
      >
        <div class="modal-header">
          <h3 class="text-sm font-semibold text-text-primary">{{ t('mcpImportFromOpenAPI') }}</h3>
          <button @click="handleClose" class="btn btn-ghost btn-sm" :aria-label="t('close')">
            <X class="w-3.5 h-3.5" />
          </button>
        </div>
        <div class="modal-body space-y-3">
          <div
            class="flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-8 cursor-pointer transition-colors"
            :class="
              dragOver ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'
            "
            @dragover.prevent="dragOver = true"
            @dragleave="dragOver = false"
            @drop.prevent="onDrop"
            @click="fileInput?.click()"
          >
            <input
              ref="fileInput"
              type="file"
              class="hidden"
              accept=".json,.yaml,.yml"
              @change="onFileSelect"
            />
            <Loader2 v-if="loading" class="w-8 h-8 text-text-tertiary animate-spin" />
            <template v-else-if="file">
              <FileText class="w-8 h-8 text-primary mb-2" />
              <span class="text-sm font-medium text-text-primary">{{ file.name }}</span>
              <button
                class="absolute top-2 right-2 p-1 rounded hover:bg-bg-secondary"
                @click.stop="resetState"
                :aria-label="t('close')"
              >
                <X class="w-3.5 h-3.5" />
              </button>
            </template>
            <template v-else>
              <Upload class="w-8 h-8 text-text-tertiary mb-2" />
              <span class="text-sm text-text-secondary">{{ t('mcpDragOrClickToUpload') }}</span>
              <span class="text-xs text-text-tertiary mt-1">{{ t('mcpSupportedFormats') }}</span>
            </template>
          </div>
          <div v-if="errorMessage" class="text-xs text-danger">{{ errorMessage }}</div>
          <div v-if="preview" class="rounded bg-bg-tertiary p-3 space-y-1 text-xs">
            <p class="text-text-primary">
              {{ t('mcpFoundOperations').replace('{count}', String(preview.toolCount)) }}
            </p>
            <p v-if="preview.schemeCount > 0" class="text-text-secondary">
              {{ t('mcpFoundSecuritySchemes').replace('{count}', String(preview.schemeCount)) }}
            </p>
          </div>
        </div>
        <div class="modal-footer">
          <button @click="handleClose" class="btn btn-secondary">{{ t('cancel') }}</button>
          <button @click="handleImport" class="btn btn-primary" :disabled="!preview || loading">
            {{ t('mcpImportTools') }}
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { FileText, Loader2, Upload, X } from '@lucide/vue'
import { useI18n } from '@/i18n'
import { toast } from '@/utils/error'
import { logger } from '@/utils/logger'
import { parseOpenApiToTools, type OpenApiParseResult } from '@/utils/openapi/swagger2Tools'
import type { McpSecurityScheme, McpTool, McpToolMeta } from '@/types/mcp'

const props = defineProps<{ modelValue: boolean }>()
const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  import: [
    payload: {
      tools: McpTool[]
      toolsMeta: Record<string, McpToolMeta>
      securitySchemes: McpSecurityScheme[]
    },
  ]
}>()

const { t } = useI18n()
const fileInput = ref<HTMLInputElement>()
const file = ref<File | null>(null)
const dragOver = ref(false)
const loading = ref(false)
const errorMessage = ref('')
const preview = ref<{ toolCount: number; schemeCount: number } | null>(null)
const parsed = ref<OpenApiParseResult | null>(null)

const resetState = () => {
  file.value = null
  preview.value = null
  parsed.value = null
  errorMessage.value = ''
  if (fileInput.value) fileInput.value.value = ''
}

const processFile = async (selected: File) => {
  file.value = selected
  preview.value = null
  parsed.value = null
  errorMessage.value = ''
  loading.value = true
  try {
    const result = parseOpenApiToTools(await selected.text())
    parsed.value = result
    preview.value = {
      toolCount: result.tools.length,
      schemeCount: result.securitySchemes.length,
    }
  } catch (err) {
    logger.error('Failed to parse OpenAPI file:', err)
    errorMessage.value = t('mcpOpenApiFileInvalid')
    file.value = null
  } finally {
    loading.value = false
  }
}

const onFileSelect = (event: Event) => {
  const selected = (event.target as HTMLInputElement).files?.[0]
  if (selected) processFile(selected)
}

const onDrop = (event: DragEvent) => {
  dragOver.value = false
  const dropped = event.dataTransfer?.files?.[0]
  if (dropped) processFile(dropped)
}

const handleClose = () => {
  emit('update:modelValue', false)
  resetState()
}

const handleImport = () => {
  if (!parsed.value) {
    toast.warning(t('mcpSelectOpenApiFile'))
    return
  }
  emit('import', parsed.value)
  toast.success(t('mcpImportToolsSuccess').replace('{count}', String(parsed.value.tools.length)))
  handleClose()
}

watch(
  () => props.modelValue,
  (open) => {
    if (!open) resetState()
  },
)
</script>
