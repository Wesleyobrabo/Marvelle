import type { Locale } from '@/lib/i18n/config'
import type { HomeSection, SiteSettings } from './types'

/**
 * Editorial content used whenever NEXT_PUBLIC_SANITY_PROJECT_ID is missing.
 * Mirrors the GROQ projections in `queries.ts` so the UI is source-agnostic.
 */
export const mockSiteSettings: SiteSettings = {
  title: 'Marvelle',
  announcementMessages: [
    'Envio gratuito em encomendas superiores a €120',
    'Novidade — Hydra Veil Serum, o ritual diário ultraleve',
    'Duas amostras gratuitas em cada encomenda',
  ],
  freeShippingThreshold: 120,
  currency: 'EUR',
  region: 'PT',
  nav: [
    {
      label: 'Novidades',
      href: '/collection/new',
      columns: [],
      banners: [],
    },
    {
      label: 'Loja',
      href: '/collection/all',
      columns: [
        {
          title: 'Categorias',
          links: [
            { label: 'Rosto', href: '/collection/skincare' },
            { label: 'Cabelo', href: '/collection/hair' },
            { label: 'Maquilhagem', href: '/collection/makeup' },
            { label: 'Lábios', href: '/collection/lips' },
          ],
        },
        {
          title: 'Descobrir',
          links: [
            { label: 'Ver Tudo', href: '/collection/all' },
            { label: 'Novidades', href: '/collection/new' },
            { label: 'Mais Vendidos', href: '/collection/best-sellers' },
          ],
        },
      ],
      banners: [
        {
          title: 'A Edição Hidratação',
          subtitle: 'Água ultraleve. Conforto duradouro.',
          href: '/collection/skincare',
          imageUrl: '/images/editorial/hydration.png',
          alt: 'Frasco de sérum em vidro fosco rodeado por gotículas de gel transparente',
        },
        {
          title: 'A Edição Lábios',
          subtitle: 'Quatro tons. Um acabamento aveludado.',
          href: '/collection/lips',
          imageUrl: '/images/editorial/lips.png',
          alt: 'Batom vermelho profundo junto a uma textura mate escultural',
        },
      ],
    },
    {
      label: 'Coleções',
      href: '/collection/all',
      columns: [
        {
          title: 'Rituais Essenciais',
          links: [
            { label: 'Rosto', href: '/collection/skincare' },
            { label: 'Cabelo', href: '/collection/hair' },
            { label: 'Maquilhagem', href: '/collection/makeup' },
            { label: 'Lábios', href: '/collection/lips' },
          ],
        },
        {
          title: 'Seleção',
          links: [
            { label: 'Mais Vendidos', href: '/collection/best-sellers' },
            { label: 'Novidades', href: '/collection/new' },
            { label: 'Ver Tudo', href: '/collection/all' },
          ],
        },
      ],
      banners: [
        {
          title: 'Ritual Nuit',
          subtitle: 'Reparação noturna, luminosidade serena.',
          href: '/product/nuit-repair-cream',
          imageUrl: '/images/editorial/night.png',
          alt: 'Boião de creme de noite preto mate sobre pedra escura num feixe de luz',
        },
        {
          title: 'Seda & Cetim',
          subtitle: 'Cabelo com brilho natural e luminoso.',
          href: '/product/silk-repair-oil',
          imageUrl: '/images/editorial/hair.png',
          alt: 'Frasco de óleo capilar em vidro sobre seda marfim drapeada',
        },
      ],
    },
    {
      label: 'Editorial',
      href: '/collection/skincare',
      columns: [
        {
          title: 'Histórias',
          links: [
            { label: 'A Edição Hidratação', href: '/collection/skincare' },
            { label: 'A Edição Lábios', href: '/collection/lips' },
            { label: 'O Ritual Capilar', href: '/collection/hair' },
          ],
        },
        {
          title: 'Descobrir',
          links: [
            { label: 'Novidades', href: '/collection/new' },
            { label: 'Mais Vendidos', href: '/collection/best-sellers' },
            { label: 'Apoio ao Cliente', href: '/client-care' },
          ],
        },
      ],
      banners: [
        {
          title: 'Hidratação, destilada',
          subtitle: 'A ciência de uma pele leve como a água.',
          href: '/product/hydra-veil-serum',
          imageUrl: '/images/editorial/hydration.png',
          alt: 'Frasco de sérum em vidro fosco rodeado por gotículas de gel transparente',
        },
        {
          title: 'Seda, restaurada',
          subtitle: 'Cinco minutos para um brilho espelhado.',
          href: '/collection/hair',
          imageUrl: '/images/editorial/hair.png',
          alt: 'Frasco de óleo capilar em vidro sobre seda marfim drapeada',
        },
      ],
    },
  ],
  mobileMenu: [
    {
      label: 'Novidades',
      href: '/collection/new',
      collectionHandle: null,
      imageUrl: '/images/products/hydra-veil-serum-1.png',
    },
    {
      label: 'Mais Vendidos',
      href: '/collection/best-sellers',
      collectionHandle: null,
      imageUrl: '/images/products/velvet-matte-lipstick-1.png',
    },
    {
      label: 'Rosto',
      href: null,
      collectionHandle: 'skincare',
      imageUrl: '/images/products/nuit-repair-cream-1.png',
    },
    {
      label: 'Cabelo',
      href: null,
      collectionHandle: 'hair',
      imageUrl: '/images/products/satin-hair-mask-1.png',
    },
    {
      label: 'Maquilhagem',
      href: null,
      collectionHandle: 'makeup',
      imageUrl: '/images/products/luminous-skin-tint-1.png',
    },
    {
      label: 'Lábios',
      href: null,
      collectionHandle: 'lips',
      imageUrl: '/images/products/satin-lip-balm-1.png',
    },
    {
      label: 'Ver Tudo',
      href: '/collection/all',
      collectionHandle: null,
      imageUrl: '/images/products/soft-focus-powder-1.png',
    },
  ],
  footer: {
    newsletterTitle: 'Cartas do laboratório',
    newsletterText:
      'Notas de ritual, acesso antecipado a novas fórmulas e convites ocasionais.',
    columns: [
      {
        title: 'Loja',
        links: [
          { label: 'Rosto', href: '/collection/skincare' },
          { label: 'Cabelo', href: '/collection/hair' },
          { label: 'Maquilhagem', href: '/collection/makeup' },
          { label: 'Lábios', href: '/collection/lips' },
          { label: 'Ver Tudo', href: '/collection/all' },
        ],
      },
      {
        title: 'Descobrir',
        links: [
          { label: 'Novidades', href: '/collection/new' },
          { label: 'Mais Vendidos', href: '/collection/best-sellers' },
          { label: 'Hydra Veil Serum', href: '/product/hydra-veil-serum' },
          { label: 'Velvet Matte Lipstick', href: '/product/velvet-matte-lipstick' },
        ],
      },
      {
        title: 'Apoio ao Cliente',
        links: [
          { label: 'Conta de Cliente', href: '/account' },
          { label: 'Envios & Devoluções', href: '/client-care#shipping-returns' },
          { label: 'Contacto', href: '/client-care#contact' },
          { label: 'Perguntas Frequentes', href: '/client-care#faq' },
          { label: 'Política de Reembolso', href: '/legal/refund-policy' },
          { label: 'Política de Privacidade', href: '/legal/privacy-policy' },
          { label: 'Termos de Serviço', href: '/legal/terms-of-service' },
        ],
      },
    ],
  },
}

