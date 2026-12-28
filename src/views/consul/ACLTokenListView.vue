<template>
  <div class="space-y-3">
    <!-- Page Header -->
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-base font-semibold text-text-primary">{{ t('aclTokens') }}</h1>
        <p class="text-xs text-text-secondary mt-0.5">{{ t('aclTokensDesc') }}</p>
      </div>
      <div class="flex items-center gap-2">
        <button @click="loadTokens" class="btn btn-secondary btn-sm">
          <RefreshCw class="w-3.5 h-3.5" />
          {{ t('refresh') }}
        </button>
        <RouterLink v-if="canWriteACL" to="/consul/acl/token/new" class="btn btn-primary btn-sm">
          <Plus class="w-3.5 h-3.5" />
          {{ t('createToken') }}
        </RouterLink>
      </div>
    </div>

    <!-- Legacy token upgrade hint (upstream token/is-legacy) -->
    <div
      v-if="hasLegacyTokens"
      class="card p-3 border-l-4 border-l-amber-500 flex items-start gap-2 text-xs text-text-secondary"
    >
      <AlertTriangle class="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
      <div>
        <p class="font-medium text-text-primary">{{ t('consulLegacyTokenTitle') }}</p>
        <p class="mt-0.5">{{ t('consulLegacyTokenDesc') }}</p>
      </div>
    </div>

    <!-- Search & Filter Bar -->
    <div class="card">
      <div class="p-3">
        <div class="grid grid-cols-1 md:grid-cols-4 gap-2">
          <div class="md:col-span-2">
            <div class="relative">
              <Search class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-tertiary" />
              <input
                v-model="searchQuery"
                type="text"
                class="input pl-10"
                :placeholder="t('searchTokens')"
              />
            </div>
          </div>
          <div>
            <select v-model="scopeFilter" class="input">
              <option value="">{{ t('consulFilterAll') }}</option>
              <option value="local">{{ t('tokenLocal') }}</option>
              <option value="global">{{ t('tokenGlobal') }}</option>
              <option value="management">{{ t('globalManagement') }}</option>
            </select>
          </div>
          <div>
            <select v-model="sortBy" class="input">
              <option value="newest">{{ t('sortBy') }}: {{ t('createTime') }} ↓</option>
              <option value="oldest">{{ t('sortBy') }}: {{ t('createTime') }} ↑</option>
            </select>
          </div>
        </div>
      </div>
    </div>

    <!-- Token List -->
    <div class="card">
      <div class="overflow-x-auto">
        <table class="table">
          <thead>
            <tr>
              <th>{{ t('accessorId') }}</th>
              <th>{{ t('scope') }}</th>
              <th>{{ t('description') }}</th>
              <th>{{ t('policies') }}</th>
              <th>{{ t('roles') }}</th>
              <th>{{ t('createTime') }}</th>
              <th class="w-32">{{ t('actions') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="store.loading">
              <td colspan="7" class="text-center py-6">
                <Loader2 class="w-5 h-5 animate-spin mx-auto text-primary" />
              </td>
            </tr>
            <tr v-else-if="sortedTokens.length === 0">
              <td colspan="7" class="text-center py-6 text-text-secondary">
                {{ t('noTokens') }}
              </td>
            </tr>
            <tr v-for="token in sortedTokens" :key="token.AccessorID" class="hover:bg-bg-secondary">
              <td>
                <div class="flex items-center gap-1.5 flex-wrap">
                  <span class="font-mono text-xs" :title="token.AccessorID">
                    ...{{ token.AccessorID.slice(-8) }}
                  </span>
                  <span
                    v-if="token.AccessorID === currentAccessorId"
                    class="badge badge-success text-[10px]"
                    :title="t('consulYourToken')"
                  >
                    {{ t('consulYourToken') }}
                  </span>
                  <span
                    v-if="isLegacyToken(token)"
                    class="badge badge-warning text-[10px]"
                    :title="t('consulLegacyRules')"
                  >
                    {{ t('consulLegacyRules') }}
                  </span>
                </div>
              </td>
              <td>
                <span
                  v-if="isGlobalManagement(token)"
                  class="badge bg-red-50 text-red-700 dark:bg-red-950/30 dark:text-red-400"
                >
                  {{ t('globalManagement') }}
                </span>
                <span v-else-if="token.Local" class="badge badge-info">
                  {{ t('tokenLocal') }}
                </span>
                <span v-else class="badge badge-warning">
                  {{ t('tokenGlobal') }}
                </span>
              </td>
              <td>
                <span class="text-text-primary">{{ token.Description || '-' }}</span>
              </td>
              <td>
                <div class="flex flex-wrap gap-1">
                  <span
                    v-for="policy in token.Policies || []"
                    :key="policy.ID"
                    class="badge badge-primary"
                  >
                    {{ policy.Name }}
                  </span>
                  <span v-if="!token.Policies?.length" class="text-text-tertiary">-</span>
                </div>
              </td>
              <td>
                <div class="flex flex-wrap gap-1">
                  <span v-for="role in token.Roles || []" :key="role.ID" class="badge badge-info">
                    {{ role.Name }}
                  </span>
                  <span v-if="!token.Roles?.length" class="text-text-tertiary">-</span>
                </div>
              </td>
              <td class="text-text-secondary text-xs">
                {{ formatTime(token.CreateTime) }}
              </td>
              <td>
                <div class="flex items-center gap-1">
                  <button
                    @click="copySecretId(token)"
                    class="btn btn-ghost btn-sm text-text-secondary"
                    :title="t('copySecretId')"
                  >
                    <ClipboardCopy class="w-3.5 h-3.5" />
                  </button>
                  <RouterLink
                    :to="`/consul/acl/token/${token.AccessorID}/edit`"
                    class="btn btn-ghost btn-sm text-text-secondary"
                    :title="canWriteACL ? t('edit') : t('view')"
                  >
                    <Pencil v-if="canWriteACL" class="w-3.5 h-3.5" />
                    <Eye v-else class="w-3.5 h-3.5" />
                  </RouterLink>
                  <button
                    v-if="token.AccessorID !== currentAccessorId"
                    @click="openConfirm('use', token)"
                    class="btn btn-ghost btn-sm text-text-secondary"
                    :title="t('consulUseToken')"
                  >
                    <LogIn class="w-3.5 h-3.5" />
                  </button>
                  <button
                    v-else
                    @click="openConfirm('logout', token)"
                    class="btn btn-ghost btn-sm text-text-secondary"
                    :title="t('consulLogoutToken')"
                  >
                    <LogOut class="w-3.5 h-3.5" />
                  </button>
                  <button
                    v-if="canWriteACL"
                    @click="handleClone(token)"
                    class="btn btn-ghost btn-sm text-text-secondary"
                    :title="t('consulDuplicateToken')"
                  >
                    <Copy class="w-3.5 h-3.5" />
                  </button>
                  <button
                    v-if="canWriteACL"
                    @click="handleDelete(token)"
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
      <div class="flex items-center justify-between p-4 border-t border-border">
        <div class="text-sm text-text-secondary">
          {{ t('total') }}: {{ sortedTokens.length }} {{ t('items') }}
        </div>
      </div>
    </div>

    <!-- Use / Logout / Delete Confirm Modal -->
    <ConfirmModal
      v-model="showDeleteModal"
      :title="confirmTitle"
      :confirm-text="confirmActionLabel"
      :danger="confirmType === 'delete'"
      @confirm="confirmDelete"
    >
      <div>
        <p class="text-text-secondary">{{ confirmMessage }}</p>
        <p v-if="confirmType === 'delete'" class="text-xs text-text-tertiary mt-2">
          {{ t('deleteTokenWarning') }}
        </p>
      </div>
    </ConfirmModal>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import {
  Plus,
  RefreshCw,
  Trash2,
  Pencil,
  Loader2,
  Copy,
  Search,
  ClipboardCopy,
  LogIn,
  LogOut,
  AlertTriangle,
  Eye,
} from '@lucide/vue'
import { useI18n } from '@/i18n'
import { useConsulStore } from '@/stores/consul'
import { useConsulACLStore } from '@/stores/consul-acl'
import { useConsulAbilities } from '@/composables/useConsulAbilities'
import { useConsulLiveList } from '@/composables/useConsulLiveList'
import consulApi from '@/api/consul'
import { toast } from '@/utils/error'
import { logger } from '@/utils/logger'
import ConfirmModal from '@/components/common/ConfirmModal.vue'
import type { ConsulACLToken } from '@/types/consul'

const { t } = useI18n()
const store = useConsulStore()
const aclStore = useConsulACLStore()
const abilities = useConsulAbilities()
const { canWriteACL } = abilities

// State
const showDeleteModal = ref(false)
const tokenToDelete = ref<ConsulACLToken | null>(null)
const confirmType = ref<'delete' | 'use' | 'logout'>('delete')
const searchQuery = ref('')
const scopeFilter = ref('')
const sortBy = ref('newest')

const currentAccessorId = computed(() => aclStore.currentToken?.AccessorID || '')
const hasLegacyTokens = computed(() => aclStore.aclTokens.some(isLegacyToken))

const confirmTitle = computed(() => {
  switch (confirmType.value) {
    case 'use':
      return t('consulConfirmUseToken')
    case 'logout':
      return t('consulConfirmLogoutToken')
    default:
      return t('confirmDelete')
  }
})

const confirmActionLabel = computed(() => {
  switch (confirmType.value) {
    case 'use':
      return t('consulUseToken')
    case 'logout':
      return t('consulLogoutToken')
    default:
      return t('delete')
  }
})

const confirmMessage = computed(() => {
  switch (confirmType.value) {
    case 'use':
      return t('consulConfirmUseTokenDesc')
    case 'logout':
      return t('consulConfirmLogoutTokenDesc')
    default:
      return t('confirmDeleteToken')
  }
})

// Helpers
const MANAGEMENT_POLICY_NAME = 'global-management'

function isGlobalManagement(token: ConsulACLToken): boolean {
  return (token.Policies || []).some((p) => p.Name === MANAGEMENT_POLICY_NAME)
}

/** Upstream `token/is-legacy`: non-empty Rules takes priority over Legacy flag. */
function isLegacyToken(token: ConsulACLToken): boolean {
  if (token.Rules != null) return token.Rules.trim() !== ''
  return token.Legacy === true
}

function formatTime(time: string): string {
  if (!time) return '-'
  try {
    return new Date(time).toLocaleString()
  } catch {
    return time
  }
}

// Filtered & sorted tokens
const filteredTokens = computed(() => {
  let tokens = store.aclTokens

  if (searchQuery.value) {
    const q = searchQuery.value.toLowerCase()
    tokens = tokens.filter((t) => {
      if (t.AccessorID.toLowerCase().includes(q)) return true
      if (t.Description?.toLowerCase().includes(q)) return true
      if (t.Policies?.some((p) => p.Name.toLowerCase().includes(q))) return true
      if (t.Roles?.some((r) => r.Name.toLowerCase().includes(q))) return true
      return false
    })
  }

  if (scopeFilter.value) {
    switch (scopeFilter.value) {
      case 'local':
        tokens = tokens.filter((t) => t.Local)
        break
      case 'global':
        tokens = tokens.filter((t) => !t.Local)
        break
      case 'management':
        tokens = tokens.filter((t) => isGlobalManagement(t))
        break
    }
  }

  return tokens
})

const sortedTokens = computed(() => {
  const tokens = [...filteredTokens.value]
  tokens.sort((a, b) => {
    const da = new Date(a.CreateTime || 0).getTime()
    const db = new Date(b.CreateTime || 0).getTime()
    return sortBy.value === 'newest' ? db - da : da - db
  })
  return tokens
})

// Copy SecretID
async function copySecretId(token: ConsulACLToken) {
  try {
    const response = await consulApi.getACLToken(token.AccessorID)
    const secretId = response.data.SecretID
    if (secretId) {
      await navigator.clipboard.writeText(secretId)
      toast.success(t('copiedToClipboard'))
    }
  } catch (error) {
    logger.error('Failed to copy secret ID:', error)
    toast.apiError(error)
  }
}

// Actions
async function loadTokens() {
  try {
    await store.fetchACLTokens()
  } catch (error) {
    logger.error('Failed to fetch ACL tokens:', error)
    toast.apiError(error)
  }
}

async function handleClone(token: ConsulACLToken) {
  try {
    await consulApi.cloneACLToken(token.AccessorID)
    toast.success(t('success'))
    await loadTokens()
  } catch (error) {
    logger.error('Failed to clone ACL token:', error)
    toast.apiError(error)
  }
}

function handleDelete(token: ConsulACLToken) {
  confirmType.value = 'delete'
  tokenToDelete.value = token
  showDeleteModal.value = true
}

function openConfirm(type: 'use' | 'logout', token: ConsulACLToken) {
  confirmType.value = type
  tokenToDelete.value = token
  showDeleteModal.value = true
}

async function confirmDelete() {
  if (!tokenToDelete.value) return
  const token = tokenToDelete.value
  try {
    if (confirmType.value === 'use') {
      await aclStore.useToken(token.AccessorID)
      abilities.reset()
      await abilities.fetchPermissions()
      toast.success(t('success'))
    } else if (confirmType.value === 'logout') {
      aclStore.logoutToken()
      abilities.reset()
      await abilities.fetchPermissions()
      toast.success(t('success'))
    } else {
      await consulApi.deleteACLToken(token.AccessorID)
      toast.success(t('success'))
    }
    showDeleteModal.value = false
    tokenToDelete.value = null
    await loadTokens()
  } catch (error) {
    logger.error('Failed to apply ACL token action:', error)
    toast.apiError(error)
  }
}

const liveList = useConsulLiveList({
  indexKey: 'acl-tokens',
  queryFn: (params, signal) => aclStore.fetchACLTokens(params, signal),
  onPlainFetch: loadTokens,
})

// Lifecycle
onMounted(() => {
  aclStore.fetchCurrentToken()
  liveList.initialize()
})
</script>
