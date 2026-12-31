import type { Locale } from './config'
import type { Collection, Product } from '@/lib/shopify/types'

function normalizeLookupText(value: string): string {
  return value
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
}

function slugifyCanonicalKey(value: string): string {
  return normalizeLookupText(value)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function buildReverseLookup(
  labels: Record<string, Record<Locale, string>>,
): Record<string, string> {
  const reverse: Record<string, string> = {}
  for (const [canonical, localized] of Object.entries(labels)) {
    const candidates = [
      canonical,
      localized['pt-PT'],
      localized.en,
    ]
    for (const candidate of candidates) {
      reverse[normalizeLookupText(candidate)] = canonical
      reverse[slugifyCanonicalKey(candidate)] = canonical
    }
  }
  return reverse
}

const CATEGORY_LABELS: Record<string, Record<Locale, string>> = {
  skincare: { 'pt-PT': 'Rosto', en: 'Skincare' },
  hair: { 'pt-PT': 'Cabelo', en: 'Hair' },
  makeup: { 'pt-PT': 'Maquilhagem', en: 'Makeup' },
  lips: { 'pt-PT': 'Lábios', en: 'Lips' },
  body: { 'pt-PT': 'Corpo', en: 'Body' },
  fragrance: { 'pt-PT': 'Fragrância', en: 'Fragrance' },
}

const CATEGORY_TO_CANONICAL = buildReverseLookup(CATEGORY_LABELS)

const OPTION_NAME_PT: Record<string, string> = {
  size: 'Tamanho',
  color: 'Cor',
  colour: 'Cor',
  shade: 'Tom',
  finish: 'Acabamento',
  volume: 'Volume',
}

const OPTION_VALUE_LABELS: Record<string, Record<Locale, string>> = {
  '01-light': { 'pt-PT': '01 Claro', en: '01 Light' },
  '02-medium': { 'pt-PT': '02 Médio', en: '02 Medium' },
  '03-deep': { 'pt-PT': '03 Profundo', en: '03 Deep' },
  '04-rich': { 'pt-PT': '04 Intenso', en: '04 Rich' },
  translucent: { 'pt-PT': 'Translúcido', en: 'Translucent' },
  beige: { 'pt-PT': 'Bege', en: 'Beige' },
  clear: { 'pt-PT': 'Transparente', en: 'Clear' },
  'rose-tint': { 'pt-PT': 'Tom Rosa', en: 'Rose Tint' },
  'rouge-01': { 'pt-PT': 'Rouge 01', en: 'Rouge 01' },
  'nude-02': { 'pt-PT': 'Nude 02', en: 'Nude 02' },
  'rosewood-03': { 'pt-PT': 'Rosewood 03', en: 'Rosewood 03' },
  'berry-04': { 'pt-PT': 'Berry 04', en: 'Berry 04' },
}

const OPTION_VALUE_TO_CANONICAL = buildReverseLookup(OPTION_VALUE_LABELS)

export function toCanonicalCategoryKey(value: string): string {
  const normalized = normalizeLookupText(value)
  if (!normalized) return ''
  const slug = slugifyCanonicalKey(value)
  return CATEGORY_TO_CANONICAL[normalized] ?? CATEGORY_TO_CANONICAL[slug] ?? slug
}

export function getCategoryLabel(
  keyOrValue: string,
  locale: Locale,
  fallback?: string,
): string {
  const canonical = toCanonicalCategoryKey(keyOrValue)
  return CATEGORY_LABELS[canonical]?.[locale] ?? fallback ?? keyOrValue
}

export function toCanonicalOptionValueKey(value: string): string {
  const normalized = normalizeLookupText(value)
  if (!normalized) return ''
  const slug = slugifyCanonicalKey(value)
  return OPTION_VALUE_TO_CANONICAL[normalized] ?? OPTION_VALUE_TO_CANONICAL[slug] ?? slug
}

export function getOptionValueLabel(
  keyOrValue: string,
  locale: Locale,
  fallback?: string,
): string {
  const canonical = toCanonicalOptionValueKey(keyOrValue)
  return OPTION_VALUE_LABELS[canonical]?.[locale] ?? fallback ?? keyOrValue
}

const PRODUCT_DESCRIPTION_PT: Record<string, string> = {
  'hydra-veil-serum': [
    'Um sérum diário ultraleve que inunda a pele com ácido hialurónico de múltiplos pesos moleculares e péptidos marinhos. Absorve-se de imediato, deixando um acabamento acetinado e nunca pegajoso, ideal sob a maquilhagem.',
    'Ingredientes-chave — Ácido hialurónico multimolecular, péptidos marinhos, pantenol (pró-vitamina B5).',
    'Modo de utilização — Aplique duas a três gotas sobre a pele limpa, de manhã e à noite. À noite, prossiga com o Nuit Repair Cream.',
  ].join('\n\n'),
  'velvet-matte-lipstick': [
    'Um mate moderno numa só passagem. Os pigmentos são suspensos numa mistura confortável de esqualano e jojoba para manter os lábios macios, nunca secos, com um véu suave de longa duração.',
    'Ingredientes-chave — Esqualano, óleo de semente de jojoba, vitamina E.',
    'Modo de utilização — Contorne primeiro a linha dos lábios e construa a cor em direção ao centro. Pressione suavemente com um lenço para um efeito esfumado.',
  ].join('\n\n'),
  'nuit-repair-cream': [
    'Um creme noturno reparador com retinal encapsulado, ceramidas e fermento de chá preto. A pele acorda visivelmente mais lisa, firme e luminosa.',
    'Ingredientes-chave — Retinal encapsulado a 0,05%, complexo de ceramidas, fermento de chá preto.',
    'Modo de utilização — Aqueça uma pérola de creme entre as pontas dos dedos e pressione no rosto e pescoço como último passo do ritual noturno. Comece duas vezes por semana e aumente gradualmente.',
  ].join('\n\n'),
  'satin-hair-mask': [
    'Um tratamento de cinco minutos que sela a cutícula com manteiga de karité, seda hidrolisada e proteína de arroz. O cabelo seca mais macio, disciplinado e com brilho espelhado.',
    'Ingredientes-chave — Manteiga de karité, proteína de seda hidrolisada, aminoácidos de arroz.',
    'Modo de utilização — Após o champô, distribua uma quantidade generosa pelos meios e pontas. Deixe atuar cinco minutos e enxague com água fria ou morna.',
  ].join('\n\n'),
  'velvet-cleansing-balm': [
    'Um bálsamo sedoso que se funde em óleo para dissolver protetor solar, maquilhagem e poluição diária, enxaguando facilmente sem ressecar. A pele fica elástica, confortável e calma.',
    'Ingredientes-chave — Enzima de papaia, óleo de semente de limnanto, lípidos de aveia.',
    'Modo de utilização — Massaje uma pequena quantidade sobre a pele seca, adicione água morna para emulsionar e enxague.',
  ].join('\n\n'),
  'luminous-skin-tint': [
    'Cobertura leve e respirável com luminosidade natural. Um fluido flexível que suaviza os poros e deixa a pele respirar com aspeto autêntico.',
    'Ingredientes-chave — Niacinamida, glicerina, extrato de chá branco.',
    'Modo de utilização — Agite bem e aplique uma dose do centro do rosto para o exterior. Construa camadas apenas onde desejar mais cobertura.',
  ].join('\n\n'),
  'silk-repair-oil': [
    'Um óleo finalizador ultraleve obtido a partir de camélia e argão. Três gotas controlam o frisado, selam as pontas espigadas e oferecem brilho espelhado sem pesar.',
    'Ingredientes-chave — Óleo de semente de camélia, óleo de argão, vitamina E.',
    'Modo de utilização — Aqueça uma a três gotas nas palmas das mãos e deslize pelas pontas húmidas ou secas, evitando a raiz.',
  ].join('\n\n'),
  'eclat-eye-contour': [
    'Um creme de olhos refrescante com cafeína, péptidos e extrato de árvore-da-seda para desinchar e iluminar visivelmente. O contorno delicado ganha um aspeto descansado mesmo após noites curtas.',
    'Ingredientes-chave — Cafeína, complexo de tripéptidos, extrato de árvore-da-seda.',
    'Modo de utilização — Aplique uma quantidade equivalente a um grão de arroz no osso orbital, de manhã e à noite, com toques suaves do dedo anelar.',
  ].join('\n\n'),
  'soft-focus-powder': [
    'Um pó compacto ultrafino que difunde a luz sem apagar a naturalidade da pele. Fixa a maquilhagem, suaviza o brilho excessivo e nunca deixa aspeto pesado.',
    'Ingredientes-chave — Microesferas de sílica, amido de arroz.',
    'Modo de utilização — Pressione suavemente na zona T com um pincel macio ou esponja, reforçando apenas onde necessário.',
  ].join('\n\n'),
  'satin-lip-balm': [
    'Um bálsamo diário envolvente com manteiga de karité, esqualano e um toque subtil de cor. Desliza suavemente e deixa os lábios hidratados com brilho acetinado.',
    'Ingredientes-chave — Manteiga de karité, esqualano, cera de candelila.',
    'Modo de utilização — Aplique diretamente sempre que os lábios precisarem de conforto, ou sobre o batom para suavizar um acabamento mate.',
  ].join('\n\n'),
}

const COLLECTION_PT: Record<string, { title: string; description: string }> = {
  all: {
    title: 'Ver tudo',
    description:
      'A coleção completa Marvelle — rosto, cabelo, lábios e tez, destilados ao essencial.',
  },
  skincare: {
    title: 'Rosto',
    description: 'Fórmulas focadas na barreira cutânea para limpeza, hidratação e reparação noturna.',
  },
  hair: {
    title: 'Cabelo',
    description: 'Cuidado ultraleve para fios sedosos e brilho espelhado.',
  },
  makeup: {
    title: 'Maquilhagem',
    description: 'Acabamentos de pele natural, destilados ao essencial.',
  },
  lips: {
    title: 'Lábios',
    description: 'Mates aveludados e bálsamos acetinados em tons cuidados.',
  },
  new: {
    title: 'Novidades',
    description: 'As fórmulas mais recentes a sair do laboratório Marvelle.',
  },
  'best-sellers': {
    title: 'Mais vendidos',
    description: 'As fórmulas a que os nossos clientes regressam estação após estação.',
  },
}

function translateKey(map: Record<string, string>, value: string): string {
  const key = value.trim().toLowerCase()
  return map[key] ?? value
}

export function localizeOptionValue(value: string, locale: Locale): string {
  return getOptionValueLabel(value, locale, value)
}

export function localizeProduct(product: Product, locale: Locale): Product {
  if (locale !== 'pt-PT') return product

  const localizedDescription =
    PRODUCT_DESCRIPTION_PT[product.handle] ?? product.description

  const localizedOptions = product.options.map((option) => ({
    ...option,
    name: translateKey(OPTION_NAME_PT, option.name),
    values: option.values.map((value) => getOptionValueLabel(value, locale, value)),
  }))

  const localizedVariants = product.variants.map((variant) => {
    const selectedOptions = variant.selectedOptions.map((option) => ({
      name: translateKey(OPTION_NAME_PT, option.name),
      value: getOptionValueLabel(option.value, locale, option.value),
    }))
    return {
      ...variant,
      title: selectedOptions.map((option) => option.value).join(' / '),
      selectedOptions,
    }
  })

  return {
    ...product,
    productType: getCategoryLabel(product.productType, locale, product.productType),
    description: localizedDescription,
    options: localizedOptions,
    variants: localizedVariants,
  }
}

export function localizeCollection(collection: Collection, locale: Locale): Collection {
  if (locale !== 'pt-PT') return collection
  const localizedMeta = COLLECTION_PT[collection.handle]
  return {
    ...collection,
    title: localizedMeta?.title ?? collection.title,
    description: localizedMeta?.description ?? collection.description,
    products: collection.products.map((product) => localizeProduct(product, locale)),
  }
}
