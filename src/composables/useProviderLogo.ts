import type { ProviderType } from '@/types'

// All three entries render the same tuber-mesh geometry; only the accent
// color differs. Apollo reuses the canonical orange asset.
const PROVIDER_LOGOS: Record<ProviderType, string> = {
  batata: '/logo-batata.svg',
  consul: '/logo-consul.svg',
  apollo: '/logo.svg',
}

export function providerLogoFor(provider: ProviderType): string {
  return PROVIDER_LOGOS[provider]
}
