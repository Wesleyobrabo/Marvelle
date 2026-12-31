import { expect, type Page, test } from '@playwright/test'

async function dismissCookieBannerIfVisible(page: Page) {
  const banner = page.getByRole('dialog', { name: /preferências de cookies|cookie preferences/i })
  if (await banner.isVisible()) {
    await banner.getByRole('button', { name: /apenas essenciais|essential only/i }).click()
    await expect(banner).toBeHidden()
  }
}

test.describe('Marvelle Storefront E2E', () => {
  test('redirects / to /pt and loads the home page without 5xx errors', async ({ page }) => {
    const serverErrors: { url: string; status: number }[] = []

    page.on('response', (response) => {
      if (response.status() >= 500) {
        serverErrors.push({ url: response.url(), status: response.status() })
      }
    })

    const response = await page.goto('/')
    expect(response).not.toBeNull()
    expect(response?.status() ?? 500).toBeLessThan(400)

    await expect(page).toHaveURL(/\/pt\/?$/)
    await expect(page.locator('html')).toHaveAttribute('lang', 'pt-PT')
    await expect(page.locator('main')).toBeVisible()
    await expect(page.locator('h1').first()).toBeVisible()
    expect(serverErrors).toEqual([])
  })

  test('displays RGPD cookie banner and persists marvelle_consent after reload', async ({
    page,
    context,
  }) => {
    await page.goto('/pt')

    const banner = page.getByRole('dialog', { name: /preferências de cookies/i })
    await expect(banner).toBeVisible()

    // Reject non-essential cookies and verify persistence across reload
    await banner.getByRole('button', { name: /apenas essenciais/i }).click()
    await expect(banner).toBeHidden()

    const cookiesAfterReject = await context.cookies()
    const rejectedCookie = cookiesAfterReject.find((cookie) => cookie.name === 'marvelle_consent')
    expect(rejectedCookie).toBeDefined()
    expect(decodeURIComponent(rejectedCookie?.value ?? '')).toContain('analytics=0')
    expect(decodeURIComponent(rejectedCookie?.value ?? '')).toContain('marketing=0')

    await page.reload()
    await expect(banner).toBeHidden()

    // Re-open preferences from footer, accept all, and verify persistence across reload
    await page.getByRole('button', { name: /preferências de cookies/i }).click()
    await expect(banner).toBeVisible()

    await banner.getByRole('button', { name: /aceitar tudo/i }).click()
    await expect(banner).toBeHidden()

    await page.reload()
    await expect(banner).toBeHidden()

    const cookiesAfterAccept = await context.cookies()
    const acceptedCookie = cookiesAfterAccept.find((cookie) => cookie.name === 'marvelle_consent')
    expect(acceptedCookie).toBeDefined()
    expect(decodeURIComponent(acceptedCookie?.value ?? '')).toContain('analytics=1')
    expect(decodeURIComponent(acceptedCookie?.value ?? '')).toContain('marketing=1')
  })

  test('switches language PT-PT <-> EN and updates route and content', async ({ page }) => {
    await page.goto('/pt')
    await dismissCookieBannerIfVisible(page)

    const footerSwitcher = page.locator('footer').getByRole('group', { name: /idioma|language/i })
    await footerSwitcher.scrollIntoViewIfNeeded()

    await footerSwitcher.getByRole('button', { name: 'EN', exact: true }).click()
    await expect(page).toHaveURL(/\/en\/?$/)
    await expect(page.locator('html')).toHaveAttribute('lang', 'en-GB')
    await expect(page.locator('footer')).toContainText('All rights reserved.')

    await footerSwitcher.getByRole('button', { name: 'PT', exact: true }).click()
    await expect(page).toHaveURL(/\/pt\/?$/)
    await expect(page.locator('html')).toHaveAttribute('lang', 'pt-PT')
    await expect(page.locator('footer')).toContainText('Todos os direitos reservados.')
  })

  test('searches in PT for Sérum and Batom with clickable products and result count', async ({
    page,
  }) => {
    for (const query of ['Sérum', 'Batom']) {
      await page.goto(`/pt/search?q=${encodeURIComponent(query)}`)
      await expect(page.locator('h1')).toContainText(query)

      const countText = page.getByText(/\d+\s+resultados?/i).first()
      await expect(countText).toBeVisible()
      const countMatch = (await countText.textContent())?.match(/(\d+)/)
      expect(Number(countMatch?.[1] ?? 0)).toBeGreaterThan(0)

      const productLinks = page.locator('main a[href*="/product/"]')
      await expect(productLinks.first()).toBeVisible()
    }

    await dismissCookieBannerIfVisible(page)
    const firstProduct = page.locator('main a[href*="/product/"]').first()
    await firstProduct.click()
    await expect(page).toHaveURL(/\/pt\/product\/.+/)
    await expect(page.locator('h1')).toBeVisible()
  })

  test('PDP -> select variant & quantity -> add to bag -> CartDrawer subtotal, increment & remove', async ({
    page,
  }) => {
    await page.goto('/pt/product/hydra-veil-serum')
    await dismissCookieBannerIfVisible(page)

    // Select 50 ml variant (98 €)
    const sizeOptionGroup = page.getByRole('group', { name: /tamanho|size/i }).first()
    const variant50ml = sizeOptionGroup.getByRole('button', { name: '50 ml' })
    await variant50ml.click()
    await expect(variant50ml).toHaveAttribute('aria-pressed', 'true')

    // Increase quantity from 1 to 2
    const increaseQtyButton = page.getByRole('button', { name: /aumentar quantidade/i }).first()
    await increaseQtyButton.click()
    await expect(page.getByRole('group', { name: /quantidade de/i }).first()).toContainText('2')

    // Add to bag (desktop primary button or mobile floating purchase dock)
    const addToBagButton = page.locator('button:visible', { hasText: /^Adicionar/i }).first()
    await addToBagButton.click()

    // Verify CartDrawer opens with item, quantity 2, and subtotal in € (2 × 98 € = 196 €)
    const cartDrawer = page.getByRole('dialog').filter({ hasText: /saco \(\d+\)/i })
    await expect(cartDrawer).toBeVisible()
    await expect(cartDrawer).toContainText('Saco (2)')
    await expect(cartDrawer).toContainText('50 ml')
    await expect(cartDrawer).toContainText(/196(?:[,.]00)?\s*€/)

    // Increment quantity inside CartDrawer (3 × 98 € = 294 €)
    await cartDrawer.getByRole('button', { name: /aumentar quantidade/i }).click()
    await expect(cartDrawer).toContainText('Saco (3)')
    await expect(cartDrawer).toContainText(/294(?:[,.]00)?\s*€/)

    // Remove item from CartDrawer and verify empty state
    await cartDrawer.getByRole('button', { name: /^remover$/i }).click()
    await expect(cartDrawer).toContainText('Saco (0)')
    await expect(cartDrawer).toContainText(/o seu saco está vazio/i)
  })
})
