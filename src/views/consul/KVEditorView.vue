<template>
  <div class="space-y-6">
    <!-- Page Header -->
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-xl font-bold text-gray-900 dark:text-gray-100">
          {{ isEditMode ? t('consulEditKV') : t('consulCreateKV') }}
        </h1>
        <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">
          {{ isEditMode ? t('consulEditKVDesc') : t('consulCreateKVDesc') }}
        </p>
      </div>
      <RouterLink
        to="/consul/kv"
        class="flex items-center gap-2 px-5 py-2 text-sm font-bold text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-700 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
      >
        <ArrowLeft :size="16" />
        {{ t('consulBackToKVList') }}
      </RouterLink>
    </div>

    <!-- Lock session warning (upstream Consul::LockSession::Notifications) -->
    <div
      v-if="lockSessionId"
      class="p-4 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-xl flex items-start gap-2"
    >
      <AlertTriangle :size="18" class="text-amber-500 shrink-0 mt-0.5" />
      <div class="text-sm text-amber-800 dark:text-amber-300">
        <p class="font-bold">{{ t('consulLockSession') }}</p>
        <p class="mt-1 text-xs">{{ t('consulLockSessionWarning') }}</p>
      </div>
    </div>

    <!-- Editor Form -->
    <div
      class="p-6 bg-white rounded-2xl shadow-sm border border-gray-200 dark:bg-gray-900 dark:border-gray-800"
    >
      <!-- Loading state -->
      <div v-if="loadingDetail" class="text-center py-12 text-gray-400 dark:text-gray-500">
        <RefreshCw :size="24" class="mx-auto mb-2 animate-spin" />
        <p class="text-sm">{{ t('loading') }}</p>
      </div>

      <form v-else @submit.prevent="handleSave" class="space-y-6">
        <!-- Key Input -->
        <div>
          <label class="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">
            {{ t('consulKVKey') }}
          </label>
          <input
            v-model="form.key"
            type="text"
            :placeholder="t('consulKVKeyPlaceholder')"
            :disabled="isEditMode"
            class="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-fuchsia-500 focus:border-transparent dark:bg-gray-800 dark:border-gray-700 dark:text-gray-100 disabled:opacity-60 disabled:cursor-not-allowed"
          />
          <p class="text-xs text-gray-500 dark:text-gray-400 mt-1">
            {{ t('consulKVKeyHint') }}
          </p>
        </div>

        <!-- Value editor: syntax-highlighted code mode (default, matching
             upstream Consul) with a toggle back to a plain textarea -->
        <div>
          <div class="flex items-center justify-between mb-2">
            <label class="block text-sm font-bold text-gray-700 dark:text-gray-300">
              {{ t('consulKVValue') }}
            </label>
            <label
              class="flex items-center gap-2 text-xs font-medium text-gray-600 dark:text-gray-400 cursor-pointer"
            >
              <input
                v-model="codeMode"
                type="checkbox"
                class="rounded border-gray-300 text-fuchsia-600 focus:ring-fuchsia-500"
              />
              {{ t('consulKVCodeMode') }}
            </label>
          </div>
          <CodeEditor
            v-if="codeMode"
            v-model="form.value"
            language="yaml"
            :min-height="'320px'"
            :placeholder="t('consulKVValuePlaceholder')"
          />
          <textarea
            v-else
            v-model="form.value"
            rows="12"
            :placeholder="t('consulKVValuePlaceholder')"
            class="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-fuchsia-500 focus:border-transparent dark:bg-gray-800 dark:border-gray-700 dark:text-gray-100 font-mono resize-y"
          ></textarea>
        </div>

        <!-- Flags Input -->
        <div>
          <label class="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">
            {{ t('consulKVFlags') }}
          </label>
          <input
            v-model.number="form.flags"
            type="number"
            min="0"
            :placeholder="t('consulKVFlagsPlaceholder')"
            class="w-full max-w-xs px-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-fuchsia-500 focus:border-transparent dark:bg-gray-800 dark:border-gray-700 dark:text-gray-100"
          />
          <p class="text-xs text-gray-500 dark:text-gray-400 mt-1">
            {{ t('consulKVFlagsHint') }}
          </p>
        </div>

        <!-- Error Message -->
        <div
          v-if="errorMsg"
          class="p-4 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 rounded-xl"
        >
          <p class="text-sm text-red-700 dark:text-red-400">{{ errorMsg }}</p>
        </div>

        <!-- Action Buttons -->
        <div
          class="flex items-center justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-800"
        >
          <RouterLink
            to="/consul/kv"
            class="px-5 py-2 text-sm font-bold text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-700 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
          >
            {{ t('cancel') }}
          </RouterLink>
          <button
            type="submit"
            :disabled="saving || !form.key.trim()"
            class="flex items-center gap-2 px-5 py-2 text-sm font-bold text-white bg-fuchsia-600 rounded-xl hover:bg-fuchsia-700 transition-colors disabled:opacity-50"
          >
            <Save :size="16" />
            {{ saving ? t('loading') : t('save') }}
          </button>
        </div>
      </form>
    </div>

    <!-- Lock Session details (upstream Consul::LockSession::Form) -->
    <div
      v-if="lockSession"
      class="p-6 bg-white rounded-2xl shadow-sm border border-gray-200 dark:bg-gray-900 dark:border-gray-800 space-y-4"
    >
      <h2 class="text-sm font-bold text-gray-900 dark:text-gray-100">
        {{ t('consulLockSession') }}
      </h2>
      <dl class="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
        <div>
          <dt class="text-xs text-gray-500 dark:text-gray-400 mb-0.5">ID</dt>
          <dd class="font-mono text-xs text-gray-900 dark:text-gray-100">{{ lockSession.ID }}</dd>
        </div>
        <div>
          <dt class="text-xs text-gray-500 dark:text-gray-400 mb-0.5">{{ t('node') }}</dt>
          <dd>
            <RouterLink
              :to="`/consul/catalog/node/${lockSession.Node}`"
              class="text-fuchsia-600 hover:underline"
            >
              {{ lockSession.Node }}
            </RouterLink>
          </dd>
        </div>
        <div>
          <dt class="text-xs text-gray-500 dark:text-gray-400 mb-0.5">
            {{ t('consulSessionLockDelay') }}
          </dt>
          <dd class="text-gray-900 dark:text-gray-100">{{ lockSession.LockDelay }}s</dd>
        </div>
        <div>
          <dt class="text-xs text-gray-500 dark:text-gray-400 mb-0.5">{{ t('ttl') }}</dt>
          <dd class="text-gray-900 dark:text-gray-100">{{ lockSession.TTL || '-' }}</dd>
        </div>
        <div>
          <dt class="text-xs text-gray-500 dark:text-gray-400 mb-0.5">{{ t('behavior') }}</dt>
          <dd class="text-gray-900 dark:text-gray-100">{{ lockSession.Behavior || '-' }}</dd>
        </div>
        <div>
          <dt class="text-xs text-gray-500 dark:text-gray-400 mb-0.5">
            {{ t('healthChecks') }}
          </dt>
          <dd class="text-gray-900 dark:text-gray-100">
            {{ lockSession.Checks?.length ? lockSession.Checks.join(', ') : '-' }}
          </dd>
        </div>
      </dl>
      <div class="pt-3 border-t border-gray-200 dark:border-gray-800">
        <button
          type="button"
          @click="showInvalidateModal = true"
          class="flex items-center gap-2 px-4 py-2 text-sm font-bold text-white bg-red-600 rounded-xl hover:bg-red-700 transition-colors"
        >
          <Trash2 :size="16" />
          {{ t('consulInvalidateSession') }}
        </button>
      </div>
    </div>

    <ConfirmModal
      v-model="showInvalidateModal"
      :title="t('consulConfirmInvalidateSession')"
      :confirm-text="t('consulInvalidateSession')"
      :loading="invalidating"
      danger
      @confirm="confirmInvalidate"
    >
      <p class="text-text-secondary">{{ t('consulConfirmInvalidateSessionDesc') }}</p>
    </ConfirmModal>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { ArrowLeft, Save, RefreshCw, AlertTriangle, Trash2 } from '@lucide/vue'
