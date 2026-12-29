import axios from 'axios'
import type { AxiosInstance, AxiosResponse, AxiosRequestConfig } from 'axios'
import { LRUCache } from 'lru-cache'
import type {
  ConfigInfo,
  ConfigBasicInfo,
  ConfigHistoryInfo,
  ConfigListenerInfo,
  ConfigGrayInfo,
  ServiceInfo,
  ServiceDetail,
  ClusterInfo,
  InstanceInfo,
  SubscriberInfo,
  Namespace,
  NodeInfo,
  ClusterHealth,
  ClusterLeader,
  ClusterNodeStateUpdate,
  ServerState,
  VisibilityAuthorizationRequest,
  UserInfo,
  RoleInfo,
  PermissionInfo,
  AgentInfo,
  AgentPayload,
  PluginConfigPayload,
  PluginBackendInfo,
  PluginBackendDetail,
  AuditLogItem,
  AuditLogSearch,
  PageResult,
  LoginResponse,
  SyncEnvironment,
  SyncHistory,
  SyncRequest,
  SkillListItem,
  SkillAdminDetail,
  SkillDocument,
  AgentSpecListItem,
  AgentSpecDetail,
  AgentSpecDocument,
  PromptMetaSummary,
  PromptMetaInfo,
  PromptGovernanceDetail,
  PromptVersionInfo,
  PromptVersionSummary,
  PromptPublishData,
  PromptLabelBindData,
} from '@/types'
import { config } from '@/config'
import {
  ApiError,
  AuthError,
  NetworkError,
  TimeoutError,
  ValidationError,
  isSessionExpired,
  toast,
} from '@/utils/error'
import { createBaseApiInstance, clearBatataSession } from '@/api/client'
import { storage } from '@/composables/useStorage'
import { useI18n } from '@/i18n'

const { t } = useI18n()

// Batata API response interface
export interface BatataResponse<T = unknown> {
  code: number
  message: string
  data: T
}

/** Result of `POST /v3/console/cs/config/clone` (upstream `ImportResult`). */
export interface CloneResult {
  successCount: number
  skipCount: number
  failCount: number
  failData?: Array<{ dataId: string; group: string; reason: string }>
}

/** Wire shape of upstream `ServiceDetailInfo` (GET /v3/console/ns/service). */
interface RawServiceDetail {
  namespaceId?: string
  serviceName?: string
  groupName?: string
  protectThreshold?: number
  metadata?: Record<string, string> | null
  selector?: { type: string; expression?: string } | null
  ephemeral?: boolean
  clusterMap?: Record<string, RawClusterInfo>
}

/** Wire shape of one `clusterMap` entry. */
interface RawClusterInfo {
  clusterName?: string
  healthChecker?: { type?: string; path?: string; headers?: string }
  healthyCheckPort?: number
  useInstancePortForCheck?: boolean
  metadata?: Record<string, string>
}

// Cache configuration
interface CacheOptions {
  ttl?: number
  key?: string
}

class BatataApi {
  private instance: AxiosInstance
  private cache: LRUCache<string, AxiosResponse>
  private pendingRequests: Map<string, Promise<AxiosResponse>>
  private activeControllers: Set<AbortController>

  constructor(baseURL: string = `${config.api.baseUrl}/v3/console`) {
    // Initialize cache
    this.cache = new LRUCache<string, AxiosResponse>({
      max: config.cache.maxSize,
      ttl: config.cache.ttl,
    })
    this.pendingRequests = new Map()
    this.activeControllers = new Set()

    // Create axios instance
    this.instance = createBaseApiInstance(baseURL)

    // Request interceptor
    this.instance.interceptors.request.use(
      (reqConfig) => {
        const token = storage.get(config.storage.tokenKey)
        if (token) {
          reqConfig.headers.accessToken = token
        }
        const username = storage.get(config.storage.usernameKey)
        if (username) {
          reqConfig.headers.username = username
        }

        // Track AbortController if a signal is provided
        if (reqConfig.signal && (reqConfig.signal as AbortSignal).aborted === false) {
          const controller = (reqConfig as AxiosRequestConfig & { __controller?: AbortController })
            .__controller
          if (controller) {
            this.activeControllers.add(controller)
          }
        }

        return reqConfig
      },
      (error) => Promise.reject(error),
    )

    // Response interceptor
    this.instance.interceptors.response.use(
      (response: AxiosResponse<BatataResponse>) => {
        // Clean up tracked AbortController
        this.cleanupController(response.config)

        const { data } = response
        // Blob responses (e.g. config/zip export) carry no JSON envelope, so the
        // `code` check below must be skipped or it would throw on every download.
        if (response.config.responseType === 'blob') {
          return response
        }
        if (data?.code !== undefined && data.code !== 0 && data.code !== 200) {
          if (isSessionExpired(data.message, (data as { data?: unknown }).data)) {
            clearBatataSession()
            throw new AuthError(data.message || t('sessionExpired'))
          }
          throw new ApiError(data.code, data.message || t('requestFailed'))
        }
        return response
      },
      (error) => {
        // Clean up tracked AbortController
        if (error.config) {
          this.cleanupController(error.config)
        }

        // Timeout detection (axios sets code to ECONNABORTED for timeouts)
        if (error.code === 'ECONNABORTED') {
          throw new TimeoutError()
        }

        // Cancelled requests should not throw visible errors
        if (axios.isCancel(error)) {
          throw error
        }

        if (!error.response) {
          throw new NetworkError()
        }
        const status = error.response?.status
        const respData = error.response?.data
        const message =
          typeof respData === 'string' ? respData : respData?.message || error.message || ''
        const dataStr =
          respData &&
          typeof respData === 'object' &&
          typeof (respData as { data?: unknown }).data === 'string'
            ? ((respData as { data?: unknown }).data as string)
            : ''

        // Surface the error here (mirrors Nacos console-ui's `toastError` in the
        // response error interceptor) so that requests whose callers don't handle
        // the rejection still get a visible message. The toast system de-duplicates
        // identical messages fired in quick succession.
        toast.error(message || t('requestFailed'))

        // Authentication failures (token missing/expired/invalid) come back as 401/403 with a
        // message. Only a session-expired-style message should trigger logout + redirect to
        // /login. Other 403s (insufficient permission) just surface the error — no clear, no redirect.
        if (status === 401 || status === 403) {
          if (isSessionExpired(message, dataStr)) {
            clearBatataSession()

            throw new AuthError(message || t('sessionExpired'))
          }
          throw new ApiError(status, message || t('permissionDenied'))
        }

        // 422 Unprocessable Entity - validation errors
        if (status === 422) {
          const fields: Record<string, string[]> =
            typeof respData === 'object' && respData?.errors ? respData.errors : {}
          throw new ValidationError(message || 'Validation failed', fields)
        }

        // 503 Service Unavailable - server is in maintenance/draining mode
        if (status === 503) {
          throw new ApiError(503, 'Server is under maintenance. Please try again later.')
        }

        // 502 Bad Gateway - server may be restarting
        if (status === 502) {
          throw new ApiError(502, 'Server is temporarily unavailable. It may be restarting.')
        }

        throw new ApiError(respData?.code || status || 500, message)
      },
    )
  }

