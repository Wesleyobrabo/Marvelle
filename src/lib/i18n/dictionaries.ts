import type { Locale } from './config'

export const dictionaries = {
  'pt-PT': {
    meta: {
      titleDefault: 'Marvelle — Pele, cabelo e lábios, destilados ao essencial',
      description:
        'A Marvelle é uma casa minimalista de beleza de luxo para rosto, cabelo e lábios. Fórmulas que respeitam a barreira cutânea, batons aveludados e maquilhagem de efeito pele natural, produzidos em pequenos lotes no Porto.',
      keywords: [
        'Marvelle',
        'cuidados de pele de luxo',
        'sérum hidratante',
        'creme de noite',
        'máscara capilar',
        'batom mate',
        'beleza minimalista',
      ],
    },
    common: {
      skipToContent: 'Saltar para o conteúdo',
      homeAria: 'Marvelle — início',
      close: 'Fechar',
      back: 'Voltar',
      viewAll: 'Ver tudo',
      viewAllTitle: 'Ver Tudo',
      language: 'Idioma',
      currencyAndRegion: 'Moeda e região',
      pricesIn: 'Preços em',
      allRightsReserved: 'Todos os direitos reservados.',
    },
    nav: {
      primaryAria: 'Navegação principal',
      quickNavAria: 'Navegação rápida',
      announcementsAria: 'Anúncios da loja',
      prevAnnouncement: 'Anúncio anterior',
      nextAnnouncement: 'Anúncio seguinte',
      menu: 'Menu',
      search: 'Pesquisar',
      shop: 'Loja',
      signIn: 'Iniciar sessão',
      account: 'Conta',
      clientAccount: 'Conta de Cliente',
      clientCare: 'Apoio ao Cliente',
      bag: 'Saco',
      openBagAria: (count: number) =>
        `Abrir saco, ${count} ${count === 1 ? 'artigo' : 'artigos'}`,
      mobileMenuDesc: 'Explore categorias e produtos Marvelle com uma mão.',
      emptyCategory: 'Os produtos desta categoria ficarão disponíveis em breve.',
    },
    search: {
      title: 'Pesquisar',
      placeholder: 'Pesquisar produtos',
      description: 'Pesquise no catálogo Marvelle com sugestões instantâneas de produtos.',
      popularHeading: 'Pesquisas populares',
      popularTerms: ['Sérum', 'Batom', 'Máscara capilar', 'Creme de noite'],
      exploreHeading: 'Explorar',
      quickLinks: [
        { label: 'Rosto', href: '/collection/skincare' },
        { label: 'Cabelo', href: '/collection/hair' },
        { label: 'Maquilhagem', href: '/collection/makeup' },
        { label: 'Lábios', href: '/collection/lips' },
        { label: 'Novidades', href: '/collection/new' },
      ],
      searching: 'A pesquisar…',
      resultsCount: (n: number) => `${n} ${n === 1 ? 'resultado' : 'resultados'}`,
      noResults: (q: string) =>
        `Sem resultados para “${q}”. Experimente uma destas sugestões:`,
    },
    cart: {
      bagTitle: (count: number) => `Saco (${count})`,
      checkoutTitle: 'Checkout',
      confirmedTitle: 'Confirmação',
      description:
        'Reveja os artigos no seu saco, atualize quantidades e prossiga para o checkout.',
      genericError: 'Ocorreu um erro ao atualizar o seu saco. Por favor, tente novamente.',
      unableToAdd: 'Não foi possível adicionar este artigo. Por favor, tente novamente.',
      demoOrderLabel: 'Encomenda de demonstração',
      demoOrderHeading: 'Obrigado. O seu ritual está a caminho.',
      demoOrderCopy:
        'Esta é uma confirmação de pré-visualização — nenhum pagamento foi processado e nenhuma encomenda foi registada.',
      emptyHeading: 'O seu saco está vazio',
      emptyCopy: (threshold: string) =>
        `Comece por um sérum, uma máscara ou um batom aveludado. Encomendas superiores a ${threshold} têm envio gratuito.`,
      exploreCollection: 'Explorar a coleção',
      demoCheckoutTitle: 'Checkout de demonstração',
      demoCheckoutCopy:
        'Nenhum pagamento é cobrado em modo de pré-visualização. Ligue a sua loja Shopify e o Checkout redireciona para o checkout seguro da Shopify com envios e impostos em tempo real.',
      subtotal: 'Subtotal',
      estimatedShipping: 'Envio estimado',
      free: 'Gratuito',
      total: 'Total',
      addForFreeShippingPrefix: 'Adicione',
      addForFreeShippingSuffix: 'para envio gratuito.',
      freeShippingUnlocked: 'Envio gratuito desbloqueado.',
      freeShippingProgressAria: 'Progresso para envio gratuito',
      shippingTaxNote: 'Envio e impostos calculados no checkout.',
      placingOrder: 'A registar encomenda…',
      placeOrder: 'Finalizar encomenda',
      continueShopping: 'Continuar a comprar',
      quantityAria: (title: string) => `Quantidade de ${title}`,
      decreaseQty: 'Diminuir quantidade',
      increaseQty: 'Aumentar quantidade',
      remove: 'Remover',
    },
    product: {
      newBadge: 'Novo',
      soldOut: 'Esgotado',
      adding: 'A adicionar…',
      quickAdd: 'Compra rápida',
      addToBag: 'Adicionar ao saco',
      addWithPrice: (price: string) => `Adicionar — ${price}`,
      fromPrice: 'Desde ',
      quickAddAria: (title: string, soldOut: boolean) =>
        soldOut
          ? `${title} está esgotado`
          : `Adicionar rapidamente ${title} ao saco`,
      freeShippingAbove: (threshold: string) => `Envio gratuito acima de ${threshold}`,
      details: 'Detalhes',
      shipping: 'Envio',
      returns: 'Devoluções',
      shippingCopy: (threshold: string) =>
        `Envio gratuito em todas as encomendas superiores a ${threshold}. As encomendas saem do nosso estúdio no Porto no prazo de 1 a 2 dias úteis e chegam em 2 a 4 dias úteis em Portugal e na UE. Cada encomenda inclui duas amostras gratuitas.`,
      returnsCopy:
        'Se uma fórmula não for a ideal para si, solicite uma devolução no prazo de 30 dias após a entrega, desde que o produto tenha, pelo menos, 50% do conteúdo restante. Envie um e-mail para care@marvelle.com e a nossa equipa enviará uma etiqueta de devolução pré-paga.',
      quickSelectAria: (name: string) => `Seleção rápida ${name}`,
      breadcrumbAria: 'Navegação estrutural',
      home: 'Início',
      completeRitual: 'Complete o ritual',
      notFoundTitle: 'Produto não encontrado',
    },
    collection: {
      eyebrow: 'Coleção',
      notFoundTitle: 'Coleção não encontrada',
      allTitle: 'Ver Tudo',
      allDescription:
        'A coleção completa da Marvelle — pele, cabelo, lábios e tez, destilados ao essencial.',
      productCount: (n: number) => `${n} ${n === 1 ? 'produto' : 'produtos'}`,
      showingOf: (visible: number, total: number) => `A mostrar ${visible} de ${total}`,
      filterAndSort: 'Filtrar & Ordenar',
      filterDrawerDesc:
        'Filtre produtos por categoria, cor e tamanho, ou altere a ordem de apresentação.',
      sortBy: 'Ordenar por',
      sortPrefix: 'Ordenar:',
      sortLabels: {
        featured: 'Em destaque',
        'price-asc': 'Preço: mais baixo primeiro',
        'price-desc': 'Preço: mais alto primeiro',
        'name-asc': 'Nome: A–Z',
      },
      groups: {
        categories: 'Categoria',
        colors: 'Cor',
        sizes: 'Tamanho',
      },
      removeFilterAria: (label: string) => `Remover filtro ${label}`,
      clearAll: 'Limpar tudo',
      clearAllFilters: 'Limpar todos os filtros',
      noMatches: 'Sem correspondências',
      noMatchesCopy:
        'Nenhum produto corresponde a esta combinação de filtros. Experimente remover um filtro ou limpar tudo.',
      showProducts: (n: number) => `Mostrar ${n} ${n === 1 ? 'produto' : 'produtos'}`,
    },
    newsletter: {
      eyebrow: 'Newsletter',
      emailLabel: 'Endereço de e-mail',
      emailPlaceholder: 'Endereço de e-mail',
      subscribeAria: 'Subscrever a newsletter',
      error: 'Por favor, introduza um endereço de e-mail válido.',
      success: 'Obrigado — bem-vindo à lista.',
      idle: 'Uma carta por mês. Cancele quando quiser.',
    },
    footer: {
      tagline:
        'Luxo minimalista para pele, cabelo e lábios — formulado em pequenos lotes para o ritual diário.',
    },
    clientCare: {
      metaTitle: 'Apoio ao Cliente',
      metaDescription:
        'Apoio ao Cliente Marvelle — envios, devoluções, contactos e respostas às perguntas mais frequentes sobre as nossas fórmulas e encomendas.',
      eyebrow: 'Apoio ao Cliente',
      heading: 'Cuidado, ao detalhe.',
      intro:
        'Tudo o que precisa de saber sobre a receção, utilização e devolução do seu ritual Marvelle — ou fale diretamente com uma pessoa no nosso estúdio no Porto.',
      shippingHeading: 'Envios & Devoluções',
      shippingP1:
        'Envio gratuito em todas as encomendas superiores a €120. As encomendas saem do nosso estúdio no Porto no prazo de 1 a 2 dias úteis e chegam em 2 a 4 dias úteis em Portugal e na UE, em embalagem reciclável com duas amostras gratuitas.',
      shippingP2Before:
        'Se uma fórmula não for a ideal para si, solicite uma devolução no prazo de 30 dias após a entrega, desde que o produto tenha, pelo menos, 50% do conteúdo restante. Envie um e-mail para',
      shippingP2After:
        'e a nossa equipa tratará de enviar uma etiqueta pré-paga e emitir o reembolso no prazo de 5 dias úteis após a receção.',
      readRefundPolicy: 'Ler a Política de Reembolso completa',
      contactHeading: 'Contacto',
      contactHours:
        'A nossa equipa de apoio ao cliente responde de segunda a sexta-feira, das 9h00 às 18h00 (WEST), normalmente no prazo de um dia útil.',
      legalBeforePrivacy: 'A forma como recolhemos e utilizamos os seus dados consta da nossa',
      privacyPolicy: 'Política de Privacidade',
      legalBetween: ', e os termos aplicáveis às suas compras na nossa loja constam dos',
      termsOfService: 'Termos de Serviço',
      faqHeading: 'Perguntas frequentes',
      stillQuestionBefore: 'Ainda tem alguma questão? Saiba mais sobre as',
      clientAccountsLink: 'contas de cliente',
      faqs: [
        {
          question: 'Onde são produzidas as fórmulas Marvelle?',
          answer:
            'Cada fórmula é desenvolvida e embalada em pequenos lotes no nosso laboratório no Porto, Portugal, com ingredientes de origem europeia e frascos de vidro reciclável.',
        },
        {
          question: 'Os produtos são adequados para pele sensível?',
          answer:
            'Todas as fórmulas são dermatologicamente testadas e sem fragrância, exceto os nossos produtos de lábios, que contêm uma ligeira nota natural de baunilha. Em caso de dúvida, faça um teste de sensibilidade na parte interna do antebraço durante 48 horas.',
        },
        {
          question: 'Posso alterar a minha encomenda após a confirmação?',
          answer:
            'As encomendas podem ser alteradas no prazo de 2 horas após a confirmação. Envie um e-mail para care@marvelle.com com o número da encomenda e faremos os possíveis para ajudar.',
        },
        {
          question: 'Enviam para fora da União Europeia?',
          answer:
            'Atualmente enviamos para toda a União Europeia e para o Reino Unido. Os direitos aduaneiros estão incluídos para destinos da UE; as encomendas para o Reino Unido são enviadas em regime DDP, sem custos adicionais na entrega.',
        },
      ],
    },
    account: {
      metaTitle: 'Conta de Cliente',
      metaDescription:
        'Inicie sessão na sua conta de cliente Marvelle para apoio a encomendas, faturas e devoluções.',
      eyebrow: 'Serviços de Cliente',
      heading: 'Conta de Cliente',
      intro:
        'Gira o seu perfil Marvelle ou contacte a nossa equipa de apoio ao cliente para encomendas, faturas, alterações de morada e devoluções diretamente a partir do estúdio no Porto.',
      memberAccess: 'Acesso de Membro',
      signedOutCopy:
        'Inicie sessão ou crie uma conta Marvelle para gerir o seu perfil e aceder aos serviços de cliente.',
      signIn: 'Iniciar sessão',
      createAccount: 'Criar conta',
      signedIn: 'Sessão iniciada',
      defaultMemberName: 'Cliente Marvelle',
      loading: 'A carregar conta…',
      speakToPerson: 'Fale com uma pessoa',
      hours: 'Segunda a sexta-feira, das 9h00 às 18h00 (WEST) — resposta no prazo de um dia útil.',
      shippingReturns: 'Envios & Devoluções',
      exploreCollection: 'Explorar a coleção',
    },
    legal: {
      lastUpdatedPrefix: 'Última atualização:',
      onThisPage: 'Nesta página',
      clientCare: 'Apoio ao Cliente',
      seeAlso: 'Ver também',
      refundPolicy: 'Política de Reembolso',
      privacyPolicy: 'Política de Privacidade',
      termsOfService: 'Termos de Serviço',
    },
    notFound: {
      heading: 'Esta página foi movida ou não existe.',
      copy: 'Explore a coleção para encontrar o seu próximo ritual ou regresse à página inicial da Marvelle.',
      exploreCollection: 'Explorar a coleção',
      home: 'Início',
    },
  },
  en: {
    meta: {
      titleDefault: 'Marvelle — Skin, hair and lips, distilled to the essential',
      description:
        'Marvelle is a minimal luxury beauty house for skincare, hair and lips. Barrier-first formulas, velvet lipsticks and bare-skin makeup, made in small batches in Porto.',
      keywords: [
        'Marvelle',
        'luxury skincare',
        'hydrating serum',
        'night cream',
        'hair mask',
        'matte lipstick',
        'minimalist beauty',
      ],
    },
    common: {
      skipToContent: 'Skip to content',
      homeAria: 'Marvelle — home',
      close: 'Close',
      back: 'Back',
      viewAll: 'View all',
      viewAllTitle: 'Shop All',
      language: 'Language',
      currencyAndRegion: 'Currency and region',
      pricesIn: 'Prices in',
      allRightsReserved: 'All rights reserved.',
    },
    nav: {
      primaryAria: 'Primary navigation',
      quickNavAria: 'Quick navigation',
      announcementsAria: 'Store announcements',
      prevAnnouncement: 'Previous announcement',
      nextAnnouncement: 'Next announcement',
      menu: 'Menu',
      search: 'Search',
      shop: 'Shop',
      signIn: 'Sign in',
      account: 'Account',
      clientAccount: 'Client Account',
      clientCare: 'Client Care',
      bag: 'Bag',
      openBagAria: (count: number) =>
        `Open bag, ${count} ${count === 1 ? 'item' : 'items'}`,
      mobileMenuDesc: 'Browse Marvelle categories and products with one hand.',
      emptyCategory: 'Products in this category will appear here shortly.',
    },
    search: {
      title: 'Search',
      placeholder: 'Search products',
      description: 'Search the Marvelle catalogue with instant product suggestions.',
      popularHeading: 'Popular searches',
      popularTerms: ['Serum', 'Lipstick', 'Hair mask', 'Night cream'],
      exploreHeading: 'Explore',
      quickLinks: [
        { label: 'Skincare', href: '/collection/skincare' },
        { label: 'Hair', href: '/collection/hair' },
        { label: 'Makeup', href: '/collection/makeup' },
        { label: 'Lips', href: '/collection/lips' },
        { label: 'New', href: '/collection/new' },
      ],
      searching: 'Searching…',
      resultsCount: (n: number) => `${n} ${n === 1 ? 'result' : 'results'}`,
      noResults: (q: string) =>
        `No results for “${q}”. Try one of these suggestions:`,
    },
    cart: {
      bagTitle: (count: number) => `Bag (${count})`,
      checkoutTitle: 'Checkout',
      confirmedTitle: 'Confirmed',
      description: 'Review items in your bag, update quantities, and proceed to checkout.',
      genericError: 'Something went wrong while updating your bag. Please try again.',
      unableToAdd: 'Unable to add this item. Please try again.',
      demoOrderLabel: 'Demo order',
      demoOrderHeading: 'Thank you. Your ritual is on the way.',
      demoOrderCopy:
        'This is a preview confirmation — no payment was processed and no order was placed.',
      emptyHeading: 'Your bag is empty',
      emptyCopy: (threshold: string) =>
        `Begin with a serum, a hair mask or a velvet lipstick. Orders over ${threshold} ship free.`,
      exploreCollection: 'Explore the collection',
      demoCheckoutTitle: 'Demo checkout',
      demoCheckoutCopy:
        'No payment is charged in preview mode. Connect your Shopify store and Checkout redirects to Shopify’s secure checkout with live shipping and taxes.',
      subtotal: 'Subtotal',
      estimatedShipping: 'Estimated shipping',
      free: 'Complimentary',
      total: 'Total',
      addForFreeShippingPrefix: 'Add',
      addForFreeShippingSuffix: 'for complimentary shipping.',
      freeShippingUnlocked: 'Complimentary shipping unlocked.',
      freeShippingProgressAria: 'Progress towards complimentary shipping',
      shippingTaxNote: 'Shipping and taxes calculated at checkout.',
      placingOrder: 'Placing order…',
      placeOrder: 'Place order',
      continueShopping: 'Continue shopping',
      quantityAria: (title: string) => `Quantity for ${title}`,
      decreaseQty: 'Decrease quantity',
      increaseQty: 'Increase quantity',
      remove: 'Remove',
    },
    product: {
      newBadge: 'New',
      soldOut: 'Sold out',
      adding: 'Adding…',
      quickAdd: 'Quick add',
      addToBag: 'Add to bag',
      addWithPrice: (price: string) => `Add — ${price}`,
      fromPrice: 'From ',
      quickAddAria: (title: string, soldOut: boolean) =>
        soldOut ? `${title} is sold out` : `Quick add ${title} to bag`,
      freeShippingAbove: (threshold: string) => `Complimentary shipping over ${threshold}`,
      details: 'Details',
      shipping: 'Shipping',
      returns: 'Returns',
      shippingCopy: (threshold: string) =>
        `Complimentary shipping on all orders over ${threshold}. Orders leave our Porto studio within 1–2 business days and arrive in 2–4 business days across Portugal and the EU. Every order includes two complimentary samples.`,
      returnsCopy:
        'If a formula is not right for you, request a return within 30 days of delivery provided the product is at least 50% full. Email care@marvelle.com and our team will arrange a prepaid return label.',
      quickSelectAria: (name: string) => `Quick select ${name}`,
      breadcrumbAria: 'Breadcrumb',
      home: 'Home',
      completeRitual: 'Complete the ritual',
      notFoundTitle: 'Product not found',
    },
    collection: {
      eyebrow: 'Collection',
      notFoundTitle: 'Collection not found',
      allTitle: 'Shop All',
      allDescription:
        'The complete Marvelle collection — skin, hair, lips and complexion, distilled to the essential.',
      productCount: (n: number) => `${n} ${n === 1 ? 'product' : 'products'}`,
      showingOf: (visible: number, total: number) => `Showing ${visible} of ${total}`,
      filterAndSort: 'Filter & Sort',
      filterDrawerDesc:
        'Filter products by category, shade and size, or change the display order.',
      sortBy: 'Sort by',
      sortPrefix: 'Sort:',
      sortLabels: {
        featured: 'Featured',
        'price-asc': 'Price: low to high',
        'price-desc': 'Price: high to low',
        'name-asc': 'Name: A–Z',
      },
      groups: {
        categories: 'Category',
        colors: 'Shade',
        sizes: 'Size',
      },
      removeFilterAria: (label: string) => `Remove filter ${label}`,
      clearAll: 'Clear all',
      clearAllFilters: 'Clear all filters',
      noMatches: 'No matches',
      noMatchesCopy:
        'No products match this combination of filters. Try removing a filter or clearing all.',
      showProducts: (n: number) => `Show ${n} ${n === 1 ? 'product' : 'products'}`,
    },
    newsletter: {
      eyebrow: 'Newsletter',
      emailLabel: 'Email address',
      emailPlaceholder: 'Email address',
      subscribeAria: 'Subscribe to the newsletter',
      error: 'Please enter a valid email address.',
      success: 'Thank you — welcome to the list.',
      idle: 'One letter a month. Unsubscribe anytime.',
    },
    footer: {
      tagline:
        'Minimal luxury for skin, hair and lips — formulated in small batches for the daily ritual.',
    },
    clientCare: {
      metaTitle: 'Client Care',
      metaDescription:
        'Marvelle Client Care — shipping, returns, contact details and answers to frequently asked questions about our formulas and orders.',
      eyebrow: 'Client Care',
      heading: 'Care, considered.',
      intro:
        'Everything you need to know about receiving, using and returning your Marvelle ritual — or reach a person directly at our Porto studio.',
      shippingHeading: 'Shipping & Returns',
      shippingP1:
        'Complimentary shipping on all orders over €120. Orders leave our Porto studio within 1–2 business days and arrive in 2–4 business days across Portugal and the EU, in recyclable packaging with two complimentary samples.',
      shippingP2Before:
        'If a formula is not right for you, request a return within 30 days of delivery provided the product is at least 50% full. Email',
      shippingP2After:
        'and our client care team will arrange a prepaid return label and issue a refund within 5 business days of receipt.',
      readRefundPolicy: 'Read the full Refund Policy',
      contactHeading: 'Contact',
      contactHours:
        'Our client care team replies Monday to Friday, 9:00–18:00 WEST, usually within one business day.',
      legalBeforePrivacy: 'How we collect and use your information is set out in our',
      privacyPolicy: 'Privacy Policy',
      legalBetween: ', and the terms that apply when you shop with us are set out in our',
      termsOfService: 'Terms of Service',
      faqHeading: 'Frequently asked questions',
      stillQuestionBefore: 'Still have a question? Read more about',
      clientAccountsLink: 'client accounts',
      faqs: [
        {
          question: 'Where are Marvelle formulas made?',
          answer:
            'Every formula is developed and filled in small batches in our Porto studio in Portugal, using European-sourced ingredients and recyclable glass vessels.',
        },
        {
          question: 'Are the products suitable for sensitive skin?',
          answer:
            'All formulas are dermatologically tested and fragrance-free, with the exception of our lip products which carry a subtle natural vanilla note. If unsure, patch test on the inner forearm for 48 hours.',
        },
        {
          question: 'Can I amend my order after placing it?',
          answer:
            'Orders can be amended within 2 hours of confirmation. Email care@marvelle.com with your order number and we will do our best to assist.',
        },
        {
          question: 'Do you ship outside the European Union?',
          answer:
            'We currently ship across the European Union and the United Kingdom. Duties are included for EU destinations; UK orders ship DDP with no extra fees on delivery.',
        },
      ],
    },
    account: {
      metaTitle: 'Client Account',
      metaDescription:
        'Sign in to your Marvelle client account for order support, invoices and returns.',
      eyebrow: 'Client Services',
      heading: 'Client Account',
      intro:
        'Manage your Marvelle profile or reach our client care team for orders, invoices, address updates and returns directly from our Porto studio.',
      memberAccess: 'Member Access',
      signedOutCopy:
        'Sign in or create a Marvelle account to manage your profile and access client services.',
      signIn: 'Sign in',
      createAccount: 'Create account',
      signedIn: 'Signed in',
      defaultMemberName: 'Marvelle Client',
      loading: 'Loading account…',
      speakToPerson: 'Speak with a person',
      hours: 'Monday to Friday, 9:00–18:00 WEST — replies within one business day.',
      shippingReturns: 'Shipping & Returns',
      exploreCollection: 'Explore the collection',
    },
    legal: {
      lastUpdatedPrefix: 'Last updated:',
      onThisPage: 'On this page',
      clientCare: 'Client Care',
      seeAlso: 'See also',
      refundPolicy: 'Refund Policy',
      privacyPolicy: 'Privacy Policy',
      termsOfService: 'Terms of Service',
    },
    notFound: {
      heading: 'This page has moved or no longer exists.',
      copy: 'Explore the collection to find your next ritual, or return to the Marvelle homepage.',
      exploreCollection: 'Explore the collection',
      home: 'Home',
    },
  },
} as const

export type Dictionary = (typeof dictionaries)[Locale]

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale]
}
