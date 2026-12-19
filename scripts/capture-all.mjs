/**
 * Capture the full EN/ZH screenshot set for the user manuals.
 *
 * This extends capture-manual.mjs with detail / create / edit / history /
 * row-action / tab / modal states for all three providers. Every entry is
 * captured twice (batata_lang=en|zh) so the visible UI text matches the
 * manual language. A manifest records success/failure per entry.
 *
 * Prerequisite: a running batata server with the admin bootstrapped and the
 * Consul/Apollo plugins enabled. See docs/assets/README.md.
 *
 * Usage from the repository root:
 *   node scripts/capture-all.mjs                       # all entries, both languages
 *   node scripts/capture-all.mjs --provider batata     # one provider
 *   node scripts/capture-all.mjs --lang zh             # one language
 *   node scripts/capture-all.mjs --name config         # substring match on name
 *
 * Environment:
 *   BATATA_BASE_URL, BATATA_ADMIN_USER, BATATA_ADMIN_PASS,
 *   CAPTURE_OUT_DIR, E2E_CHROME_PATH
 */
import { chromium, request } from '@playwright/test'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import fs from 'node:fs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const BASE = process.env.BATATA_BASE_URL ?? 'http://127.0.0.1:8081'
const OUT = path.resolve(ROOT, process.env.CAPTURE_OUT_DIR ?? 'docs/assets')
const CHROME =
  process.env.E2E_CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const USER = process.env.BATATA_ADMIN_USER ?? 'nacos'
const PASS = process.env.BATATA_ADMIN_PASS ?? 'nacos'

const argv = process.argv.slice(2)
const arg = (flag) => {
  const i = argv.indexOf(flag)
  return i >= 0 ? argv[i + 1] : undefined
}
const ONLY_PROVIDER = arg('--provider')
const ONLY_LANG = arg('--lang')
const ONLY_NAME = arg('--name')

fs.mkdirSync(OUT, { recursive: true })

