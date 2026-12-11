import { describe, it, expect } from 'vitest'
import { providerLogoFor } from '../useProviderLogo'

describe('providerLogoFor', () => {
  it.each([
    ['batata', '/logo-batata.svg'],
    ['consul', '/logo-consul.svg'],
    ['apollo', '/logo.svg'],
  ] as const)('maps %s to %s', (provider, expected) => {
    expect(providerLogoFor(provider)).toBe(expected)
  })
})
