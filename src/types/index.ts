// ============================================
// Common types
// ============================================

export interface PageResult<T> {
  totalCount: number
  pageNumber: number
  pagesAvailable: number
  pageItems: T[]
}

export interface ListResult<T> {
  count: number
  data: T[]
}

// ============================================
// Config management types
// ============================================

export type ConfigType = 'text' | 'json' | 'xml' | 'yaml' | 'html' | 'properties' | 'toml' | 'hcl'

export interface ConfigInfo {
  id: string
  dataId: string
  groupName: string
  appName: string
  content: string
  type: ConfigType
  md5: string
  namespaceId: string
  desc?: string
  createUser?: string
  createIp?: string
  configTags?: string
  createTime: number
  modifyTime: number
  encryptedDataKey?: string
}

export interface ConfigBasicInfo {
  id: string
  dataId: string
  groupName: string
  namespaceId: string
}

export interface ConfigHistoryInfo {
  id: string
  dataId: string
  groupName: string
  namespaceId: string
  appName: string
  md5: string
  content: string
  srcIp: string
  srcUser: string
  opType: string
  publishType: string
  grayName?: string
  createTime: number
  modifyTime: number
  extInfo?: string
  encryptedDataKey?: string
}

export interface ConfigListenerInfo {
  queryType: string
  listenersStatus: Record<string, string>
}

// ============================================
// Service management types
// ============================================

export interface ServiceInfo {
  name: string
  groupName: string
  clusterCount: number
  ipCount: number
  healthyInstanceCount: number
  triggerFlag?: string
  protectThreshold?: number
  metadata?: Record<string, string>
  selector?: {
    type: string
    expression?: string
  }
}

export interface ServiceDetail extends ServiceInfo {
  clusters: ClusterInfo[]
}

export interface ClusterInfo {
  name: string
  healthChecker: {
    type: 'TCP' | 'HTTP' | 'MYSQL' | 'NONE'
    path?: string
    headers?: string
  }
  healthyCheckPort?: number
  useInstancePortForCheck?: boolean
  metadata?: Record<string, string>
  instances?: InstanceInfo[]
}

export interface InstanceInfo {
  instanceId: string
  ip: string
  port: number
  weight: number
  healthy: boolean
  enabled: boolean
  ephemeral: boolean
  clusterName: string
  serviceName: string
  metadata: Record<string, string>
}

export interface SubscriberInfo {
  addrStr: string
  agent: string
  app?: string
  namespaceId?: string
  serviceName?: string
  groupName?: string
}

// ============================================
// Namespace types
// ============================================

export interface Namespace {
  namespace: string
  namespaceId?: string
  namespaceShowName: string
  namespaceDesc?: string
  type: number // 0: global, 1: default, 2: custom
  quota: number
  configCount: number
  serviceCount?: number
}

// ============================================
// Server State
// ============================================

export interface ServerState {
  version?: string
  nacos_version?: string
  consul_version?: string
  batata_version?: string
  function_mode?: string | null
  startup_mode?: string
  server_port?: string
  consul_enabled?: string
  consul_port?: string
  consul_acl_enabled?: string
  auth_enabled?: string
  auth_system_type?: string
  auth_admin_request?: string
  console_ui_enabled?: string
  login_page_enabled?: string
  ai_enabled?: string
  copilot_enabled?: string
  datasource_platform?: string
  [key: string]: string | null | undefined
}

/** Payload of POST/DELETE /v3/auth/visibility (Nacos console-ui-next parity). */
export interface VisibilityAuthorizationRequest {
  namespaceId?: string
  resourceType: string
  resourceName: string
  username: string
  action: 'r' | 'w'
}

// ============================================
// Cluster management types
// ============================================

export type ClusterNodeState = 'UP' | 'DOWN' | 'SUSPICIOUS' | 'STARTING' | 'ISOLATION'

export interface ClusterHealth {
  status: string
  total: number
  up: number
  down: number
  suspicious?: number
  starting?: number
  isolation?: number
}

export interface ClusterLeader {
  leader?: string
  isLeader?: boolean
  hasLeader?: boolean
}

export interface ClusterNodeStateUpdate {
  success: boolean
  previousState: string
  newState: string
  address: string
}

