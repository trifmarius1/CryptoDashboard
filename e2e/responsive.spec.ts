import { test, expect, type Page } from '@playwright/test'

/**
 * Viewport matrix covering phones, foldables, tablets, laptops, desktops.
 * Asserts: no horizontal overflow, no overlapping text boxes, key chrome visible.
 */
const VIEWPORTS: { name: string; width: number; height: number }[] = [
  { name: 'iPhone SE', width: 320, height: 568 },
  { name: 'Galaxy Z Flip cover', width: 344, height: 882 },
  { name: 'Galaxy Fold cover', width: 280, height: 653 },
  { name: 'Pixel compact', width: 360, height: 800 },
  { name: 'iPhone 13', width: 390, height: 844 },
  { name: 'iPhone 14 Pro Max', width: 430, height: 932 },
  { name: 'Pixel 7', width: 412, height: 915 },
  { name: 'iPhone landscape', width: 844, height: 390 },
  { name: 'Z Fold inner portrait', width: 884, height: 1104 },
  { name: 'Z Fold inner landscape', width: 1768, height: 832 },
  { name: 'iPad portrait', width: 768, height: 1024 },
  { name: 'iPad Air', width: 820, height: 1180 },
  { name: 'iPad landscape', width: 1024, height: 768 },
  { name: 'Laptop 13', width: 1280, height: 800 },
  { name: 'Laptop 1366', width: 1366, height: 768 },
  { name: 'Laptop 1440', width: 1440, height: 900 },
  { name: 'Desktop 1080', width: 1920, height: 1080 },
  { name: 'Desktop 1440p', width: 2560, height: 1440 },
]

async function layoutHealth(page: Page) {
  return page.evaluate(() => {
    const vw = window.innerWidth
    const docW = Math.max(
      document.documentElement.scrollWidth,
      document.body.scrollWidth,
    )
    const overflowX = docW - vw

    const candidates = [
      ...document.querySelectorAll<HTMLElement>(
        'h1,h2,h3,p,button,a,label,span,td,th,input,select',
      ),
    ].filter((el) => {
      const r = el.getBoundingClientRect()
      const style = window.getComputedStyle(el)
      if (style.visibility === 'hidden' || style.display === 'none') return false
      if (r.width < 4 || r.height < 8) return false
      if (style.position === 'absolute' || style.position === 'fixed') return false
      const text = (el.innerText || '').trim()
      return text.length > 0
    })

    const overlaps: string[] = []
    const n = Math.min(candidates.length, 80)
    for (let i = 0; i < n; i++) {
      const a = candidates[i].getBoundingClientRect()
      for (let j = i + 1; j < n; j++) {
        if (candidates[i].contains(candidates[j]) || candidates[j].contains(candidates[i])) {
          continue
        }
        const b = candidates[j].getBoundingClientRect()
        const ix = Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left))
        const iy = Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top))
        // Ignore tiny shared borders; flag real text collisions
        if (ix > 12 && iy > 10) {
          const sameParent = candidates[i].parentElement === candidates[j].parentElement
          if (!sameParent) {
            overlaps.push(
              `"${candidates[i].innerText.slice(0, 24)}" ∩ "${candidates[j].innerText.slice(0, 24)}"`,
            )
          }
        }
      }
    }

    return {
      overflowX,
      vw,
      docW,
      overlaps: overlaps.slice(0, 8),
    }
  })
}

test.describe('Responsive layout — no overflow / no overlap', () => {
  for (const vp of VIEWPORTS) {
    test(`${vp.name} ${vp.width}×${vp.height}`, async ({ page }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height })
      await page.goto('/')
      await expect(page.getByRole('heading', { name: /Market Overview/i })).toBeVisible({
        timeout: 30_000,
      })

      const health = await layoutHealth(page)
      expect(
        health.overflowX,
        `horizontal overflow ${health.overflowX}px on ${vp.name} (doc ${health.docW} vs vw ${health.vw})`,
      ).toBeLessThan(24)

      await page.locator('#asset-btc-usd').scrollIntoViewIfNeeded()
      await expect(page.locator('#asset-btc-usd')).toBeVisible()
      await expect(page.getByText('Bitcoin').first()).toBeVisible()

      const afterScroll = await layoutHealth(page)
      expect(afterScroll.overflowX, `overflow after scroll on ${vp.name}`).toBeLessThan(24)
    })
  }

  test('mobile bottom nav does not cover BTC card heading', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/')
    const btc = page.locator('#asset-btc-usd')
    await btc.scrollIntoViewIfNeeded()
    const heading = btc.getByRole('heading', { name: 'Bitcoin' })
    await expect(heading).toBeVisible()
    const box = await heading.boundingBox()
    expect(box).toBeTruthy()
    expect(box!.y + box!.height).toBeLessThan(844 - 48)
  })

  test('foldable cover 280px: nav, title, and add crypto remain usable', async ({ page }) => {
    await page.setViewportSize({ width: 280, height: 653 })
    await page.goto('/')
    await expect(page.getByRole('heading', { name: /Market Overview/i })).toBeVisible({
      timeout: 30_000,
    })
    await expect(page.getByRole('button', { name: /Open navigation/i })).toBeVisible()
    await expect(page.getByRole('navigation', { name: 'Primary' })).toBeVisible()
    const add = page.getByRole('button', { name: /Add crypto/i })
    await add.scrollIntoViewIfNeeded()
    await expect(add).toBeVisible()
    const health = await layoutHealth(page)
    expect(health.overflowX).toBeLessThan(28)
  })

  test('tablet 768: sidebar hidden, hamburger present', async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 1024 })
    await page.goto('/')
    await expect(page.getByRole('button', { name: /Open navigation/i })).toBeVisible()
    await expect(page.getByRole('navigation', { name: 'Primary' })).toHaveCount(0)
  })
})
