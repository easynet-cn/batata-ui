<template>
  <div class="mcp-editor space-y-3">
    <!-- Header -->
    <div class="flex items-center gap-3">
      <button @click="goBack" class="btn btn-ghost btn-sm">
        <ArrowLeft class="w-3.5 h-3.5" />
      </button>
      <div>
        <h1 class="text-base font-semibold text-text-primary">
          {{ isEdit ? t('editMcpServer') : t('createMcpServer') }}
        </h1>
        <p class="text-xs text-text-secondary mt-0.5">
          {{ isEdit ? t('editMcpServerDesc') : t('createMcpServerDesc') }}
        </p>
      </div>
    </div>

    <div v-if="error" class="p-3 rounded border border-danger/30 bg-danger/5 text-xs text-danger">
      {{ error }}
    </div>

    <div v-if="loading" class="card p-8 text-center text-sm text-text-tertiary">
      {{ t('loading') }}
    </div>

    <template v-else>
      <!-- Basic Info -->
      <div class="card">
        <div class="p-4 space-y-3">
          <h3 class="text-sm font-medium text-text-primary border-b border-border pb-2">
            {{ t('basicInfo') }}
          </h3>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-medium text-text-primary mb-1">
                {{ t('serverName') }} <span class="text-danger">*</span>
              </label>
              <input
                v-model="form.name"
                type="text"
                class="input"
                :disabled="isEdit"
                :placeholder="t('serverNamePlaceholder')"
              />
            </div>
            <div>
              <label class="block text-xs font-medium text-text-primary mb-1">
                {{ t('mcpProtocolType') }}
              </label>
              <select v-model="form.frontProtocol" class="input">
                <option value="mcp-sse">MCP SSE</option>
                <option value="mcp-streamable">MCP Streamable HTTP</option>
                <option value="stdio">STDIO</option>
                <option value="http">HTTP</option>
                <option value="dubbo">Dubbo</option>
              </select>
            </div>
          </div>
          <div>
            <label class="block text-xs font-medium text-text-primary mb-1">
              {{ t('description') }}
            </label>
            <textarea
              v-model="form.description"
              rows="2"
              class="input"
              :placeholder="t('mcpDescriptionPlaceholder')"
            />
          </div>
        </div>
      </div>

      <!-- Endpoint -->
      <div class="card">
        <div class="p-4 space-y-3">
          <h3 class="text-sm font-medium text-text-primary border-b border-border pb-2">
            {{ t('mcpEndpointConfig') }}
          </h3>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-medium text-text-primary mb-1">Base URL</label>
              <input
                v-model="form.baseUrl"
                type="text"
                class="input"
                :placeholder="t('mcpBaseUrlPlaceholder')"
              />
            </div>
            <div>
              <label class="block text-xs font-medium text-text-primary mb-1">Path</label>
              <input v-model="form.path" type="text" class="input" placeholder="/mcp" />
            </div>
          </div>
          <div>
            <label class="block text-xs font-medium text-text-primary mb-1">
              {{ t('mcpAuthTokenOptional') }}
            </label>
            <input
              v-model="form.authToken"
              type="text"
              class="input"
              :placeholder="t('mcpAuthTokenPlaceholder')"
            />
          </div>
        </div>
      </div>

      <!-- Tools -->
      <div class="card">
        <div class="p-4">
          <ToolManager v-model:tools="form.tools" @import-openapi="handleOpenApiImport" />
        </div>
      </div>

      <!-- Security Schemes (Nacos MCP gateway / REST-to-MCP parity) -->
      <div v-if="form.frontProtocol !== 'stdio'" class="card">
        <div class="p-4 space-y-3">
          <div class="flex items-center justify-between border-b border-border pb-2">
            <h3 class="text-sm font-medium text-text-primary">
              {{ t('mcpSecuritySchemes') }} ({{ form.securitySchemes.length }})
            </h3>
            <button class="btn btn-secondary btn-sm" @click="addSecurityScheme">
              <Plus class="w-3.5 h-3.5" />
              {{ t('mcpAddSecurityScheme') }}
            </button>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-3 p-3 rounded bg-bg-tertiary">
            <div class="space-y-1">
              <label class="block text-xs font-medium text-text-secondary">
                {{ t('mcpDefaultDownstreamSecurity') }}
              </label>
              <select
                :value="form.securityExtensions['server.defaultDownstreamSecurity']?.id || ''"
                class="input"
                @change="onDownstreamSecurityChange"
              >
                <option value="">-</option>
                <option v-for="s in form.securitySchemes" :key="s.id" :value="s.id">
                  {{ s.id }}
                </option>
              </select>
              <label class="flex items-center gap-2 text-xs text-text-secondary pt-1">
                <input
                  type="checkbox"
                  :checked="
                    !!form.securityExtensions['server.defaultDownstreamSecurity']?.passthrough
                  "
                  :disabled="!form.securityExtensions['server.defaultDownstreamSecurity']?.id"
                  @change="onDownstreamPassthroughChange"
                />
                {{ t('mcpPassthroughAuth') }}
              </label>
            </div>
            <div class="space-y-1">
              <label class="block text-xs font-medium text-text-secondary">
                {{ t('mcpDefaultUpstreamSecurity') }}
              </label>
              <select
                :value="form.securityExtensions['server.defaultUpstreamSecurity']?.id || ''"
                class="input"
                @change="onUpstreamSecurityChange"
              >
                <option value="">-</option>
                <option v-for="s in form.securitySchemes" :key="s.id" :value="s.id">
                  {{ s.id }}
                </option>
              </select>
              <input
                :value="form.securityExtensions['server.defaultUpstreamSecurity']?.credential || ''"
                class="input text-xs"
                :placeholder="t('mcpCredentialOverride')"
                :disabled="!form.securityExtensions['server.defaultUpstreamSecurity']?.id"
                @input="onUpstreamCredentialChange"
              />
            </div>
          </div>

          <div
            v-for="(scheme, index) in form.securitySchemes"
            :key="index"
            class="grid grid-cols-1 md:grid-cols-12 gap-2 items-center border border-border rounded p-2"
          >
            <input
              v-model="scheme.id"
              class="input md:col-span-2 text-xs"
              :placeholder="t('mcpSchemeId')"
            />
            <select
              v-model="scheme.type"
              class="input md:col-span-2 text-xs"
              :aria-label="t('mcpSchemeType')"
            >
              <option value="apiKey">apiKey</option>
              <option value="http">http</option>
              <option value="oauth2">oauth2</option>
              <option value="openIdConnect">openIdConnect</option>
            </select>
            <input
              v-model="scheme.scheme"
              class="input md:col-span-1 text-xs"
              placeholder="Bearer"
              :aria-label="t('mcpSchemeType')"
            />
            <select
              v-model="scheme.in"
              class="input md:col-span-1 text-xs"
              :aria-label="t('mcpSchemeIn')"
            >
              <option value="">-</option>
              <option value="header">header</option>
              <option value="query">query</option>
              <option value="cookie">cookie</option>
            </select>
            <input
              v-model="scheme.name"
              class="input md:col-span-2 text-xs"
              :placeholder="t('mcpSchemeName')"
            />
            <input
              v-model="scheme.defaultCredential"
              class="input md:col-span-3 text-xs"
              :placeholder="t('mcpDefaultCredential')"
            />
            <button
              class="btn btn-ghost btn-sm text-danger md:col-span-1"
              @click="removeSecurityScheme(index)"
              :title="t('delete')"
            >
              <Trash2 class="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      <!-- Actions -->
      <div class="flex items-center justify-end gap-2">
        <button class="btn btn-secondary" @click="goBack">{{ t('cancel') }}</button>
        <button class="btn btn-primary" :disabled="saving || !form.name" @click="handleSave">
          <Loader2 v-if="saving" class="w-3.5 h-3.5 animate-spin" />
          {{ isEdit ? t('save') : t('create') }}
        </button>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ArrowLeft, Loader2, Plus, Trash2 } from '@lucide/vue'
