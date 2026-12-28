import type { AxiosInstance } from 'axios'
import { config } from '@/config'
import { storage } from '@/composables/useStorage'
import { clearProviderTokenOnExpired, createBaseApiInstance } from '@/api/client'
import type {
  ConsulKVPair,
  ConsulServiceNode,
  ConsulHealthCheck,
  ConsulNode,
  ConsulUINode,
  ConsulUIServiceSummary,
  ConsulAgentMember,
  ConsulAgentSelf,
  ConsulACLToken,
  ConsulACLPolicy,
  ConsulACLRole,
  ConsulACLAuthMethod,
  ConsulACLBindingRule,
  ConsulIntention,
  ConsulConfigEntry,
  ConsulConfigEntryKind,
  ConsulSession,
  ConsulPeering,
  ConsulPeeringTokenResponse,
  ConsulCatalogSummary,
  ConsulServiceTopology,
  ConsulExportedService,
  ConsulImportedService,
  ConsulUserEvent,
  ConsulRaftConfiguration,
  ConsulOperatorUsage,
  ConsulCoordinate,
  ConsulPartition,
  ConsulNamespace,
} from '@/types/consul'

/** Optional Consul blocking query parameters (`?index=&wait=`). */
export interface BlockingParams {
  index?: string
  wait?: string
}

/**
 * Axios deadline for a Consul blocking query.
 *
 * The console gateway streams the response and applies no total timeout, but
 * the browser's default 30s axios timeout would otherwise abort a `?wait=5m`
 * long poll before the server answers. 15s of slack covers scheduling and the
 * upstream's own wait handling.
 */
function blockingTimeoutMs(wait: string): number {
  const match = /^(\d+)(s|m)$/.exec(wait.trim())
  if (!match) return 5 * 60_000 + 15_000
  const amount = Number(match[1])
  const unitMs = match[2] === 'm' ? 60_000 : 1_000
  return amount * unitMs + 15_000
}

class ConsulApi {
  private instance: AxiosInstance

  constructor() {
    this.instance = createBaseApiInstance(config.api.consulBaseUrl)

    // Request interceptor: attach Consul token and widen the timeout for
    // blocking queries. Only requests carrying `wait` are affected.
    this.instance.interceptors.request.use(
      (reqConfig) => {
        const wait = (reqConfig.params as Record<string, unknown> | undefined)?.wait
        if (typeof wait === 'string' && wait) {
          reqConfig.timeout = blockingTimeoutMs(wait)
        }
        const token = storage.get('consul-token')
        if (token) {
          reqConfig.headers['X-Consul-Token'] = token
        }
        return reqConfig
      },
      (error) => Promise.reject(error),
    )

    // Response interceptor: drop the local Consul token on 401/403-expired. Consul
    // has independent auth, so we keep the original axios error untouched for callers.
    this.instance.interceptors.response.use(
      (response) => response,
      (error) => {
        clearProviderTokenOnExpired(error?.response?.status, error?.response?.data, 'consul-token')
        return Promise.reject(error)
      },
    )
  }

  // ============================================
  // KV Store API
  // ============================================

  // Consul lists keys by prefix in the URL path (GET /v1/kv/<prefix>?keys),
  // not via a `prefix` query parameter. The console backend follows the same
  // contract: get_kv() reads the prefix from the wildcard route `{key:.*}` and
  // ignores `?prefix=`. Pass `separator` to fold each directory level server
  // side, matching upstream Consul's `?keys&separator=/`.
  async listKVKeys(
    prefix?: string,
    separator?: string,
    blocking?: { index?: string; wait?: string },
    signal?: AbortSignal,
  ) {
    return this.instance.get<string[]>(`/kv/${prefix || ''}`, {
      params: { keys: '', ...(separator ? { separator } : {}), ...blocking },
      signal,
    })
  }

  async getKV(key: string) {
    return this.instance.get<ConsulKVPair[]>(`/kv/${key}`)
  }

  async putKV(key: string, value: string, flags?: number) {
    return this.instance.put<boolean>(`/kv/${key}`, value, {
      params: flags !== undefined ? { flags } : undefined,
      headers: { 'Content-Type': 'text/plain' },
    })
  }

  async deleteKV(key: string, recurse?: boolean) {
    return this.instance.delete<boolean>(`/kv/${key}`, {
      params: recurse ? { recurse: '' } : undefined,
    })
  }

