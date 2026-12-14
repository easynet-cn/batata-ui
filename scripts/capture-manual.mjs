/**
 * Capture the EN/ZH screenshots referenced by the user manuals.
 *
 * Prerequisite: a running batata server with the admin user bootstrapped.
 * See docs/assets/README.md for the full refresh procedure (server flags,
 * scratch data dir, and the expected console-ui build).
 *
 * Usage from the repository root:
 *   node scripts/capture-manual.mjs
 *
 * Optional environment variables:
 *   BATATA_BASE_URL    Console base URL (default http://127.0.0.1:8081)
 *   BATATA_ADMIN_USER  Admin username (default nacos)
 *   BATATA_ADMIN_PASS  Admin password (default nacos)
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

// Pages captured in both languages. Add entries here when a new manual page
// needs a screenshot; the visible label is used as the render-ready signal.
const PAGES = [
  {
    route: '/namespaces',
    name: 'namespaces',
    label: ['Manage namespaces for environment isolation', '管理命名空间实现环境隔离'],
  },
  {
    route: '/audit',
    name: 'audit',
    label: ['Track configuration and service changes', '追踪配置和服务变更'],
  },
  {
    route: '/settings',
    name: 'settings',
    label: ['Configure application preferences', '配置应用程序首选项'],
  },
]

const api = await request.newContext({ baseURL: BASE })
const health = await api.get('/v3/console/health/liveness')
if (!health.ok()) throw new Error(`server not ready: ${health.status()}`)

const loginRes = await api.post('/v3/auth/user/login', {
  form: { username: USER, password: PASS },
  headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
})
if (!loginRes.ok()) {
  throw new Error(`login failed: ${loginRes.status()} ${await loginRes.text()}`)
}
const { accessToken } = await loginRes.json()
const auth = await request.newContext({
  baseURL: BASE,
  extraHTTPHeaders: { accessToken, username: USER },
})

// Seed namespaces (idempotent: 409/400 on duplicates is harmless).
for (const [id, name, desc] of [
  ['dev', 'Development', 'Development environment'],
  ['prod', 'Production', 'Production environment'],
]) {
  const r = await auth.post('/v3/console/core/namespace', {
    form: { customNamespaceId: id, namespaceName: name, namespaceDesc: desc },
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  })
  console.log(`namespace ${id}: ${r.status()}`)
}

// Seed a config create + update so the audit log page has real rows.
const cfg = {
  dataId: 'demo-manual.yaml',
  groupName: 'DEFAULT_GROUP',
  content: 'timeout: 1000',
  type: 'yaml',
}
const c1 = await auth.post('/v3/console/cs/config', {
  form: cfg,
  headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
})
console.log(`config create: ${c1.status()}`)
const c2 = await auth.post('/v3/console/cs/config', {
  form: { ...cfg, content: 'timeout: 3000' },
  headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
})
console.log(`config update: ${c2.status()}`)

const audit = await auth.get('/v3/console/audit/logs', {
  params: { pageNo: 1, pageSize: 20 },
})
console.log(`audit logs: ${audit.status()} ${(await audit.text()).slice(0, 200)}`)

await auth.dispose()
await api.dispose()

const browser = await chromium.launch({ executablePath: CHROME, headless: true })
for (const lang of ['en', 'zh']) {
  const ctx = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    deviceScaleFactor: 1,
    locale: lang === 'zh' ? 'zh-CN' : 'en-US',
  })
  await ctx.addInitScript(
    ([token, user, provider, language]) => {
      localStorage.setItem('batata-token', token)
      localStorage.setItem('batata-username', user)
      localStorage.setItem('batata_user', JSON.stringify({ name: user, globalAdmin: true }))
      localStorage.setItem('batata_provider', provider)
      localStorage.setItem('batata_lang', language)
      localStorage.setItem('batata_current_ns', JSON.stringify('public'))
    },
    [accessToken, USER, 'batata', lang],
  )

  const page = await ctx.newPage()
  for (const target of PAGES) {
    const errors = []
    page.on('pageerror', (e) => errors.push(String(e)))
    await page.goto(`${BASE}${target.route}`, { waitUntil: 'domcontentloaded' })
    await page.waitForFunction(
      (labels) => document.body && labels.some((label) => document.body.innerText.includes(label)),
      target.label,
      { timeout: 20_000 },
    )
    await page.waitForTimeout(1200)
    const text = await page.evaluate(() => document.body.innerText)
    const bad = ['404', 'Not Found', '错误', '未找到'].filter((w) => text.includes(w))
    if (bad.length) throw new Error(`${lang}/${target.name}: visible error text ${bad.join(',')}`)
    if (errors.length) throw new Error(`${lang}/${target.name}: page errors ${errors.join(';')}`)
    const suffix = lang === 'zh' ? '-zh' : ''
    const file = path.join(OUT, `demo-batata-${target.name}${suffix}.png`)
    await page.screenshot({ path: file })
    console.log(`saved ${file}`)
  }
  await ctx.close()
}
await browser.close()