// ---------------------------------------------------------------------------
// Catalogue. Each entry: { name, route, ready?, clicks? }
//   ready  - any visible string confirms the page rendered (optional)
//   clicks - ordered selectors to click after navigation (open modal/tab)
// ---------------------------------------------------------------------------
const CATALOG = {
  batata: [
    { name: 'dashboard', route: '/' },
    { name: 'configs', route: '/configs' },
    {
      name: 'configs-advanced',
      route: '/configs',
      clicks: ['button:has(svg.lucide-sliders-horizontal)'],
    },
    { name: 'config-new', route: '/config/new' },
    {
      name: 'config-detail',
      route: '/config/detail?dataId=demo-manual.yaml&groupName=DEFAULT_GROUP',
    },
    { name: 'config-edit', route: '/config/edit?dataId=demo-manual.yaml&groupName=DEFAULT_GROUP' },
    {
      name: 'config-history',
      route: '/config/history?dataId=demo-manual.yaml&groupName=DEFAULT_GROUP',
    },
    {
      name: 'config-history-view',
      route: '/config/history?dataId=demo-manual.yaml&groupName=DEFAULT_GROUP',
      clicks: ['button[title="View"]|button[title="查看"]'],
    },
    {
      name: 'config-history-compare',
      route: '/config/history?dataId=demo-manual.yaml&groupName=DEFAULT_GROUP',
      clicks: ['button[title="Compare"]|button[title="比较"]|button[title="对比"]'],
    },
    { name: 'config-listeners', route: '/config/listeners' },
    {
      name: 'config-listeners-ip',
      route: '/config/listeners',
      clicks: ['button:has-text("Query by IP")|button:has-text("按 IP 查询")'],
    },
    { name: 'config-sync', route: '/config/sync' },
    {
      name: 'config-import',
      route: '/configs',
      clicks: ['button:has-text("Import")|button:has-text("导入")'],
    },
    {
      name: 'config-clone',
      route: '/configs',
      clicks: [
        'tbody input[type="checkbox"]',
        'button:has-text("Clone Selected")|button:has-text("克隆选中")',
      ],
    },
    { name: 'services', route: '/services' },
    {
      name: 'service-detail',
      route: '/service/detail?serviceName=demo-service&groupName=DEFAULT_GROUP',
    },
    { name: 'subscribers', route: '/subscribers' },
    { name: 'namespaces', route: '/namespaces' },
    {
      name: 'namespace-create',
      route: '/namespaces',
      clicks: ['button:has-text("Create Namespace")|button:has-text("创建命名空间")'],
    },
    { name: 'cluster', route: '/cluster' },
    { name: 'users', route: '/users' },
    {
      name: 'user-create',
      route: '/users',
      clicks: ['button:has-text("Create User")|button:has-text("创建用户")'],
    },
    { name: 'roles', route: '/roles' },
    { name: 'permissions', route: '/permissions' },
    {
      name: 'permission-create',
      route: '/permissions',
      clicks: ['button:has-text("Add Permission")|button:has-text("添加权限")'],
    },
    { name: 'skills', route: '/skills' },
    { name: 'skill-new', route: '/skill/new' },
    {
      name: 'skill-new-ai',
      route: '/skill/new',
      clicks: ['button:has-text("AI Generate")|button:has-text("AI 生成")'],
    },
    { name: 'prompts', route: '/prompts' },
    { name: 'prompt-new', route: '/prompt/new' },
    { name: 'agents', route: '/agents' },
    { name: 'agent-new', route: '/agent/new' },
    { name: 'agentspecs', route: '/agentspecs' },
    { name: 'mcp', route: '/mcp' },
    { name: 'mcp-new', route: '/mcp/new' },
    { name: 'datacenters', route: '/datacenters' },
    { name: 'audit', route: '/audit' },
    { name: 'tracing', route: '/tracing' },
    { name: 'plugins', route: '/plugins' },
    { name: 'settings', route: '/settings' },
    { name: 'copilot-settings', route: '/copilot-settings' },
  ],
  consul: [
    { name: 'dashboard', route: '/consul/dashboard' },
    { name: 'kv', route: '/consul/kv' },
    { name: 'kv-new', route: '/consul/kv/new' },
    { name: 'kv-edit', route: '/consul/kv/editor?key=manual/demo' },
    { name: 'kv-detail', route: '/consul/kv/detail?key=manual/demo' },
    { name: 'catalog-services', route: '/consul/catalog/services' },
    { name: 'catalog-service-detail', route: '/consul/catalog/service/demo-service' },
    { name: 'catalog-nodes', route: '/consul/catalog/nodes' },
    { name: 'catalog-node-detail', route: '/consul/catalog/node/node-1' },
    { name: 'health', route: '/consul/health' },
    { name: 'acl-tokens', route: '/consul/acl/tokens' },
    { name: 'acl-token-new', route: '/consul/acl/token/new' },
    { name: 'acl-policies', route: '/consul/acl/policies' },
    { name: 'acl-policy-new', route: '/consul/acl/policy/new' },
    { name: 'acl-roles', route: '/consul/acl/roles' },
    { name: 'acl-role-new', route: '/consul/acl/role/new' },
    { name: 'acl-auth-methods', route: '/consul/acl/auth-methods' },
    { name: 'intentions', route: '/consul/intentions' },
    { name: 'config-entries', route: '/consul/config-entries' },
    { name: 'peerings', route: '/consul/peerings' },
    {
      name: 'peering-generate',
      route: '/consul/peerings',
      clicks: ['button:has-text("Generate Token")|button:has-text("生成令牌")'],
    },
    { name: 'sessions', route: '/consul/sessions' },
    { name: 'events', route: '/consul/events' },
    { name: 'exported-services', route: '/consul/exported-services' },
    { name: 'partitions', route: '/consul/partitions' },
    { name: 'namespaces', route: '/consul/namespaces' },
    { name: 'operator', route: '/consul/operator' },
    { name: 'settings', route: '/consul/settings' },
  ],
  apollo: [
    { name: 'apps', route: '/apollo/apps' },
    {
      name: 'app-create',
      route: '/apollo/apps',
      clicks: ['button:has-text("Create App")|button:has-text("创建应用")'],
    },
    { name: 'app-detail', route: '/apollo/app?appId=demo-manual-app' },
    { name: 'app-items', route: '/apollo/namespace?appId=demo-manual-app' },
    {
      name: 'app-item-add',
      route: '/apollo/namespace?appId=demo-manual-app',
      clicks: ['button:has-text("Add Item")|button:has-text("添加配置项")'],
    },
    {
      name: 'app-text-mode',
      route: '/apollo/namespace?appId=demo-manual-app',
      clicks: ['button:has-text("Text Mode")|button:has-text("文本模式")'],
    },
    { name: 'app-releases', route: '/apollo/releases?appId=demo-manual-app' },
    {
      name: 'app-release-publish',
      route: '/apollo/namespace?appId=demo-manual-app',
      clicks: ['button:has-text("Publish")|button:has-text("发布")'],
    },
    {
      name: 'app-gray',
      route: '/apollo/app?appId=demo-manual-app',
      clicks: ['button:has-text("Gray Release")|button:has-text("灰度发布")'],
    },
    { name: 'app-instances', route: '/apollo/instances?appId=demo-manual-app' },
    {
      name: 'app-commits',
      route: '/apollo/app?appId=demo-manual-app',
      clicks: ['button:has-text("Commit History")|button:has-text("提交历史")'],
    },
    {
      name: 'app-compare',
      route: '/apollo/app?appId=demo-manual-app',
      clicks: ['button:has-text("Compare")|button:has-text("配置对比")'],
    },
    { name: 'app-namespaces', route: '/apollo/app-namespaces?appId=demo-manual-app' },
    { name: 'clusters', route: '/apollo/clusters?appId=demo-manual-app' },
    {
      name: 'cluster-create',
      route: '/apollo/clusters?appId=demo-manual-app',
      clicks: ['button:has-text("Create Cluster")|button:has-text("创建集群")'],
    },
    { name: 'access-keys', route: '/apollo/access-keys?appId=demo-manual-app' },
    {
      name: 'access-key-create',
      route: '/apollo/access-keys?appId=demo-manual-app',
      clicks: ['button:has-text("Create")|button:has-text("新建")'],
    },
    { name: 'import-export', route: '/apollo/import-export' },
    { name: 'global-search', route: '/apollo/global-search' },
    { name: 'consumers', route: '/apollo/consumers' },
    { name: 'favorites', route: '/apollo/favorites' },
    { name: 'audit', route: '/apollo/audit' },
    { name: 'system-info', route: '/apollo/system-info' },
    { name: 'users', route: '/apollo/users' },
    {
      name: 'user-create',
      route: '/apollo/users',
      clicks: ['button:has-text("Create User")|button:has-text("创建用户")'],
    },
    { name: 'user-tokens', route: '/apollo/user-tokens' },
    { name: 'server-config', route: '/apollo/server-config' },
    {
      name: 'server-config-configdb',
      route: '/apollo/server-config',
      clicks: ['button:has-text("ConfigDB")'],
    },
    { name: 'system-permission', route: '/apollo/system-permission' },
  ],
}