  // ============================================
  // Catalog API
  // ============================================

  async getCatalogServices(dc?: string, blocking?: BlockingParams, signal?: AbortSignal) {
    return this.instance.get<Record<string, string[]>>('/catalog/services', {
      params: { ...(dc ? { dc } : {}), ...blocking },
      signal,
    })
  }

  async getCatalogServiceNodes(name: string, dc?: string) {
    return this.instance.get<ConsulServiceNode[]>(`/catalog/service/${name}`, {
      params: dc ? { dc } : undefined,
    })
  }

  async getCatalogNodes(dc?: string, blocking?: BlockingParams, signal?: AbortSignal) {
    return this.instance.get<ConsulNode[]>('/catalog/nodes', {
      params: { ...(dc ? { dc } : {}), ...blocking },
      signal,
    })
  }

  async getCatalogNode(node: string, dc?: string) {
    return this.instance.get<{ Node: ConsulNode; Services: Record<string, ConsulServiceNode> }>(
      `/catalog/node/${node}`,
      { params: dc ? { dc } : undefined },
    )
  }

  async getDatacenters() {
    return this.instance.get<string[]>('/catalog/datacenters')
  }

  // ============================================
  // Health API
  // ============================================

  async getHealthService(name: string, dc?: string, passing?: boolean) {
    return this.instance.get<ConsulServiceNode[]>(`/health/service/${name}`, {
      params: { dc, passing: passing ? '' : undefined },
    })
  }

  async getHealthChecks(service: string, dc?: string) {
    return this.instance.get<ConsulHealthCheck[]>(`/health/checks/${service}`, {
      params: dc ? { dc } : undefined,
    })
  }

  async getHealthState(
    state: string,
    dc?: string,
    blocking?: BlockingParams,
    signal?: AbortSignal,
  ) {
    return this.instance.get<ConsulHealthCheck[]>(`/health/state/${state}`, {
      params: { ...(dc ? { dc } : {}), ...blocking },
      signal,
    })
  }

  // ============================================
  // Agent API
  // ============================================

  async getAgentMembers(wan?: boolean) {
    return this.instance.get<ConsulAgentMember[]>('/agent/members', {
      params: wan ? { wan: '1' } : undefined,
    })
  }

  async getAgentSelf() {
    return this.instance.get<ConsulAgentSelf>('/agent/self')
  }

  async forceLeaveNode(node: string) {
    return this.instance.put<boolean>(`/agent/force-leave/${encodeURIComponent(node)}`)
  }

  async reloadAgent() {
    return this.instance.put<boolean>('/agent/reload')
  }

  async registerService(data: Record<string, unknown>) {
    return this.instance.put('/agent/service/register', data)
  }

  async deregisterService(id: string) {
    return this.instance.put(`/agent/service/deregister/${id}`)
  }

  // ============================================
  // ACL API
  // ============================================

  async listACLTokens(blocking?: BlockingParams, signal?: AbortSignal) {
    return this.instance.get<ConsulACLToken[]>('/acl/tokens', { params: blocking, signal })
  }

  async getACLToken(id: string) {
    return this.instance.get<ConsulACLToken>(`/acl/token/${id}`)
  }

  async getACLTokenSelf(secretId: string) {
    return this.instance.get<ConsulACLToken>('/acl/token/self', {
      headers: { 'X-Consul-Token': secretId },
    })
  }

  async createACLToken(data: Partial<ConsulACLToken>) {
    return this.instance.put<ConsulACLToken>('/acl/token', data)
  }

  async updateACLToken(id: string, data: Partial<ConsulACLToken>) {
    return this.instance.put<ConsulACLToken>(`/acl/token/${id}`, data)
  }

  async cloneACLToken(id: string, description?: string) {
    return this.instance.put<ConsulACLToken>(`/acl/token/${id}/clone`, {
      Description: description || '',
    })
  }

  async deleteACLToken(id: string) {
    return this.instance.delete<boolean>(`/acl/token/${id}`)
  }

  async listACLPolicies(blocking?: BlockingParams, signal?: AbortSignal) {
    return this.instance.get<ConsulACLPolicy[]>('/acl/policies', { params: blocking, signal })
  }

  async getACLPolicy(id: string) {
    return this.instance.get<ConsulACLPolicy>(`/acl/policy/${id}`)
  }

