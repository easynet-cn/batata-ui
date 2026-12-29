import { test, expect, uniqueName } from '../fixtures'
import { switchToApollo } from '../fixtures/apollo-pages'
import {
  createApp,
  deleteApp,
  createNamespace,
  createItem,
  deleteItem,
  exportConfigs,
  importConfigs,
} from '../helpers/apollo-api'

const ENV = 'DEV'
const CLUSTER = 'default'
const NS = 'application'

test.describe('apollo import / export', () => {
  test('export includes the created item, then import updates it', async ({
    apolloApi,
    cleanup,
  }) => {
    const appId = `e2e-imex-${uniqueName('app')}`
    const key = `e2e.imex.key.${uniqueName('k')}`

    expect(await createApp(apolloApi, appId)).toBeTruthy()
    cleanup.push(() => deleteApp(apolloApi, appId).then(() => undefined))
    expect(await createNamespace(apolloApi, appId, ENV, CLUSTER, NS)).toBeTruthy()
    expect(await createItem(apolloApi, appId, ENV, CLUSTER, NS, key, 'v1')).toBeTruthy()
    cleanup.push(() => deleteItem(apolloApi, appId, ENV, CLUSTER, NS, key).then(() => undefined))

    const exported = await exportConfigs(apolloApi, appId, CLUSTER, NS)
    expect(exported).toContain(key)

    const ok = await importConfigs(apolloApi, appId, CLUSTER, NS, `${key}=v2\n`)
    expect(ok).toBeTruthy()
  })

  test('export and import configs through the UI', async ({ page, apolloApi, cleanup }) => {
    const appId = `e2e-imex-ui-${uniqueName('app')}`
    const key = `e2e.imex.ui.${uniqueName('k')}`

    expect(await createApp(apolloApi, appId)).toBeTruthy()
    cleanup.push(() => deleteApp(apolloApi, appId).then(() => undefined))
    expect(await createNamespace(apolloApi, appId, ENV, CLUSTER, NS)).toBeTruthy()
    expect(await createItem(apolloApi, appId, ENV, CLUSTER, NS, key, 'v1')).toBeTruthy()
    cleanup.push(() => deleteItem(apolloApi, appId, ENV, CLUSTER, NS, key).then(() => undefined))

    await switchToApollo(page)
    await page.goto('/apollo/import-export')
    await expect(page.getByRole('heading', { name: 'Import / Export', exact: true })).toBeVisible()

    // App ID is the first text input; Env/Cluster/Namespace keep defaults.
    await page.locator('input.input').first().fill(appId)
    await page.getByRole('button', { name: 'Export', exact: true }).click()

    const exportArea = page.locator('textarea').first()
    await expect(exportArea).toHaveValue(new RegExp(key))

    // OVERWRITE updates the existing key via the item API and creates new keys.
    const importKey = `e2e.imex.ui.import.${uniqueName('k')}`
    const importArea = page.locator('textarea').nth(1)
    await importArea.fill(`${key}=v2\n${importKey}=v2`)
    await page.locator('select').selectOption('OVERWRITE')
    await page.getByRole('button', { name: 'Import', exact: true }).click()

    // The export endpoint returns structured JSON; confirm both the overwrite
    // and the newly created key are present, then verify the UI export reflects it.
    await expect
      .poll(
        async () => {
          const raw = await exportConfigs(apolloApi, appId, CLUSTER, NS)
          const items = JSON.parse(raw).items as Array<{ key: string; value: string }>
          return {
            existing: items.find((item) => item.key === key)?.value,
            created: items.find((item) => item.key === importKey)?.value,
          }
        },
        { timeout: 10_000 },
      )
      .toEqual({ existing: 'v2', created: 'v2' })
    await page.getByRole('button', { name: 'Export', exact: true }).click()
    await expect(exportArea).toHaveValue(new RegExp(importKey))

    // JSON exported from the UI can be re-imported directly (IGNORE skips existing).
    const exportedJson = await exportArea.inputValue()
    const parsed = JSON.parse(exportedJson)
    parsed.items.push({ key: importKey, value: 'should-be-ignored' })
    parsed.items.push({ key: `${key}.json`, value: 'v3' })
    await importArea.fill(JSON.stringify(parsed))
    await page.locator('select').selectOption('IGNORE')
    await page.getByRole('button', { name: 'Import', exact: true }).click()
    await expect
      .poll(
        async () => {
          const raw = await exportConfigs(apolloApi, appId, CLUSTER, NS)
          const items = JSON.parse(raw).items as Array<{ key: string; value: string }>
          return {
            unchanged: items.find((item) => item.key === importKey)?.value,
            created: items.find((item) => item.key === `${key}.json`)?.value,
          }
        },
        { timeout: 10_000 },
      )
      .toEqual({ unchanged: 'v2', created: 'v3' })
  })
})
