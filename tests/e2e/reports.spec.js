import { test, expect } from '@playwright/test'

test.describe('Reports page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/reports')
    // Wait for data to load (loading indicator goes away)
    await expect(page.locator('.loading')).not.toBeVisible({ timeout: 10000 })
  })

  test('loads without error', async ({ page }) => {
    await expect(page.locator('.error')).not.toBeVisible()
  })

  test('shows Quarterly Performance table', async ({ page }) => {
    const card = page.locator('.card').filter({ hasText: 'Quarterly' }).first()
    await expect(card).toBeVisible()
    await expect(card.locator('table tbody tr').first()).toBeVisible()
  })

  test('quarterly table has data rows', async ({ page }) => {
    const rows = page.locator('.card').filter({ hasText: 'Quarterly' }).first().locator('tbody tr')
    expect(await rows.count()).toBeGreaterThan(0)
  })

  test('shows Monthly Trends chart', async ({ page }) => {
    const card = page.locator('.card').filter({ hasText: /monthly revenue trend/i }).first()
    await expect(card).toBeVisible()
    expect(await card.locator('.bar').count()).toBeGreaterThan(0)
  })

  test('shows summary stats', async ({ page }) => {
    const stats = page.locator('.stat-card')
    expect(await stats.count()).toBeGreaterThanOrEqual(4)
  })

  test('summary stat values are non-empty', async ({ page }) => {
    const values = page.locator('.stat-value')
    const count = await values.count()
    for (let i = 0; i < count; i++) {
      const text = await values.nth(i).textContent()
      expect(text?.trim()).not.toBe('')
    }
  })

  test('no console errors on load', async ({ page }) => {
    const errors = []
    page.on('console', msg => {
      if (msg.type() === 'error') errors.push(msg.text())
    })
    await page.goto('/reports')
    await expect(page.locator('.loading')).not.toBeVisible({ timeout: 10000 })
    expect(errors).toHaveLength(0)
  })
})