  async createACLPolicy(data: Partial<ConsulACLPolicy>) {
    return this.instance.put<ConsulACLPolicy>('/acl/policy', data)
  }

  async updateACLPolicy(id: string, data: Partial<ConsulACLPolicy>) {
    return this.instance.put<ConsulACLPolicy>(`/acl/policy/${id}`, data)
  }

  async deleteACLPolicy(id: string) {
    return this.instance.delete<boolean>(`/acl/policy/${id}`)
  }

  async listACLRoles(blocking?: BlockingParams, signal?: AbortSignal) {
    return this.instance.get<ConsulACLRole[]>('/acl/roles', { params: blocking, signal })
  }

  async getACLRole(id: string) {
    return this.instance.get<ConsulACLRole>(`/acl/role/${id}`)
  }

  async createACLRole(data: Partial<ConsulACLRole>) {
    return this.instance.put<ConsulACLRole>('/acl/role', data)
  }

  async updateACLRole(id: string, data: Partial<ConsulACLRole>) {
    return this.instance.put<ConsulACLRole>(`/acl/role/${id}`, data)
  }

  async deleteACLRole(id: string) {
    return this.instance.delete<boolean>(`/acl/role/${id}`)
  }

  // ============================================
  // Connect / Intentions API
  // ============================================

  async listIntentions(blocking?: BlockingParams, signal?: AbortSignal) {
    return this.instance.get<ConsulIntention[]>('/connect/intentions', { params: blocking, signal })
  }

  async getIntention(id: string) {
    return this.instance.get<ConsulIntention>(`/connect/intentions/${id}`)
  }

  async createIntention(data: Partial<ConsulIntention>) {
    return this.instance.post<string>('/connect/intentions', data)
  }

  async updateIntention(id: string, data: Partial<ConsulIntention>) {
    return this.instance.put<ConsulIntention>(`/connect/intentions/${id}`, data)
  }

  async deleteIntention(id: string) {
    return this.instance.delete<boolean>(`/connect/intentions/${id}`)
  }

  // ============================================
  // Config Entries API
  // ============================================

  async listConfigEntries(kind: ConsulConfigEntryKind) {
    return this.instance.get<ConsulConfigEntry[]>(`/config/${kind}`)
  }

  async getConfigEntry(kind: ConsulConfigEntryKind, name: string) {
    return this.instance.get<ConsulConfigEntry>(`/config/${kind}/${name}`)
  }

  async putConfigEntry(data: ConsulConfigEntry) {
    return this.instance.put<boolean>('/config', data)
  }

  async deleteConfigEntry(kind: ConsulConfigEntryKind, name: string) {
    return this.instance.delete<boolean>(`/config/${kind}/${name}`)
  }

  // ============================================
  // Session API
  // ============================================

  async listSessions(dc?: string, blocking?: BlockingParams, signal?: AbortSignal) {
    return this.instance.get<ConsulSession[]>('/session/list', {
      params: { ...(dc ? { dc } : {}), ...blocking },
      signal,
    })
  }

  async getSession(id: string, dc?: string) {
    return this.instance.get<ConsulSession[]>(`/session/info/${id}`, {
      params: dc ? { dc } : undefined,
    })
  }

  async createSession(data: Partial<ConsulSession>) {
    return this.instance.put<{ ID: string }>('/session/create', data)
  }

  async destroySession(id: string, dc?: string) {
    return this.instance.put<boolean>(`/session/destroy/${id}`, null, {
      params: dc ? { dc } : undefined,
    })
  }

  // ============================================
  // ACL Auth Methods API
  // ============================================

  async listACLAuthMethods() {
    return this.instance.get<ConsulACLAuthMethod[]>('/acl/auth-methods')
  }

  async getACLAuthMethod(name: string) {
    return this.instance.get<ConsulACLAuthMethod>(`/acl/auth-method/${name}`)
  }

  async listBindingRules(authMethod?: string) {
    return this.instance.get<ConsulACLBindingRule[]>('/acl/binding-rules', {
      params: authMethod ? { authmethod: authMethod } : undefined,
    })
  }

  async getBindingRule(id: string) {
    return this.instance.get<ConsulACLBindingRule>(`/acl/binding-rule/${id}`)
  }

  async createBindingRule(data: {
    AuthMethod: string
    Description?: string
    Selector?: string
    BindType: string
    BindName: string
  }) {
    return this.instance.put<ConsulACLBindingRule>('/acl/binding-rule', data)
  }