// ---------------------------------------------------------------------------
// Seed demo data through the same APIs the e2e suite uses. Failures are
// non-fatal: the capture loop still records whatever the UI renders.
// ---------------------------------------------------------------------------
async function seed(api) {
  const post = async (url, form) => {
    try {
      const r = await api.post(url, { form })
      return r.ok()
    } catch {
      return false
    }
  }
  await post('/v3/console/core/namespace', {
    customNamespaceId: 'manual-ns',
    namespaceName: 'Manual Demo',
    namespaceDesc: 'Screenshots for the user manual',
  })
  await post('/v3/console/cs/config', {
    dataId: 'demo-manual.yaml',
    groupName: 'DEFAULT_GROUP',
    content: 'app: demo\nfeature:\n  enabled: true\n',
    type: 'yaml',
    namespaceId: '',
    desc: 'Manual demo config',
  })
  await post('/v3/console/ns/service', {
    serviceName: 'demo-service',
    groupName: 'DEFAULT_GROUP',
    namespaceId: '',
    protectThreshold: 0,
    metadata: '',
  })
  await post('/v3/auth/user', { username: 'demo-user', password: 'demo-pass' })
  await post('/v3/auth/role', { role: 'ROLE_DEMO', username: 'demo-user' })
  await post('/v3/auth/permission', { role: 'ROLE_DEMO', resource: '*:*:*', action: 'r' })
  // Apollo demo app + item
  try {
    await api.post('/apollo-api/apps', {
      data: {
        appId: 'demo-manual-app',
        name: 'Manual Demo App',
        ownerName: 'apollo',
        ownerEmail: 'apollo@batata.local',
        orgId: 'default',
        orgName: 'default',
      },
    })
  } catch {}
  try {
    await api.post(
      '/apollo-api/envs/default/apps/demo-manual-app/clusters/default/namespaces/application/items',
      {
        data: { key: 'demo.key', value: 'demo-value', comment: 'manual demo' },
      },
    )
  } catch {}
  try {
    await api.post(
      '/apollo-api/envs/default/apps/demo-manual-app/clusters/default/namespaces/application/releases',
      {
        data: {
          releaseTitle: 'manual-release',
          releaseComment: 'Screenshots for the user manual',
          releasedBy: 'apollo',
        },
      },
    )
  } catch {}
  try {
    await api.put('/consul-api/v1/kv/manual/demo', 'manual-demo-value')
  } catch {}
}

