import { DEFAULT_CURRENCY } from '@/lib/i18n/config'
import type { Money } from './types'

export type CustomerOrderLineItem = {
  title: string
  quantity: number
  variantTitle: string | null
}

export type CustomerOrder = {
  id: string
  name: string
  createdAt: string
  fulfillmentStatus: string
  financialStatus: string
  total: Money
  statusPageUrl: string | null
  trackingUrl: string | null
  trackingNumber: string | null
  trackingCompany: string | null
  lineItems: CustomerOrderLineItem[]
}

export type CustomerAddress = {
  id: string
  name: string | null
  address1: string | null
  address2: string | null
  city: string | null
  zip: string | null
  country: string | null
  phone: string | null
  formatted: string[]
  isDefault: boolean
}

export type CustomerAccountData = {
  configured: boolean
  orders: CustomerOrder[]
  addresses: CustomerAddress[]
}

type RawMoney = {
  amount: string
  currencyCode: string
}

type RawTrackingInfo = {
  number?: string | null
  url?: string | null
  company?: string | null
}

type RawFulfillment = {
  trackingInfo?: RawTrackingInfo[] | null
}

type RawOrderLineItem = {
  title: string
  quantity: number
  variantTitle?: string | null
}

type RawOrder = {
  id: string
  name: string
  createdAt: string
  displayFulfillmentStatus?: string | null
  displayFinancialStatus?: string | null
  statusPageUrl?: string | null
  currentTotalPriceSet?: {
    shopMoney?: RawMoney | null
  } | null
  fulfillments?: RawFulfillment[] | null
  lineItems?: {
    nodes?: RawOrderLineItem[] | null
  } | null
}

type RawMailingAddress = {
  id: string
  name?: string | null
  address1?: string | null
  address2?: string | null
  city?: string | null
  zip?: string | null
  country?: string | null
  phone?: string | null
  formatted?: string[] | null
}

type RawCustomer = {
  defaultAddress?: RawMailingAddress | null
  addresses?: RawMailingAddress[] | null
}

type CustomerAccountQueryResponse = {
  orders?: {
    nodes?: RawOrder[] | null
  } | null
  customers?: {
    nodes?: RawCustomer[] | null
  } | null
}

const CUSTOMER_ACCOUNT_QUERY = /* GraphQL */ `
  query CustomerAccountData($query: String!) {
    orders(first: 10, sortKey: CREATED_AT, reverse: true, query: $query) {
      nodes {
        id
        name
        createdAt
        displayFulfillmentStatus
        displayFinancialStatus
        statusPageUrl
        currentTotalPriceSet {
          shopMoney {
            amount
            currencyCode
          }
        }
        fulfillments(first: 3) {
          trackingInfo {
            number
            url
            company
          }
        }
        lineItems(first: 6) {
          nodes {
            title
            quantity
            variantTitle
          }
        }
      }
    }
    customers(first: 1, query: $query) {
      nodes {
        defaultAddress {
          id
          name
          address1
          address2
          city
          zip
          country
          phone
          formatted
        }
        addresses(first: 5) {
          id
          name
          address1
          address2
          city
          zip
          country
          phone
          formatted
        }
      }
    }
  }
`

function normalizeOrder(raw: RawOrder): CustomerOrder {
  const trackingEntries = (raw.fulfillments ?? []).flatMap(
    (fulfillment) => fulfillment.trackingInfo ?? [],
  )
  const primaryTracking =
    trackingEntries.find((entry) => Boolean(entry.url)) ??
    trackingEntries.find((entry) => Boolean(entry.number)) ??
    null

  const shopMoney = raw.currentTotalPriceSet?.shopMoney
  const lineItems: CustomerOrderLineItem[] = (raw.lineItems?.nodes ?? []).map((item) => ({
    title: item.title,
    quantity: item.quantity,
    variantTitle:
      item.variantTitle && item.variantTitle !== 'Default Title' ? item.variantTitle : null,
  }))

  return {
    id: raw.id,
    name: raw.name,
    createdAt: raw.createdAt,
    fulfillmentStatus: raw.displayFulfillmentStatus ?? 'UNFULFILLED',
    financialStatus: raw.displayFinancialStatus ?? 'PENDING',
    total: {
      amount: shopMoney?.amount ?? '0.00',
      currencyCode: shopMoney?.currencyCode || DEFAULT_CURRENCY,
    },
    statusPageUrl: raw.statusPageUrl ?? null,
    trackingUrl: primaryTracking?.url ?? null,
    trackingNumber: primaryTracking?.number ?? null,
    trackingCompany: primaryTracking?.company ?? null,
    lineItems,
  }
}

