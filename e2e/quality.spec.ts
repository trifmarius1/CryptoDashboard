import { test, expect } from '@playwright/test'

test.describe('Performance', () => {
  test('first paint and DOM ready stay within budget', async ({ page }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' })
    await expect(page.getByRole('heading', { name: /Market Overview/i })).toBeVisible({
      timeout: 30_000,
    })
    const timing = await page.evaluate(() => {
      const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined
      if (!nav) return { dcl: 0, load: 0, ttfb: 0 }
      return {
        dcl: nav.domContentLoadedEventEnd,
        load: nav.loadEventEnd,
        ttfb: nav.responseStart,
      }
    })
    expect(timing.ttfb, `TTFB ${timing.ttfb}`).toBeLessThan(8_000)
    expect(timing.dcl, `DCL ${timing.dcl}`).toBeLessThan(15_000)
  })

  test('reload five times still shows dashboard (load test)', async ({ page }) => {
    for (let i = 0; i < 5; i++) {
      await page.goto('/', { waitUntil: 'domcontentloaded' })
      await expect(page.getByRole('heading', { name: /Market Overview/i })).toBeVisible({
        timeout: 30_000,
      })
      await expect(page.locator('#root')).toBeVisible()
    }
  })
})

test.describe('Usability', () => {
  test('plain-language legend is on the overview', async ({ page }) => {
    await page.goto('/')
    await expect(
      page.getByText(/The big number on each card is the current price/i),
    ).toBeVisible({ timeout: 30_000 })
    await expect(page.getByText(/Green means it went up/i)).toBeVisible()
  })

  test('skip link is keyboard reachable', async ({ page }) => {
    await page.goto('/')
    await page.keyboard.press('Tab')
    const skip = page.getByRole('link', { name: /Skip to content/i })
    await expect(skip).toBeFocused()
    await skip.press('Enter')
    await expect(page.locator('#main-content')).toBeVisible()
  })

  test('primary buttons are at least 36px tall', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/')
    const add = page.getByRole('button', { name: /Add crypto/i })
    await add.scrollIntoViewIfNeeded()
    const box = await add.boundingBox()
    expect(box).toBeTruthy()
    expect(box!.height).toBeGreaterThanOrEqual(36)
  })
})

test.describe('Stress', () => {
  test('rapid section switching does not crash', async ({ page }) => {
    await page.setViewportSize({ width: 1400, height: 900 })
    await page.goto('/')
    const side = page.getByRole('navigation', { name: 'Sidebar' })
    const errors: string[] = []
    page.on('pageerror', (err) => errors.push(String(err)))

    for (let i = 0; i < 6; i++) {
      await side.getByRole('button', { name: /Macro/i }).click()
      await side.getByRole('button', { name: /Portfolio/i }).click()
      await side.getByRole('button', { name: /Shemitah/i }).click()
      await side.getByRole('button', { name: /Overview/i }).click()
    }

    await expect(page.getByRole('heading', { name: /Market Overview/i })).toBeVisible({
      timeout: 15_000,
    })
    expect(errors, errors.join('\n')).toEqual([])
  })

  test('mobile tabs hammered still work', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/')
    const nav = page.getByRole('navigation', { name: 'Primary' })
    for (let i = 0; i < 8; i++) {
      await nav.getByRole('button', { name: /Macro/i }).click()
      await nav.getByRole('button', { name: /Cycles/i }).click()
      await nav.getByRole('button', { name: /Portfolio/i }).click()
      await nav.getByRole('button', { name: /Home/i }).click()
    }
    await expect(page.getByRole('heading', { name: /Market Overview/i })).toBeVisible()
  })
})

test.describe('Security extra', () => {
  test('upgrade-insecure-requests is in CSP', async ({ page }) => {
    await page.goto('/')
    const csp = await page
      .locator('meta[http-equiv="Content-Security-Policy"]')
      .getAttribute('content')
    expect(csp).toContain("object-src 'none'")
    expect(csp).toContain("frame-ancestors 'none'")
    expect(csp).toContain("default-src 'self'")
    // upgrade-insecure-requests is injected only on HTTPS production builds
    // (it blanks WebKit against the local HTTP Vite server).
    if (page.url().startsWith('https://')) {
      expect(csp).toContain('upgrade-insecure-requests')
    }
  })

  test('no javascript: or data: script sources', async ({ page }) => {
    await page.goto('/')
    const bad = page.locator('script[src^="javascript:"], script[src^="data:"]')
    await expect(bad).toHaveCount(0)
    const inlineEval = await page.evaluate(() => {
      const html = document.documentElement.outerHTML
      return /eval\(|document\.write\(/.test(html)
    })
    expect(inlineEval).toBeFalsy()
  })

  test('permissions policy disables camera and mic', async ({ page }) => {
    await page.goto('/')
    const pp = await page.locator('meta[http-equiv="Permissions-Policy"]').getAttribute('content')
    expect(pp).toContain('camera=()')
    expect(pp).toContain('microphone=()')
  })

  test('external links that exist use https', async ({ page }) => {
    await page.goto('/')
    const hrefs = await page.locator('a[href]').evaluateAll((as) =>
      as.map((a) => (a as HTMLAnchorElement).getAttribute('href') || ''),
    )
    for (const href of hrefs) {
      if (href.startsWith('http://') && !/localhost|127\.0\.0\.1/i.test(href)) {
        throw new Error(`insecure link: ${href}`)
      }
    }
  })
})

test.describe('UI/UX regression after redesign', () => {
  test('new typefaces and warm palette tokens are loaded', async ({ page }) => {
    await page.goto('/')
    const fonts = await page.evaluate(() => {
      const body = getComputedStyle(document.body)
      return {
        family: body.fontFamily,
        bg: body.backgroundColor,
        color: body.color,
      }
    })
    expect(fonts.family.toLowerCase()).toMatch(/outfit/)
    // Warm ink background, not the old navy
    expect(fonts.bg).not.toMatch(/rgb\(6,\s*9,\s*18\)/)
  })

  test('ticker still exposes the four snapshot labels', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByText(/Global MCap/i).first()).toBeVisible({ timeout: 30_000 })
    await expect(page.getByText(/BTC\.D/i).first()).toBeVisible()
    await expect(page.getByText(/S&P 500/i).first()).toBeVisible()
    await expect(page.getByText(/Fear & Greed/i).first()).toBeVisible()
  })
})