  async updateBindingRule(
    id: string,
    data: {
      Description?: string
      Selector?: string
      BindType: string
      BindName: string
    },
  ) {
    return this.instance.put<ConsulACLBindingRule>(`/acl/binding-rule/${id}`, data)
  }

  async deleteBindingRule(id: string) {
    return this.instance.delete(`/acl/binding-rule/${id}`)
  }

  // ============================================
  // Peering API
  // ============================================

  async listPeerings() {
    return this.instance.get<ConsulPeering[]>('/peerings')
  }

  async getPeering(name: string) {
    return this.instance.get<ConsulPeering>(`/peering/${name}`)
  }

  async generatePeeringToken(name: string, meta?: Record<string, string>) {
    return this.instance.post<ConsulPeeringTokenResponse>('/peering/token', {
      PeerName: name,
      Meta: meta,
    })
  }

  async establishPeering(name: string, token: string, meta?: Record<string, string>) {
    return this.instance.post('/peering/establish', {
      PeerName: name,
      PeeringToken: token,
      Meta: meta,
    })
  }

  async deletePeering(name: string) {
    return this.instance.delete(`/peering/${name}`)
  }

  // ============================================
  // Internal UI API
  // ============================================

  async getUIServices(dc?: string, blocking?: BlockingParams, signal?: AbortSignal) {
    return this.instance.get<ConsulUIServiceSummary[]>('/internal/ui/services', {
      params: { ...(dc ? { dc } : {}), ...blocking },
      signal,
    })
  }

  async getUINodes(dc?: string, blocking?: BlockingParams, signal?: AbortSignal) {
    return this.instance.get<ConsulUINode[]>('/internal/ui/nodes', {
      params: { ...(dc ? { dc } : {}), ...blocking },
      signal,
    })
  }

  async getUINode(node: string, dc?: string) {
    return this.instance.get<ConsulUINode>(`/internal/ui/node/${node}`, {
      params: dc ? { dc } : undefined,
    })
  }

  async getCatalogOverview(dc?: string) {
    return this.instance.get<ConsulCatalogSummary>('/internal/ui/catalog-overview', {
      params: dc ? { dc } : undefined,
    })
  }

  async getServiceTopology(service: string, dc?: string) {
    return this.instance.get<ConsulServiceTopology>(`/internal/ui/service-topology/${service}`, {
      params: dc ? { dc } : undefined,
    })
  }

  async getDiscoveryChain(service: string, dc?: string) {
    return this.instance.get(`/discovery-chain/${service}`, {
      params: dc ? { dc } : undefined,
    })
  }

  async getUIExportedServices(dc?: string) {
    return this.instance.get<ConsulExportedService[]>('/internal/ui/exported-services', {
      params: dc ? { dc } : undefined,
    })
  }

  // ============================================
  // Exported/Imported Services API
  // ============================================

  async getExportedServices() {
    return this.instance.get<ConsulExportedService[]>('/exported-services')
  }

  async getImportedServices() {
    return this.instance.get<ConsulImportedService[]>('/imported-services')
  }

  // ============================================
  // Intentions Exact API
  // ============================================

  async getIntentionExact(source: string, destination: string) {
    return this.instance.get<ConsulIntention>('/connect/intentions/exact', {
      params: { source, destination },
    })
  }

  async upsertIntentionExact(source: string, destination: string, data: Partial<ConsulIntention>) {
    return this.instance.put('/connect/intentions/exact', data, {
      params: { source, destination },
    })
  }

  async deleteIntentionExact(source: string, destination: string) {
    return this.instance.delete('/connect/intentions/exact', {
      params: { source, destination },
    })
  }

  // ============================================
  // Events API
  // ============================================

  async fireEvent(name: string, payload?: string, node?: string, service?: string, tag?: string) {
    return this.instance.put<ConsulUserEvent>(`/event/fire/${name}`, payload || '', {
      params: { node, service, tag },
      headers: { 'Content-Type': 'text/plain' },
    })
  }

  async listEvents(name?: string, blocking?: BlockingParams, signal?: AbortSignal) {
    return this.instance.get<ConsulUserEvent[]>('/event/list', {
      params: { ...(name ? { name } : {}), ...blocking },
      signal,
    })
  }

