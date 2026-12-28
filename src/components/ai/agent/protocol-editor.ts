/**
 * Agent protocol editor presets aligned with
 * nacos/console-ui-next/src/pages/newAgent/agent-console-model.ts
 */
import type { AgentCallInterface, AgentEndpoint, EndpointSource } from '@/types/agent'

export type ProtocolEditorKind = 'a2a' | 'ag-ui' | 'openai-chat-completions' | 'custom' | 'raw'
export type EndpointSourceMode = 'declared-runtime' | 'runtime-declared'

export interface DeclaredEndpointEditorValue {
  uri: string
  transport: string
  priority?: number
  weight?: number
}

export interface ProtocolEditorValue {
  protocolEditorKind: ProtocolEditorKind
  agUiUrl: string
  chatUrl: string
  chatModel: string
  chatStreaming: boolean
  agentCard: string
  customProtocol: string
  customProtocolVersion: string
  customDescriptorMediaType: string
  customNativeDescriptor: string
  endpointSourceMode: EndpointSourceMode
  declaredEndpoints: DeclaredEndpointEditorValue[]
  callInterfacesRaw: string
}

export const PROTOCOL_PRESETS: Array<{ kind: ProtocolEditorKind; label: string }> = [
  { kind: 'a2a', label: 'A2A' },
  { kind: 'ag-ui', label: 'AG-UI' },
  { kind: 'openai-chat-completions', label: 'OpenAI Chat Completions' },
  { kind: 'custom', label: 'Custom' },
  { kind: 'raw', label: 'Raw JSON' },
]

export function formatProtocolLabel(protocol: string): string {
  if (protocol === 'openai-chat-completions') return 'OpenAI-compatible Chat Completions'
  const normalized = protocol.toLowerCase()
  if (normalized === 'a2a') return 'A2A'
  return normalized === 'ag-ui' ? 'AG-UI' : protocol
}

export function endpointSourceOrder(mode: EndpointSourceMode): EndpointSource[] {
  return mode === 'runtime-declared' ? ['RUNTIME', 'DECLARED'] : ['DECLARED', 'RUNTIME']
}

export function endpointSourceModeOf(order?: EndpointSource[] | null): EndpointSourceMode {
  return order?.[0] === 'RUNTIME' ? 'runtime-declared' : 'declared-runtime'
}

export function createProtocolEditor(kind: ProtocolEditorKind = 'a2a'): ProtocolEditorValue {
  return {
    protocolEditorKind: kind,
    agUiUrl: '',
    chatUrl: '',
    chatModel: '',
    chatStreaming: false,
    agentCard: JSON.stringify({ protocolVersion: '1.0.0' }, null, 2),
    customProtocol: '',
    customProtocolVersion: '',
    customDescriptorMediaType: 'application/json',
    customNativeDescriptor: '{}',
    endpointSourceMode: 'declared-runtime',
    declaredEndpoints: [{ uri: '', transport: kind === 'ag-ui' ? 'HTTP+SSE' : 'HTTP' }],
    callInterfacesRaw: '[]',
  }
}

function parseJsonObject(text: string, label: string): Record<string, unknown> {
  const parsed: unknown = JSON.parse(text)
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error(`${label} must be a JSON object`)
  }
  return parsed as Record<string, unknown>
}

function declaredEndpointsOf(editor: ProtocolEditorValue): AgentEndpoint[] {
  return editor.declaredEndpoints
    .filter((endpoint) => endpoint.uri.trim() || endpoint.transport.trim())
    .map((endpoint) => ({
      uri: endpoint.uri.trim(),
      transport: endpoint.transport.trim() || 'HTTP',
      ...(endpoint.priority ? { priority: endpoint.priority } : {}),
      ...(endpoint.weight && endpoint.weight !== 1 ? { weight: endpoint.weight } : {}),
    }))
}

