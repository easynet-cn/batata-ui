/**
 * Capture the EN/ZH screenshots referenced by the user manuals.
 *
 * Prerequisite: a running batata server with the admin user already
 * bootstrapped and the Consul/Apollo plugins enabled (see
 * docs/assets/README.md). Every image is captured twice, once with
 * batata_lang=en and once with batata_lang=zh, so the visible UI text really
 * matches the manual language.
 *
 * Usage from the repository root:
 *   node scripts/capture-manual.mjs                  # all pages
 *   node scripts/capture-manual.mjs --provider batata
 *   node scripts/capture-manual.mjs --lang en --name kv-list
 *
 * Optional environment variables:
 *   BATATA_BASE_URL    Console base URL (default http://127.0.0.1:8081)
 *   BATATA_ADMIN_USER  Batata admin username (default nacos)
 *   BATATA_ADMIN_PASS  Batata admin password (default nacos)
 *   APOLLO_USER        Apollo Portal username (default apollo)
 *   APOLLO_PASS        Apollo Portal password (default apollo)
 *   CAPTURE_OUT_DIR    Output directory (default docs/assets, relative to repo root)
 *   E2E_CHROME_PATH    Chrome executable; omit to use the Playwright browser
 */
import { chromium, request } from '@playwright/test'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const BASE = process.env.BATATA_BASE_URL ?? 'http://127.0.0.1:8081'
const OUT = path.resolve(ROOT, process.env.CAPTURE_OUT_DIR ?? 'docs/assets')
const CHROME = process.env.E2E_CHROME_PATH || undefined
const USER = process.env.BATATA_ADMIN_USER ?? 'nacos'
const PASS = process.env.BATATA_ADMIN_PASS ?? 'nacos'
const APOLLO_USER = process.env.APOLLO_USER ?? 'apollo'
const APOLLO_PASS = process.env.APOLLO_PASS ?? 'apollo'

// CLI filters: --provider <batata|consul|apollo> --lang <en|zh> --name <substring>
const argv = process.argv.slice(2)
function arg(flag) {
  const i = argv.indexOf(flag)
  return i >= 0 ? argv[i + 1] : undefined
}
const ONLY_PROVIDER = arg('--provider')
const ONLY_LANG = arg('--lang')
const ONLY_NAME = arg('--name')