export interface NodeInfo {
  ip: string
  port: number
  state: ClusterNodeState
  address: string
  failAccessCnt?: number
  grpcReportEnabled?: boolean
  abilities?: {
    remoteAbility?: {
      supportRemoteConnection: boolean
      grpcReportEnabled?: boolean
    }
    configAbility?: {
      supportRemoteMetrics: boolean
    }
    namingAbility?: {
      supportDeltaPush?: boolean
      supportJraft?: boolean
    }
  }
  extendInfo?: Record<string, unknown>
  metadata?: Record<string, string>
}

// ============================================
// Access control types
// ============================================

export interface UserInfo {
  username: string
  password?: string
  enabled?: boolean
}

export interface RoleInfo {
  role: string
  username: string
}

export interface PermissionInfo {
  role: string
  resource: string
  action: 'r' | 'w' | 'rw'
}

// ============================================
// AI/MCP management types
// ============================================

export * from './mcp'

export interface AgentCapabilities {
  streaming?: boolean
  multiTurn?: boolean
  toolUse?: boolean
  fileAttachments?: boolean
  images?: boolean
  audio?: boolean
  video?: boolean
  maxContextLength?: number
  maxOutputTokens?: number
}

export interface AgentSkill {
  name: string
  description?: string
  proficiency?: number
  examples?: string[]
}

export interface AgentProvider {
  organization?: string
  url?: string
}

/** A2A AgentCard (camelCase, mirrors batata `model/ai/a2a.rs::AgentCard`) */
export interface AgentCard {
  name: string
  displayName?: string
  description?: string
  version?: string
  url?: string
  protocolVersion?: string
  capabilities?: AgentCapabilities
  skills?: AgentSkill[]
  defaultInputModes?: string[]
  defaultOutputModes?: string[]
  preferredTransport?: string
  provider?: AgentProvider
  documentationUrl?: string
  iconUrl?: string
  supportsAuthenticatedExtendedCard?: boolean
  metadata?: Record<string, string>
  tags?: string[]
}

/**
 * Registered agent returned by the console API. `RegisteredAgent` flattens the
 * card, so AgentCard fields appear at the top level.
 */
export interface AgentInfo extends AgentCard {
  id?: string
  namespace?: string
  healthStatus?: string
  registeredAt?: number
  updatedAt?: number
  enabled?: boolean
  // Legacy LLM-agent fields (kept optional; the A2A backend has no such fields)
  model?: string
  systemPrompt?: string
  mcpServers?: string[]
  tools?: string[]
  temperature?: number
  maxTokens?: number
  maxIterations?: number
  createTime?: number
  modifyTime?: number
}

// ============================================
// Provider Type
// ============================================

export type ProviderType = 'batata' | 'consul' | 'apollo'

// ============================================
// Settings Types
// ============================================

export type ThemeMode = 'light' | 'dark' | 'system'
export type Language = 'zh' | 'en'

export interface AppSettings {
  theme: ThemeMode
  language: Language
  namespaceDisplayStyle: 'name' | 'id' | 'both'
}

// ============================================
// Authentication types
// ============================================

export interface LoginRequest {
  username: string
  password: string
}

export interface LoginResponse {
  accessToken: string
  tokenTtl: number
  globalAdmin: boolean
  username: string
}

// ============================================
// Audit Log Types
// ============================================

export type AuditOperation =
  | 'CREATE'
  | 'UPDATE'
  | 'DELETE'
  | 'QUERY'
  | 'LOGIN'
  | 'LOGOUT'
  | 'PUBLISH'
  | 'ROLLBACK'
  | 'IMPORT'
  | 'EXPORT'
  | 'CLONE'

export type AuditResourceType =
  | 'CONFIG'
  | 'SERVICE'
  | 'INSTANCE'
  | 'NAMESPACE'
  | 'USER'
  | 'ROLE'
  | 'PERMISSION'
  | 'CAPACITY'
  | 'CLUSTER'

export interface AuditLogItem {
  id: number
  operationType: string
  resourceType: string
  resourceName?: string
  operator: string
  operatorIp?: string
  result: string
  detail?: string
  errorMessage?: string
  createdTime: string
}

