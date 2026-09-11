import { test, expect } from '@playwright/test'

test.describe('Cross-browser smoke', () => {
  test('dashboard shell loads', async ({ page, browserName }) => {
    const pageErrors: string[] = []
    page.on('pageerror', (err) => pageErrors.push(String(err)))
    await page.goto('/')
    await expect(page.locator('#root')).toBeAttached()
    await expect(page.getByRole('heading', { name: /Market Overview/i })).toBeVisible({
      timeout: 30_000,
    })
    await expect(page.getByText('CryptoMacro').first()).toBeVisible()
    await expect(page.locator('#asset-btc-usd')).toBeVisible({ timeout: 30_000 })
    await expect(page.locator('#asset-btc-usd canvas').first()).toBeVisible({ timeout: 45_000 })
    expect(['chromium', 'firefox', 'webkit']).toContain(browserName)
    expect(pageErrors, pageErrors.join('\n')).toEqual([])
  })
})