  // Cached request helper
  private async cachedGet<T>(
    url: string,
    axiosConfig?: AxiosRequestConfig,
    cacheOptions?: CacheOptions,
  ): Promise<AxiosResponse<BatataResponse<T>>> {
    const cacheKey = cacheOptions?.key || `${url}:${JSON.stringify(axiosConfig?.params || {})}`

    // Check cache
    const cachedResponse = this.cache.get(cacheKey)
    if (cachedResponse) {
      return cachedResponse as AxiosResponse<BatataResponse<T>>
    }

    // Check pending requests (prevent duplicate requests)
    const pendingRequest = this.pendingRequests.get(cacheKey)
    if (pendingRequest) {
      return pendingRequest as Promise<AxiosResponse<BatataResponse<T>>>
    }

    // Make request
    const promise = this.instance
      .get<BatataResponse<T>>(url, axiosConfig)
      .then((response) => {
        this.cache.set(cacheKey, response, { ttl: cacheOptions?.ttl })
        this.pendingRequests.delete(cacheKey)
        return response
      })
      .catch((error) => {
        this.pendingRequests.delete(cacheKey)
        throw error
      })

    this.pendingRequests.set(cacheKey, promise)
    return promise
  }

  // Remove a controller from tracking after request completes
  private cleanupController(reqConfig: AxiosRequestConfig) {
    const controller = (reqConfig as AxiosRequestConfig & { __controller?: AbortController })
      .__controller
    if (controller) {
      this.activeControllers.delete(controller)
    }
  }

  // Create an AbortController tracked by this API instance.
  // Pass the returned signal into request options to enable cancellation.
  createAbortController(): AbortController {
    const controller = new AbortController()
    this.activeControllers.add(controller)
    return controller
  }

  // Cancel all in-flight requests that were created via createAbortController()
  cancelPendingRequests() {
    for (const controller of this.activeControllers) {
      controller.abort()
    }
    this.activeControllers.clear()
  }

  clearCache(pattern?: string) {
    if (pattern) {
      for (const key of this.cache.keys()) {
        if (key.includes(pattern)) {
          this.cache.delete(key)
        }
      }
    } else {
      this.cache.clear()
    }
  }

  // ============================================
  // Auth Instance (/v3/auth)
  // ============================================

  private authInstance: AxiosInstance | null = null

  private getAuthInstance(): AxiosInstance {
    if (!this.authInstance) {
      this.authInstance = createBaseApiInstance(`${config.api.baseUrl}/v3/auth`)

      this.authInstance.interceptors.request.use(
        (reqConfig) => {
          const token = storage.get(config.storage.tokenKey)
          if (token) {
            reqConfig.headers.accessToken = token
          }
          const username = storage.get(config.storage.usernameKey)
          if (username) {
            reqConfig.headers.username = username
          }
          return reqConfig
        },
        (error) => Promise.reject(error),
      )

      this.authInstance.interceptors.response.use(
        (response: AxiosResponse) => {
          const { data } = response
          // Some auth endpoints (e.g. login) return raw data without BatataResponse wrapper
          if (data?.code !== undefined && data.code !== 0 && data.code !== 200) {
            if (isSessionExpired(data.message, (data as { data?: unknown }).data)) {
              clearBatataSession()
              throw new AuthError(data.message || t('sessionExpired'))
            }
            throw new ApiError(data.code, data.message || t('requestFailed'))
          }
          return response
        },
        (error) => {
          if (!error.response) {
            throw new NetworkError()
          }
          const status = error.response?.status
          const respData = error.response?.data
          const message =
            typeof respData === 'string' ? respData : respData?.message || error.message || ''
          const dataStr =
            respData &&
            typeof respData === 'object' &&
            typeof (respData as { data?: unknown }).data === 'string'
              ? ((respData as { data?: unknown }).data as string)
              : ''

          // Surface the error here (mirrors Nacos console-ui's `toastError` in the
          // response error interceptor) so that requests whose callers don't handle
          // the rejection still get a visible message. The toast system de-duplicates
          // identical messages fired in quick succession.
          toast.error(message || t('requestFailed'))

          // Authentication failures (token missing/expired/invalid) come back as 401/403 with a
          // message. Only a session-expired-style message should trigger logout + redirect to
          // /login. Other 403s (insufficient permission) just surface the error — no clear, no redirect.
          if (status === 401 || status === 403) {
            if (isSessionExpired(message, dataStr)) {
              clearBatataSession()

              throw new AuthError(message || t('sessionExpired'))
            }
            throw new ApiError(status, message || t('permissionDenied'))
          }

          // 503 Service Unavailable - server is in maintenance/draining mode
          if (status === 503) {
            throw new ApiError(503, 'Server is under maintenance. Please try again later.')
          }

          // 502 Bad Gateway - server may be restarting
          if (status === 502) {
            throw new ApiError(502, 'Server is temporarily unavailable. It may be restarting.')
          }

          throw new ApiError(respData?.code || status || 500, message)
        },
      )
    }
    return this.authInstance
  }

  // ============================================
  // Auth-related API
  // ============================================