function normalizeAddress(raw: RawMailingAddress, isDefault: boolean): CustomerAddress {
  return {
    id: raw.id,
    name: raw.name ?? null,
    address1: raw.address1 ?? null,
    address2: raw.address2 ?? null,
    city: raw.city ?? null,
    zip: raw.zip ?? null,
    country: raw.country ?? null,
    phone: raw.phone ?? null,
    formatted: Array.isArray(raw.formatted) ? raw.formatted.filter(Boolean) : [],
    isDefault,
  }
}

function normalizeAddresses(customer: RawCustomer | undefined): CustomerAddress[] {
  if (!customer) return []
  const seen = new Set<string>()
  const result: CustomerAddress[] = []

  if (customer.defaultAddress?.id) {
    seen.add(customer.defaultAddress.id)
    result.push(normalizeAddress(customer.defaultAddress, true))
  }

  for (const address of customer.addresses ?? []) {
    if (!address?.id || seen.has(address.id)) continue
    seen.add(address.id)
    result.push(normalizeAddress(address, false))
  }

  return result
}

/**
 * Server-only helper that fetches a signed-in customer's recent Shopify orders
 * and saved shipping addresses via the Shopify Admin GraphQL API.
 */
export async function getCustomerAccountData(
  email: string | null | undefined,
): Promise<CustomerAccountData> {
  const normalizedEmail = email?.trim().toLowerCase()
  const domain = process.env.SHOPIFY_STORE_DOMAIN?.replace(/^https?:\/\//, '').replace(/\/$/, '')
  const adminToken = process.env.SHOPIFY_ADMIN_ACCESS_TOKEN
  const version = process.env.SHOPIFY_API_VERSION ?? '2025-10'

  if (!normalizedEmail || !domain || !adminToken) {
    return { configured: false, orders: [], addresses: [] }
  }

  const searchQuery = `email:${JSON.stringify(normalizedEmail)}`
  const endpoint = `https://${domain}/admin/api/${version}/graphql.json`

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Shopify-Access-Token': adminToken,
      },
      body: JSON.stringify({
        query: CUSTOMER_ACCOUNT_QUERY,
        variables: { query: searchQuery },
      }),
      signal: AbortSignal.timeout(8000),
      cache: 'no-store',
    })

    if (!response.ok) {
      console.error('[shopify/customer] fetch failed', { status: response.status })
      return { configured: true, orders: [], addresses: [] }
    }

    const payload = (await response.json()) as {
      data?: CustomerAccountQueryResponse
      errors?: { message: string }[]
    }

    if (payload.errors?.length) {
      console.error('[shopify/customer] fetch failed', {
        graphqlErrors: payload.errors.map((err) => err.message),
      })
      return { configured: true, orders: [], addresses: [] }
    }

    const orders = (payload.data?.orders?.nodes ?? []).map(normalizeOrder)
    const customer = payload.data?.customers?.nodes?.[0]
    const addresses = normalizeAddresses(customer)

    return {
      configured: true,
      orders,
      addresses,
    }
  } catch (error) {
    console.error('[shopify/customer] fetch failed', {
      reason: error instanceof Error ? error.message : 'Unknown error',
    })
    return { configured: true, orders: [], addresses: [] }
  }
}
