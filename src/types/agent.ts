/** Agent protocol types aligned with nacos/console-ui-next/src/types/agent.ts */
export type AgentVersionStatus = 'draft' | 'reviewing' | 'reviewed' | 'online' | 'offline'
export type EndpointSource = 'RUNTIME' | 'DECLARED'

export interface AgentEndpoint {
  uri: string
  transport: string
  priority?: number
  weight?: number
  metadata?: Record<string, string> | null
  healthy?: boolean
  enabled?: boolean
}

export interface EndpointSet {
  source: EndpointSource
  endpoints: AgentEndpoint[]
}

export interface AgentCallInterface {
  protocol: string
  protocolVersion?: string | null
  descriptorMediaType?: string | null
  nativeDescriptor?: unknown
  endpointSourceOrder?: EndpointSource[] | null
  endpointSets?: EndpointSet[] | null
}

export interface AgentVersionSummary {
  version: string
  status?: AgentVersionStatus | null
  protocols?: string[] | null
  author?: string | null
}

export interface AgentVersionDetail extends AgentVersionSummary {
  status: AgentVersionStatus
  namespaceId: string
  agentName: string
  callInterfaces: AgentCallInterface[]
}

export interface AgentPage<T> {
  totalCount: number
  pageNumber: number
  pagesAvailable: number
  pageItems: T[]
}

export interface RuntimeEndpointSnapshot {
  namespaceId: string
  agentName: string
  version?: string | null
  callInterface: AgentCallInterface
}

export interface NamingServiceRef {
  namespaceId: string
  groupName: string
  serviceName: string
}

export interface ConsoleRuntimeEndpointView {
  runtimeEndpointSnapshot: RuntimeEndpointSnapshot
  namingServiceRef: NamingServiceRef
}

export interface AgentDraftCreateData {
  namespaceId?: string
  agentName: string
  version: string
  displayName?: string
  description?: string
  provider?: string
  tags?: string
  callInterfaces?: string
}

export interface AgentDraftUpdateData {
  namespaceId?: string
  agentName: string
  version: string
  callInterfaces: string
}

export interface AgentVersionActionData {
  namespaceId?: string
  agentName: string
  version: string
}