import { useI18n } from '@/i18n'
import { mcpApi } from '@/api/mcp'
import ToolManager from '@/components/ai/mcp/ToolManager.vue'
import { extractEndpoints } from '@/components/ai/mcp/endpoint-utils'
import { nextMcpVersion } from '@/components/ai/mcp/version-utils'
import type {
  McpTool,
  McpToolMeta,
  McpSecurityScheme,
  McpServerDetailInfo,
  McpDraftData,
} from '@/types/mcp'
import type { Namespace } from '@/types'

const props = defineProps<{
  namespace?: Namespace
}>()

const router = useRouter()
const route = useRoute()
const { t } = useI18n()

const isEdit = computed(() => !!route.query.mcpName)
const namespaceId = computed(
  () => (route.query.namespaceId as string) || props.namespace?.namespace || 'public',
)

const loading = ref(false)
const saving = ref(false)
const error = ref('')
const currentVersion = ref<string>('1.0.0')

interface SecurityExtensions {
  'server.defaultDownstreamSecurity'?: { id: string; passthrough?: boolean }
  'server.defaultUpstreamSecurity'?: { id: string; credential?: string }
  [key: string]: unknown
}

interface EditorForm {
  name: string
  description: string
  frontProtocol: string
  baseUrl: string
  path: string
  authToken: string
  tools: McpTool[]
  toolsMeta: Record<string, McpToolMeta>
  securitySchemes: McpSecurityScheme[]
  securityExtensions: SecurityExtensions
}

