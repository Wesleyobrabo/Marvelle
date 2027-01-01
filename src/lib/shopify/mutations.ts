import { DEFAULT_LOCALE, toShopifyLanguage, type Locale } from '@/lib/i18n/config'
import { isShopifyConfigured, normalizeCart, shopifyFetch, type RawCart } from './client'
import type { Cart } from './types'

export type CartLineInput = {
  merchandiseId: string
  quantity: number
}

export type CartLineUpdateInput = {
  id: string
  quantity: number
}

/* -------------------------------------------------------------------------- */
/* GraphQL documents                                                          */
/* -------------------------------------------------------------------------- */

const MONEY_FRAGMENT = `
fragment MoneyFields on MoneyV2 {
  amount
  currencyCode
}
`

const IMAGE_FRAGMENT = `
fragment ProductImageFields on Image {
  url
  altText
  width
  height
}
`

const CART_FRAGMENT = `
fragment CartFields on Cart {
  id
  checkoutUrl
  totalQuantity
  note
  attributes {
    key
    value
  }
  cost {
    subtotalAmount {
      ...MoneyFields
    }
    totalAmount {
      ...MoneyFields
    }
    totalTaxAmount {
      ...MoneyFields
    }
  }
  lines(first: 100) {
    nodes {
      id
      quantity
      cost {
        totalAmount {
          ...MoneyFields
        }
      }
      merchandise {
        ... on ProductVariant {
          id
          title
          availableForSale
          selectedOptions {
            name
            value
          }
          price {
            ...MoneyFields
          }
          compareAtPrice {
            ...MoneyFields
          }
          image {
            ...ProductImageFields
          }
          product {
            id
            handle
            title
            featuredImage {
              ...ProductImageFields
            }
          }
        }
      }
    }
  }
}
`

const CART_FRAGMENTS = [MONEY_FRAGMENT, IMAGE_FRAGMENT, CART_FRAGMENT].join('\n')

export const CART_QUERY = `
query Cart($cartId: ID!, $language: LanguageCode!) @inContext(language: $language, country: PT) {
  cart(id: $cartId) {
    ...CartFields
  }
}
${CART_FRAGMENTS}
`

export const CART_CREATE_MUTATION = `
mutation CartCreate($lines: [CartLineInput!], $language: LanguageCode!) @inContext(language: $language, country: PT) {
  cartCreate(input: { lines: $lines }) {
    cart {
      ...CartFields
    }
    userErrors {
      field
      message
    }
  }
}
${CART_FRAGMENTS}
`

export const CART_LINES_ADD_MUTATION = `
mutation CartLinesAdd($cartId: ID!, $lines: [CartLineInput!]!, $language: LanguageCode!) @inContext(language: $language, country: PT) {
  cartLinesAdd(cartId: $cartId, lines: $lines) {
    cart {
      ...CartFields
    }
    userErrors {
      field
      message
    }
  }
}
${CART_FRAGMENTS}
`

export const CART_LINES_UPDATE_MUTATION = `
mutation CartLinesUpdate($cartId: ID!, $lines: [CartLineUpdateInput!]!, $language: LanguageCode!) @inContext(language: $language, country: PT) {
  cartLinesUpdate(cartId: $cartId, lines: $lines) {
    cart {
      ...CartFields
    }
    userErrors {
      field
      message
    }
  }
}
${CART_FRAGMENTS}
`

export const CART_LINES_REMOVE_MUTATION = `
mutation CartLinesRemove($cartId: ID!, $lineIds: [ID!]!, $language: LanguageCode!) @inContext(language: $language, country: PT) {
  cartLinesRemove(cartId: $cartId, lineIds: $lineIds) {
    cart {
      ...CartFields
    }
    userErrors {
      field
      message
    }
  }
}
${CART_FRAGMENTS}
`

export const CART_NIF_UPDATE_MUTATION = `
mutation CartNifUpdate(
  $cartId: ID!
  $attributes: [AttributeInput!]!
  $note: String!
  $addresses: [CartSelectableAddressInput!]!
  $language: LanguageCode!
) @inContext(language: $language, country: PT) {
  cartAttributesUpdate(cartId: $cartId, attributes: $attributes) {
    cart {
      id
    }
    userErrors {
      field
      message
    }
  }
  cartNoteUpdate(cartId: $cartId, note: $note) {
    cart {
      id
    }
    userErrors {
      field
      message
    }
  }
  cartDeliveryAddressesReplace(cartId: $cartId, addresses: $addresses) {
    cart {
      ...CartFields
    }
    userErrors {
      field
      message
    }
  }
}
${CART_FRAGMENTS}
`