// ---------------------------------------------------------------------------
// Page catalogue. `name` becomes demo-<provider>-<name>[-zh].png. `ready` is a
// list of visible strings (EN first, ZH second); any one confirms the page
// rendered. Detail/edit entries need seeded data (see seeding below).
// ---------------------------------------------------------------------------
const CATALOG = {
  batata: [
    { name: 'dashboard', route: '/', ready: ['Cluster Health', '集群健康'] },
    { name: 'configs', route: '/configs', ready: ['Configuration List', '配置列表'] },
    { name: 'config-new', route: '/configs/new', ready: ['Create Configuration', '新建配置'] },
    {
      name: 'config-detail',
      route: '/configs/detail?dataId=demo-manual.yaml&groupName=DEFAULT_GROUP',
      ready: ['Configuration Details', '配置详情'],
    },
    {
      name: 'config-edit',
      route: '/configs/edit?dataId=demo-manual.yaml&groupName=DEFAULT_GROUP',
      ready: ['Edit Configuration', '编辑配置'],
    },
    { name: 'services', route: '/services', ready: ['Service List', '服务列表'] },
    { name: 'namespaces', route: '/namespaces', ready: ['Namespace', '命名空间'] },
    { name: 'cluster', route: '/cluster', ready: ['Cluster', '集群'] },
    { name: 'users', route: '/users', ready: ['User', '用户'] },
    { name: 'roles', route: '/roles', ready: ['Role', '角色'] },
    { name: 'permissions', route: '/permissions', ready: ['Permission', '权限'] },
    { name: 'skills', route: '/skills', ready: ['Skill', '技能'] },
    { name: 'prompts', route: '/prompts', ready: ['Prompt', '提示词'] },
    { name: 'agents', route: '/agents', ready: ['Agent', '智能体'] },
    { name: 'agent-new', route: '/agents/new', ready: ['Create Agent', '新建智能体'] },
    { name: 'agentspecs', route: '/agentspecs', ready: ['Agent Spec', '智能体规格'] },
    { name: 'mcp', route: '/mcp', ready: ['MCP Server', 'MCP 服务器'] },
    { name: 'datacenters', route: '/datacenters', ready: ['Datacenter', '数据中心'] },
    { name: 'audit', route: '/audit', ready: ['Audit Log', '审计日志'] },
    { name: 'tracing', route: '/tracing', ready: ['Trace', '链路追踪'] },
    { name: 'plugins', route: '/plugins', ready: ['Plugin', '插件'] },
    { name: 'settings', route: '/settings', ready: ['Settings', '设置'] },
  ],
  consul: [
    { name: 'dashboard', route: '/consul/dashboard', ready: ['Consul Dashboard', 'Consul 仪表板'] },
    { name: 'kv', route: '/consul/kv', ready: ['KV Store', 'KV 存储'] },
    { name: 'kv-new', route: '/consul/kv/new', ready: ['Create KV', '新建 KV'] },
    { name: 'kv-detail', route: '/consul/kv/detail?key=manual/demo', ready: ['Key', '键'] },
    { name: 'services', route: '/consul/services', ready: ['Service Catalog', '服务目录'] },
    { name: 'nodes', route: '/consul/nodes', ready: ['Nodes', '节点'] },
    { name: 'health', route: '/consul/health', ready: ['Health Checks', '健康检查'] },
    { name: 'tokens', route: '/consul/tokens', ready: ['ACL Token', 'ACL 令牌'] },
    { name: 'policies', route: '/consul/policies', ready: ['ACL Policy', 'ACL 策略'] },
    { name: 'roles', route: '/consul/roles', ready: ['ACL Role', 'ACL 角色'] },
    { name: 'intentions', route: '/consul/intentions', ready: ['Intention', '意图'] },
    { name: 'config-entries', route: '/consul/config-entries', ready: ['Config Entry', '配置项'] },
    { name: 'peerings', route: '/consul/peerings', ready: ['Peering', '对等'] },
    { name: 'sessions', route: '/consul/sessions', ready: ['Session', '会话'] },
    { name: 'events', route: '/consul/events', ready: ['Event', '事件'] },
    {
      name: 'exported-services',
      route: '/consul/exported-services',
      ready: ['Exported Services', '导出服务'],
    },
    { name: 'partitions', route: '/consul/partitions', ready: ['Partition', '分区'] },
    { name: 'namespaces', route: '/consul/namespaces', ready: ['Namespace', '命名空间'] },
    { name: 'operator', route: '/consul/operator', ready: ['Operator', '运维'] },
    { name: 'settings', route: '/consul/settings', ready: ['Settings', '设置'] },
  ],
  apollo: [
    { name: 'apps', route: '/apollo/apps', ready: ['Application', '应用'] },
    {
      name: 'app-detail',
      route: '/apollo/app?appId=demo-manual-app',
      ready: ['Namespace', '命名空间'],
    },
    { name: 'releases', route: '/apollo/releases', ready: ['Release', '发布'] },
    { name: 'clusters', route: '/apollo/clusters', ready: ['Cluster', '集群'] },
    { name: 'access-keys', route: '/apollo/access-keys', ready: ['Access Key', '访问密钥'] },
    { name: 'import-export', route: '/apollo/import-export', ready: ['Import', '导入'] },
    { name: 'global-search', route: '/apollo/global-search', ready: ['Search', '搜索'] },
    { name: 'consumers', route: '/apollo/consumers', ready: ['Consumer', '消费者'] },
    { name: 'favorites', route: '/apollo/favorites', ready: ['Favorite', '收藏'] },
    { name: 'audit', route: '/apollo/audit', ready: ['Audit', '审计'] },
    { name: 'instances', route: '/apollo/instances', ready: ['Instance', '实例'] },
    { name: 'system-info', route: '/apollo/system-info', ready: ['System Info', '系统信息'] },
    { name: 'users', route: '/apollo/users', ready: ['User', '用户'] },
    { name: 'user-tokens', route: '/apollo/user-tokens', ready: ['Token', '令牌'] },
    { name: 'server-config', route: '/apollo/server-config', ready: ['Server Config', '服务配置'] },
    {
      name: 'system-permission',
      route: '/apollo/system-permission',
      ready: ['Permission', '权限'],
    },
  ],
}

// ---------------------------------------------------------------------------
// Session acquisition through provider APIs (avoids driving the login forms).
// ---------------------------------------------------------------------------
const api = await request.newContext({ baseURL: BASE })
const health = await api.get('/v3/console/health/liveness')
if (!health.ok()) throw new Error(`server not ready: ${health.status()}`)

const formHeaders = { 'Content-Type': 'application/x-www-form-urlencoded' }
const loginRes = await api.post('/v3/auth/user/login', {
  form: { username: USER, password: PASS },
  headers: formHeaders,
})
if (!loginRes.ok()) {
  throw new Error(
    `batata login failed: ${loginRes.status()} ${await loginRes.text()}` +
      ' (initialize the admin user first, see docs/assets/README.md)',
  )
}
const { accessToken } = await loginRes.json()
const authHeaders = { accessToken, username: USER }

