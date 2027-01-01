/**
 * Server-only Shopify Admin API client with automatic Client Credentials token
 * refresh (Shopify Dev Dashboard tokens expire every 24h) and static-token fallback.
 */

const REFRESH_BUFFER_MS = 5 * 60 * 1000 // refresh 5 minutes before expiry

type CachedToken = {
  accessToken: string
  expiresAt: number
}

let cachedToken: CachedToken | null = null
let inFlightTokenRequest: Promise<string> | null = null

export class ShopifyAdminError extends Error {
  constructor(
    message: string,
    readonly status?: number,
  ) {
    super(message)
    this.name = 'ShopifyAdminError'
  }
}

function getStoreDomain(): string | undefined {
  return process.env.SHOPIFY_STORE_DOMAIN?.replace(/^https?:\/\//, '').replace(/\/$/, '')
}

function getApiVersion(): string {
  return process.env.SHOPIFY_API_VERSION ?? '2025-10'
}

function hasClientCredentials(): boolean {
  return Boolean(process.env.SHOPIFY_ADMIN_CLIENT_ID && process.env.SHOPIFY_ADMIN_CLIENT_SECRET)
}

export function isShopifyAdminConfigured(): boolean {
  const domain = getStoreDomain()
  if (!domain) return false
  return hasClientCredentials() || Boolean(process.env.SHOPIFY_ADMIN_ACCESS_TOKEN)
}

async function requestClientCredentialsToken(domain: string): Promise<string> {
  const clientId = process.env.SHOPIFY_ADMIN_CLIENT_ID
  const clientSecret = process.env.SHOPIFY_ADMIN_CLIENT_SECRET
  if (!clientId || !clientSecret) {
    throw new ShopifyAdminError('Shopify Admin client credentials are not configured.')
  }

  const body = new URLSearchParams({
    grant_type: 'client_credentials',
    client_id: clientId,
    client_secret: clientSecret,
  })

  const response = await fetch(`https://${domain}/admin/oauth/access_token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: body.toString(),
    signal: AbortSignal.timeout(8000),
    cache: 'no-store',
  })

  if (!response.ok) {
    throw new ShopifyAdminError(
      `Shopify Admin OAuth token request failed with status ${response.status}`,
      response.status,
    )
  }

  const payload = (await response.json()) as {
    access_token?: string
    expires_in?: number
  }

  if (!payload.access_token) {
    throw new ShopifyAdminError('Shopify Admin OAuth response did not include an access_token.')
  }

  const ttlSeconds =
    typeof payload.expires_in === 'number' && payload.expires_in > 0 ? payload.expires_in : 86_400

  cachedToken = {
    accessToken: payload.access_token,
    expiresAt: Date.now() + ttlSeconds * 1000,
  }

  return payload.access_token
}

export async function getShopifyAdminAccessToken(forceRefresh = false): Promise<string | null> {
  const domain = getStoreDomain()
  if (!domain) return null

  if (hasClientCredentials()) {
    if (!forceRefresh && cachedToken && Date.now() < cachedToken.expiresAt - REFRESH_BUFFER_MS) {
      return cachedToken.accessToken
    }

    if (forceRefresh) {
      cachedToken = null
    }

    if (!inFlightTokenRequest) {
      inFlightTokenRequest = requestClientCredentialsToken(domain).finally(() => {
        inFlightTokenRequest = null
      })
    }

    try {
      return await inFlightTokenRequest
    } catch (error) {
      if (!forceRefresh && process.env.SHOPIFY_ADMIN_ACCESS_TOKEN) {
        return process.env.SHOPIFY_ADMIN_ACCESS_TOKEN
      }
      throw error
    }
  }

  return process.env.SHOPIFY_ADMIN_ACCESS_TOKEN ?? null
}

export async function shopifyAdminGraphql<T>({
  query,
  variables = {},
}: {
  query: string
  variables?: Record<string, unknown>
}): Promise<T> {
  const domain = getStoreDomain()
  if (!domain) {
    throw new ShopifyAdminError('SHOPIFY_STORE_DOMAIN is not configured.')
  }

  const endpoint = `https://${domain}/admin/api/${getApiVersion()}/graphql.json`

  const execute = async (forceRefresh: boolean): Promise<Response> => {
    const token = await getShopifyAdminAccessToken(forceRefresh)
    if (!token) {
      throw new ShopifyAdminError('Shopify Admin access token is not configured.')
    }
    return fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Shopify-Access-Token': token,
      },
      body: JSON.stringify({ query, variables }),
      signal: AbortSignal.timeout(8000),
      cache: 'no-store',
    })
  }

  let response = await execute(false)
  if (response.status === 401 && hasClientCredentials()) {
    response = await execute(true)
  }

  if (!response.ok) {
    throw new ShopifyAdminError(
      `Shopify Admin GraphQL API responded with status ${response.status}`,
      response.status,
    )
  }

  const payload = (await response.json()) as {
    data?: T
    errors?: { message: string }[]
  }

  if (payload.errors?.length) {
    throw new ShopifyAdminError(payload.errors.map((err) => err.message).join('; '))
  }

  if (!payload.data) {
    throw new ShopifyAdminError('Shopify Admin GraphQL API returned an empty response.')
  }

  return payload.data
}