export const mockHomeSections: HomeSection[] = [
  {
    _type: 'heroSection',
    _key: 'hero-hydration',
    eyebrow: 'Novidade — A Edição Hidratação',
    title: 'Pele, destilada à sua essência.',
    subtitle:
      'Hidratação ultraleve em cada gota. Conheça o Hydra Veil Serum, o novo ritual diário para uma pele descansada e natural.',
    cta: { label: 'Descobrir a edição', href: '/collection/skincare' },
    textColor: 'black',
    media: {
      type: 'image',
      imageUrl: '/images/editorial/hero.png',
      videoUrl: null,
      alt: 'Três frascos minimalistas de cuidados de pele sobre um plinto de gesso claro sob luz suave de janela',
    },
  },
  {
    _type: 'productGridSection',
    _key: 'grid-new',
    title: 'Novidades',
    subtitle: 'As fórmulas mais recentes a sair do laboratório Marvelle.',
    collectionHandle: 'new',
    limit: 4,
    cta: { label: 'Ver tudo', href: '/collection/new' },
  },
  {
    _type: 'editorialSplitSection',
    _key: 'editorial-split',
    blocks: [
      {
        title: 'A Edição Hidratação',
        subtitle: 'Séruns leves como a água para um acabamento preenchido e luminoso.',
        cta: { label: 'Explorar rosto', href: '/collection/skincare' },
        imageUrl: '/images/editorial/hydration.png',
        alt: 'Frasco de sérum em vidro fosco rodeado por gotículas de gel transparente',
      },
      {
        title: 'A Edição Lábios',
        subtitle: 'Quatro tons mate aveludados, um traço confiante.',
        cta: { label: 'Explorar lábios', href: '/collection/lips' },
        imageUrl: '/images/editorial/lips.png',
        alt: 'Batom vermelho profundo junto a uma textura mate escultural',
      },
    ],
  },
  {
    _type: 'productGridSection',
    _key: 'grid-best',
    title: 'Mais Vendidos',
    subtitle: 'As fórmulas a que os nossos clientes regressam, estação após estação.',
    collectionHandle: 'best-sellers',
    limit: 4,
    cta: { label: 'Ver tudo', href: '/collection/best-sellers' },
  },
]