import { useI18n } from '@/i18n'
import consulApi from '@/api/consul'
import { toast } from '@/utils/error'
import { logger } from '@/utils/logger'
import { decodeBase64 } from '@/utils/base64'
import CodeEditor from '@/components/common/CodeEditor.vue'
import ConfirmModal from '@/components/common/ConfirmModal.vue'
import type { ConsulSession } from '@/types/consul'

const { t } = useI18n()
const route = useRoute()
const router = useRouter()

// Syntax-highlighted code mode is on by default, matching upstream Consul
// (whose "Code" toggle defaults to true). Users can flip to a plain textarea.
const codeMode = ref(true)

const isEditMode = computed(() => route.query.mode === 'edit')
const editKey = computed(() => (route.query.key as string) || '')

const loadingDetail = ref(false)
const saving = ref(false)
const errorMsg = ref('')
const lockSessionId = ref('')
const lockSession = ref<ConsulSession | null>(null)
const showInvalidateModal = ref(false)
const invalidating = ref(false)

const form = reactive({
  key: '',
  value: '',
  flags: 0,
})

// Load existing KV pair data for editing
async function loadKVData() {
  if (!isEditMode.value || !editKey.value) return
  loadingDetail.value = true
  try {
    const response = await consulApi.getKV(editKey.value)
    if (response.data && response.data.length > 0) {
      const kvPair = response.data[0]!
      form.key = kvPair.Key
      form.value = decodeBase64(kvPair.Value)
      form.flags = kvPair.Flags
      lockSessionId.value = kvPair.Session || ''
      if (lockSessionId.value) {
        try {
          const sessionRes = await consulApi.getSession(lockSessionId.value)
          lockSession.value = sessionRes.data?.[0] || null
        } catch (sessionErr) {
          // Session:read permission may be absent; the key's Session ID is still shown.
          logger.warn('Failed to load lock session details:', sessionErr)
          lockSession.value = null
        }
      }
    }
  } catch (err) {
    logger.error('Failed to load KV pair:', err)
    errorMsg.value = t('consulKVLoadError')
  } finally {
    loadingDetail.value = false
  }
}

async function confirmInvalidate() {
  if (!lockSession.value) return
  invalidating.value = true
  try {
    await consulApi.destroySession(lockSession.value.ID)
    showInvalidateModal.value = false
    toast.success(t('consulSessionInvalidated'))
    lockSession.value = null
    lockSessionId.value = ''
  } catch (err) {
    logger.error('Failed to invalidate lock session:', err)
    toast.apiError(err)
  } finally {
    invalidating.value = false
  }
}

// Save handler
async function handleSave() {
  if (!form.key.trim()) {
    errorMsg.value = t('requiredFieldsMissing')
    return
  }

  saving.value = true
  errorMsg.value = ''
  try {
    // Send raw value - batata-server will handle base64 encoding
    await consulApi.putKV(form.key, form.value, form.flags || undefined)
    router.push('/consul/kv')
  } catch (err) {
    logger.error('Failed to save KV pair:', err)
    errorMsg.value = t('consulKVSaveError')
  } finally {
    saving.value = false
  }
}

onMounted(() => {
  if (isEditMode.value && editKey.value) {
    form.key = editKey.value
    loadKVData()
  }
})
</script>