export interface AuditLogSearch {
  operation?: string
  resourceType?: string
  resourceId?: string
  tenantId?: string
  operator?: string
  result?: string
  startTime?: string
  endTime?: string
  pageNo?: number
  pageSize?: number
}

export interface AuditStats {
  [operation: string]: number
}

// ============================================
// Beta/Gray Config Types
// ============================================

export interface ConfigGrayInfo {
  id?: string
  dataId: string
  groupName: string
  namespaceId: string
  grayName: string
  grayRule: string
  content?: string
  md5?: string
  srcUser?: string
  type?: string
}

// ============================================
// Plugin Types
// ============================================

export type PluginType = 'config' | 'auth' | 'naming' | 'datasource' | 'other'
export type PluginStatus = 'enabled' | 'disabled' | 'error'

export interface PluginInfo {
  name: string
  type: PluginType
  version: string
  status: PluginStatus
  description?: string
  author?: string
  order?: number
  configurable?: boolean
  critical?: boolean
  executionMode?: string
  localOnly?: boolean
  config?: Record<string, unknown>
  dependencies?: string[]
  metadata?: Record<string, string>
}

// Raw shape returned by /v3/console/plugin/list (Nacos v3 parity)
export interface PluginBackendInfo {
  pluginId?: string
  pluginType: string
  pluginName: string
  enabled: boolean
  version: string
  description: string
  critical?: boolean
  configurable?: boolean
  typeCritical?: boolean
  executionMode?: 'EXCLUSIVE' | 'CHAIN' | 'ROUTED' | 'BROADCAST' | string
  exclusive?: boolean
  availableNodeCount?: number
  totalNodeCount?: number
}

export interface PluginConfigItemDefinition {
  key: string
  name: string
  description?: string
  defaultValue?: string
  type: 'STRING' | 'NUMBER' | 'BOOLEAN' | 'ENUM'
  required: boolean
  enumValues?: string[]
  aliases?: string[]
  sensitive: boolean
  effectMode: 'RUNTIME' | 'RESTART'
}

export interface PluginConfigValueMeta {
  key: string
  source: 'DEFAULT' | 'STATIC' | 'RUNTIME_PERSISTED' | 'LOCAL_ONLY'
  overridden: boolean
}

// Raw shape returned by /v3/console/plugin
export interface PluginBackendDetail extends PluginBackendInfo {
  config: Record<string, unknown>
  configDefinitions?: PluginConfigItemDefinition[]
  configValueMetas?: Record<string, PluginConfigValueMeta>
  /** Present in upstream Nacos detail responses; absent in batata backend. */
  localOnly?: boolean
}

// ============================================
// API Payload Types
// ============================================

/** Register/update request body: `{ card, namespace }` (mirrors AgentRegistrationRequest) */
export interface AgentPayload {
  card: AgentCard
  namespace?: string
  /** Nacos callInterfaces JSON (accepted by lifecycle draft APIs). */
  callInterfaces?: string
}

export interface PluginConfigPayload {
  [key: string]: string | number | boolean | null | undefined
}

// ============================================
// Config Sync Types
// ============================================

export interface SyncEnvironment {
  id: string
  name: string
  endpoint: string
  status: 'online' | 'offline'
  configCount: number
  accessToken?: string
}

export interface SyncRequest {
  configIds: string[]
  targetEnvIds: string[]
  policy: 'SKIP' | 'OVERWRITE' | 'ABORT'
  sourceTenant: string
}

export interface SyncHistory {
  id: string
  configCount: number
  targetEnv: string
  timestamp: number
  status: 'success' | 'failed' | 'running'
  error?: string
}

// ============================================
// Skill Types
// ============================================

export type SkillVersionStatus = 'draft' | 'reviewing' | 'online' | 'offline'

export interface SkillListItem {
  namespaceId: string
  name: string
  description: string
  enable: boolean
  scope: string
  bizTags: string
  from: string
  labels: Record<string, string>
  editingVersion: string | null
  reviewingVersion: string | null
  onlineCnt: number
  updateTime: number
  downloadCount: number
}

export interface SkillVersionSummary {
  version: string
  status: SkillVersionStatus
  author: string
  description: string
  createTime: number
  updateTime: number
  publishPipelineInfo: string | null
  downloadCount: number
}

