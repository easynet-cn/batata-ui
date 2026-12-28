import { reactive } from 'vue'

/**
 * Last `X-Consul-Index` observed per blocking query key.
 *
 * Store fetch methods accept optional blocking params and update this map so
 * views can drive `useBlockingQuery` without duplicating the store's data
 * transformation logic.
 */
export const consulQueryIndexes = reactive<Record<string, string>>({})

export function readConsulIndex(headers: unknown): string {
  const h = headers as Record<string, string> | undefined
  return h?.['x-consul-index'] || h?.['X-Consul-Index'] || h?.['X-CONSUL-INDEX'] || ''
}

export function rememberConsulIndex(key: string, headers: unknown): void {
  const index = readConsulIndex(headers)
  if (index) consulQueryIndexes[key] = index
}
