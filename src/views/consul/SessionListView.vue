<template>
  <div class="space-y-3">
    <!-- Page Header -->
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-base font-semibold text-text-primary">{{ t('consulSessions') }}</h1>
        <p class="text-xs text-text-secondary mt-0.5">{{ t('consulSessionsDesc') }}</p>
      </div>
      <div class="flex items-center gap-2">
        <button @click="loadSessions" class="btn btn-secondary btn-sm">
          <RefreshCw class="w-3.5 h-3.5" />
          {{ t('refresh') }}
        </button>
        <button @click="openCreateModal" class="btn btn-primary btn-sm">
          <Plus class="w-3.5 h-3.5" />
          {{ t('createSession') }}
        </button>
      </div>
    </div>

    <!-- Search -->
    <div class="card">
      <div class="p-3">
        <div class="relative">
          <Search class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-tertiary" />
          <input
            v-model="searchQuery"
            type="text"
            class="input pl-10"
            :placeholder="t('searchSessions')"
          />
        </div>
      </div>
    </div>

    <!-- Session List -->
    <div class="card">
      <div class="overflow-x-auto">
        <table class="table">
          <thead>
            <tr>
              <th>{{ t('sessionId') }}</th>
              <th>{{ t('name') }}</th>
              <th>{{ t('node') }}</th>
              <th>{{ t('ttl') }}</th>
              <th>{{ t('behavior') }}</th>
              <th>{{ t('checks') }}</th>
              <th class="w-24">{{ t('actions') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="store.loading">
              <td colspan="7" class="text-center py-6">
                <Loader2 class="w-5 h-5 animate-spin mx-auto text-primary" />
              </td>
            </tr>
            <tr v-else-if="filteredSessions.length === 0">
              <td colspan="7" class="text-center py-6 text-text-secondary">
                {{ t('noSessions') }}
              </td>
            </tr>
            <tr v-for="session in filteredSessions" :key="session.ID" class="hover:bg-bg-secondary">
              <td>
                <RouterLink
                  :to="{ name: 'consul-session-detail', params: { id: session.ID } }"
                  class="font-mono text-xs text-fuchsia-600 dark:text-fuchsia-400 hover:underline"
                  :title="session.ID"
                >
                  {{ truncateId(session.ID) }}
                </RouterLink>
              </td>
              <td>
                <span class="font-medium text-text-primary">{{ session.Name || '-' }}</span>
              </td>
              <td>
                <span class="text-text-secondary">{{ session.Node }}</span>
              </td>
              <td>
                <span class="text-text-secondary">{{ session.TTL || '-' }}</span>
              </td>
              <td>
                <span
                  :class="[
                    'badge',
                    session.Behavior === 'release' ? 'badge-success' : 'badge-danger',
                  ]"
                >
                  {{ session.Behavior === 'release' ? t('release') : t('delete') }}
                </span>
              </td>
              <td>
                <div class="flex flex-wrap gap-1">
                  <span
                    v-for="check in session.Checks || []"
                    :key="check"
                    class="badge badge-info text-[10px]"
                  >
                    {{ check }}
                  </span>
                  <span v-if="!session.Checks?.length" class="text-text-tertiary">-</span>
                </div>
              </td>
              <td>
                <div class="flex items-center gap-1">
                  <RouterLink
                    :to="{ name: 'consul-session-detail', params: { id: session.ID } }"
                    class="btn btn-ghost btn-sm text-primary"
                    :title="t('details')"
                  >
                    <Eye class="w-3.5 h-3.5" />
                  </RouterLink>
                  <button
                    @click="handleDestroy(session)"
                    class="btn btn-ghost btn-sm text-danger"
                    :title="t('destroy')"
                  >
                    <Trash2 class="w-3.5 h-3.5" />
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Create Session Modal -->
    <FormModal
      v-model="showCreateModal"
      :title="t('createSession')"
      :submit-text="t('create')"
      :loading="creating"
      @submit="submitCreate"
    >
      <div class="space-y-3">
        <div>
          <label class="block text-xs font-medium text-text-primary mb-1">
            {{ t('sessionName') }}
          </label>
          <input v-model="createForm.Name" type="text" class="input" placeholder="my-session" />
        </div>
        <div>
          <label class="block text-xs font-medium text-text-primary mb-1">
            {{ t('sessionNode') }}
          </label>
          <input v-model="createForm.Node" type="text" class="input" placeholder="node-name" />
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-medium text-text-primary mb-1">
              {{ t('sessionTTL') }}
            </label>
            <input v-model="createForm.TTL" type="text" class="input" placeholder="15s" />
          </div>
          <div>
            <label class="block text-xs font-medium text-text-primary mb-1">
              {{ t('sessionLockDelay') }}
            </label>
            <input v-model="createForm.LockDelay" type="text" class="input" placeholder="15s" />
          </div>
        </div>
        <div>
          <label class="block text-xs font-medium text-text-primary mb-1">
            {{ t('sessionBehavior') }}
          </label>
          <select v-model="createForm.Behavior" class="input">
            <option value="release">{{ t('release') }}</option>
            <option value="delete">{{ t('delete') }}</option>
          </select>
        </div>
      </div>
    </FormModal>

    <!-- Destroy Confirm Modal -->
    <ConfirmModal
      v-model="showDestroyModal"
      :title="t('confirmDelete')"
      :confirm-text="t('destroy')"
      danger
      @confirm="confirmDestroy"
    >
      <div>
        <p class="text-text-secondary">{{ t('confirmDestroySession') }}</p>
        <p class="text-xs text-text-tertiary mt-2">
          <span class="font-mono text-text-primary">
            {{ truncateId(sessionToDestroy?.ID || '') }}
          </span>
          - {{ t('destroySessionWarning') }}
        </p>
      </div>
    </ConfirmModal>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import { RefreshCw, Trash2, Loader2, Plus, Search, Eye } from '@lucide/vue'
import { useI18n } from '@/i18n'
import { useConsulStore } from '@/stores/consul'
import { useConsulMeshStore } from '@/stores/consul-mesh'
import { useConsulLiveList } from '@/composables/useConsulLiveList'
import consulApi from '@/api/consul'
import { toast } from '@/utils/error'
import { logger } from '@/utils/logger'
import FormModal from '@/components/common/FormModal.vue'
import ConfirmModal from '@/components/common/ConfirmModal.vue'
import type { ConsulSession } from '@/types/consul'

const { t } = useI18n()
const store = useConsulStore()

// State
const showDestroyModal = ref(false)
const sessionToDestroy = ref<ConsulSession | null>(null)
const showCreateModal = ref(false)
const creating = ref(false)
const searchQuery = ref('')

const filteredSessions = computed(() => {
  if (!searchQuery.value) return store.sessions
  const q = searchQuery.value.toLowerCase()
  return store.sessions.filter(
    (s) =>
      s.ID.toLowerCase().includes(q) ||
      (s.Name || '').toLowerCase().includes(q) ||
      s.Node.toLowerCase().includes(q),
  )
})

const createForm = reactive({
  Name: '',
  Node: '',
  TTL: '15s',
  LockDelay: '15s',
  Behavior: 'release' as 'release' | 'delete',
})

// Helpers
function truncateId(id: string): string {
  if (!id) return '-'
  return id.length > 8 ? `${id.substring(0, 8)}...` : id
}

// Actions
async function loadSessions() {
  try {
    await store.fetchSessions()
  } catch (error) {
    logger.error('Failed to fetch sessions:', error)
    toast.apiError(error)
  }
}

function openCreateModal() {
  Object.assign(createForm, {
    Name: '',
    Node: '',
    TTL: '15s',
    LockDelay: '15s',
    Behavior: 'release',
  })
  showCreateModal.value = true
}

async function submitCreate() {
  creating.value = true
  try {
    const data: Record<string, unknown> = {
      Behavior: createForm.Behavior,
    }
    if (createForm.Name) data.Name = createForm.Name
    if (createForm.Node) data.Node = createForm.Node
    if (createForm.TTL) data.TTL = createForm.TTL
    if (createForm.LockDelay) data.LockDelay = createForm.LockDelay
    await consulApi.createSession(data as Partial<ConsulSession>)
    showCreateModal.value = false
    toast.success(t('success'))
    await loadSessions()
  } catch (error) {
    logger.error('Failed to create session:', error)
    toast.apiError(error)
  } finally {
    creating.value = false
  }
}

function handleDestroy(session: ConsulSession) {
  sessionToDestroy.value = session
  showDestroyModal.value = true
}

async function confirmDestroy() {
  if (!sessionToDestroy.value) return
  try {
    await consulApi.destroySession(sessionToDestroy.value.ID)
    showDestroyModal.value = false
    toast.success(t('success'))
    await loadSessions()
  } catch (error) {
    logger.error('Failed to destroy session:', error)
    toast.apiError(error)
  }
}

// Lifecycle
const meshStore = useConsulMeshStore()
const liveList = useConsulLiveList({
  indexKey: 'sessions',
  queryFn: (params, signal) => meshStore.fetchSessions(undefined, params, signal),
  onPlainFetch: loadSessions,
})

onMounted(() => {
  liveList.initialize()
})
</script>
