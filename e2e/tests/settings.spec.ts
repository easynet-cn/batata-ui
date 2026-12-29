import { test, expect } from '../fixtures'

test.describe('settings', () => {
  test('settings page loads with appearance controls', async ({ page }) => {
    await page.goto('/settings')

    await expect(page.getByRole('heading', { name: 'Settings', exact: true })).toBeVisible()
    await expect(page.getByText('Appearance')).toBeVisible()

    // Theme selector with light/dark/system options.
    const themeSelect = page.locator('select').first()
    await expect(themeSelect).toBeVisible()
    await expect(themeSelect.locator('option', { hasText: 'Light' })).toHaveCount(1)
    await expect(themeSelect.locator('option', { hasText: 'Dark' })).toHaveCount(1)
    await expect(themeSelect.locator('option', { hasText: 'System' })).toHaveCount(1)
  })

  test('settings persist across reload and reset restores defaults', async ({ page }) => {
    await page.goto('/settings')
    await page.locator('select').first().selectOption('dark')
    await page.getByRole('button', { name: 'Save Settings' }).click()

    await expect(page.getByText('Settings saved')).toBeVisible()
    await expect(page.locator('html')).toHaveClass(/dark/)
    expect(await page.evaluate(() => localStorage.getItem('batata_theme'))).toBe('dark')

    await page.reload()
    await expect(page.locator('select').first()).toHaveValue('dark')
    await expect(page.locator('html')).toHaveClass(/dark/)

    await page.getByRole('button', { name: 'Reset to Default' }).click()
    // Reset restores the default locale (zh-CN), so the toast follows that locale.
    await expect(page.getByText(/Settings restored to defaults|设置已恢复默认/)).toBeVisible()
    await expect(page.locator('select').first()).toHaveValue('light')
    await expect(page.locator('html')).not.toHaveClass(/dark/)
    expect(await page.evaluate(() => localStorage.getItem('batata_theme'))).toBe('light')
  })
})
