import { defineStore } from 'pinia'
import { ref } from 'vue'
import type {
  ConsulACLToken,
  ConsulACLPolicy,
  ConsulACLRole,
  ConsulACLAuthMethod,
  ConsulACLBindingRule,
} from '@/types/consul'
import consulApi, { type BlockingParams } from '@/api/consul'
import { storage } from '@/composables/useStorage'
import { rememberConsulIndex } from '@/utils/consul-blocking'

export const useConsulACLStore = defineStore('consul-acl', () => {
  // State
  const loading = ref(false)
  const error = ref<string | null>(null)
  const aclTokens = ref<ConsulACLToken[]>([])
  const aclPolicies = ref<ConsulACLPolicy[]>([])
  const aclRoles = ref<ConsulACLRole[]>([])
  const authMethods = ref<ConsulACLAuthMethod[]>([])
  const bindingRules = ref<ConsulACLBindingRule[]>([])
  const aclEnabled = ref(true)
  const currentToken = ref<ConsulACLToken | null>(null)
  const currentTokenError = ref('')

  // Actions
  async function fetchACLTokens(blocking?: BlockingParams, signal?: AbortSignal) {
    try {
      if (!blocking) loading.value = true
      error.value = null
      const response = await consulApi.listACLTokens(blocking, signal)
      rememberConsulIndex('acl-tokens', response.headers)
      aclTokens.value = response.data || []
      return aclTokens.value
    } catch (err: unknown) {
      error.value = err instanceof Error ? err.message : 'Failed to fetch ACL tokens'
      throw err
    } finally {
      if (!blocking) loading.value = false
    }
  }

  async function fetchACLPolicies(blocking?: BlockingParams, signal?: AbortSignal) {
    try {
      if (!blocking) loading.value = true
      error.value = null
      const response = await consulApi.listACLPolicies(blocking, signal)
      rememberConsulIndex('acl-policies', response.headers)
      aclPolicies.value = response.data || []
      return aclPolicies.value
    } catch (err: unknown) {
      error.value = err instanceof Error ? err.message : 'Failed to fetch ACL policies'
      throw err
    } finally {
      if (!blocking) loading.value = false
    }
  }

  async function fetchACLRoles(blocking?: BlockingParams, signal?: AbortSignal) {
    try {
      if (!blocking) loading.value = true
      error.value = null
      const response = await consulApi.listACLRoles(blocking, signal)
      rememberConsulIndex('acl-roles', response.headers)
      aclRoles.value = response.data || []
      return aclRoles.value
    } catch (err: unknown) {
      error.value = err instanceof Error ? err.message : 'Failed to fetch ACL roles'
      throw err
    } finally {
      if (!blocking) loading.value = false
    }
  }

  async function fetchAuthMethods() {
    try {
      loading.value = true
      error.value = null
      const response = await consulApi.listACLAuthMethods()
      authMethods.value = response.data || []
      return authMethods.value
    } catch (err: unknown) {
      error.value = err instanceof Error ? err.message : 'Failed to fetch auth methods'
      throw err
    } finally {
      loading.value = false
    }
  }

  async function fetchBindingRules(authMethod?: string) {
    try {
      loading.value = true
      error.value = null
      const response = await consulApi.listBindingRules(authMethod)
      bindingRules.value = response.data || []
      return bindingRules.value
    } catch (err: unknown) {
      error.value = err instanceof Error ? err.message : 'Failed to fetch binding rules'
      throw err
    } finally {
      loading.value = false
    }
  }

  async function probeACLCapabilities() {
    try {
      const response = await consulApi.getAgentSelf()
      const config = response.data?.Config
      // If we can read agent/self, check ACL config
      // ACL is enabled by default in Consul; check Stats for ACL
      const stats = response.data?.Stats
      const aclStats = stats?.['consul.acl']
      if (aclStats && aclStats['enabled'] === 'false') {
        aclEnabled.value = false
      } else {
        // Try listing tokens; if it fails with 401/403, ACL is disabled or no access
        try {
          await consulApi.listACLTokens()
          aclEnabled.value = true
        } catch {
          aclEnabled.value = false
        }
      }
      return { datacenter: config?.Datacenter, primaryDc: config?.PrimaryDatacenter }
    } catch {
      // If agent/self fails, assume ACL not available
      aclEnabled.value = false
      return null
    }
  }

  /** Resolve the token currently stored for Consul (`settings://consul:token`). */
  async function fetchCurrentToken() {
    const secretId = storage.get('consul-token') as string | undefined
    if (!secretId) {
      currentToken.value = null
      currentTokenError.value = ''
      return null
    }
    try {
      const response = await consulApi.getACLTokenSelf(secretId)
      currentToken.value = { ...response.data, SecretID: response.data.SecretID || secretId }
      currentTokenError.value = ''
    } catch (err: unknown) {
      currentToken.value = null
      currentTokenError.value = err instanceof Error ? err.message : String(err)
    }
    return currentToken.value
  }

  /** Switch the active Consul token to another ACL token's accessor ID. */
  async function useToken(accessorID: string) {
    const response = await consulApi.getACLToken(accessorID)
    const secretId = response.data?.SecretID
    if (!secretId) throw new Error('Token secret ID is not available')
    storage.set('consul-token', secretId)
    await fetchCurrentToken()
    return currentToken.value
  }

  /** Stop using the active Consul token (anonymous access). */
  function logoutToken() {
    storage.remove('consul-token')
    currentToken.value = null
    currentTokenError.value = ''
  }

  function $reset() {
    aclTokens.value = []
    aclPolicies.value = []
    aclRoles.value = []
    authMethods.value = []
    bindingRules.value = []
    aclEnabled.value = true
    currentToken.value = null
    currentTokenError.value = ''
    error.value = null
  }

  return {
    loading,
    error,
    aclTokens,
    aclPolicies,
    aclRoles,
    authMethods,
    bindingRules,
    aclEnabled,
    currentToken,
    currentTokenError,
    fetchACLTokens,
    fetchACLPolicies,
    fetchACLRoles,
    fetchAuthMethods,
    fetchBindingRules,
    probeACLCapabilities,
    fetchCurrentToken,
    useToken,
    logoutToken,
    $reset,
  }
})
