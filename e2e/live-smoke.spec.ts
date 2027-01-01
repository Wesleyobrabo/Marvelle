import { expect, type Page, test } from '@playwright/test'

const LIVE_URL = process.env.LIVE_URL

test.skip(!LIVE_URL, 'LIVE_URL is not set — skipping live smoke suite')

test.use({
  baseURL: LIVE_URL || 'https://www.marvelle.pt',
  screenshot: 'only-on-failure',
})

async function dismissCookieBannerIfVisible(page: Page) {
  const banner = page.getByRole('dialog', { name: /preferências de cookies|cookie preferences/i })
  try {
    await banner.waitFor({ state: 'visible', timeout: 4000 })
    await banner.getByRole('button', { name: /apenas essenciais|essential only/i }).click()
    await expect(banner).toBeHidden()
  } catch {
    // Banner already dismissed via cookie
  }
}

function attachErrorListeners(page: Page) {
  const pageErrors: string[] = []
  const serverErrors: { url: string; status: number }[] = []

  page.on('pageerror', (err) => {
    pageErrors.push(err.message)
  })
  page.on('response', (res) => {
    if (res.status() >= 500) {
      serverErrors.push({ url: res.url(), status: res.status() })
    }
  })

  return { pageErrors, serverErrors }
}

test.describe('Marvelle Live Smoke Tests', () => {
  test.setTimeout(60_000)

  test('1. / redirects to /pt with HTTP 200, 0 pageerror, 0 HTTP 5xx', async ({ page }) => {
    const { pageErrors, serverErrors } = attachErrorListeners(page)

    const response = await page.goto('/', { waitUntil: 'domcontentloaded' })
    expect(response).not.toBeNull()
    expect(response?.status()).toBe(200)

    await expect(page).toHaveURL(/\/pt\/?$/)
    await expect(page.locator('html')).toHaveAttribute('lang', 'pt-PT')
    await expect(page.locator('main')).toBeVisible()
    await expect(page.locator('h1').first()).toBeVisible()

    // Allow hydration to settle
    await page.waitForTimeout(1000)
    expect(pageErrors, `Unexpected pageerrors: ${pageErrors.join('; ')}`).toEqual([])
    expect(serverErrors, `Unexpected 5xx responses: ${JSON.stringify(serverErrors)}`).toEqual([])
  })

  test('2. RGPD banner visible, accept/reject works, no overlap with mobile ^ DESLIZE bar', async ({
    page,
    context,
  }, testInfo) => {
    const { pageErrors, serverErrors } = attachErrorListeners(page)
    await page.goto('/pt', { waitUntil: 'domcontentloaded' })

    const banner = page.getByRole('dialog', { name: /preferências de cookies/i })
    await expect(banner).toBeVisible({ timeout: 10_000 })

    if (testInfo.project.name.includes('mobile')) {
      const deslizeButton = page.getByRole('button', { name: /deslize/i })
      await expect(deslizeButton).toBeVisible()

      const bannerBox = await banner.boundingBox()
      const deslizeBox = await deslizeButton.boundingBox()
      expect(bannerBox).not.toBeNull()
      expect(deslizeBox).not.toBeNull()

      if (bannerBox && deslizeBox) {
        const bannerBottom = bannerBox.y + bannerBox.height
        expect(
          bannerBottom,
          `RGPD banner bottom (${bannerBottom.toFixed(1)}px) overlaps ^ DESLIZE top (${deslizeBox.y.toFixed(1)}px)`,
        ).toBeLessThanOrEqual(deslizeBox.y + 1)
      }
    }

    // Reject non-essential
    await banner.getByRole('button', { name: /apenas essenciais/i }).click()
    await expect(banner).toBeHidden()

    const cookiesAfterReject = await context.cookies()
    const rejected = cookiesAfterReject.find((c) => c.name === 'marvelle_consent')
    expect(rejected).toBeDefined()
    expect(decodeURIComponent(rejected?.value ?? '')).toContain('analytics=0')
    expect(decodeURIComponent(rejected?.value ?? '')).toContain('marketing=0')

    // Re-open from footer and accept all
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
    const prefsBtn = page.getByRole('button', { name: /preferências de cookies/i })
    await expect(prefsBtn).toBeVisible()
    await prefsBtn.click()
    await expect(banner).toBeVisible()

    await banner.getByRole('button', { name: /aceitar tudo/i }).click()
    await expect(banner).toBeHidden()

    const cookiesAfterAccept = await context.cookies()
    const accepted = cookiesAfterAccept.find((c) => c.name === 'marvelle_consent')
    expect(accepted).toBeDefined()
    expect(decodeURIComponent(accepted?.value ?? '')).toContain('analytics=1')
    expect(decodeURIComponent(accepted?.value ?? '')).toContain('marketing=1')

    expect(pageErrors).toEqual([])
    expect(serverErrors).toEqual([])
  })

  test('3. Language switch PT-PT <-> EN updates URL and <html lang>', async ({ page }) => {
    const { pageErrors, serverErrors } = attachErrorListeners(page)
    await page.goto('/pt', { waitUntil: 'domcontentloaded' })
    await dismissCookieBannerIfVisible(page)

    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
    const footerSwitcher = page.locator('footer').getByRole('group', { name: /idioma|language/i })
    await expect(footerSwitcher).toBeVisible()

    await footerSwitcher.getByRole('button', { name: 'EN', exact: true }).click()
    await expect(page).toHaveURL(/\/en\/?$/, { timeout: 15_000 })
    await expect(page.locator('html')).toHaveAttribute('lang', 'en-GB')

    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
    await footerSwitcher.getByRole('button', { name: 'PT', exact: true }).click()
    await expect(page).toHaveURL(/\/pt\/?$/, { timeout: 15_000 })
    await expect(page.locator('html')).toHaveAttribute('lang', 'pt-PT')

    expect(pageErrors).toEqual([])
    expect(serverErrors).toEqual([])
  })

  test('4. Collection /pt/collection/all loads real Shopify products in € and filters work', async ({
    page,
  }) => {
    const { pageErrors, serverErrors } = attachErrorListeners(page)
    await page.goto('/pt/collection/all', { waitUntil: 'domcontentloaded' })
    await dismissCookieBannerIfVisible(page)

    const productLinks = page.locator('main a[href*="/product/"]')
    await expect(productLinks.first()).toBeVisible({ timeout: 15_000 })
    const initialCount = await productLinks.count()
    expect(initialCount).toBeGreaterThan(0)

    // Soft-assert € currency so we still verify filter drawer even if Shopify store returns $
    const mainText = await page.locator('main').innerText()
    expect
      .soft(mainText, 'Expected live product prices in EUR (€), not USD ($)')
      .toMatch(/\d+(?:[,.]\d{2})?\s*€/)

    // Open filter drawer
    const filterButton = page.getByRole('button', { name: /filtrar|ordenar|filter/i }).first()
    await expect(filterButton).toBeVisible()
    await filterButton.click()

    const filterDialog = page.getByRole('dialog').first()
    await expect(filterDialog).toBeVisible()

    // Select a sort option or filter inside the drawer to verify filtering/sorting works
    const sortOption = filterDialog
      .getByRole('radio', { name: /preço.*crescente|preço.*baixo|price.*low/i })
      .first()
    if (await sortOption.isVisible().catch(() => false)) {
      await sortOption.click()
    } else {
      const anyCheckbox = filterDialog.locator('input[type="checkbox"], [role="checkbox"]').first()
      if (await anyCheckbox.isVisible().catch(() => false)) {
        await anyCheckbox.click()
      }
    }

    const applyButton = filterDialog
      .getByRole('button', { name: /mostrar\s+\d+|show\s+\d+|aplicar|ver\s+\d+|apply/i })
      .first()
    await expect(applyButton).toBeVisible()
    await applyButton.click()
    await expect(filterDialog).toBeHidden()

    // Confirm URL updated with filter/sort param
    const urlAfterFilter = page.url()
    expect(urlAfterFilter).toMatch(/[?&](sort|cat|color|size)=/)

    expect(pageErrors).toEqual([])
    expect(serverErrors).toEqual([])
  })

  test('5. Search /pt/search?q=Sérum loads without errors', async ({ page }) => {
    const { pageErrors, serverErrors } = attachErrorListeners(page)
    const response = await page.goto('/pt/search?q=S%C3%A9rum', { waitUntil: 'domcontentloaded' })
    expect(response?.status()).toBe(200)
    await dismissCookieBannerIfVisible(page)

    await expect(page.locator('h1')).toBeVisible()
    await expect(page.locator('main')).toBeVisible()

    const productCount = await page.locator('main a[href*="/product/"]').count()
    console.log(`[LIVE CHECK] /pt/search?q=Sérum -> ${productCount} product links`)

    expect(pageErrors).toEqual([])
    expect(serverErrors).toEqual([])
  })

  test('6. Live PDP: gallery, quantity, wishlist, add to bag, CartDrawer & real Shopify Checkout URL', async ({
    page,
  }) => {
    const { pageErrors, serverErrors } = attachErrorListeners(page)

    // Navigate to collection and pick the first real product
    await page.goto('/pt/collection/all', { waitUntil: 'domcontentloaded' })
    await dismissCookieBannerIfVisible(page)

    const firstProductLink = page.locator('main a[href*="/product/"]').first()
    await expect(firstProductLink).toBeVisible({ timeout: 15_000 })
    const productHref = await firstProductLink.getAttribute('href')
    expect(productHref).toBeTruthy()

    await page.goto(productHref!, { waitUntil: 'domcontentloaded' })
    await dismissCookieBannerIfVisible(page)

    // 1. Validate PDP heading and gallery
    await expect(page.locator('h1').first()).toBeVisible()
    const gallery = page.getByRole('group', { name: /galeria|gallery/i }).first()
    await expect(gallery).toBeVisible()
    const galleryImg = gallery.locator('img').first()
    await expect(galleryImg).toBeVisible()

    // 2. Validate Wishlist toggle
    const wishlistBtn = page.getByRole('button', { name: /favoritos|wishlist/i }).first()
    await expect(wishlistBtn).toBeVisible()
    const initialPressed = await wishlistBtn.getAttribute('aria-pressed')
    await wishlistBtn.click()
    await expect(wishlistBtn).toHaveAttribute(
      'aria-pressed',
      initialPressed === 'true' ? 'false' : 'true',
    )

    // 3. Validate quantity selector (1 -> 2)
    const increaseQtyBtn = page.getByRole('button', { name: /aumentar quantidade/i }).first()
    await increaseQtyBtn.scrollIntoViewIfNeeded()
    await expect(increaseQtyBtn).toBeVisible()
    await increaseQtyBtn.click()
    await expect(page.getByRole('group', { name: /quantidade de/i }).first()).toContainText('2')

    // 4. Add to bag (visible button: desktop primary or mobile floating dock)
    const addToBagBtn = page.locator('button:visible', { hasText: /^Adicionar/i }).first()
    await expect(addToBagBtn).toBeVisible()
    await addToBagBtn.click()

    // 5. Confirm CartDrawer opens with item & real Shopify Checkout URL (without clicking it!)
    const cartDrawer = page.getByRole('dialog').filter({ hasText: /saco \(\d+\)/i })
    await expect(cartDrawer).toBeVisible({ timeout: 15_000 })
    await expect(cartDrawer).toContainText(/saco \([2-9]\d*\)/i)

    const checkoutLink = cartDrawer.locator('a', { hasText: /finalizar compra|checkout/i }).first()
    await expect(
      checkoutLink,
      'Expected CartDrawer Checkout to be a real Shopify <a> link, not demo button',
    ).toBeVisible({ timeout: 10_000 })

    const checkoutHref = await checkoutLink.getAttribute('href')
    expect(checkoutHref, 'Checkout href should be a valid HTTPS Shopify checkout URL').toBeTruthy()
    expect(checkoutHref).toMatch(/^https:\/\/.+(shopify\.com|myshopify\.com|marvelle\.pt)\//i)
    expect(checkoutHref).toMatch(/\/(cart\/c|checkouts?)\//i)

    console.log(`[LIVE CHECK] Verified Shopify checkoutUrl: ${checkoutHref?.slice(0, 75)}...`)

    expect(pageErrors).toEqual([])
    expect(serverErrors).toEqual([])
  })

  test('7. /pt/client-care and /pt/legal/privacy-policy are in PT-PT without residual English', async ({
    page,
  }) => {
    const { pageErrors, serverErrors } = attachErrorListeners(page)

    const forbiddenEnglishPatterns = [
      /\bPrivacy Policy\b/i,
      /\bClient Care\b/i,
      /\bFrequently Asked Questions\b/i,
      /\bHow can we help\b/i,
      /\bShipping & Returns\b/i,
      /\bSend us a message\b/i,
      /\bWe use cookies\b/i,
      /\bYour rights under GDPR\b/i,
      /\bLast updated\b/i,
      /\bContact Us\b/i,
    ]

    for (const route of ['/pt/client-care', '/pt/legal/privacy-policy']) {
      const response = await page.goto(route, { waitUntil: 'domcontentloaded' })
      expect(response?.status(), `${route} should return 200`).toBe(200)
      await dismissCookieBannerIfVisible(page)
      await expect(page.locator('html')).toHaveAttribute('lang', 'pt-PT')
      await expect(page.locator('main')).toBeVisible()

      const mainText = await page.locator('main').innerText()
      expect(mainText.trim().length).toBeGreaterThan(100)

      const matchedEnglish = forbiddenEnglishPatterns
        .filter((re) => re.test(mainText))
        .map((re) => re.source)

      expect(
        matchedEnglish,
        `Residual English text found on ${route}: ${matchedEnglish.join(', ')}`,
      ).toEqual([])
    }

    expect(pageErrors).toEqual([])
    expect(serverErrors).toEqual([])
  })

  test('8. /pt/account status check (report 404/broken redirect vs /sign-in redirect)', async ({
    page,
    request,
  }) => {
    const { pageErrors, serverErrors } = attachErrorListeners(page)

    // Probe raw HTTP response without following cross-origin redirects first
    const probe = await request.get('/pt/account', {
      maxRedirects: 0,
      headers: { Accept: 'text/html' },
    })
    const probeStatus = probe.status()
    const probeLocation = probe.headers()['location'] ?? 'none'
    const clerkReason = probe.headers()['x-clerk-auth-reason'] ?? 'none'

    console.log(
      `[LIVE CHECK] /pt/account (Accept: text/html) -> HTTP ${probeStatus}, Location: ${probeLocation}, x-clerk-auth-reason: ${clerkReason}`,
    )

    // Now navigate in browser to verify end-to-end UX
    let navError: string | null = null
    let finalStatus = probeStatus
    try {
      const response = await page.goto('/pt/account', { waitUntil: 'domcontentloaded' })
      finalStatus = response?.status() ?? 0
    } catch (err) {
      navError = err instanceof Error ? err.message : String(err)
    }
    const finalUrl = page.url()

    expect(serverErrors).toEqual([])
    expect(pageErrors).toEqual([])
    expect(
      navError,
      `/pt/account navigation failed (probe HTTP ${probeStatus}, Location: ${probeLocation}): ${navError}`,
    ).toBeNull()

    const isSameOriginSignIn =
      /^https:\/\/(www\.)?marvelle\.pt\/sign-in/i.test(finalUrl) && finalStatus < 400
    expect(
      isSameOriginSignIn,
      `/pt/account expected same-origin redirect to /sign-in (200), got HTTP ${finalStatus} at ${finalUrl} (probe Location: ${probeLocation})`,
    ).toBe(true)
  })
})
