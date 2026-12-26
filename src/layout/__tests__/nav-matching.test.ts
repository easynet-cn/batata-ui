import { describe, it, expect } from 'vitest'
import { isActiveNavRoute } from '../nav-matching'

describe('isActiveNavRoute', () => {
  it('matches root only on root', () => {
    expect(isActiveNavRoute('/', '/')).toBe(true)
    expect(isActiveNavRoute('/', '/configs')).toBe(false)
  })

  it('matches exact and nested routes', () => {
    expect(isActiveNavRoute('/configs', '/configs')).toBe(true)
    expect(isActiveNavRoute('/consul/kv', '/consul/kv/detail')).toBe(true)
    expect(isActiveNavRoute('/consul/kv', '/consul/kv')).toBe(true)
  })

  it('matches consul and batata detail aliases', () => {
    expect(isActiveNavRoute('/consul/catalog/services', '/consul/catalog/service/api')).toBe(true)
    expect(isActiveNavRoute('/consul/catalog/nodes', '/consul/catalog/node/n1')).toBe(true)
    expect(isActiveNavRoute('/consul/peerings', '/consul/peering/p1')).toBe(true)
    expect(isActiveNavRoute('/consul/acl/auth-methods', '/consul/acl/auth-method/a1')).toBe(true)
    expect(isActiveNavRoute('/services', '/service/detail')).toBe(true)
    expect(isActiveNavRoute('/mcp', '/mcp/new')).toBe(true)
    expect(isActiveNavRoute('/agents', '/agent/edit')).toBe(true)
  })

  it('excludes config pages with their own sidebar item', () => {
    expect(isActiveNavRoute('/configs', '/config/new')).toBe(true)
    expect(isActiveNavRoute('/configs', '/config/listeners')).toBe(false)
    expect(isActiveNavRoute('/configs', '/config/sync')).toBe(false)
    expect(isActiveNavRoute('/configs', '/config/history')).toBe(false)
  })
})