const mockSiteSettingsEn: SiteSettings = {
  title: 'Marvelle',
  announcementMessages: [
    'Complimentary shipping on orders over €120',
    'New — Hydra Veil Serum, the weightless daily ritual',
    'Two complimentary samples with every order',
  ],
  freeShippingThreshold: 120,
  currency: 'EUR',
  region: 'PT',
  nav: [
    {
      label: 'New',
      href: '/collection/new',
      columns: [],
      banners: [],
    },
    {
      label: 'Shop',
      href: '/collection/all',
      columns: [
        {
          title: 'Categories',
          links: [
            { label: 'Skincare', href: '/collection/skincare' },
            { label: 'Hair', href: '/collection/hair' },
            { label: 'Makeup', href: '/collection/makeup' },
            { label: 'Lips', href: '/collection/lips' },
          ],
        },
        {
          title: 'Discover',
          links: [
            { label: 'Shop All', href: '/collection/all' },
            { label: 'New Arrivals', href: '/collection/new' },
            { label: 'Best Sellers', href: '/collection/best-sellers' },
          ],
        },
      ],
      banners: [
        {
          title: 'The Hydration Edit',
          subtitle: 'Weightless water. Lasting comfort.',
          href: '/collection/skincare',
          imageUrl: '/images/editorial/hydration.png',
          alt: 'Frosted glass serum bottle surrounded by clear gel droplets',
        },
        {
          title: 'The Lip Edit',
          subtitle: 'Four shades. One velvet finish.',
          href: '/collection/lips',
          imageUrl: '/images/editorial/lips.png',
          alt: 'Deep red lipstick beside a sculptural matte texture',
        },
      ],
    },
    {
      label: 'Collections',
      href: '/collection/all',
      columns: [
        {
          title: 'Essential Rituals',
          links: [
            { label: 'Skincare', href: '/collection/skincare' },
            { label: 'Hair', href: '/collection/hair' },
            { label: 'Makeup', href: '/collection/makeup' },
            { label: 'Lips', href: '/collection/lips' },
          ],
        },
        {
          title: 'Curated',
          links: [
            { label: 'Best Sellers', href: '/collection/best-sellers' },
            { label: 'New Arrivals', href: '/collection/new' },
            { label: 'Shop All', href: '/collection/all' },
          ],
        },
      ],
      banners: [
        {
          title: 'Nuit Ritual',
          subtitle: 'Overnight repair, quiet radiance.',
          href: '/product/nuit-repair-cream',
          imageUrl: '/images/editorial/night.png',
          alt: 'Matte black night cream jar on dark stone in a shaft of light',
        },
        {
          title: 'Silk & Satin',
          subtitle: 'Hair with natural, luminous shine.',
          href: '/product/silk-repair-oil',
          imageUrl: '/images/editorial/hair.png',
          alt: 'Glass hair oil bottle resting on draped ivory silk',
        },
      ],
    },
    {
      label: 'Editorial',
      href: '/collection/skincare',
      columns: [
        {
          title: 'Stories',
          links: [
            { label: 'The Hydration Edit', href: '/collection/skincare' },
            { label: 'The Lip Edit', href: '/collection/lips' },
            { label: 'The Hair Ritual', href: '/collection/hair' },
          ],
        },
        {
          title: 'Discover',
          links: [
            { label: 'New Arrivals', href: '/collection/new' },
            { label: 'Best Sellers', href: '/collection/best-sellers' },
            { label: 'Client Care', href: '/client-care' },
          ],
        },
      ],
      banners: [
        {
          title: 'Hydration, distilled',
          subtitle: 'The science of water-light skin.',
          href: '/product/hydra-veil-serum',
          imageUrl: '/images/editorial/hydration.png',
          alt: 'Frosted glass serum bottle surrounded by clear gel droplets',
        },
        {
          title: 'Silk, restored',
          subtitle: 'Five minutes to a mirror-like sheen.',
          href: '/collection/hair',
          imageUrl: '/images/editorial/hair.png',
          alt: 'Glass hair oil bottle resting on draped ivory silk',
        },
      ],
    },
  ],
  mobileMenu: [
    {
      label: 'New',
      href: '/collection/new',
      collectionHandle: null,
      imageUrl: '/images/products/hydra-veil-serum-1.png',
    },
    {
      label: 'Best Sellers',
      href: '/collection/best-sellers',
      collectionHandle: null,
      imageUrl: '/images/products/velvet-matte-lipstick-1.png',
    },
    {
      label: 'Skincare',
      href: null,
      collectionHandle: 'skincare',
      imageUrl: '/images/products/nuit-repair-cream-1.png',
    },
    {
      label: 'Hair',
      href: null,
      collectionHandle: 'hair',
      imageUrl: '/images/products/satin-hair-mask-1.png',
    },
    {
      label: 'Makeup',
      href: null,
      collectionHandle: 'makeup',
      imageUrl: '/images/products/luminous-skin-tint-1.png',
    },
    {
      label: 'Lips',
      href: null,
      collectionHandle: 'lips',
      imageUrl: '/images/products/satin-lip-balm-1.png',
    },
    {
      label: 'Shop All',
      href: '/collection/all',
      collectionHandle: null,
      imageUrl: '/images/products/soft-focus-powder-1.png',
    },
  ],
  footer: {
    newsletterTitle: 'Letters from the lab',
    newsletterText:
      'Ritual notes, early access to new formulas and the occasional invitation.',
    columns: [
      {
        title: 'Shop',
        links: [
          { label: 'Skincare', href: '/collection/skincare' },
          { label: 'Hair', href: '/collection/hair' },
          { label: 'Makeup', href: '/collection/makeup' },
          { label: 'Lips', href: '/collection/lips' },
          { label: 'Shop All', href: '/collection/all' },
        ],
      },
      {
        title: 'Discover',
        links: [
          { label: 'New Arrivals', href: '/collection/new' },
          { label: 'Best Sellers', href: '/collection/best-sellers' },
          { label: 'Hydra Veil Serum', href: '/product/hydra-veil-serum' },
          { label: 'Velvet Matte Lipstick', href: '/product/velvet-matte-lipstick' },
        ],
      },
      {
        title: 'Client Care',
        links: [
          { label: 'Client Account', href: '/account' },
          { label: 'Shipping & Returns', href: '/client-care#shipping-returns' },
          { label: 'Contact', href: '/client-care#contact' },
          { label: 'FAQ', href: '/client-care#faq' },
          { label: 'Refund Policy', href: '/legal/refund-policy' },
          { label: 'Privacy Policy', href: '/legal/privacy-policy' },
          { label: 'Terms of Service', href: '/legal/terms-of-service' },
        ],
      },
    ],
  },
}