  async login(username: string, password: string) {
    const formData = new URLSearchParams()
    formData.append('username', username)
    formData.append('password', password)

    return this.getAuthInstance().post<LoginResponse>('/user/login', formData, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    })
  }

  async initAdmin(password: string) {
    const formData = new URLSearchParams()
    formData.append('username', 'batata')
    formData.append('password', password)
    return this.getAuthInstance().post<LoginResponse>('/user/admin', formData, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    })
  }

  async logout() {
    // Backend has no logout endpoint; clear local tokens only
    storage.remove(config.storage.tokenKey)
    storage.remove(config.storage.usernameKey)
  }

  // ============================================
  // Config management API
  // ============================================

  async getConfigList(params: {
    pageNo?: number
    pageSize?: number
    dataId?: string
    groupName?: string
    appName?: string
    namespaceId?: string
    search?: 'accurate' | 'blur'
    configTags?: string
    type?: string
    content?: string
  }) {
    return this.instance.get<BatataResponse<PageResult<ConfigInfo>>>('/cs/config/list', { params })
  }

  async getConfig(dataId: string, groupName: string, namespaceId?: string) {
    return this.instance.get<BatataResponse<ConfigInfo>>('/cs/config', {
      params: { dataId, groupName, namespaceId },
    })
  }

  async publishConfig(data: {
    dataId: string
    groupName: string
    content: string
    type?: string
    namespaceId?: string
    appName?: string
    desc?: string
    configTags?: string
  }) {
    const formData = new URLSearchParams()
    formData.append('dataId', data.dataId)
    formData.append('groupName', data.groupName)
    formData.append('content', data.content)
    if (data.type) formData.append('type', data.type)
    if (data.namespaceId) formData.append('namespaceId', data.namespaceId)
    if (data.appName) formData.append('appName', data.appName)
    if (data.desc) formData.append('desc', data.desc)
    if (data.configTags) formData.append('configTags', data.configTags)
    return this.instance.post<BatataResponse>('/cs/config', formData, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    })
  }

  async deleteConfig(dataId: string, groupName: string, namespaceId?: string) {
    return this.instance.delete<BatataResponse>('/cs/config', {
      params: { dataId, groupName, namespaceId },
    })
  }

  async batchDeleteConfig(ids: string[], namespaceId?: string) {
    return this.instance.delete<BatataResponse>('/cs/config/batchDelete', {
      params: { ids: ids.join(','), namespaceId },
    })
  }

  async cloneConfig(data: {
    configBeans: Array<{ cfgId: number; dataId: string; group: string }>
    // Upstream ConsoleConfigController reads the source namespace from
    // `namespaceId`; without it the server assumes the target namespace.
    namespaceId: string
    targetNamespaceId: string
    policy: 'ABORT' | 'SKIP' | 'OVERWRITE'
  }) {
    return this.instance.post<BatataResponse<CloneResult>>('/cs/config/clone', data.configBeans, {
      params: {
        namespaceId: data.namespaceId,
        targetNamespaceId: data.targetNamespaceId,
        policy: data.policy,
      },
    })
  }

  async importConfig(file: File, namespaceId: string, policy: 'ABORT' | 'SKIP' | 'OVERWRITE') {
    const formData = new FormData()
    formData.append('file', file)

    return this.instance.post<BatataResponse>('/cs/config/import', formData, {
      params: { namespaceId, policy },
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  }

  // Batata's console exposes `/cs/config/export` (equivalent to upstream's
  // admin `/v3/admin/cs/config/export`). Upstream's console surface is
  // `/cs/config/export2` with `ids` (config IDs); batata has not implemented
  // that route, so the UI uses the dataId-based endpoint instead.
  async exportConfig(dataIds: string[], namespaceId?: string) {
    return this.instance.get('/cs/config/export', {
      params: { dataIds: dataIds.join(','), namespaceId },
      responseType: 'blob',
    })
  }

  // Build a same-origin export URL that carries the auth token as a query
  // parameter. The backend's `extract_token` accepts `accessToken` from the
  // query string, so a plain anchor navigation (rather than an axios blob
  // fetch) performs a real browser download that e2e tooling can capture.
  //
  // This is an absolute browser URL, not an axios-relative one: it must repeat
  // the `/v3/console` prefix that `BatataApi`'s `baseURL` normally supplies,
  // otherwise it hits the SPA fallback and downloads `index.html` instead.
  // `ids` here are config **dataId** values, matching `ExportRequest.dataIds`.
  exportConfigUrl(dataIds: string[], namespaceId?: string): string {
    const params = new URLSearchParams()
    if (dataIds.length) {
      params.set('dataIds', dataIds.join(','))
    }
    if (namespaceId) {
      params.set('namespaceId', namespaceId)
    }
    const token = storage.get(config.storage.tokenKey)
    if (token) {
      params.set('accessToken', token)
    }
    return `${config.api.baseUrl}/v3/console/cs/config/export?${params.toString()}`
  }

  // Configs that have history records
  async getHistoryConfigs(namespaceId?: string) {
    return this.instance.get<BatataResponse<ConfigBasicInfo[]>>('/cs/history/configs', {
      params: { namespaceId },
    })
  }

  // Config history
  async getConfigHistoryList(params: {
    dataId: string
    groupName: string
    namespaceId?: string
    pageNo?: number
    pageSize?: number
  }) {
    return this.instance.get<BatataResponse<PageResult<ConfigHistoryInfo>>>('/cs/history/list', {
      params,
    })
  }

  async getConfigHistory(nid: string, dataId: string, groupName: string, namespaceId?: string) {
    return this.instance.get<BatataResponse<ConfigHistoryInfo>>('/cs/history', {
      params: { nid, dataId, groupName, namespaceId },
    })
  }

  async getHistoryPrevious(params: {
    dataId: string
    groupName: string
    namespaceId?: string
    id: string | number
  }) {
    return this.instance.get<BatataResponse<ConfigHistoryInfo>>('/cs/history/previous', { params })
  }

  async rollbackConfig(nid: string, dataId: string, groupName: string, namespaceId?: string) {
    return this.instance.post<BatataResponse>('/cs/history/rollback', null, {
      params: { nid, dataId, groupName, namespaceId },
    })
  }

  // Config listeners
  async getConfigListeners(params: { dataId?: string; groupName?: string; namespaceId?: string }) {
    return this.instance.get<BatataResponse<ConfigListenerInfo | null>>('/cs/config/listener', {
      params,
    })
  }

  async getConfigListenersByIp(params: { ip: string; namespaceId?: string; all?: boolean }) {
    return this.instance.get<BatataResponse<ConfigListenerInfo>>('/cs/config/listener/ip', {
      params,
    })
  }

  // ============================================
  // Service management API
  // ============================================

  async getServiceList(params: {
    pageNo?: number
    pageSize?: number
    groupName?: string
    serviceName?: string
    namespaceId?: string
    hasIpCount?: boolean
    search?: 'accurate' | 'blur'
  }) {
    // Backend returns { count, serviceList } instead of PageResult
    const response = await this.instance.get<
      BatataResponse<{ count: number; serviceList: ServiceInfo[] }>
    >('/ns/service/list', { params })

    // Transform to PageResult format expected by views
    const raw = response.data.data
    const pageNo = params.pageNo ?? 1
    const pageSize = params.pageSize ?? 20
    const transformed: PageResult<ServiceInfo> = {
      totalCount: raw.count,
      pageNumber: pageNo,
      pagesAvailable: Math.ceil(raw.count / pageSize),
      pageItems: raw.serviceList || [],
    }
    response.data.data = transformed as never

    return response as unknown as import('axios').AxiosResponse<
      BatataResponse<PageResult<ServiceInfo>>
    >
  }

  /**
   * Upstream `ConsoleServiceController#getServiceDetail` returns a
   * `ServiceDetailInfo` (`serviceName` + `clusterMap` keyed by cluster name,
   * no instance list). The UI's `ServiceDetail` type expects a flat
   * `clusters[]` array with nested `instances`. Adapt here rather than
   * changing the backend response, so the console API stays wire-compatible
   * with Nacos. Instances come from `/ns/instance/list`.
   */
  async getServiceDetail(serviceName: string, groupName: string, namespaceId?: string) {
    const detailResponse = await this.instance.get<BatataResponse<RawServiceDetail>>(
      '/ns/service',
      {
        params: { serviceName, groupName, namespaceId },
      },
    )
    const instanceResponse = await this.getInstanceList(
      serviceName,
      groupName,
      namespaceId,
      1,
      1000,
    ).catch(() => null)

    const raw = detailResponse.data.data ?? ({} as RawServiceDetail)
    const instances = instanceResponse?.data.data?.list ?? []
    const byCluster = new Map<string, InstanceInfo[]>()
    for (const instance of instances) {
      const key = instance.clusterName || 'DEFAULT'
      const bucket = byCluster.get(key)
      if (bucket) {
        bucket.push(instance)
      } else {
        byCluster.set(key, [instance])
      }
    }

    const rawClusters = raw.clusterMap ?? {}
    const clusters: ClusterInfo[] = Object.entries(rawClusters).map(([key, cluster]) => ({
      name: cluster.clusterName || key,
      healthChecker: {
        type: (cluster.healthChecker?.type || 'TCP') as ClusterInfo['healthChecker']['type'],
        path: cluster.healthChecker?.path,
        headers: cluster.healthChecker?.headers,
      },
      healthyCheckPort: cluster.healthyCheckPort,
      useInstancePortForCheck: cluster.useInstancePortForCheck,
      metadata: cluster.metadata,
      instances: byCluster.get(cluster.clusterName || key) ?? [],
    }))
    // A cluster can exist only because an instance belongs to it.
    for (const [key, list] of byCluster) {
      if (!clusters.some((cluster) => cluster.name === key)) {
        clusters.push({
          name: key,
          healthChecker: { type: 'TCP' },
          instances: list,
        })
      }
    }

    const allInstances = clusters.flatMap((cluster) => cluster.instances ?? [])
    const detail: ServiceDetail = {
      name: raw.serviceName || serviceName,
      groupName: raw.groupName || groupName,
      clusterCount: clusters.length,
      ipCount: allInstances.length,
      healthyInstanceCount: allInstances.filter((instance) => instance.healthy).length,
      protectThreshold: raw.protectThreshold ?? 0,
      selector: raw.selector ?? undefined,
      metadata: raw.metadata ?? undefined,
      clusters,
    }
    detailResponse.data.data = detail as never
    return detailResponse as unknown as AxiosResponse<BatataResponse<ServiceDetail>>
  }

  async createService(data: {
    serviceName: string
    groupName?: string
    namespaceId?: string
    protectThreshold?: number
    metadata?: Record<string, string>
    selector?: { type: string; expression?: string }
    ephemeral?: boolean
  }) {
    return this.instance.post<BatataResponse>('/ns/service', data)
  }

  async updateService(data: {
    serviceName: string
    groupName?: string
    namespaceId?: string
    protectThreshold?: number
    metadata?: Record<string, string>
    selector?: { type: string; expression?: string }
    ephemeral?: boolean
  }) {
    return this.instance.put<BatataResponse>('/ns/service', data)
  }

  async deleteService(serviceName: string, groupName: string, namespaceId?: string) {
    return this.instance.delete<BatataResponse>('/ns/service', {
      params: { serviceName, groupName, namespaceId },
    })
  }

  // Instance management
  async getInstanceList(
    serviceName: string,
    groupName: string,
    namespaceId?: string,
    pageNo = 1,
    pageSize = 100,
  ) {
    return this.instance.get<
      BatataResponse<{
        totalCount: number
        pageNumber: number
        pagesAvailable: number
        list: InstanceInfo[]
      }>
    >('/ns/instance/list', {
      params: { serviceName, groupName, namespaceId, pageNo, pageSize },
    })
  }

  async updateInstance(data: {
    serviceName: string
    groupName?: string
    namespaceId?: string
    ip: string
    port: number
    weight?: number
    enabled?: boolean
    metadata?: Record<string, string>
    clusterName?: string
  }) {
    return this.instance.put<BatataResponse>('/ns/instance', data)
  }

  async deleteInstance(params: {
    serviceName: string
    groupName?: string
    namespaceId?: string
    ip: string
    port: number
    clusterName?: string
  }) {
    return this.instance.delete<BatataResponse>('/ns/instance', { params })
  }

  // Cluster management
  async updateCluster(data: {
    serviceName: string
    groupName?: string
    namespaceId?: string
    clusterName: string
    healthChecker: { type: string; path?: string; headers?: string }
    // Upstream `UpdateClusterForm` uses `checkPort` / `useInstancePort4Check`
    // on the write path (the read-side `ClusterMetadata` uses
    // `healthyCheckPort` / `useInstancePortForCheck`).
    checkPort?: number
    useInstancePort4Check?: boolean
    metadata?: Record<string, string>
  }) {
    return this.instance.put<BatataResponse>('/ns/service/cluster', data)
  }

  // Subscribers
  async getSubscriberList(params: {
    serviceName?: string
    groupName?: string
    namespaceId?: string
    pageNo?: number
    pageSize?: number
  }) {
    const response = await this.instance.get<
      BatataResponse<{ count: number; subscribers: SubscriberInfo[] }>
    >('/ns/service/subscribers', { params })

    // Transform to PageResult format expected by views
    const raw = response.data.data
    const pageNo = params.pageNo ?? 1
    const pageSize = params.pageSize ?? 20
    const transformed: PageResult<SubscriberInfo> = {
      totalCount: raw.count,
      pageNumber: pageNo,
      pagesAvailable: Math.ceil(raw.count / pageSize),
      pageItems: raw.subscribers || [],
    }
    response.data.data = transformed as never

    return response as unknown as import('axios').AxiosResponse<
      BatataResponse<PageResult<SubscriberInfo>>
    >
  }

  // Service selector types
  async getSelectorTypes() {
    return this.instance.get<BatataResponse<string[]>>('/ns/service/selector/types')
  }

  // ============================================
  // Namespace API
  // ============================================

  async getNamespaceList() {
    return this.instance.get<BatataResponse<Namespace[]>>('/core/namespace/list')
  }

  async getNamespace(namespaceId: string) {
    return this.instance.get<BatataResponse<Namespace>>('/core/namespace', {
      params: { namespaceId },
    })
  }

  async createNamespace(data: {
    namespaceId?: string
    namespaceName: string
    namespaceDesc?: string
  }) {
    const formData = new URLSearchParams()
    if (data.namespaceId) formData.append('customNamespaceId', data.namespaceId)
    formData.append('namespaceName', data.namespaceName)
    if (data.namespaceDesc) formData.append('namespaceDesc', data.namespaceDesc)
    return this.instance.post<BatataResponse>('/core/namespace', formData, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    })
  }

  async updateNamespace(data: {
    namespaceId: string
    namespaceName: string
    namespaceDesc?: string
  }) {
    const formData = new URLSearchParams()
    formData.append('namespaceId', data.namespaceId)
    formData.append('namespaceName', data.namespaceName)
    if (data.namespaceDesc) formData.append('namespaceDesc', data.namespaceDesc)
    return this.instance.put<BatataResponse>('/core/namespace', formData, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    })
  }

  async deleteNamespace(namespaceId: string) {
    return this.instance.delete<BatataResponse>('/core/namespace', {
      params: { namespaceId },
    })
  }

  // ============================================
  // Server State API
  // ============================================

  // Server state returns a flat object without BatataResponse wrapper,
  // so we use a raw axios call to bypass the response interceptor.
  async getServerState() {
    const headers: Record<string, string> = {}
    const token = storage.get(config.storage.tokenKey)
    if (token) headers.accessToken = token
    const username = storage.get(config.storage.usernameKey)
    if (username) headers.username = username

    return axios.get<ServerState>(`${config.api.baseUrl}/v3/console/server/state`, {
      headers,
      timeout: config.api.timeout,
    })
  }

  async getServerGuide() {
    return this.instance.get<BatataResponse<string>>('/server/guide')
  }

  // ============================================
  // Cluster management API
  // ============================================

  async getClusterNodes(params?: { keyword?: string; pageNo?: number; pageSize?: number }) {
    return this.instance.get<BatataResponse<NodeInfo[]>>('/core/cluster/nodes', { params })
  }

  async getClusterHealth() {
    return this.instance.get<BatataResponse<ClusterHealth>>('/core/cluster/health')
  }

  async getClusterLeader() {
    return this.instance.get<BatataResponse<ClusterLeader>>('/core/cluster/leader')
  }

  async updateClusterNodeState(address: string, state: string) {
    return this.instance.put<BatataResponse<ClusterNodeStateUpdate>>(
      `/core/cluster/node/${encodeURIComponent(address)}/state`,
      { state },
    )
  }

  async refreshClusterSelf() {
    return this.instance.post<BatataResponse<boolean>>('/core/cluster/self/refresh')
  }

  /** Remove one or more nodes from the cluster (Nacos v3 /core/cluster/server/leave). */
  async leaveClusterNodes(addresses: string[]) {
    return this.instance.post<BatataResponse<string>>('/core/cluster/server/leave', addresses, {
      headers: { 'Content-Type': 'application/json' },
    })
  }

  // ============================================
  // User management API
  // ============================================

  async getUserList(params?: {
    pageNo?: number
    pageSize?: number
    username?: string
    search?: 'accurate' | 'blur'
  }) {
    return this.getAuthInstance().get<BatataResponse<PageResult<UserInfo>>>('/user/list', {
      params,
    })
  }

  async searchUsers(username: string) {
    return this.getAuthInstance().get<BatataResponse<string[]>>('/user/search', {
      params: { username },
    })
  }

  async createUser(data: { username: string; password: string }) {
    const formData = new URLSearchParams()
    formData.append('username', data.username)
    formData.append('password', data.password)
    return this.getAuthInstance().post<BatataResponse>('/user', formData, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    })
  }

  async updateUser(data: { username: string; newPassword: string }) {
    const formData = new URLSearchParams()
    formData.append('username', data.username)
    formData.append('newPassword', data.newPassword)
    return this.getAuthInstance().put<BatataResponse>('/user', formData, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    })
  }

  async deleteUser(username: string) {
    return this.getAuthInstance().delete<BatataResponse>('/user', {
      params: { username },
    })
  }

  /** Grant read/read-write visibility on a resource to a user (Nacos v3 /v3/auth/visibility). */
  async grantVisibility(data: VisibilityAuthorizationRequest) {
    const form = new URLSearchParams()
    for (const [key, value] of Object.entries(data)) {
      if (value !== undefined && value !== null) form.append(key, value)
    }
    return this.getAuthInstance().post<BatataResponse<string>>('/visibility', form, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    })
  }

  /** Revoke a previously granted visibility authorization. */
  async revokeVisibility(data: VisibilityAuthorizationRequest) {
    return this.getAuthInstance().delete<BatataResponse<string>>('/visibility', {
      params: data,
    })
  }

  // ============================================
  // Role management API
  // ============================================

  async getRoleList(params?: {
    pageNo?: number
    pageSize?: number
    username?: string
    role?: string
    search?: 'accurate' | 'blur'
  }) {
    return this.getAuthInstance().get<BatataResponse<PageResult<RoleInfo>>>('/role/list', {
      params,
    })
  }

  async searchRoles(role: string) {
    return this.getAuthInstance().get<BatataResponse<string[]>>('/role/search', {
      params: { role },
    })
  }

  async createRole(data: { role: string; username: string }) {
    const formData = new URLSearchParams()
    formData.append('role', data.role)
    formData.append('username', data.username)
    return this.getAuthInstance().post<BatataResponse>('/role', formData, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    })
  }

  async deleteRole(role: string, username: string) {
    return this.getAuthInstance().delete<BatataResponse>('/role', {
      params: { role, username },
    })
  }

  // ============================================
  // Permission management API
  // ============================================

  async getPermissionList(params?: {
    pageNo?: number
    pageSize?: number
    role?: string
    search?: 'accurate' | 'blur'
  }) {
    return this.getAuthInstance().get<BatataResponse<PageResult<PermissionInfo>>>(
      '/permission/list',
      { params },
    )
  }

  async createPermission(data: { role: string; resource: string; action: string }) {
    const formData = new URLSearchParams()
    formData.append('role', data.role)
    formData.append('resource', data.resource)
    formData.append('action', data.action)
    return this.getAuthInstance().post<BatataResponse>('/permission', formData, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    })
  }

  async deletePermission(role: string, resource: string, action: string) {
    return this.getAuthInstance().delete<BatataResponse>('/permission', {
      params: { role, resource, action },
    })
  }

  // ============================================
  // MCP Management API — moved to src/api/mcp.ts
  // ============================================

  // ============================================
  // Agent (A2A) Management API (/v3/console/ai/a2a)
  // Aligned with Nacos V3 Console API
  // ============================================

  async getAgentList(params?: {
    pageNo?: number
    pageSize?: number
    namespaceId?: string
    name?: string
  }) {
    return this.instance.get<BatataResponse<PageResult<AgentInfo>>>('/ai/a2a/list', {
      params: {
        pageNo: params?.pageNo,
        pageSize: params?.pageSize,
        namespaceId: params?.namespaceId,
        agentName: params?.name || undefined,
        search: params?.name ? 'blur' : undefined,
      },
    })
  }

  async getAgentDetail(namespace: string, name: string) {
    return this.instance.get<BatataResponse<AgentInfo>>('/ai/a2a', {
      params: {
        namespaceId: namespace,
        agentName: name,
      },
    })
  }

  async createAgent(data: AgentPayload) {
    return this.instance.post<BatataResponse>('/ai/a2a', data)
  }

  async updateAgent(namespace: string, name: string, data: Partial<AgentPayload>) {
    return this.instance.put<BatataResponse>('/ai/a2a', data, {
      params: {
        namespaceId: namespace,
        agentName: name,
      },
    })
  }

  async deleteAgent(namespace: string, name: string) {
    return this.instance.delete<BatataResponse>('/ai/a2a', {
      params: {
        namespaceId: namespace,
        agentName: name,
      },
    })
  }

  async getAgentVersionList(params: { namespaceId?: string; agentName?: string }) {
    return this.instance.get<BatataResponse>('/ai/a2a/version/list', { params })
  }

  // ============================================
  // Audit Log API
  // ============================================

  async getAuditLogList(params: AuditLogSearch) {
    return this.instance.get<BatataResponse<PageResult<AuditLogItem>>>('/audit/logs', { params })
  }

  async getAuditLog(id: number) {
    return this.instance.get<BatataResponse<AuditLogItem>>(`/audit/logs/${id}`)
  }

  async getAuditStats(params?: { tenantId?: string; startTime?: string; endTime?: string }) {
    return this.instance.get<BatataResponse<unknown>>('/audit/stats', { params })
  }

  // ============================================
  // Beta/Gray Config API
  // ============================================

  async getBetaConfig(dataId: string, groupName: string, namespaceId?: string) {
    return this.instance.get<BatataResponse<ConfigGrayInfo>>('/cs/config/beta', {
      params: { dataId, groupName, namespaceId: namespaceId || '' },
    })
  }

  async publishBetaConfig(data: {
    dataId: string
    groupName: string
    content: string
    namespaceId?: string
    grayName?: string
    grayRule?: string
    betaIps?: string
    appName?: string
  }) {
    const formData = new URLSearchParams()
    formData.append('dataId', data.dataId)
    formData.append('groupName', data.groupName)
    formData.append('content', data.content)
    if (data.namespaceId) formData.append('namespaceId', data.namespaceId)
    if (data.betaIps) formData.append('betaIps', data.betaIps)
    if (data.appName) formData.append('appName', data.appName)
    return this.instance.post<BatataResponse>('/cs/config/beta', formData, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    })
  }

  async deleteBetaConfig(dataId: string, groupName: string, namespaceId?: string) {
    return this.instance.delete<BatataResponse>('/cs/config/beta', {
      params: { dataId, groupName, namespaceId },
    })
  }

  async promoteBetaConfig(dataId: string, groupName: string, namespaceId?: string) {
    // Nacos "stopBeta" = get beta content, publish as formal config, then delete beta
    const betaResponse = await this.getBetaConfig(dataId, groupName, namespaceId)
    const betaConfig = betaResponse.data.data
    if (betaConfig && betaConfig.content) {
      await this.publishConfig({
        dataId,
        groupName,
        content: betaConfig.content,
        namespaceId,
      })
    }
    return this.deleteBetaConfig(dataId, groupName, namespaceId)
  }

  // ============================================
  // Plugin Management API (/v3/console/plugin)
  // ============================================

  async getPluginList(pluginType?: string) {
    return this.instance.get<BatataResponse<PluginBackendInfo[]>>('/plugin/list', {
      params: pluginType ? { pluginType } : undefined,
    })
  }

  async getPluginDetail(pluginType: string, pluginName: string) {
    return this.instance.get<BatataResponse<PluginBackendDetail>>('/plugin', {
      params: { pluginType, pluginName },
    })
  }

  async updatePluginStatus(
    pluginType: string,
    pluginName: string,
    enabled: boolean,
    localOnly = false,
  ) {
    return this.instance.put<BatataResponse>('/plugin/status', null, {
      params: { pluginType, pluginName, enabled, localOnly },
    })
  }

  async updatePluginConfig(
    pluginType: string,
    pluginName: string,
    pluginConfig: PluginConfigPayload,
    localOnly = false,
  ) {
    return this.instance.put<BatataResponse>('/plugin/config', {
      pluginType,
      pluginName,
      config: pluginConfig,
      localOnly,
    })
  }

  async getPluginAvailability(pluginType: string, pluginName: string) {
    return this.instance.get<BatataResponse<Record<string, boolean>>>('/plugin/availability', {
      params: { pluginType, pluginName },
    })
  }

  // ============================================
  // Config Sync API
  // ============================================

  async getSyncEnvironments() {
    return this.instance.get<BatataResponse<SyncEnvironment[]>>('/sync/environments')
  }

  async getSyncHistory(tenant?: string) {
    return this.instance.get<BatataResponse<SyncHistory[]>>('/sync/history', {
      params: { tenant },
    })
  }

  async syncConfigs(data: SyncRequest) {
    return this.instance.post<BatataResponse>('/sync/configs', data)
  }

  async getTraceList(params: {
    serviceName?: string
    operationName?: string
    traceId?: string
    timeRange?: string
    minDuration?: number
    maxDuration?: number
    errorsOnly?: boolean
    rootSpansOnly?: boolean
    page?: number
    pageSize?: number
  }) {
    return this.instance.get<BatataResponse<PageResult<unknown>>>('/trace/list', { params })
  }

  async getTraceServices() {
    return this.instance.get<BatataResponse<string[]>>('/trace/services')
  }

  // ============================================
  // Skill Management API (/v3/console/ai/skills)
  // ============================================

  async getSkillList(params?: {
    pageNo?: number
    pageSize?: number
    namespaceId?: string
    skillName?: string
    search?: string
    orderBy?: string
  }) {
    return this.instance.get<BatataResponse<PageResult<SkillListItem>>>('/ai/skills/list', {
      params,
    })
  }

  async getSkillDetail(namespaceId: string, skillName: string) {
    return this.instance.get<BatataResponse<SkillAdminDetail>>('/ai/skills', {
      params: { namespaceId, skillName },
    })
  }

  async getSkillVersion(namespaceId: string, skillName: string, version: string) {
    return this.instance.get<BatataResponse<SkillDocument>>('/ai/skills/version', {
      params: { namespaceId, skillName, version },
    })
  }

  async downloadSkillVersion(namespaceId: string, skillName: string, version: string) {
    return this.instance.get<Blob>('/ai/skills/version/download', {
      params: { namespaceId, skillName, version },
      responseType: 'blob',
    })
  }

  async uploadSkill(formData: FormData) {
    return this.instance.post<BatataResponse<string>>('/ai/skills/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  }

  async deleteSkill(namespaceId: string, skillName: string) {
    return this.instance.delete<BatataResponse<string>>('/ai/skills', {
      params: { namespaceId, skillName },
    })
  }

  async createSkillDraft(data: {
    namespaceId?: string
    skillName: string
    basedOnVersion?: string
    targetVersion?: string
    skillCard?: string
  }) {
    return this.instance.post<BatataResponse<string>>('/ai/skills/draft', data)
  }

  async updateSkillDraft(data: {
    namespaceId?: string
    skillCard: SkillDocument
    setAsLatest?: boolean
  }) {
    return this.instance.put<BatataResponse<string>>('/ai/skills/draft', data)
  }

  async deleteSkillDraft(namespaceId: string, skillName: string) {
    return this.instance.delete<BatataResponse<string>>('/ai/skills/draft', {
      params: { namespaceId, skillName },
    })
  }

  async submitSkill(namespaceId: string, skillName: string, version?: string) {
    return this.instance.post<BatataResponse<string>>('/ai/skills/submit', null, {
      params: { namespaceId, skillName, version },
    })
  }

  async publishSkill(data: {
    namespaceId?: string
    skillName: string
    version: string
    updateLatestLabel?: boolean
  }) {
    return this.instance.post<BatataResponse<string>>('/ai/skills/publish', null, { params: data })
  }

  async forcePublishSkill(data: {
    namespaceId?: string
    skillName: string
    version: string
    updateLatestLabel?: boolean
  }) {
    return this.instance.post<BatataResponse<string>>('/ai/skills/force-publish', null, {
      params: data,
    })
  }

  async updateSkillLabels(namespaceId: string, skillName: string, labels: Record<string, string>) {
    return this.instance.put<BatataResponse<string>>(
      '/ai/skills/labels',
      { labels },
      {
        params: { namespaceId, skillName },
      },
    )
  }

  async updateSkillBizTags(namespaceId: string, skillName: string, bizTags: string) {
    return this.instance.put<BatataResponse<string>>('/ai/skills/biz-tags', null, {
      params: { namespaceId, skillName, bizTags },
    })
  }

  async onlineSkill(params: {
    namespaceId?: string
    skillName: string
    scope?: string
    version?: string
  }) {
    return this.instance.post<BatataResponse<string>>('/ai/skills/online', null, { params })
  }

  async offlineSkill(params: {
    namespaceId?: string
    skillName: string
    scope?: string
    version?: string
  }) {
    return this.instance.post<BatataResponse<string>>('/ai/skills/offline', null, { params })
  }

  async updateSkillScope(namespaceId: string, skillName: string, scope: string) {
    return this.instance.put<BatataResponse<string>>('/ai/skills/scope', null, {
      params: { namespaceId, skillName, scope },
    })
  }

  // ============================================
  // AgentSpec Management API (/v3/console/ai/agentspecs)
  // ============================================

  async getAgentSpecList(params?: {
    pageNo?: number
    pageSize?: number
    namespaceId?: string
    agentSpecName?: string
    search?: string
    orderBy?: string
  }) {
    return this.instance.get<BatataResponse<PageResult<AgentSpecListItem>>>('/ai/agentspecs/list', {
      params,
    })
  }

  async getAgentSpecDetail(namespaceId: string, agentSpecName: string) {
    return this.instance.get<BatataResponse<AgentSpecDetail>>('/ai/agentspecs', {
      params: { namespaceId, agentSpecName },
    })
  }

  async getAgentSpecVersion(namespaceId: string, agentSpecName: string, version: string) {
    return this.instance.get<BatataResponse<AgentSpecDocument>>('/ai/agentspecs/version', {
      params: { namespaceId, agentSpecName, version },
    })
  }

  async deleteAgentSpec(namespaceId: string, agentSpecName: string) {
    return this.instance.delete<BatataResponse<string>>('/ai/agentspecs', {
      params: { namespaceId, agentSpecName },
    })
  }

  async uploadAgentSpec(formData: FormData) {
    return this.instance.post<BatataResponse<string>>('/ai/agentspecs/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  }

  async createAgentSpecDraft(data: {
    namespaceId?: string
    agentSpecName: string
    basedOnVersion?: string
    targetVersion?: string
    agentSpecCard?: string
  }) {
    return this.instance.post<BatataResponse<string>>('/ai/agentspecs/draft', data)
  }

  async updateAgentSpecDraft(data: {
    namespaceId?: string
    agentSpecCard: AgentSpecDocument
    setAsLatest?: boolean
  }) {
    return this.instance.put<BatataResponse<string>>('/ai/agentspecs/draft', data)
  }

  async deleteAgentSpecDraft(namespaceId: string, agentSpecName: string) {
    return this.instance.delete<BatataResponse<string>>('/ai/agentspecs/draft', {
      params: { namespaceId, agentSpecName },
    })
  }

  async submitAgentSpec(namespaceId: string, agentSpecName: string, version: string) {
    return this.instance.post<BatataResponse<string>>('/ai/agentspecs/submit', null, {
      params: { namespaceId, agentSpecName, version },
    })
  }

  async publishAgentSpec(data: {
    namespaceId?: string
    agentSpecName: string
    version: string
    updateLatestLabel?: boolean
  }) {
    return this.instance.post<BatataResponse<string>>('/ai/agentspecs/publish', null, {
      params: data,
    })
  }

  async forcePublishAgentSpec(data: {
    namespaceId?: string
    agentSpecName: string
    version: string
    updateLatestLabel?: boolean
  }) {
    return this.instance.post<BatataResponse<string>>('/ai/agentspecs/force-publish', null, {
      params: data,
    })
  }

  async downloadAgentSpecVersion(namespaceId: string, agentSpecName: string, version: string) {
    return this.instance.get<Blob>('/ai/agentspecs/version/download', {
      params: { namespaceId, agentSpecName, version },
      responseType: 'blob',
    })
  }

  async updateAgentSpecLabels(
    namespaceId: string,
    agentSpecName: string,
    labels: Record<string, string>,
  ) {
    return this.instance.put<BatataResponse<string>>(
      '/ai/agentspecs/labels',
      { labels },
      {
        params: { namespaceId, agentSpecName },
      },
    )
  }

  async updateAgentSpecBizTags(namespaceId: string, agentSpecName: string, bizTags: string) {
    return this.instance.put<BatataResponse<string>>('/ai/agentspecs/biz-tags', null, {
      params: { namespaceId, agentSpecName, bizTags },
    })
  }

  async updateAgentSpecScope(namespaceId: string, agentSpecName: string, scope: string) {
    return this.instance.put<BatataResponse<string>>('/ai/agentspecs/scope', null, {
      params: { namespaceId, agentSpecName, scope },
    })
  }

  async onlineAgentSpec(params: {
    namespaceId?: string
    agentSpecName: string
    scope?: string
    version?: string
  }) {
    return this.instance.post<BatataResponse<string>>('/ai/agentspecs/online', null, { params })
  }

  async offlineAgentSpec(params: {
    namespaceId?: string
    agentSpecName: string
    scope?: string
    version?: string
  }) {
    return this.instance.post<BatataResponse<string>>('/ai/agentspecs/offline', null, { params })
  }

  // ============================================
  // Prompt Management API (/v3/console/ai/prompt)
  // ============================================

  async getPromptList(params?: {
    promptKey?: string
    namespaceId?: string
    search?: PromptMetaSummary extends { bizTags: string[] } ? 'accurate' | 'blur' : string
    pageNo?: number
    pageSize?: number
  }) {
    return this.instance.get<BatataResponse<PageResult<PromptMetaSummary>>>('/ai/prompt/list', {
      params,
    })
  }

  async getPromptMetadata(promptKey: string, namespaceId?: string) {
    return this.instance.get<BatataResponse<PromptMetaInfo>>('/ai/prompt/metadata', {
      params: { promptKey, namespaceId },
    })
  }

  async getPromptDetail(params: {
    promptKey: string
    version?: string
    label?: string
    namespaceId?: string
  }) {
    return this.instance.get<BatataResponse<PromptVersionInfo>>('/ai/prompt/detail', { params })
  }

  async getPromptVersions(params: {
    promptKey: string
    namespaceId?: string
    pageNo?: number
    pageSize?: number
  }) {
    return this.instance.get<BatataResponse<PageResult<PromptVersionSummary>>>(
      '/ai/prompt/versions',
      { params },
    )
  }

  async publishPrompt(data: Pick<PromptPublishData, 'promptKey' | 'version' | 'namespaceId'>) {
    // The console server publishes an already reviewed version; creating the
    // draft and submitting it for review are separate lifecycle steps.
    const formData = new URLSearchParams()
    formData.append('promptKey', data.promptKey)
    formData.append('version', data.version)
    if (data.namespaceId) formData.append('namespaceId', data.namespaceId)
    return this.instance.post<BatataResponse<boolean>>('/ai/prompt/publish', formData, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    })
  }

  async updatePromptMetadata(data: {
    promptKey: string
    description?: string
    bizTags?: string
    namespaceId?: string
  }) {
    const formData = new URLSearchParams()
    formData.append('promptKey', data.promptKey)
    if (data.description) formData.append('description', data.description)
    if (data.bizTags) formData.append('bizTags', data.bizTags)
    if (data.namespaceId) formData.append('namespaceId', data.namespaceId)
    return this.instance.put<BatataResponse<boolean>>('/ai/prompt/metadata', formData, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    })
  }

  async bindPromptLabel(data: PromptLabelBindData) {
    const formData = new URLSearchParams()
    formData.append('promptKey', data.promptKey)
    formData.append('label', data.label)
    formData.append('version', data.version)
    if (data.namespaceId) formData.append('namespaceId', data.namespaceId)
    return this.instance.put<BatataResponse<boolean>>('/ai/prompt/label', formData, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    })
  }

  async unbindPromptLabel(promptKey: string, label: string, namespaceId?: string) {
    return this.instance.delete<BatataResponse<boolean>>('/ai/prompt/label', {
      params: { promptKey, label, namespaceId },
    })
  }

  async deletePrompt(promptKey: string, namespaceId?: string) {
    return this.instance.delete<BatataResponse<boolean>>('/ai/prompt', {
      params: { promptKey, namespaceId },
    })
  }

  // Prompt governance detail (with version lifecycle info)
  async getPromptGovernance(promptKey: string, namespaceId?: string) {
    return this.instance.get<BatataResponse<PromptGovernanceDetail>>('/ai/prompt/governance', {
      params: { promptKey, namespaceId },
    })
  }

  // Prompt draft lifecycle
  async createPromptDraft(data: {
    promptKey: string
    template: string
    targetVersion?: string
    commitMsg?: string
    description?: string
    bizTags?: string
    variables?: string
    namespaceId?: string
  }) {
    const formData = new URLSearchParams()
    formData.append('promptKey', data.promptKey)
    formData.append('template', data.template)
    if (data.targetVersion) formData.append('targetVersion', data.targetVersion)
    if (data.commitMsg) formData.append('commitMsg', data.commitMsg)
    if (data.description) formData.append('description', data.description)
    if (data.bizTags) formData.append('bizTags', data.bizTags)
    if (data.variables) formData.append('variables', data.variables)
    if (data.namespaceId) formData.append('namespaceId', data.namespaceId)
    return this.instance.post<BatataResponse<boolean>>('/ai/prompt/draft', formData, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    })
  }

  async updatePromptDraft(data: {
    promptKey: string
    template: string
    commitMsg?: string
    variables?: string
    namespaceId?: string
  }) {
    const formData = new URLSearchParams()
    formData.append('promptKey', data.promptKey)
    formData.append('template', data.template)
    if (data.commitMsg) formData.append('commitMsg', data.commitMsg)
    if (data.variables) formData.append('variables', data.variables)
    if (data.namespaceId) formData.append('namespaceId', data.namespaceId)
    return this.instance.put<BatataResponse<boolean>>('/ai/prompt/draft', formData, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    })
  }

  async deletePromptDraft(promptKey: string, namespaceId?: string) {
    return this.instance.delete<BatataResponse<boolean>>('/ai/prompt/draft', {
      params: { promptKey, namespaceId },
    })
  }

  async submitPrompt(promptKey: string, namespaceId?: string) {
    const formData = new URLSearchParams()
    formData.append('promptKey', promptKey)
    if (namespaceId) formData.append('namespaceId', namespaceId)
    return this.instance.post<BatataResponse<boolean>>('/ai/prompt/submit', formData, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    })
  }

  async forcePublishPrompt(data: { promptKey: string; version?: string; namespaceId?: string }) {
    return this.instance.post<BatataResponse<boolean>>(
      '/ai/prompt/force-publish',
      this.toPromptForm(data),
      { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } },
    )
  }

  async onlinePrompt(params: { promptKey: string; version?: string; namespaceId?: string }) {
    return this.instance.post<BatataResponse<boolean>>(
      '/ai/prompt/online',
      this.toPromptForm(params),
      { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } },
    )
  }

  async offlinePrompt(params: { promptKey: string; version?: string; namespaceId?: string }) {
    return this.instance.post<BatataResponse<boolean>>(
      '/ai/prompt/offline',
      this.toPromptForm(params),
      { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } },
    )
  }

  private toPromptForm(data: Record<string, string | undefined>): URLSearchParams {
    const formData = new URLSearchParams()
    Object.entries(data).forEach(([key, value]) => {
      if (value) formData.append(key, value)
    })
    return formData
  }

  async updatePromptDescription(data: {
    promptKey: string
    description: string
    namespaceId?: string
  }) {
    const formData = new URLSearchParams()
    formData.append('promptKey', data.promptKey)
    formData.append('description', data.description)
    if (data.namespaceId) formData.append('namespaceId', data.namespaceId)
    return this.instance.put<BatataResponse<boolean>>('/ai/prompt/description', formData, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    })
  }

  async updatePromptBizTags(data: { promptKey: string; bizTags: string; namespaceId?: string }) {
    return this.instance.put<BatataResponse<boolean>>(
      '/ai/prompt/biz-tags',
      this.toPromptForm(data),
      { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } },
    )
  }

  async updatePromptLabels(data: {
    promptKey: string
    labels: Record<string, string>
    namespaceId?: string
  }) {
    const formData = new URLSearchParams()
    formData.append('promptKey', data.promptKey)
    formData.append('labels', JSON.stringify(data.labels))
    if (data.namespaceId) formData.append('namespaceId', data.namespaceId)
    return this.instance.put<BatataResponse<boolean>>('/ai/prompt/labels', formData, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    })
  }

  // ============================================
  // Config History Detail API
  // ============================================

  async getConfigHistoryDetail(nid: string, dataId: string, groupName: string) {
    return this.instance.get<BatataResponse<ConfigHistoryInfo>>('/cs/history', {
      params: { nid, dataId, groupName },
    })
  }
  // ============================================
  // Copilot API
  // ============================================

  /**
   * Get Copilot configuration
   */
  async getCopilotConfig() {
    return this.instance.get<BatataResponse<import('@/types/copilot').CopilotConfig>>(
      '/copilot/config',
    )
  }

  /**
   * Save Copilot configuration
   */
  async saveCopilotConfig(config: import('@/types/copilot').CopilotConfigUpdate) {
    return this.instance.post<BatataResponse<boolean>>('/copilot/config', config)
  }

  // Note: Copilot streaming endpoints (skill/optimize, skill/generate,
  // prompt/optimize, prompt/debug) use SSE via fetch API directly,
  // not through axios. See @/utils/sse.ts for the streaming utility.
  // Full paths:
  //   POST /v3/console/copilot/skill/optimize  (SSE)
  //   POST /v3/console/copilot/skill/generate  (SSE)
  //   POST /v3/console/copilot/prompt/optimize (SSE)
  //   POST /v3/console/copilot/prompt/debug    (SSE)

  // ============================================
  // Pipeline API
  // ============================================

  /**
   * Get pipeline execution by ID
   */
  async getPipelineExecution(executionId: string) {
    return this.instance.get<BatataResponse<import('@/types/copilot').StreamChunk>>(
      `/ai/pipelines/${executionId}`,
    )
  }

  /**
   * List pipeline executions
   */
  async listPipelineExecutions(params: {
    resourceType: string
    resourceName?: string
    namespaceId?: string
    version?: string
    pageNo?: number
    pageSize?: number
  }) {
    return this.instance.get<BatataResponse<unknown>>('/ai/pipelines', { params })
  }
}

export default new BatataApi()
