import { test, expect } from '@playwright/test'

test.describe('Dashboard', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('.loading')).not.toBeVisible({ timeout: 10000 })
  })

  test('loads without errors', async ({ page }) => {
    await expect(page.locator('.error')).not.toBeVisible()
  })

  test('displays KPI cards', async ({ page }) => {
    await expect(page.locator('.kpi-card').first()).toBeVisible()
    const cards = page.locator('.kpi-card')
    expect(await cards.count()).toBeGreaterThan(0)
  })

  test('KPI values are non-empty', async ({ page }) => {
    const values = page.locator('.kpi-value')
    const count = await values.count()
    expect(count).toBeGreaterThan(0)
    for (let i = 0; i < count; i++) {
      const text = await values.nth(i).textContent()
      expect(text?.trim()).not.toBe('')
    }
  })
})
