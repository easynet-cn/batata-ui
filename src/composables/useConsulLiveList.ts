import { watch, onUnmounted, type Ref } from 'vue'
import { useBlockingQuery } from '@/composables/useBlockingQuery'
import { consulQueryIndexes } from '@/utils/consul-blocking'
import type { BlockingParams } from '@/api/consul'

export interface ConsulLiveListOptions<T> {
  /** Key set by the store via `rememberConsulIndex` */
  indexKey: string
  /** Store fetch method that accepts blocking params and an abort signal */
  queryFn: (params: BlockingParams, signal?: AbortSignal) => Promise<T>
  /** Plain fetch used when blocking queries are disabled */
  onPlainFetch: () => void
  /** Optional callback for views that keep a local copy of the data */
  onData?: (data: T) => void
  enabled?: Ref<boolean>
}

/**
 * Wire a Consul store list into `X-Consul-Index` long polling, falling back to
 * the view's normal fetch when the Settings toggle is off.
 */
export function useConsulLiveList<T>(options: ConsulLiveListOptions<T>) {
  const { indexKey, queryFn, onPlainFetch, onData, enabled } = options
  let tracking = false
  let started = false

  const { blockingEnabled, start, stop, refresh } = useBlockingQuery<T>({
    queryFn: async (params, signal) => {
      const data = await queryFn(params, signal)
      return { data, headers: { 'x-consul-index': consulQueryIndexes[indexKey] || '' } }
    },
    onData: (data) => {
      // Store fetch already updates its reactive state; views with a local
      // copy can mirror it here.
      onData?.(data)
    },
    enabled,
  })

  function initialize() {
    tracking = true
    if (blockingEnabled.value) {
      started = true
      start()
    } else {
      onPlainFetch()
    }
  }

  watch(blockingEnabled, (on) => {
    if (!tracking) return
    if (on) {
      // When already active, useBlockingQuery's own watcher refreshes the loop.
      if (!started) {
        started = true
        start()
      }
    } else {
      stop()
      onPlainFetch()
    }
  })

  onUnmounted(() => stop())

  return { blockingEnabled, initialize, refresh, start, stop }
}
