/** Plugin schema-driven config helpers (ported from console-ui-next/plugin-config-state.ts) */
import type {
  PluginBackendDetail,
  PluginConfigItemDefinition,
  PluginConfigValueMeta,
} from '@/types'
import type { TranslationKeys } from '@/i18n'

export type UpdatablePluginConfigSource = 'RUNTIME_PERSISTED' | 'LOCAL_ONLY'
export type PluginConfigValidationError = 'required' | 'number' | 'boolean' | 'enum'

const DECIMAL_PATTERN = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/

export function getRuntimeDefinitions(detail: PluginBackendDetail): PluginConfigItemDefinition[] {
  return (detail.configDefinitions || []).filter((d) => d.effectMode === 'RUNTIME')
}

export function createEffectiveDraft(detail: PluginBackendDetail): Record<string, string> {
  const result: Record<string, string> = {}
  for (const def of detail.configDefinitions || []) {
    const value = detail.config?.[def.key]
    result[def.key] =
      value !== undefined && value !== null ? String(value) : (def.defaultValue ?? '')
  }
  return result
}

export function getSourceSnapshot(
  detail: PluginBackendDetail,
  source: UpdatablePluginConfigSource,
): Record<string, string> {
  const result: Record<string, string> = {}
  for (const def of detail.configDefinitions || []) {
    if (detail.configValueMetas?.[def.key]?.source !== source) continue
    const value = detail.config?.[def.key]
    if (value !== undefined && value !== null) result[def.key] = String(value)
  }
  return result
}

export function hasLocalOnlyOverrides(detail: PluginBackendDetail): boolean {
  return Object.values(detail.configValueMetas || {}).some(
    (meta: PluginConfigValueMeta) => meta.source === 'LOCAL_ONLY',
  )
}

export function buildSourceUpdate(
  detail: PluginBackendDetail,
  source: UpdatablePluginConfigSource,
  draft: Record<string, string>,
  dirtyKeys: ReadonlySet<string>,
  resetKeys: ReadonlySet<string>,
): Record<string, string> {
  const result = getSourceSnapshot(detail, source)
  const runtimeKeys = new Set(getRuntimeDefinitions(detail).map((d) => d.key))
  for (const key of resetKeys) {
    if (runtimeKeys.has(key)) delete result[key]
  }
  for (const key of dirtyKeys) {
    if (runtimeKeys.has(key) && !resetKeys.has(key)) result[key] = draft[key] ?? ''
  }
  return result
}

export function validatePluginConfigValue(
  definition: PluginConfigItemDefinition,
  value: string,
): PluginConfigValidationError | null {
  if (definition.required && value.length === 0) return 'required'
  if (definition.type === 'NUMBER' && !DECIMAL_PATTERN.test(value)) return 'number'
  if (
    definition.type === 'BOOLEAN' &&
    value.toLowerCase() !== 'true' &&
    value.toLowerCase() !== 'false'
  ) {
    return 'boolean'
  }
  if (
    definition.type === 'ENUM' &&
    definition.enumValues?.length &&
    !definition.enumValues.includes(value)
  ) {
    return 'enum'
  }
  return null
}

export function getSourceLabelKey(source?: PluginConfigValueMeta['source']): TranslationKeys {
  switch (source) {
    case 'STATIC':
      return 'pluginSourceStatic'
    case 'RUNTIME_PERSISTED':
      return 'pluginSourceRuntime'
    case 'LOCAL_ONLY':
      return 'pluginSourceLocalOnly'
    case 'DEFAULT':
    default:
      return 'pluginSourceDefault'
  }
}