const mockHomeSectionsEn: HomeSection[] = [
  {
    _type: 'heroSection',
    _key: 'hero-hydration',
    eyebrow: 'New — The Hydration Edit',
    title: 'Skin, distilled to its essence.',
    subtitle:
      'Weightless hydration in every drop. Meet Hydra Veil Serum, the new daily ritual for rested, bare skin.',
    cta: { label: 'Discover the edit', href: '/collection/skincare' },
    textColor: 'black',
    media: {
      type: 'image',
      imageUrl: '/images/editorial/hero.png',
      videoUrl: null,
      alt: 'Three minimalist skincare bottles on a pale plaster plinth in soft window light',
    },
  },
  {
    _type: 'productGridSection',
    _key: 'grid-new',
    title: 'New Arrivals',
    subtitle: 'The latest formulas to leave the Marvelle laboratory.',
    collectionHandle: 'new',
    limit: 4,
    cta: { label: 'View all', href: '/collection/new' },
  },
  {
    _type: 'editorialSplitSection',
    _key: 'editorial-split',
    blocks: [
      {
        title: 'The Hydration Edit',
        subtitle: 'Water-light serums for a plump, luminous finish.',
        cta: { label: 'Explore skincare', href: '/collection/skincare' },
        imageUrl: '/images/editorial/hydration.png',
        alt: 'Frosted glass serum bottle surrounded by clear gel droplets',
      },
      {
        title: 'The Lip Edit',
        subtitle: 'Four velvet matte shades, one confident stroke.',
        cta: { label: 'Explore lips', href: '/collection/lips' },
        imageUrl: '/images/editorial/lips.png',
        alt: 'Deep red lipstick beside a sculptural matte texture',
      },
    ],
  },
  {
    _type: 'productGridSection',
    _key: 'grid-best',
    title: 'Best Sellers',
    subtitle: 'The formulas our clients return to, season after season.',
    collectionHandle: 'best-sellers',
    limit: 4,
    cta: { label: 'View all', href: '/collection/best-sellers' },
  },
]

export function getMockSiteSettings(locale: Locale = 'pt-PT'): SiteSettings {
  return locale === 'en' ? mockSiteSettingsEn : mockSiteSettings
}

export function getMockHomeSections(locale: Locale = 'pt-PT'): HomeSection[] {
  return locale === 'en' ? mockHomeSectionsEn : mockHomeSections
}
