import type { AxiosResponse } from 'axios'
import { createApiInstance } from './client'
import { config } from '@/config'
import type { BatataResponse } from './batata'
import type {
  AgentDraftCreateData,
  AgentDraftUpdateData,
  AgentPage,
  AgentVersionActionData,
  AgentVersionDetail,
  AgentVersionStatus,
  AgentVersionSummary,
  ConsoleRuntimeEndpointView,
} from '@/types/agent'

const BASE = '/ai/agents'
const FORM_HEADERS = { 'Content-Type': 'application/x-www-form-urlencoded' }

// Reuse the shared client factory (same auth + error interceptors as batata API)
const instance = createApiInstance(`${config.api.baseUrl}/v3/console`)

export function toAgentFormParams(data: Record<string, unknown>): URLSearchParams {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(data)) {
    if (value !== undefined && value !== null) params.append(key, String(value))
  }
  return params
}

function postVersionAction(
  path: string,
  data: AgentVersionActionData,
): Promise<AxiosResponse<BatataResponse<AgentVersionSummary>>> {
  return instance.post<BatataResponse<AgentVersionSummary>>(
    `${BASE}/${path}`,
    toAgentFormParams(data as unknown as Record<string, unknown>),
    { headers: FORM_HEADERS },
  )
}

export const agentApi = {
  listVersions(params: {
    namespaceId?: string
    agentName: string
    status?: AgentVersionStatus
    pageNo?: number
    pageSize?: number
  }): Promise<AxiosResponse<BatataResponse<AgentPage<AgentVersionSummary>>>> {
    return instance.get<BatataResponse<AgentPage<AgentVersionSummary>>>(`${BASE}/versions`, {
      params,
    })
  },

  getVersion(
    params: AgentVersionActionData,
  ): Promise<AxiosResponse<BatataResponse<AgentVersionDetail>>> {
    return instance.get<BatataResponse<AgentVersionDetail>>(`${BASE}/version`, { params })
  },

  getRuntimeEndpoints(
    params: AgentVersionActionData & { protocol: string },
  ): Promise<AxiosResponse<BatataResponse<ConsoleRuntimeEndpointView>>> {
    return instance.get<BatataResponse<ConsoleRuntimeEndpointView>>(`${BASE}/runtime-endpoints`, {
      params,
    })
  },

  createDraft(
    data: AgentDraftCreateData,
  ): Promise<AxiosResponse<BatataResponse<AgentVersionDetail>>> {
    return instance.post<BatataResponse<AgentVersionDetail>>(
      `${BASE}/draft`,
      toAgentFormParams(data as unknown as Record<string, unknown>),
      { headers: FORM_HEADERS },
    )
  },

  updateDraft(
    data: AgentDraftUpdateData,
  ): Promise<AxiosResponse<BatataResponse<AgentVersionDetail>>> {
    return instance.put<BatataResponse<AgentVersionDetail>>(
      `${BASE}/draft`,
      toAgentFormParams(data as unknown as Record<string, unknown>),
      { headers: FORM_HEADERS },
    )
  },

  deleteDraft(params: AgentVersionActionData): Promise<AxiosResponse<BatataResponse<void>>> {
    return instance.delete<BatataResponse<void>>(`${BASE}/draft`, { params })
  },

  submit(data: AgentVersionActionData) {
    return postVersionAction('submit', data)
  },

  publish(data: AgentVersionActionData) {
    return postVersionAction('publish', data)
  },

  forcePublish(data: AgentVersionActionData) {
    return postVersionAction('force-publish', data)
  },

  redraft(data: AgentVersionActionData) {
    return postVersionAction('redraft', data)
  },

  online(data: AgentVersionActionData) {
    return postVersionAction('online', data)
  },

  offline(data: AgentVersionActionData) {
    return postVersionAction('offline', data)
  },
}