/* -------------------------------------------------------------------------- */
/* Cart operations                                                            */
/* -------------------------------------------------------------------------- */

type CartUserError = {
  field: string[] | null
  message: string
}

type CartPayload = {
  cart: RawCart | null
  userErrors: CartUserError[]
}

function assertCart(payload: CartPayload | undefined, operation: string): Cart {
  if (!payload) {
    throw new Error(`Shopify returned no payload for ${operation}.`)
  }
  if (payload.userErrors.length > 0) {
    throw new Error(payload.userErrors[0].message)
  }
  const cart = normalizeCart(payload.cart)
  if (!cart) {
    throw new Error(`Shopify returned no cart for ${operation}.`)
  }
  return cart
}

const MUTATION_OPTIONS = { cache: 'no-store' as const }

export async function getCart(
  cartId: string,
  locale: Locale = DEFAULT_LOCALE,
): Promise<Cart | null> {
  if (!isShopifyConfigured()) return null

  const data = await shopifyFetch<{ cart: RawCart | null }>({
    query: CART_QUERY,
    variables: { cartId, language: toShopifyLanguage(locale) },
    ...MUTATION_OPTIONS,
  })

  return normalizeCart(data.cart)
}

export async function cartCreate(
  lines: CartLineInput[] = [],
  locale: Locale = DEFAULT_LOCALE,
): Promise<Cart> {
  const data = await shopifyFetch<{ cartCreate: CartPayload }>({
    query: CART_CREATE_MUTATION,
    variables: { lines, language: toShopifyLanguage(locale) },
    ...MUTATION_OPTIONS,
  })
  return assertCart(data.cartCreate, 'cartCreate')
}

export async function cartLinesAdd(
  cartId: string,
  lines: CartLineInput[],
  locale: Locale = DEFAULT_LOCALE,
): Promise<Cart> {
  const data = await shopifyFetch<{ cartLinesAdd: CartPayload }>({
    query: CART_LINES_ADD_MUTATION,
    variables: { cartId, lines, language: toShopifyLanguage(locale) },
    ...MUTATION_OPTIONS,
  })
  return assertCart(data.cartLinesAdd, 'cartLinesAdd')
}

export async function cartLinesUpdate(
  cartId: string,
  lines: CartLineUpdateInput[],
  locale: Locale = DEFAULT_LOCALE,
): Promise<Cart> {
  const data = await shopifyFetch<{ cartLinesUpdate: CartPayload }>({
    query: CART_LINES_UPDATE_MUTATION,
    variables: { cartId, lines, language: toShopifyLanguage(locale) },
    ...MUTATION_OPTIONS,
  })
  return assertCart(data.cartLinesUpdate, 'cartLinesUpdate')
}

export async function cartLinesRemove(
  cartId: string,
  lineIds: string[],
  locale: Locale = DEFAULT_LOCALE,
): Promise<Cart> {
  const data = await shopifyFetch<{ cartLinesRemove: CartPayload }>({
    query: CART_LINES_REMOVE_MUTATION,
    variables: { cartId, lineIds, language: toShopifyLanguage(locale) },
    ...MUTATION_OPTIONS,
  })
  return assertCart(data.cartLinesRemove, 'cartLinesRemove')
}

export async function cartNifUpdate(
  cartId: string,
  nif: string,
  locale: Locale = DEFAULT_LOCALE,
): Promise<Cart> {
  const attributes = nif ? [{ key: 'NIF', value: nif }] : []
  const note = nif ? `NIF: ${nif}` : ''
  const addresses = nif
    ? [
        {
          selected: true,
          validationStrategy: 'COUNTRY_CODE_ONLY',
          address: {
            deliveryAddress: {
              countryCode: 'PT',
              company: nif,
            },
          },
        },
      ]
    : []

  const data = await shopifyFetch<{
    cartAttributesUpdate: { userErrors: CartUserError[] }
    cartNoteUpdate: { userErrors: CartUserError[] }
    cartDeliveryAddressesReplace: CartPayload
  }>({
    query: CART_NIF_UPDATE_MUTATION,
    variables: { cartId, attributes, note, addresses, language: toShopifyLanguage(locale) },
    ...MUTATION_OPTIONS,
  })
  if (data.cartAttributesUpdate?.userErrors?.length) {
    throw new Error(data.cartAttributesUpdate.userErrors[0].message)
  }
  if (data.cartNoteUpdate?.userErrors?.length) {
    throw new Error(data.cartNoteUpdate.userErrors[0].message)
  }
  return assertCart(data.cartDeliveryAddressesReplace, 'cartDeliveryAddressesReplace')
}