async function makeContext(browser, provider, token) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  await ctx.addInitScript(
    ({ provider, token }) => {
      // Seed the preference only once. A Consul capture starts on the Batata
      // provider so the header switcher can establish the anonymous Consul
      // session; later navigations must keep `consul`, not reset to `batata`.
      if (!localStorage.getItem('batata_provider')) {
        localStorage.setItem('batata_provider', provider === 'consul' ? 'batata' : provider)
      }
      localStorage.setItem('batata_lang', 'en')
      // Every provider keeps a valid Batata session: the router guard reads the
      // persisted provider on deep links and used to bounce Consul to /login.
      localStorage.setItem('batata-token', token)
      localStorage.setItem('batata-username', 'nacos')
      localStorage.setItem('batata_user', JSON.stringify({ name: 'nacos', globalAdmin: true }))
      if (provider === 'apollo') {
        localStorage.setItem('apollo-token', token)
        localStorage.setItem('apollo-username', 'apollo')
        localStorage.setItem('apollo_user', JSON.stringify({ name: 'apollo', globalAdmin: true }))
      }
      if (provider === 'consul') {
        // Persist a Consul session so cold deep links restore auth before the
        // ACL state arrives; otherwise the guard detours through /login and
        // lands on the dashboard instead of the requested page.
        localStorage.setItem('consul-token', 'anonymous')
        localStorage.setItem('consul_user', 'anonymous')
      }
    },
    { provider, token },
  )
  return ctx
}

async function captureOne(page, provider, entry, lang) {
  await page.addInitScript((lang) => localStorage.setItem('batata_lang', lang), lang)
  await page.goto(`${BASE}${entry.route}`, { waitUntil: 'domcontentloaded', timeout: 30000 })
  await page.waitForTimeout(1200)
  // Re-apply language after deep-link router may reset it
  await page.evaluate((lang) => localStorage.setItem('batata_lang', lang), lang)
  await page.reload({ waitUntil: 'domcontentloaded' })
  await page.waitForTimeout(1200)
  for (const click of entry.clicks ?? []) {
    const selectors = click.split('|')
    let clicked = false
    for (const sel of selectors) {
      try {
        const target = page.locator(sel).first()
        await target.waitFor({ state: 'visible', timeout: 8000 })
        // Some ZH buttons keep a CSS transition that makes Playwright's
        // stability check flaky; a DOM click still fires the Vue handler.
        await target.evaluate((el) => el.click())
        await page.waitForTimeout(700)
        clicked = true
        break
      } catch {
        // try the next selector variant
      }
    }
    if (!clicked) console.log(`  ! click missed: ${click}`)
  }
  const pathname = new URL(page.url()).pathname
  const expectedPath = entry.route.split('?')[0] || '/'
  if (pathname !== expectedPath) {
    throw new Error(`captured ${pathname}, expected ${expectedPath} (${page.url()})`)
  }
  const suffix = lang === 'zh' ? '-zh' : ''
  const file = path.join(OUT, `demo-${provider}-${entry.name}${suffix}.png`)
  await page.screenshot({ path: file, fullPage: false })
  return file
}

