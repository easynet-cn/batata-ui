import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { h } from 'vue'
import ProviderMark from '../common/ProviderMark.vue'

describe('ProviderMark', () => {
  it.each([
    ['batata', 'text-blue-600'],
    ['consul', 'text-fuchsia-600'],
    ['apollo', 'text-emerald-600'],
  ] as const)('uses the %s provider theme token', (provider, token) => {
    const wrapper = mount(ProviderMark, { props: { provider } })
    const mark = wrapper.find('svg')

    expect(mark.classes()).toContain(token)
    expect(mark.attributes('data-provider')).toBe(provider)
    expect(mark.attributes('aria-label')).toBe(`${provider} logo`)
    expect(mark.find('text').exists()).toBe(false)
  })

  it('renders a unique gradient id for each instance in the same app', () => {
    const wrapper = mount({
      setup() {
        return () =>
          h('div', [
            h(ProviderMark, { provider: 'batata' }),
            h(ProviderMark, { provider: 'consul' }),
          ])
      },
    })
    const ids = wrapper.findAll('linearGradient').map((gradient) => gradient.attributes('id'))

    expect(ids).toHaveLength(2)
    expect(ids[0]).not.toBe(ids[1])
  })
})
