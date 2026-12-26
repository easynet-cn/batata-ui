import type { ProviderType } from '@/types'
import type { ProviderCapabilities } from './types'
import { apolloCapabilities, batataCapabilities, consulCapabilities } from './types'

export function getProviderCapabilities(provider: ProviderType): ProviderCapabilities {
  switch (provider) {
    case 'consul':
      return consulCapabilities
    case 'apollo':
      return apolloCapabilities
    default:
      return batataCapabilities
  }
}
