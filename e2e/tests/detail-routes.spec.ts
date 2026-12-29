import { test, expect, uniqueName } from '../fixtures'
import { switchToApollo } from '../fixtures/apollo-pages'
import { createApp, deleteApp } from '../helpers/apollo-api'

test.describe('provider detail and alias routes', () => {
  test('Consul settings alias renders appearance and access token sections', async ({ page }) => {
    // Load the app first, then click the header switcher directly (auto-waiting
    // for visibility) rather than doing a full reload after switching, so
    // global-setup's batata_provider init script cannot reset the provider.
    await page.goto('/')
    await page.locator('header').getByRole('button', { name: 'CONSUL' }).click()
    await expect(page).toHaveURL(/\/consul\/dashboard/)
    await page.locator('nav').getByRole('link', { name: 'Settings' }).click()
    await expect(page).toHaveURL(/\/consul\/settings/)
    await expect(page.getByRole('heading', { name: 'Settings', exact: true })).toBeVisible()
    await expect(page.getByText('Appearance')).toBeVisible()
    await expect(page.getByText('Your Access Token')).toBeVisible()
  })

  test('Apollo releases and instances routes activate the matching tabs', async ({
    page,
    apolloApi,
    cleanup,
  }) => {
    const appId = `e2e-detail-${uniqueName('app')}`
    expect(await createApp(apolloApi, appId)).toBeTruthy()
    cleanup.push(() => deleteApp(apolloApi, appId).then(() => undefined))

    await switchToApollo(page)
    await page.goto(
      `/apollo/releases?appId=${encodeURIComponent(appId)}&env=DEV&cluster=default&namespace=application`,
    )
    await expect(page.locator('button.tab-active', { hasText: 'History' })).toBeVisible()

    await page.goto(
      `/apollo/instances?appId=${encodeURIComponent(appId)}&env=DEV&cluster=default&namespace=application`,
    )
    await expect(page.locator('button.tab-active', { hasText: 'Instances' })).toBeVisible()
  })
})
