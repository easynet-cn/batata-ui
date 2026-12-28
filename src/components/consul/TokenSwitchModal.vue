<template>
  <FormModal v-model="visible" :title="t('consulSwitchToken')" hide-footer>
    <div class="space-y-3">
      <p class="text-xs text-text-secondary">{{ t('consulSwitchTokenDesc') }}</p>
      <div v-if="loading" class="flex items-center justify-center py-4">
        <Loader2 class="w-5 h-5 animate-spin text-primary" />
      </div>
      <div v-else class="space-y-1.5 max-h-80 overflow-y-auto">
        <button
          v-for="token in tokens"
          :key="token.AccessorID"
          type="button"
          :disabled="switching"
          @click="selectToken(token)"
          class="w-full text-left p-2.5 rounded-xl border transition-colors"
          :class="
            token.AccessorID === currentAccessorId
              ? 'border-fuchsia-500 bg-fuchsia-50 dark:bg-fuchsia-950/30'
              : 'border-border hover:bg-bg-secondary'
          "
        >
          <div class="flex items-center justify-between gap-2">
            <span class="font-mono text-xs text-text-primary">
              ...{{ token.AccessorID.slice(-8) }}
            </span>
            <span
              v-if="token.AccessorID === currentAccessorId"
              class="badge badge-success text-[10px]"
            >
              {{ t('consulYourToken') }}
            </span>
            <span v-else class="text-xs text-primary">{{ t('consulUseToken') }}</span>
          </div>
          <p v-if="token.Description" class="text-xs text-text-secondary mt-1 truncate">
            {{ token.Description }}
          </p>
        </button>
        <p v-if="tokens.length === 0" class="text-center py-4 text-xs text-text-secondary">
          {{ t('noTokens') }}
        </p>
      </div>
      <div class="pt-2 border-t border-border">
        <button
          type="button"
          :disabled="switching"
          @click="logout"
          class="btn btn-secondary w-full text-danger"
        >
          <LogOut class="w-3.5 h-3.5" />
          {{ t('consulLogoutToken') }}
        </button>
      </div>
    </div>
  </FormModal>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { Loader2, LogOut } from '@lucide/vue'
import { useI18n } from '@/i18n'
import { useConsulACLStore } from '@/stores/consul-acl'
import { useConsulAbilities } from '@/composables/useConsulAbilities'
import { toast } from '@/utils/error'
import { logger } from '@/utils/logger'
import FormModal from '@/components/common/FormModal.vue'
import type { ConsulACLToken } from '@/types/consul'

const props = defineProps<{ modelValue: boolean }>()
const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  switched: []
}>()

const { t } = useI18n()
const aclStore = useConsulACLStore()
const abilities = useConsulAbilities()

const visible = computed({
  get: () => props.modelValue,
  set: (value: boolean) => emit('update:modelValue', value),
})

const tokens = ref<ConsulACLToken[]>([])
const loading = ref(false)
const switching = ref(false)
const currentAccessorId = computed(() => aclStore.currentToken?.AccessorID || '')

async function loadTokens() {
  loading.value = true
  try {
    await Promise.all([aclStore.fetchCurrentToken(), aclStore.fetchACLTokens()])
    tokens.value = aclStore.aclTokens
  } catch (err) {
    logger.error('Failed to load Consul tokens:', err)
    toast.apiError(err)
  } finally {
    loading.value = false
  }
}

async function selectToken(token: ConsulACLToken) {
  if (token.AccessorID === currentAccessorId.value) {
    visible.value = false
    return
  }
  switching.value = true
  try {
    await aclStore.useToken(token.AccessorID)
    abilities.reset()
    await abilities.fetchPermissions()
    toast.success(t('success'))
    visible.value = false
    emit('switched')
  } catch (err) {
    logger.error('Failed to switch Consul token:', err)
    toast.apiError(err)
  } finally {
    switching.value = false
  }
}

async function logout() {
  switching.value = true
  try {
    aclStore.logoutToken()
    abilities.reset()
    await abilities.fetchPermissions()
    toast.success(t('success'))
    visible.value = false
    emit('switched')
  } catch (err) {
    logger.error('Failed to logout Consul token:', err)
    toast.apiError(err)
  } finally {
    switching.value = false
  }
}

watch(
  () => props.modelValue,
  (open) => {
    if (open) loadTokens()
  },
)
</script>