  // ============================================
  // Status API
  // ============================================

  async getStatusLeader(dc?: string) {
    return this.instance.get<string>('/status/leader', {
      params: dc ? { dc } : undefined,
    })
  }

  // ============================================
  // Operator API
  // ============================================

  async getRaftConfiguration() {
    return this.instance.get<ConsulRaftConfiguration>('/operator/raft/configuration')
  }

  async getOperatorUsage() {
    return this.instance.get<ConsulOperatorUsage>('/operator/usage')
  }

  async getAutopilotHealth() {
    return this.instance.get<{
      Healthy: boolean
      FailureTolerance: number
      Servers: Array<{
        ID: string
        Name: string
        Address: string
        SerfStatus: string
        Version: string
        Leader: boolean
        Voter: boolean
        LastContact: string
        LastTerm: number
        LastIndex: number
        Healthy: boolean
        StableSince: string
      }>
    }>('/operator/autopilot/health')
  }

  async transferLeader(id?: string) {
    return this.instance.post('/operator/raft/transfer-leader', null, {
      params: id ? { id } : undefined,
    })
  }

  // ============================================
  // Agent Health API
  // ============================================

  async getAgentHealthByName(serviceName: string) {
    return this.instance.get(`/agent/health/service/name/${serviceName}`)
  }

  // ============================================
  // Snapshot API
  // ============================================

  async downloadSnapshot() {
    return this.instance.get('/snapshot', { responseType: 'blob' })
  }

  // ============================================
  // Coordinate API
  // ============================================

  async getCoordinateNodes(dc?: string) {
    return this.instance.get<ConsulCoordinate[]>('/coordinate/nodes', {
      params: dc ? { dc } : undefined,
    })
  }

  // ============================================
  // Partition API
  // ============================================

  async listPartitions() {
    return this.instance.get<ConsulPartition[]>('/partition')
  }

  async createPartition(data: { Name: string; Description?: string }) {
    return this.instance.put<ConsulPartition>('/partition', data)
  }

  async deletePartition(name: string) {
    return this.instance.delete<boolean>(`/partition/${name}`)
  }

  // ============================================
  // Namespace API
  // ============================================

  async listNamespaces() {
    return this.instance.get<ConsulNamespace[]>('/namespace')
  }

  async createNamespace(data: {
    Name: string
    Description?: string
    ACLs?: {
      PolicyDefaults?: Array<{ ID?: string; Name?: string }>
      RoleDefaults?: Array<{ ID?: string; Name?: string }>
    }
  }) {
    return this.instance.put<ConsulNamespace>('/namespace', data)
  }

  async deleteNamespace(name: string) {
    return this.instance.delete<boolean>(`/namespace/${name}`)
  }

  // ============================================
  // OIDC API
  // ============================================

  async listOIDCAuthMethods() {
    return this.instance.get<Array<{ Name: string; DisplayName?: string; Kind: string }>>(
      '/internal/ui/oidc-auth-methods',
    )
  }

  async getOIDCAuthURL(authMethod: string, redirectURI: string) {
    return this.instance.post<{ AuthURL: string }>('/acl/oidc/auth-url', {
      AuthMethod: authMethod,
      RedirectURI: redirectURI,
    })
  }

  async exchangeOIDCToken(authMethod: string, code: string, state: string) {
    return this.instance.post<ConsulACLToken>('/acl/oidc/callback', {
      AuthMethod: authMethod,
      Code: code,
      State: state,
    })
  }

  async oidcLogout(token: string) {
    return this.instance.post('/acl/logout', null, {
      headers: { 'X-Consul-Token': token },
    })
  }

  // ============================================
  // License API (Enterprise only)
  // ============================================

  async getLicense() {
    return this.instance.get<{
      Valid: boolean
      License?: {
        license_id: string
        customer_id: string
        product: string
        expiration_time: string
        features: string[]
        flags?: Record<string, unknown>
      }
    }>('/operator/license')
  }

  // ============================================
  // ACL Authorization / Permissions API
  // ============================================

  async checkPermissions(
    checks: Array<{ Resource: string; Segment?: { Value: string }; Access: string }>,
  ) {
    return this.instance.post<
      Array<{ Resource: string; Segment?: { Value: string }; Access: string; Allow: boolean }>
    >('/internal/acl/authorize', checks)
  }
}

export default new ConsulApi()