async function main() {
  const api = await request.newContext({ baseURL: BASE })
  // A fresh local server has no users; bootstrap the admin before seeding.
  const init = await api.post('/v3/auth/user/admin', {
    form: { username: USER, password: PASS },
  })
  if (!init.ok() && init.status() !== 409) {
    throw new Error(`admin init failed (${init.status()}): ${await init.text()}`)
  }
  const lr = await api.post('/v3/auth/user/login', { form: { username: USER, password: PASS } })
  if (!lr.ok()) throw new Error(`batata login failed (${lr.status()}): ${await lr.text()}`)
  const lj = await lr.json()
  if (!lj.accessToken) throw new Error('batata login returned no access token')
  const ar = await api.post('/apollo-api/openapi/v1/user/login', {
    data: { username: 'apollo', password: 'apollo' },
  })
  if (!ar.ok()) throw new Error(`apollo login failed (${ar.status()}): ${await ar.text()}`)
  const aj = await ar.json()
  const apolloToken = aj.tokenValue || aj.token || aj.accessToken || ''
  if (!apolloToken) throw new Error('apollo login returned no token')
  // Seed with the batata token attached so console APIs accept the writes.
  const seedApi = await request.newContext({
    baseURL: BASE,
    extraHTTPHeaders: { accessToken: lj.accessToken || '', username: USER },
  })
  await seed(seedApi)
  await seedApi.dispose()
  await api.dispose()

  const browser = await chromium.launch({ headless: true, executablePath: CHROME })
  const manifest = []
  for (const provider of Object.keys(CATALOG)) {
    if (ONLY_PROVIDER && provider !== ONLY_PROVIDER) continue
    const token = provider === 'apollo' ? apolloToken : lj.accessToken
    const ctx = await makeContext(browser, provider, token)
    const page = await ctx.newPage()
    if (provider === 'consul') {
      // Establish the anonymous Consul session through the header switcher,
      // then keep the `consul` preference for every deep link below.
      await page.goto(`${BASE}/`, { waitUntil: 'domcontentloaded' })
      await page.waitForTimeout(1500)
      await page.locator('header').getByRole('button', { name: 'CONSUL' }).click({ timeout: 5000 })
      await page.waitForURL('**/consul/dashboard', { timeout: 15000 })
      await page.waitForTimeout(600)
    }
    for (const entry of CATALOG[provider]) {
      if (ONLY_NAME && !entry.name.includes(ONLY_NAME)) continue
      for (const lang of ONLY_LANG ? [ONLY_LANG] : ['en', 'zh']) {
        try {
          const file = await captureOne(page, provider, entry, lang)
          const stat = fs.statSync(file)
          manifest.push({ provider, name: entry.name, lang, status: 'ok', bytes: stat.size })
          console.log(`OK   ${provider}/${entry.name}/${lang} (${stat.size})`)
        } catch (e) {
          manifest.push({
            provider,
            name: entry.name,
            lang,
            status: 'error',
            error: String(e).slice(0, 160),
          })
          console.log(`FAIL ${provider}/${entry.name}/${lang}: ${String(e).slice(0, 90)}`)
        }
      }
    }
    await ctx.close()
  }
  await browser.close()
  const manifestPath = path.join(OUT, 'capture-manifest.json')
  // A filtered run must not drop entries captured by earlier full runs.
  const previous = fs.existsSync(manifestPath)
    ? JSON.parse(fs.readFileSync(manifestPath, 'utf8'))
    : []
  const key = (m) => `${m.provider}/${m.name}/${m.lang}`
  const replaced = new Set(manifest.map(key))
  const merged = [...previous.filter((m) => !replaced.has(key(m))), ...manifest]
  fs.writeFileSync(manifestPath, JSON.stringify(merged, null, 2))
  const ok = manifest.filter((m) => m.status === 'ok').length
  console.log(`\nDone: ${ok}/${manifest.length} screenshots; manifest -> ${manifestPath}`)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
