<template>
  <FormModal v-model="visible" :title="t('apolloAppNamespaces')" hide-footer>
    <div class="space-y-4">
      <div class="flex justify-end">
        <button class="btn btn-primary btn-sm" @click="focusCreate">
          {{ t('apolloCreateAppNamespace') }}
        </button>
      </div>
      <div class="card overflow-hidden mb-4">
        <table class="w-full text-sm">
          <thead class="bg-bg-secondary text-text-secondary">
            <tr>
              <th class="text-left px-4 py-2">{{ t('apolloNamespaceName') }}</th>
              <th class="text-left px-4 py-2">{{ t('apolloFormat') }}</th>
              <th class="text-left px-4 py-2">{{ t('apolloIsPublic') }}</th>
              <th class="text-right px-4 py-2"></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="ns in appNamespaces" :key="ns.name" class="border-t border-border">
              <td class="px-4 py-2 text-text-primary">{{ ns.name }}</td>
              <td class="px-4 py-2 text-text-secondary">{{ ns.format }}</td>
              <td class="px-4 py-2 text-text-secondary">
                {{ ns.isPublic ? t('apolloIsPublic') : t('apolloPrivate') }}
              </td>
              <td class="px-4 py-2 text-right">
                <button
                  class="btn btn-ghost btn-sm text-danger"
                  :title="t('delete')"
                  @click="deleteAppNamespace(ns)"
                >
                  <Trash2 class="w-4 h-4" />
                </button>
              </td>
            </tr>
            <tr v-if="appNamespaces.length === 0">
              <td colspan="4" class="text-center py-6 text-text-secondary">{{ t('noData') }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="space-y-3 border-t border-border pt-4">
        <div class="font-medium text-sm">{{ t('apolloCreateAppNamespace') }}</div>
        <div>
          <label class="block text-xs mb-1">{{ t('apolloNamespaceName') }} *</label>
          <input ref="nameInput" v-model="form.name" class="input" />
        </div>
        <div class="flex gap-3">
          <div class="flex-1">
            <label class="block text-xs mb-1">{{ t('apolloFormat') }}</label>
            <select v-model="form.format" class="input">
              <option v-for="f in formatOptions" :key="f" :value="f">{{ f }}</option>
            </select>
          </div>
          <div class="flex items-center gap-2 pt-5">
            <input type="checkbox" v-model="form.isPublic" :id="`apub-${appId}`" />
            <label :for="`apub-${appId}`" class="text-xs">{{ t('apolloIsPublic') }}</label>
          </div>
        </div>
        <div class="flex justify-end">
          <button class="btn btn-primary btn-sm" @click="createAppNamespace">
            {{ t('create') }}
          </button>
        </div>
      </div>
    </div>
  </FormModal>
</template>

<script setup lang="ts">
import { ref, computed, watch, nextTick } from 'vue'
import { Trash2 } from '@lucide/vue'
import { useI18n } from '@/i18n'
import apolloApi from '@/api/apollo'
import { useConfirm } from '@/composables/useConfirm'
import FormModal from '@/components/common/FormModal.vue'
import type { ApolloAppNamespaceDTO } from '@/types/apollo'

const props = defineProps<{
  appId: string
  modelValue: boolean
}>()

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  changed: []
}>()

const { t } = useI18n()
const { confirm } = useConfirm()

const visible = computed({
  get: () => props.modelValue,
  set: (value: boolean) => emit('update:modelValue', value),
})

const formatOptions = ['properties', 'xml', 'json', 'yml', 'yaml', 'txt']
const appNamespaces = ref<ApolloAppNamespaceDTO[]>([])
const form = ref({ name: '', format: 'properties', isPublic: false, comment: '' })
const nameInput = ref<HTMLInputElement | null>(null)

async function loadAppNamespaces() {
  if (!props.appId) return
  appNamespaces.value = await apolloApi.listAppNamespaces(props.appId)
}

watch(
  () => [props.modelValue, props.appId] as const,
  ([open]) => {
    if (open) loadAppNamespaces()
  },
  { immediate: true },
)

function focusCreate() {
  nextTick(() => {
    nameInput.value?.focus()
    nameInput.value?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  })
}

async function createAppNamespace() {
  if (!form.value.name) return
  await apolloApi.createAppNamespace(props.appId, { ...form.value })
  visible.value = false
  form.value = { name: '', format: 'properties', isPublic: false, comment: '' }
  await loadAppNamespaces()
  emit('changed')
}

async function deleteAppNamespace(ns: ApolloAppNamespaceDTO) {
  if (
    !(await confirm({
      title: t('confirmDelete'),
      message: `Delete app namespace ${ns.name}?`,
      danger: true,
    }))
  ) {
    return
  }
  await apolloApi.deleteAppNamespace(props.appId, ns.name, 'admin')
  await loadAppNamespaces()
  emit('changed')
}
</script>
