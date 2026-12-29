import { test, expect } from '../fixtures'

// These routes belong to unauthenticated visitors; clear the global storage
// state so the auth guard does not bounce /login back to the dashboard.
test.use({ storageState: { cookies: [], origins: [] } })

test.describe('admin init and OIDC callback routes', () => {
  for (const path of ['/admin-init', '/register']) {
    test(`${path} redirects to login once admin is initialized`, async ({ page }) => {
      await page.goto(path)
      await expect(page).toHaveURL(/\/login$/, { timeout: 10_000 })
      await expect(page.getByRole('heading', { name: 'Welcome Back' })).toBeVisible()
    })
  }

  test('OIDC callback without parameters reports failure and returns to login', async ({
    page,
  }) => {
    await page.goto('/oidc/callback')
    await expect(page.getByText('SSO login failed')).toBeVisible()
    await expect(page).toHaveURL(/\/login$/, { timeout: 8_000 })
  })
})