const form = ref<EditorForm>({
  name: '',
  description: '',
  frontProtocol: 'mcp-sse',
  baseUrl: '',
  path: '',
  authToken: '',
  tools: [],
  toolsMeta: {},
  securitySchemes: [],
  securityExtensions: {},
})

async function loadDetail() {
  const name = route.query.mcpName as string
  if (!name) return
  loading.value = true
  error.value = ''
  try {
    const response = await mcpApi.getMcpServer({
      mcpName: name,
      namespaceId: namespaceId.value,
    })
    const detail: McpServerDetailInfo = response.data.data
    form.value.name = detail.name || name
    form.value.description = detail.description || ''
    form.value.frontProtocol = detail.frontProtocol || 'mcp-sse'
    form.value.tools = detail.toolSpec?.tools ? [...detail.toolSpec.tools] : []
    form.value.toolsMeta = detail.toolSpec?.toolsMeta ? { ...detail.toolSpec.toolsMeta } : {}
    form.value.securitySchemes = detail.toolSpec?.securitySchemes
      ? [...detail.toolSpec.securitySchemes]
      : []
    form.value.securityExtensions = (detail.toolSpec?.extensions as SecurityExtensions) || {}
    const sourceVersion = detail.versionDetail?.version || detail.version || '1.0.0'
    // If creating a draft from an existing version, bump the patch number.
    currentVersion.value = route.query.fromVersion ? nextMcpVersion(sourceVersion) : sourceVersion

    // Extract baseUrl/path from the first available endpoint
    const first = extractEndpoints(detail)[0]
    if (first) {
      form.value.baseUrl = `${first.protocol}://${first.address}:${first.port}`
      form.value.path = first.path || ''
    }
  } catch (err) {
    error.value = err instanceof Error ? err.message : t('loadFailed')
  } finally {
    loading.value = false
  }
}

function goBack() {
  router.push({ name: 'mcp' })
}