// Seed a config + namespaces so list/detail/edit pages have real backing data.
for (const content of ['timeout: 1000', 'timeout: 3000']) {
  await api.post('/v3/console/cs/config', {
    form: { dataId: 'demo-manual.yaml', groupName: 'DEFAULT_GROUP', content, type: 'yaml' },
    headers: formHeaders,
    extraHTTPHeaders: authHeaders,
  })
}
for (const [id, name] of [
  ['dev', 'Development'],
  ['prod', 'Production'],
]) {
  await api.post('/v3/console/core/namespace', {
    form: { customNamespaceId: id, namespaceName: name, namespaceDesc: name },
    headers: formHeaders,
    extraHTTPHeaders: authHeaders,
  })
}

// Apollo Portal login -> PAT.
const apolloLogin = await api.post('/apollo-api/openapi/v1/user/login', {
  data: { username: APOLLO_USER, password: APOLLO_PASS },
})
let apolloToken = ''
if (apolloLogin.ok()) {
  const body = await apolloLogin.json()
  apolloToken = body.tokenValue ?? body.token ?? ''
}
// Seed an Apollo app so the app detail page has real data.
if (apolloToken) {
  await api.post('/apollo-api/openapi/v1/apps', {
    data: {
      app: {
        appId: 'demo-manual-app',
        name: 'Demo Manual App',
        ownerName: 'demo',
        ownerEmail: 'demo@batata.local',
        orgId: 'default',
        orgName: 'default',
      },
    },
    headers: { 'X-Apollo-Token': apolloToken },
  })
}
await api.dispose()

function sessionInit(provider, lang) {
  const common = [
    ['batata_lang', lang],
    ['batata_provider', provider],
    ['batata_signed_out_providers', ''],
  ]
  if (provider === 'batata') {
    return [
      ...common,
      ['batata-token', accessToken],
      ['batata-username', USER],
      ['batata_user', JSON.stringify({ name: USER, globalAdmin: true })],
      ['batata_current_ns', JSON.stringify('public')],
    ]
  }
  if (provider === 'apollo') {
    return [
      ...common,
      ['apollo-token', apolloToken],
      ['apollo_user', JSON.stringify({ name: APOLLO_USER, globalAdmin: true })],
    ]
  }
  // Consul ACL is disabled in the capture environment, so anonymous access works.
  return common
}

const browser = await chromium.launch({ executablePath: CHROME, headless: true })
const failures = []
for (const provider of Object.keys(CATALOG)) {
  if (ONLY_PROVIDER && provider !== ONLY_PROVIDER) continue
  for (const lang of ['en', 'zh']) {
    if (ONLY_LANG && lang !== ONLY_LANG) continue
    const ctx = await browser.newContext({
      viewport: { width: 1280, height: 720 },
      deviceScaleFactor: 1,
      locale: lang === 'zh' ? 'zh-CN' : 'en-US',
    })
    await ctx.addInitScript(
      (pairs) => {
        for (const [k, v] of pairs) localStorage.setItem(k, v)
      },
      sessionInit(provider, lang),
    )
    const page = await ctx.newPage()
    for (const target of CATALOG[provider]) {
      if (ONLY_NAME && !target.name.includes(ONLY_NAME)) continue
      const errors = []
      const onError = (e) => errors.push(String(e))
      page.on('pageerror', onError)
      try {
        await page.goto(`${BASE}${target.route}`, { waitUntil: 'domcontentloaded' })
        await page.waitForFunction(
          (labels) =>
            document.body && labels.some((label) => document.body.innerText.includes(label)),
          target.ready,
          { timeout: 15_000 },
        )
        await page.waitForTimeout(800)
        const text = await page.evaluate(() => document.body.innerText)
        const bad = ['404', 'Not Found', '错误', '未找到'].filter((w) => text.includes(w))
        if (bad.length) throw new Error(`visible error text ${bad.join(',')}`)
        if (errors.length) throw new Error(`page errors ${errors.join(';')}`)
        const suffix = lang === 'zh' ? '-zh' : ''
        const file = path.join(OUT, `demo-${provider}-${target.name}${suffix}.png`)
        await page.screenshot({ path: file })
        console.log(`saved ${path.relative(ROOT, file)}`)
      } catch (err) {
        failures.push(`${provider}/${lang}/${target.name}: ${String(err).slice(0, 200)}`)
        console.warn(`SKIP ${provider}/${lang}/${target.name}: ${String(err).slice(0, 160)}`)
      } finally {
        page.off('pageerror', onError)
      }
    }
    await ctx.close()
  }
}
await browser.close()
if (failures.length) {
  console.log(`\n${failures.length} capture(s) skipped:`)
  for (const f of failures) console.log(`  - ${f}`)
}
