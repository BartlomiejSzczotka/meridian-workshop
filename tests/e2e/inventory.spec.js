import { test, expect } from '@playwright/test'

test.describe('Inventory', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/inventory')
    // Wait for table to load
    await expect(page.locator('table tbody tr').first()).toBeVisible({ timeout: 10000 })
  })

  test('loads inventory table', async ({ page }) => {
    const rows = page.locator('table tbody tr')
    expect(await rows.count()).toBeGreaterThan(0)
  })

  test('table has expected columns', async ({ page }) => {
    const headers = page.locator('thead th')
    const headerTexts = await headers.allTextContents()
    // Should have item-related columns
    expect(headerTexts.length).toBeGreaterThan(3)
  })

  test('no console errors on load', async ({ page }) => {
    const errors = []
    page.on('console', msg => {
      if (msg.type() === 'error') errors.push(msg.text())
    })
    await page.goto('/inventory')
    await expect(page.locator('table tbody tr').first()).toBeVisible({ timeout: 10000 })
    expect(errors).toHaveLength(0)
  })
})