export interface SkillResource {
  name: string
  type: string
  content: string
  metadata: Record<string, unknown> | null
}

export interface SkillDocument {
  namespaceId: string
  name: string
  description: string
  skillMd: string
  resource: Record<string, SkillResource>
}

export interface SkillAdminDetail {
  enable: boolean
  scope: string
  bizTags: string
  from: string
  editingVersion: string | null
  reviewingVersion: string | null
  labels: Record<string, string>
  onlineCnt: number
  updateTime: number
  versions: SkillVersionSummary[]
  downloadCount: number
}

// Pipeline types (shared by Skill and AgentSpec)

export type PipelineExecutionStatus = 'IN_PROGRESS' | 'APPROVED' | 'REJECTED'

export interface PipelineCheckpoint {
  title: string
  passed: boolean
}

export interface PipelineNode {
  nodeId: string
  executedAt?: string
  passed: boolean
  message?: string
  messageType?: string
  checkpoints?: PipelineCheckpoint[]
  durationMs?: number
}

export interface PublishPipelineInfo {
  executionId: string
  status: PipelineExecutionStatus
  pipeline: PipelineNode[]
  historical?: boolean
}

// ============================================
// AgentSpec Types
// ============================================

export type AgentSpecVersionStatus = 'draft' | 'reviewing' | 'online' | 'offline'

export interface AgentSpecListItem {
  namespaceId: string
  name: string
  description: string
  enable: boolean
  scope: string
  bizTags: string
  from: string
  labels: Record<string, string>
  editingVersion: string | null
  reviewingVersion: string | null
  onlineCnt: number
  updateTime: number
  downloadCount: number
}

export interface AgentSpecVersionSummary {
  version: string
  status: AgentSpecVersionStatus
  author: string
  description: string
  createTime: number
  updateTime: number
  publishPipelineInfo: string | null
  downloadCount: number
}

export interface AgentSpecResource {
  name: string
  type: string
  content: string
  metadata: Record<string, unknown> | null
}

export interface AgentSpecDocument {
  namespaceId: string
  name: string
  description: string
  content: string
  resource: Record<string, AgentSpecResource>
}

export interface AgentSpecDetail {
  enable: boolean
  scope: string
  bizTags: string
  from: string
  editingVersion: string | null
  reviewingVersion: string | null
  labels: Record<string, string>
  onlineCnt: number
  updateTime: number
  versions: AgentSpecVersionSummary[]
  downloadCount: number
}

// ============================================
// Prompt Types
// ============================================

export type PromptSearchMode = 'accurate' | 'blur'

export interface PromptVariable {
  name: string
  defaultValue: string
  description: string
}

export interface PromptMetaSummary {
  schemaVersion: number
  promptKey: string
  description: string
  bizTags: string[]
  latestVersion: string
  gmtModified: number
}

export interface PromptMetaInfo extends PromptMetaSummary {
  versions: string[]
  labels: Record<string, string>
}

export interface PromptVersionSummary {
  promptKey: string
  version: string
  commitMsg: string
  srcUser: string
  gmtModified: number
}

export interface PromptVersionInfo extends PromptVersionSummary {
  template: string
  md5: string
  variables: PromptVariable[]
}

export type PromptVersionStatus = 'draft' | 'reviewing' | 'online' | 'offline'

export interface PromptVersionSummaryV2 {
  promptKey: string
  version: string
  status: PromptVersionStatus
  commitMsg: string
  srcUser: string
  gmtModified: number
  publishPipelineInfo: string | null
}

export interface PromptGovernanceDetail extends PromptMetaSummary {
  enable: boolean
  scope: string
  editingVersion: string | null
  reviewingVersion: string | null
  onlineCnt: number
  versions: PromptVersionSummaryV2[]
  labels: Record<string, string>
}

export interface PromptPublishData {
  promptKey: string
  version: string
  template: string
  commitMsg?: string
  description?: string
  bizTags?: string
  variables?: string
  namespaceId?: string
}

export interface PromptLabelBindData {
  promptKey: string
  label: string
  version: string
  namespaceId?: string
}