export function buildCallInterface(
  agentName: string,
  version: string,
  editor: ProtocolEditorValue,
): AgentCallInterface {
  const kind = editor.protocolEditorKind
  if (kind === 'raw') {
    const parsed: unknown = JSON.parse(editor.callInterfacesRaw || '[]')
    if (!Array.isArray(parsed) || parsed.length === 0) {
      throw new Error('callInterfaces must be a non-empty JSON array')
    }
    // Return first via raw path only when explicitly used; callers serialize the array directly.
    return parsed[0] as AgentCallInterface
  }
  if (kind === 'a2a') {
    const card = parseJsonObject(editor.agentCard, 'agentCard')
    const normalized: Record<string, unknown> = {
      name: agentName,
      version: version || card.version || '1.0.0',
      ...card,
    }
    if (!normalized.protocolVersion) normalized.protocolVersion = '1.0.0'
    return {
      protocol: 'a2a',
      protocolVersion: String(normalized.protocolVersion),
      descriptorMediaType: 'application/json',
      nativeDescriptor: normalized,
      endpointSourceOrder: endpointSourceOrder(editor.endpointSourceMode),
      endpointSets: [{ source: 'DECLARED', endpoints: declaredEndpointsOf(editor) }],
    }
  }
  if (kind === 'ag-ui' || kind === 'openai-chat-completions') {
    const uri = (kind === 'ag-ui' ? editor.agUiUrl : editor.chatUrl).trim()
    if (!uri)
      throw new Error(
        kind === 'ag-ui' ? 'AG-UI Run URL is required' : 'Chat Completions URL is required',
      )
    const transport = kind === 'ag-ui' ? 'HTTP+SSE' : 'HTTP'
    return {
      protocol: kind,
      descriptorMediaType: 'application/json',
      nativeDescriptor:
        kind === 'openai-chat-completions'
          ? {
              url: uri,
              ...(editor.chatModel.trim() ? { model: editor.chatModel.trim() } : {}),
              streaming: editor.chatStreaming,
            }
          : { url: uri },
      endpointSourceOrder: endpointSourceOrder(editor.endpointSourceMode),
      endpointSets: [{ source: 'DECLARED', endpoints: [{ uri, transport }] }],
    }
  }
  const nativeDescriptor = parseJsonObject(editor.customNativeDescriptor, 'nativeDescriptor')
  return {
    protocol: editor.customProtocol.trim(),
    protocolVersion: editor.customProtocolVersion.trim() || undefined,
    descriptorMediaType: editor.customDescriptorMediaType.trim() || 'application/json',
    nativeDescriptor,
    endpointSourceOrder: endpointSourceOrder(editor.endpointSourceMode),
    endpointSets:
      declaredEndpointsOf(editor).length > 0
        ? [{ source: 'DECLARED', endpoints: declaredEndpointsOf(editor) }]
        : undefined,
  }
}

export function serializeCallInterfaces(editor: ProtocolEditorValue): string {
  if (editor.protocolEditorKind === 'raw') {
    const parsed: unknown = JSON.parse(editor.callInterfacesRaw || '[]')
    if (!Array.isArray(parsed) || parsed.length === 0) {
      throw new Error('callInterfaces must be a non-empty JSON array')
    }
    return JSON.stringify(parsed)
  }
  return JSON.stringify([buildCallInterface('', '', editor)])
}

export function callInterfacesToEditor(callInterfaces: AgentCallInterface[]): ProtocolEditorValue {
  if (callInterfaces.length !== 1) {
    return {
      ...createProtocolEditor('raw'),
      callInterfacesRaw: JSON.stringify(callInterfaces, null, 2),
    }
  }
  const ci = callInterfaces[0]
  const kind = (PROTOCOL_PRESETS.find((p) => p.kind === ci.protocol.toLowerCase())?.kind ||
    'custom') as ProtocolEditorKind
  const editor = createProtocolEditor(kind)
  const sourceMode = endpointSourceModeOf(ci.endpointSourceOrder)
  const declaredEndpoints = (ci.endpointSets || [])
    .flatMap((set) => set.endpoints || [])
    .map((endpoint) => ({
      uri: endpoint.uri,
      transport: endpoint.transport,
      ...(endpoint.priority ? { priority: endpoint.priority } : {}),
      ...(endpoint.weight ? { weight: endpoint.weight } : {}),
    }))
  editor.endpointSourceMode = sourceMode
  if (declaredEndpoints.length > 0) editor.declaredEndpoints = declaredEndpoints
  if (kind === 'a2a') {
    editor.agentCard = JSON.stringify(ci.nativeDescriptor, null, 2)
  } else if (kind === 'ag-ui') {
    editor.agUiUrl = String((ci.nativeDescriptor as { url?: string } | undefined)?.url || '')
  } else if (kind === 'openai-chat-completions') {
    const desc = (ci.nativeDescriptor || {}) as {
      url?: string
      model?: string
      streaming?: boolean
    }
    editor.chatUrl = desc.url || ''
    editor.chatModel = desc.model || ''
    editor.chatStreaming = !!desc.streaming
  } else {
    editor.customProtocol = ci.protocol
    editor.customProtocolVersion = ci.protocolVersion || ''
    editor.customDescriptorMediaType = ci.descriptorMediaType || 'application/json'
    editor.customNativeDescriptor = JSON.stringify(ci.nativeDescriptor, null, 2)
  }
  return editor
}
