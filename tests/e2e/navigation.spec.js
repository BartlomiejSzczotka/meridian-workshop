import { test, expect } from '@playwright/test'

test.describe('Navigation', () => {
  test('shows company name in header', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('.logo h1')).toBeVisible()
  })

  test('all nav tabs are present', async ({ page }) => {
    await page.goto('/')
    const nav = page.locator('.nav-tabs')
    await expect(nav.getByRole('link', { name: /overview/i })).toBeVisible()
    await expect(nav.getByRole('link', { name: /inventory/i })).toBeVisible()
    await expect(nav.getByRole('link', { name: /orders/i })).toBeVisible()
    await expect(nav.getByRole('link', { name: /reports/i })).toBeVisible()
  })

  test('navigates to Inventory page', async ({ page }) => {
    await page.goto('/')
    await page.locator('.nav-tabs').getByRole('link', { name: /inventory/i }).click()
    await expect(page).toHaveURL('/inventory')
    await expect(page.locator('.page-header h2')).toBeVisible()
  })

  test('navigates to Orders page', async ({ page }) => {
    await page.goto('/')
    await page.locator('.nav-tabs').getByRole('link', { name: /orders/i }).click()
    await expect(page).toHaveURL('/orders')
    await expect(page.locator('.page-header h2')).toBeVisible()
  })

  test('navigates to Reports page', async ({ page }) => {
    await page.goto('/')
    await page.locator('.nav-tabs').getByRole('link', { name: /reports/i }).click()
    await expect(page).toHaveURL('/reports')
    await expect(page.locator('.page-header h2')).toBeVisible()
  })
})
