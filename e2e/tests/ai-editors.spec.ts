import { test, expect, uniqueName } from '../fixtures'

test.describe('AI editor create and edit flows', () => {
  test('create and edit an agent through the editor', async ({ page, api, cleanup }) => {
    const agentName = `e2e-agent-ui-${uniqueName('a')}`
    cleanup.push(() =>
      api
        .delete('/v3/console/ai/a2a', {
          params: { namespaceId: 'public', agentName },
        })
        .then(() => undefined),
    )

    await page.goto('/agent/new')
    await expect(page.getByRole('heading', { name: 'Create Agent', exact: true })).toBeVisible()
    await page.getByPlaceholder('Enter agent name').fill(agentName)
    await page.getByPlaceholder('https://...').first().fill('https://example.com/agent')

    await page.getByRole('button', { name: 'Create', exact: true }).click()
    await expect(page).toHaveURL(/\/agents$/, { timeout: 10_000 })
    await expect(page.getByText(agentName).first()).toBeVisible()

    await page.goto(`/agent/edit?namespace=public&name=${encodeURIComponent(agentName)}`)
    await expect(page.getByRole('heading', { name: 'Edit Agent', exact: true })).toBeVisible()
    await expect(page.getByPlaceholder('Enter agent name')).toHaveValue(agentName)
    await page.locator('input.input').nth(1).fill('E2E Agent Updated')
    await page.getByRole('button', { name: 'Save', exact: true }).click()
    await expect(page).toHaveURL(/\/agents$/, { timeout: 10_000 })
  })

  test('create a skill draft and open it through the draft route', async ({
    page,
    api,
    cleanup,
  }) => {
    const skillName = `e2e-skill-ui-${uniqueName('s')}`
    cleanup.push(() =>
      api
        .delete('/v3/console/ai/skills/draft', {
          params: { namespaceId: 'public', skillName },
        })
        .then(() => undefined),
    )

    await page.goto('/skill/new')
    await expect(page.getByRole('heading', { name: 'Create Skill', exact: true })).toBeVisible()
    await page.getByPlaceholder('Enter skill name').fill(skillName)
    await page.getByPlaceholder('# My Skill').fill('# Test Skill\n\nInstructions for e2e.')

    await page.getByRole('button', { name: 'Create', exact: true }).click()
    await expect(page).toHaveURL(new RegExp(`/skill/detail\\?skillName=${skillName}`), {
      timeout: 10_000,
    })
    await expect(page.getByRole('heading', { name: skillName, level: 1 })).toBeVisible()

    await page.goto(`/skill/draft?skillName=${encodeURIComponent(skillName)}`)
    await expect(page.getByRole('heading', { name: 'Create Skill', exact: true })).toBeVisible()
    await expect(page.getByPlaceholder('Enter skill name')).toBeVisible()
  })

  test('agent spec editor validates and creates a draft', async ({ page, api, cleanup }) => {
    await page.goto('/agentspec/new')
    await expect(page.getByRole('heading', { name: 'Create AgentSpec', exact: true })).toBeVisible()
    await page.getByRole('button', { name: 'Create', exact: true }).click()
    await expect(page.getByText('Please fill in all required fields')).toBeVisible()
    await expect(page).toHaveURL(/\/agentspec\/new/)

    const specName = `e2e-aspec-ui-${uniqueName('p')}`
    cleanup.push(() =>
      api
        .delete('/v3/console/ai/agentspecs', {
          params: { namespaceId: 'public', agentSpecName: specName },
        })
        .then(() => undefined),
    )

    await page.getByPlaceholder('Enter agent spec name').fill(specName)
    await page.getByPlaceholder('Description').fill('E2E AgentSpec draft')
    await page.getByRole('button', { name: 'Create', exact: true }).click()
    await expect(page).toHaveURL(new RegExp(`/agentspec/detail\\?agentSpecName=${specName}`), {
      timeout: 10_000,
    })
    await expect(page.getByRole('heading', { name: specName, level: 1 })).toBeVisible()
  })

  test('prompt editor validates and publishes a version', async ({ page, api, cleanup }) => {
    const promptKey = `e2e-prompt-ui-${uniqueName('k')}`
    cleanup.push(() =>
      api
        .delete('/v3/console/ai/prompt', {
          params: { namespaceId: 'public', promptKey },
        })
        .then(() => undefined),
    )

    await page.goto('/prompt/new')
    await expect(page.getByRole('heading', { name: 'Create Prompt', exact: true })).toBeVisible()
    const publishBtn = page.getByRole('button', { name: 'Publish', exact: true })
    await expect(publishBtn).toBeDisabled()

    await page.getByPlaceholder('Enter prompt key').fill(promptKey)
    await page.getByPlaceholder('e.g., 1.0.0').fill('1.0.0')
    // Template is a CodeMirror editor (contenteditable), not a native placeholder.
    await page.locator('.cm-content').fill('Hello {{name}}')
    await expect(publishBtn).toBeEnabled()

    await publishBtn.click()
    await expect(page).toHaveURL(new RegExp(`/prompt/detail\\?promptKey=${promptKey}`), {
      timeout: 10_000,
    })

    const versionsResponse = await api.get('/v3/console/ai/prompt/versions', {
      params: { namespaceId: 'public', promptKey },
    })
    const versions = await versionsResponse.json()
    const items = versions?.data?.pageItems || []
    expect(
      items.some(
        (v: { version: string; status: string }) => v.version === '1.0.0' && v.status === 'online',
      ),
    ).toBe(true)
  })
})
