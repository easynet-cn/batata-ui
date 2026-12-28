<template>
  <Teleport to="body">
    <div v-if="modelValue" class="modal-backdrop" @click="handleClose" role="presentation">
      <div
        class="modal"
        role="dialog"
        aria-modal="true"
        :aria-label="t('visibilityAuthorization')"
        @click.stop
        @keydown.escape="handleClose"
      >
        <div class="modal-header">
          <h3 class="text-sm font-semibold text-text-primary">
            {{ t('visibilityAuthorization') }}
          </h3>
          <button @click="handleClose" class="btn btn-ghost btn-sm" :aria-label="t('close')">
            <X class="w-3.5 h-3.5" />
          </button>
        </div>
        <div class="modal-body space-y-3">
          <div>
            <label class="block text-xs font-medium text-text-secondary mb-1">
              {{ t('selectNamespace') }}
            </label>
            <input :value="namespaceId" class="input" disabled />
          </div>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-medium text-text-secondary mb-1">
                {{ t('visibilityResourceType') }}
              </label>
              <input :value="resourceType" class="input" disabled />
            </div>
            <div>
              <label class="block text-xs font-medium text-text-secondary mb-1">
                {{ t('visibilityResourceName') }}
              </label>
              <input :value="resourceName" class="input" disabled />
            </div>
          </div>
          <div>
            <label class="block text-xs font-medium text-text-secondary mb-1">
              {{ t('username') }}
            </label>
            <input
              v-model="username"
              list="visibility-user-options"
              class="input"
              :placeholder="t('selectUserPlaceholder')"
              :disabled="submitting"
            />
            <datalist id="visibility-user-options">
              <option v-for="user in users" :key="user" :value="user" />
            </datalist>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-medium text-text-secondary mb-1">
                {{ t('action') }}
              </label>
              <select v-model="action" class="input" :disabled="submitting">
                <option value="r">{{ t('visibilityRead') }}</option>
                <option value="w">{{ t('visibilityReadWrite') }}</option>
              </select>
            </div>
            <div>
              <label class="block text-xs font-medium text-text-secondary mb-1">
                {{ t('visibilityOperation') }}
              </label>
              <select v-model="operation" class="input" :disabled="submitting">
                <option value="grant">{{ t('visibilityGrant') }}</option>
                <option value="revoke">{{ t('visibilityRevoke') }}</option>
              </select>
            </div>
          </div>
          <p
            v-if="errorMessage"
            class="rounded border border-danger/30 bg-danger/5 px-3 py-2 text-xs text-danger"
          >
            {{ errorMessage }}
          </p>
        </div>
        <div class="modal-footer">
          <button @click="handleClose" class="btn btn-secondary" :disabled="submitting">
            {{ t('cancel') }}
          </button>
          <button @click="handleSubmit" class="btn btn-primary" :disabled="submitting">
            <Loader2 v-if="submitting" class="w-3.5 h-3.5 animate-spin" />
            {{ t('confirm') }}
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { Loader2, X } from '@lucide/vue'
import { useI18n } from '@/i18n'
import batataApi from '@/api/batata'
import { toast } from '@/utils/error'
import { logger } from '@/utils/logger'
import type { VisibilityAuthorizationRequest } from '@/types'

type VisibilityAction = VisibilityAuthorizationRequest['action']
type VisibilityOperation = 'grant' | 'revoke'

const props = defineProps<{
  modelValue: boolean
  namespaceId: string
  resourceType: string
  resourceName: string
}>()

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  success: []
}>()

const { t } = useI18n()

const operation = ref<VisibilityOperation>('grant')
const action = ref<VisibilityAction>('r')
const username = ref('')
const users = ref<string[]>([])
const submitting = ref(false)
const errorMessage = ref('')

const resetState = () => {
  operation.value = 'grant'
  action.value = 'r'
  username.value = ''
  errorMessage.value = ''
}

const fetchUsers = async () => {
  try {
    const res = await batataApi.getUserList({ pageNo: 1, pageSize: 500, search: 'blur' })
    users.value = (res.data.data?.pageItems || []).map((item) => item.username)
  } catch (err) {
    logger.error('Failed to fetch users for visibility authorization:', err)
    users.value = []
  }
}

watch(
  () => props.modelValue,
  (open) => {
    if (open) {
      resetState()
      fetchUsers()
    }
  },
)

const handleClose = () => emit('update:modelValue', false)

const getErrorMessage = (error: unknown): string => {
  const data = (error as { response?: { data?: { message?: unknown; data?: unknown } } })?.response
    ?.data
  if (typeof data?.data === 'string' && data.data.trim()) return data.data
  if (typeof data?.message === 'string' && data.message.trim()) return data.message
  if (error instanceof Error && error.message.trim()) return error.message
  return t('requestFailed')
}

const handleSubmit = async () => {
  if (!username.value.trim()) {
    errorMessage.value = t('visibilityUsernameRequired')
    return
  }
  submitting.value = true
  errorMessage.value = ''
  try {
    const request: VisibilityAuthorizationRequest = {
      namespaceId: props.namespaceId,
      resourceType: props.resourceType,
      resourceName: props.resourceName,
      username: username.value.trim(),
      action: action.value,
    }
    if (operation.value === 'grant') {
      await batataApi.grantVisibility(request)
      toast.success(t('visibilityGrantSuccess'))
    } else {
      await batataApi.revokeVisibility(request)
      toast.success(t('visibilityRevokeSuccess'))
    }
    emit('success')
    handleClose()
  } catch (error) {
    logger.error('Visibility authorization failed:', error)
    errorMessage.value = getErrorMessage(error)
  } finally {
    submitting.value = false
  }
}
</script>