async function handleSave() {
  saving.value = true
  error.value = ''
  try {
    // Build server specification
    const serverSpec = {
      name: form.value.name,
      namespaceId: namespaceId.value,
      frontProtocol: form.value.frontProtocol,
      description: form.value.description,
      remoteServerConfig: {
        frontEndpointConfigList: [
          {
            type: form.value.frontProtocol,
            protocol: form.value.frontProtocol,
            endpointType: 'DIRECT' as const,
            endpointData: form.value.baseUrl,
            path: form.value.path,
            headers: form.value.authToken
              ? [{ name: 'Authorization', value: form.value.authToken, isSecret: true }]
              : [],
          },
        ],
      },
    }

    const toolSpec: Record<string, unknown> = {
      specificationType: 'mcp',
      tools: form.value.tools,
    }
    if (Object.keys(form.value.toolsMeta).length > 0) toolSpec.toolsMeta = form.value.toolsMeta
    if (form.value.securitySchemes.length > 0) toolSpec.securitySchemes = form.value.securitySchemes
    if (Object.keys(form.value.securityExtensions).length > 0) {
      toolSpec.extensions = form.value.securityExtensions
    }

    const payload: McpDraftData = {
      mcpName: form.value.name,
      namespaceId: namespaceId.value,
      version: currentVersion.value,
      serverSpecification: JSON.stringify(serverSpec),
      toolSpecification: JSON.stringify(toolSpec),
    }

    if (isEdit.value) {
      await mcpApi.updateDraft(payload)
    } else {
      await mcpApi.createDraft(payload)
    }

    router.push({
      name: 'mcp-detail',
      query: { mcpName: form.value.name, namespaceId: namespaceId.value },
    })
  } catch (err) {
    error.value = err instanceof Error ? err.message : t('saveFailed')
  } finally {
    saving.value = false
  }
}

function addSecurityScheme() {
  form.value.securitySchemes.push({
    id: '',
    type: 'apiKey',
    in: 'header',
    name: '',
    defaultCredential: '',
  })
}

function removeSecurityScheme(index: number) {
  const removed = form.value.securitySchemes.splice(index, 1)[0]
  const extensions = form.value.securityExtensions
  if (removed?.id) {
    if (extensions['server.defaultDownstreamSecurity']?.id === removed.id) {
      delete extensions['server.defaultDownstreamSecurity']
    }
    if (extensions['server.defaultUpstreamSecurity']?.id === removed.id) {
      delete extensions['server.defaultUpstreamSecurity']
    }
  }
}

function onDownstreamSecurityChange(event: Event) {
  const id = (event.target as HTMLSelectElement).value
  const extensions = form.value.securityExtensions
  if (!id) delete extensions['server.defaultDownstreamSecurity']
  else extensions['server.defaultDownstreamSecurity'] = { id }
}

function onDownstreamPassthroughChange(event: Event) {
  const current = form.value.securityExtensions['server.defaultDownstreamSecurity']
  if (current) {
    current.passthrough = (event.target as HTMLInputElement).checked
  }
}

function onUpstreamSecurityChange(event: Event) {
  const id = (event.target as HTMLSelectElement).value
  const extensions = form.value.securityExtensions
  if (!id) delete extensions['server.defaultUpstreamSecurity']
  else extensions['server.defaultUpstreamSecurity'] = { id }
}

function onUpstreamCredentialChange(event: Event) {
  const current = form.value.securityExtensions['server.defaultUpstreamSecurity']
  if (current) {
    current.credential = (event.target as HTMLInputElement).value
  }
}

function handleOpenApiImport(payload: {
  tools: McpTool[]
  toolsMeta: Record<string, McpToolMeta>
  securitySchemes: McpSecurityScheme[]
}) {
  form.value.toolsMeta = { ...form.value.toolsMeta, ...payload.toolsMeta }
  const existingIds = new Set(form.value.securitySchemes.map((s) => s.id))
  for (const scheme of payload.securitySchemes) {
    if (!existingIds.has(scheme.id)) {
      form.value.securitySchemes.push(scheme)
      existingIds.add(scheme.id)
    }
  }
}

onMounted(() => {
  if (isEdit.value) {
    loadDetail()
  }
})
</script>
