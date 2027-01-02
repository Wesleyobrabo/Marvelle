import { DEFAULT_LOCALE, type Locale } from '@/lib/i18n/config'

export type PolicyItem = {
  label?: string
  text: string
}

export type PolicyBlock =
  { type: 'paragraph'; text: string } | { type: 'list'; items: PolicyItem[] }

export type PolicySection = {
  id: string
  heading: string
  blocks: PolicyBlock[]
}

export type PolicyDocument = {
  eyebrow: string
  title: string
  summary: string
  updated: string
  updatedIso: string
  sections: PolicySection[]
  contactTitle: string
  contactNote: string
}

export const LAST_UPDATED_ISO = '2026-04-01'

export const LEGAL_ENTITY = {
  name: process.env.NEXT_PUBLIC_COMPANY_NAME?.trim() || 'Marvelle',
  nif: process.env.NEXT_PUBLIC_COMPANY_NIF?.trim() || null,
  address: 'Rua José Gomes Ferreira 18, 2720-225 Reboleira, Portugal',
  email: 'apoio@marvelle.pt',
  cnpdUrl: 'https://www.cnpd.pt',
  cicapUrl: 'https://www.cicap.pt',
  livroReclamacoesUrl: 'https://www.livroreclamacoes.pt',
  consumidorUrl: 'https://www.consumidor.gov.pt',
} as const

function formatLastUpdated(locale: Locale): string {
  return locale === 'en' ? '1 April 2026' : '1 de abril de 2026'
}

function getEntityIdentityLine(locale: Locale): string {
  const { name, nif, address } = LEGAL_ENTITY
  if (locale === 'en') {
    const nifPart = nif ? ` (Portuguese Tax ID / NIF ${nif})` : ''
    return `${name}${nifPart}, based at ${address}`
  }
  const nifPart = nif ? `, titular do NIF ${nif},` : ''
  return `${name}${nifPart} com sede em ${address}`
}

export function getRefundPolicy(locale: Locale = DEFAULT_LOCALE): PolicyDocument {
  const updated = formatLastUpdated(locale)
  const entity = getEntityIdentityLine(locale)

  if (locale === 'en') {
    return {
      eyebrow: 'Legal · Orders',
      title: 'Refund Policy',
      summary:
        '30-day voluntary returns, 14-day statutory EU right of withdrawal (Decree-Law 24/2014), and transparent refunds.',
      updated,
      updatedIso: LAST_UPDATED_ISO,
      sections: [
        {
          id: 'statutory-withdrawal',
          heading: '14-day statutory right of withdrawal (DL 24/2014)',
          blocks: [
            {
              type: 'paragraph',
              text: 'Under Portuguese Decree-Law No. 24/2014 of 14 February (transposing EU Directive 2011/83/EU on distance contracts), consumers residing in Portugal and the European Union have the right to withdraw from a purchase within 14 calendar days from the day of delivery, without needing to state a reason.',
            },
            {
              type: 'paragraph',
              text: 'To exercise your statutory right of withdrawal, notify us before the 14-day period expires by emailing apoio@marvelle.pt with your order number and an unequivocal statement of withdrawal. For hygiene and health protection reasons (Article 17(1)(e) of Decree-Law 24/2014), sealed cosmetic products that have been unsealed after delivery may fall outside the statutory withdrawal right, without prejudice to our voluntary 30-day satisfaction policy below.',
            },
          ],
        },
        {
          id: 'returns',
          heading: '30-day voluntary satisfaction returns',
          blocks: [
            {
              type: 'paragraph',
              text: 'In addition to your statutory rights, if a Marvelle formula is not right for you, you may request a voluntary return within 30 days of delivery, provided the product is at least 50% full.',
            },
            {
              type: 'paragraph',
              text: 'This commercial guarantee applies to every purchase made through our online store and never limits or replaces the mandatory consumer rights granted by Portuguese or EU law.',
            },
          ],
        },
        {
          id: 'starting-a-return',
          heading: 'Starting a return',
          blocks: [
            {
              type: 'list',
              items: [
                {
                  text: 'Email apoio@marvelle.pt with your order number and the item(s) you wish to return.',
                },
                {
                  text: 'Once approved, our client care team sends you a prepaid return label and packing instructions.',
                },
                {
                  text: 'Pack the items securely, including the original packaging where possible. Returned goods should be sent to Marvelle, Rua José Gomes Ferreira 18, 2720-225 Reboleira, Portugal, within 14 days of notifying us.',
                },
              ],
            },
          ],
        },
        {
          id: 'refunds',
          heading: 'Refunds',
          blocks: [
            {
              type: 'paragraph',
              text: 'Once your return arrives at our Porto studio (or upon receipt of valid proof of return for statutory 14-day withdrawals), we inspect the items and confirm your refund by email.',
            },
            {
              type: 'list',
              items: [
                {
                  text: 'Approved refunds are issued to your original payment method within 5 business days of receipt — and always within the statutory 14-day maximum under Decree-Law 24/2014.',
                },
                {
                  text: 'Your bank or card issuer may take a further 5–10 business days to post the funds to your statement.',
                },
                {
                  text: 'For statutory 14-day withdrawals, standard initial delivery charges are refunded as required by law. When you use our prepaid return label, there is no return shipping cost to you.',
                },
              ],
            },
          ],
        },
        {
          id: 'damaged-or-incorrect-orders',
          heading: 'Damaged, defective or incorrect orders',
          blocks: [
            {
              type: 'paragraph',
              text: 'If your order arrives damaged, defective, or contains an incorrect item, email apoio@marvelle.pt with your order number and photographs of the item and packaging (ideally within 48 hours of delivery so we can resolve it promptly). We will arrange a replacement or a full refund, including all shipping charges, at no cost to you.',
            },
            {
              type: 'paragraph',
              text: 'All products also benefit from the statutory guarantee of conformity under Portuguese Decree-Law No. 84/2021 of 18 October.',
            },
          ],
        },
        {
          id: 'exchanges',
          heading: 'Exchanges',
          blocks: [
            {
              type: 'paragraph',
              text: 'We do not process direct exchanges, as we cannot reserve stock for replacements. If you would like a different formula or shade, please return the original item for a refund and place a new order.',
            },
          ],
        },
        {
          id: 'items-that-cannot-be-returned',
          heading: 'Items excluded from voluntary returns',
          blocks: [
            {
              type: 'list',
              items: [
                { text: 'Gift cards.' },
                { text: 'Products that are more than 50% used, unless faulty or non-conforming.' },
                {
                  text: 'Products explicitly marked as final sale, without prejudice to statutory rights.',
                },
                {
                  text: 'Items returned without prior return authorisation (except statutory 14-day withdrawals duly notified).',
                },
              ],
            },
          ],
        },
        {
          id: 'disputes-and-complaints',
          heading: 'Consumer dispute resolution (RAL) & Electronic Complaints Book',
          blocks: [
            {
              type: 'paragraph',
              text: `This policy is issued by ${entity}. Under Portuguese Law No. 144/2015, in the event of a consumer dispute you may resort to an Alternative Dispute Resolution (RAL) entity, namely CICAP — Centro de Informação de Consumo e Arbitragem do Porto (Rua Damião de Góis, 31, Loja 6, 4050-225 Porto; https://www.cicap.pt). Further information is available at Portal do Consumidor (https://www.consumidor.gov.pt).`,
            },
            {
              type: 'paragraph',
              text: 'You also have access to the Portuguese Electronic Complaints Book (Livro de Reclamações Eletrónico) at https://www.livroreclamacoes.pt.',
            },
          ],
        },
      ],
      contactTitle: 'Questions about a return?',
      contactNote:
        'Our client care team replies Monday to Friday, 9:00–18:00 WEST, usually within one business day.',
    }
  }

  return {
    eyebrow: 'Legal · Encomendas',
    title: 'Política de Reembolso',
    summary:
      'Devoluções voluntárias em 30 dias, direito legal de livre resolução em 14 dias (DL 24/2014) e reembolsos transparentes.',
    updated,
    updatedIso: LAST_UPDATED_ISO,
    sections: [
      {
        id: 'statutory-withdrawal',
        heading: 'Direito legal de livre resolução em 14 dias (DL 24/2014)',
        blocks: [
          {
            type: 'paragraph',
            text: 'Nos termos do Decreto-Lei n.º 24/2014, de 14 de fevereiro (contratos celebrados à distância), o consumidor residente em Portugal e na União Europeia dispõe de um prazo de 14 dias de calendário a contar da data de receção da encomenda para resolver livremente o contrato, sem necessidade de indicar motivo.',
          },
          {
            type: 'paragraph',
            text: 'Para exercer o direito de livre resolução, comunique-nos a sua decisão antes do termo do prazo de 14 dias através do e-mail apoio@marvelle.pt, indicando o número da encomenda. Por motivos de proteção da saúde e de higiene (artigo 17.º, n.º 1, alínea e) do DL 24/2014), os produtos cosméticos selados cuja selagem tenha sido violada após a entrega podem ficar excluídos do direito legal de livre resolução — sem prejuízo da nossa garantia comercial voluntária de 30 dias abaixo descrita.',
          },
        ],
      },
      {
        id: 'returns',
        heading: 'Devoluções voluntárias em 30 dias',
        blocks: [
          {
            type: 'paragraph',
            text: 'Para além dos direitos legais, se uma fórmula Marvelle não for a ideal para si, pode solicitar uma devolução voluntária no prazo de 30 dias após a entrega, desde que o produto mantenha, pelo menos, 50% do conteúdo original.',
          },
          {
            type: 'paragraph',
            text: 'Esta garantia comercial aplica-se a todas as compras realizadas na nossa loja online e não limita nem substitui quaisquer direitos imperativos conferidos ao consumidor pela legislação portuguesa ou da União Europeia.',
          },
        ],
      },
      {
        id: 'starting-a-return',
        heading: 'Como iniciar uma devolução',
        blocks: [
          {
            type: 'list',
            items: [
              {
                text: 'Envie um e-mail para apoio@marvelle.pt com o número da encomenda e o(s) artigo(s) que pretende devolver.',
              },
              {
                text: 'Após validação, a nossa equipa de apoio ao cliente envia-lhe uma etiqueta de devolução pré-paga e instruções de acondicionamento.',
              },
              {
                text: 'Acondicione os artigos de forma segura, preferencialmente na embalagem original, e envie-os para Marvelle, Rua José Gomes Ferreira 18, 2720-225 Reboleira, Portugal, no prazo máximo de 14 dias após a comunicação de devolução.',
              },
            ],
          },
        ],
      },
      {
        id: 'refunds',
        heading: 'Reembolsos',
        blocks: [
          {
            type: 'paragraph',
            text: 'Assim que a devolução chega ao nosso estúdio no Porto (ou mediante apresentação de comprovativo de envio no exercício da livre resolução de 14 dias), verificamos os artigos e confirmamos o reembolso por e-mail.',
          },
          {
            type: 'list',
            items: [
              {
                text: 'Os reembolsos aprovados são emitidos para o método de pagamento original no prazo de 5 dias úteis após receção — e sempre dentro do limite legal de 14 dias previsto no Decreto-Lei n.º 24/2014.',
              },
              {
                text: 'A sua entidade bancária ou emissora do cartão poderá demorar mais 5 a 10 dias úteis a refletir o montante na conta.',
              },
              {
                text: 'No exercício do direito legal de livre resolução (14 dias), são igualmente reembolsados os portes de envio padrão iniciais. Ao utilizar a nossa etiqueta pré-paga, não suporta custos de devolução.',
              },
            ],
          },
        ],
      },
      {
        id: 'damaged-or-incorrect-orders',
        heading: 'Encomendas danificadas, defeituosas ou incorretas',
        blocks: [
          {
            type: 'paragraph',
            text: 'Se a sua encomenda chegar danificada, com defeito ou com um artigo incorreto, envie um e-mail para apoio@marvelle.pt com o número da encomenda e fotografias do produto e da embalagem (idealmente no prazo de 48 horas após a entrega para agilizar a resolução). Procederemos à substituição ou ao reembolso integral, incluindo custos de envio, sem encargos para si.',
          },
          {
            type: 'paragraph',
            text: 'Todos os produtos beneficiam igualmente da garantia legal de conformidade prevista no Decreto-Lei n.º 84/2021, de 18 de outubro.',
          },
        ],
      },
      {
        id: 'exchanges',
        heading: 'Trocas',
        blocks: [
          {
            type: 'paragraph',
            text: 'Não efetuamos trocas diretas, uma vez que não conseguimos reservar stock para substituições. Caso deseje outra fórmula ou tonalidade, devolva o artigo original para reembolso e efetue uma nova encomenda.',
          },
        ],
      },
      {
        id: 'items-that-cannot-be-returned',
        heading: 'Artigos excluídos da devolução voluntária',
        blocks: [
          {
            type: 'list',
            items: [
              { text: 'Cartões-presente (gift cards).' },
              {
                text: 'Produtos com mais de 50% de utilização, salvo em caso de defeito ou falta de conformidade.',
              },
              {
                text: 'Produtos assinalados como venda final, sem prejuízo dos direitos legais imperativos.',
              },
              {
                text: 'Artigos devolvidos sem autorização prévia (exceto livre resolução legal em 14 dias devidamente comunicada).',
              },
            ],
          },
        ],
      },
      {
        id: 'disputes-and-complaints',
        heading: 'Resolução Alternativa de Litígios (RAL) e Livro de Reclamações',
        blocks: [
          {
            type: 'paragraph',
            text: `A presente política é emitida por ${entity}. Nos termos da Lei n.º 144/2015, em caso de litígio de consumo pode recorrer a uma entidade de Resolução Alternativa de Litígios de Consumo (RAL), designadamente o CICAP — Centro de Informação de Consumo e Arbitragem do Porto (Rua Damião de Góis, 31, Loja 6, 4050-225 Porto; https://www.cicap.pt). Mais informações em Portal do Consumidor (https://www.consumidor.gov.pt).`,
          },
          {
            type: 'paragraph',
            text: 'Pode igualmente apresentar reclamação através do Livro de Reclamações Eletrónico em https://www.livroreclamacoes.pt.',
          },
        ],
      },
    ],
    contactTitle: 'Dúvidas sobre uma devolução?',
    contactNote:
      'A nossa equipa de apoio ao cliente responde de segunda a sexta-feira, das 9h00 às 18h00 (WEST), normalmente no prazo de um dia útil.',
  }
}

export function getPrivacyPolicy(locale: Locale = DEFAULT_LOCALE): PolicyDocument {
  const updated = formatLastUpdated(locale)
  const entity = getEntityIdentityLine(locale)

  if (locale === 'en') {
    return {
      eyebrow: 'Legal · GDPR',
      title: 'Privacy Policy',
      summary:
        'What personal data Marvelle collects, our legal bases under the GDPR, the 8 sub-processors we work with, and your rights.',
      updated,
      updatedIso: LAST_UPDATED_ISO,
      sections: [
        {
          id: 'who-we-are',
          heading: 'Data controller & corporate identification',
          blocks: [
            {
              type: 'paragraph',
              text: `For the purposes of the General Data Protection Regulation (Regulation (EU) 2016/679 — GDPR) and Portuguese Law No. 58/2019, the data controller is ${entity}.`,
            },
            {
              type: 'paragraph',
              text: 'For any privacy enquiry or to exercise your data protection rights, contact us at apoio@marvelle.pt.',
            },
          ],
        },
        {
          id: 'information-we-collect',
          heading: 'Personal data we collect',
          blocks: [
            {
              type: 'paragraph',
              text: 'Depending on how you interact with our store, we may collect the following categories of personal data:',
            },
            {
              type: 'list',
              items: [
                {
                  label: 'Order & billing details',
                  text: 'full name, email address, shipping and billing addresses, phone number, optional tax identification number (NIF), and items purchased or returned.',
                },
                {
                  label: 'Payment data',
                  text: 'processed directly by Shopify Payments and authorised payment providers. Marvelle never stores full card numbers or bank credentials.',
                },
                {
                  label: 'Client account data',
                  text: 'name, email address, authentication identifiers and preferences when you create an account via Clerk.',
                },
                {
                  label: 'Reviews & communications',
                  text: 'messages sent to client care and verified product reviews you choose to publish.',
                },
                {
                  label: 'Newsletter & marketing',
                  text: 'your email address and subscription preferences when you opt in to Letters from the laboratory.',
                },
                {
                  label: 'Technical & usage data',
                  text: 'IP address, browser and device type, language preference, consent choice, and (only with your consent) aggregated analytics metrics.',
                },
              ],
            },
          ],
        },
        {
          id: 'how-we-use-your-information',
          heading: 'Purposes and legal bases (Article 6 GDPR)',
          blocks: [
            {
              type: 'list',
              items: [
                {
                  label: 'Performance of a contract (Art. 6(1)(b))',
                  text: 'processing orders, payments, shipping, returns, refunds, and managing your client account.',
                },
                {
                  label: 'Legal obligations (Art. 6(1)(c))',
                  text: 'invoicing, tax and accounting retention required by Portuguese law, and handling consumer complaints.',
                },
                {
                  label: 'Legitimate interests (Art. 6(1)(f))',
                  text: 'fraud prevention, store security, responding to client care enquiries, and ensuring core site reliability.',
                },
                {
                  label: 'Consent (Art. 6(1)(a))',
                  text: 'sending marketing newsletters (Klaviyo) and activating non-essential analytics or marketing cookies. You may withdraw consent at any time without affecting prior lawful processing.',
                },
              ],
            },
          ],
        },
        {
          id: 'sharing-your-information',
          heading: 'Sub-processors and service providers',
          blocks: [
            {
              type: 'paragraph',
              text: 'We never sell your personal data. We share it only with vetted sub-processors bound by Data Processing Agreements (DPAs) under Article 28 GDPR:',
            },
            {
              type: 'list',
              items: [
                {
                  label: 'Shopify',
                  text: 'e-commerce platform, catalogue, cart, secure checkout, payment orchestration, and fraud prevention.',
                },
                {
                  label: 'Clerk',
                  text: 'client authentication, session management, and account security.',
                },
                {
                  label: 'Sanity',
                  text: 'headless content management system (CMS) for editorial pages, store settings, and legal copy.',
                },
                {
                  label: 'Vercel',
                  text: 'web hosting, global edge network (CDN), and privacy-friendly performance analytics (enabled only with your analytics consent).',
                },
                {
                  label: 'Judge.me',
                  text: 'collection, verification, moderation, and display of customer product reviews.',
                },
                {
                  label: 'Resend',
                  text: 'delivery of transactional emails and client care notifications.',
                },
                {
                  label: 'Klaviyo',
                  text: 'newsletter subscriptions and marketing email campaigns (processed strictly upon your explicit opt-in).',
                },
                {
                  label: 'Sentry (Functional Software, Inc.)',
                  text: 'technical error monitoring and application reliability diagnostics (configured without personally identifiable information by default; performance tracing enabled only with your analytics consent).',
                },
              ],
            },
            {
              type: 'paragraph',
              text: 'Where required, we also share necessary delivery data with postal and courier partners, and disclose information to tax or judicial authorities when strictly required by law.',
            },
          ],
        },
        {
          id: 'international-transfers',
          heading: 'International data transfers',
          blocks: [
            {
              type: 'paragraph',
              text: 'Some of the sub-processors listed above operate or store data outside the European Economic Area (EEA), including in the United States and Canada. All international transfers are safeguarded through adequacy decisions (such as the EU–US Data Privacy Framework or Canada PIPEDA adequacy) and/or the European Commission’s Standard Contractual Clauses (SCCs) alongside supplementary technical measures.',
            },
          ],
        },
        {
          id: 'how-long-we-keep-information',
          heading: 'Data retention periods',
          blocks: [
            {
              type: 'list',
              items: [
                {
                  label: 'Orders, invoices and tax records',
                  text: 'retained for 10 years in accordance with Portuguese tax and commercial accounting law.',
                },
                {
                  label: 'Client account data',
                  text: 'retained while your account remains active, or until you request deletion.',
                },
                {
                  label: 'Newsletter & marketing',
                  text: 'retained until you unsubscribe or withdraw consent.',
                },
                {
                  label: 'Client care correspondence',
                  text: 'retained for up to 3 years after the resolution of your request, unless a longer statutory limitation period applies.',
                },
              ],
            },
          ],
        },
        {
          id: 'cookies',
          heading: 'Cookies & consent management',
          blocks: [
            {
              type: 'paragraph',
              text: 'We use strictly necessary cookies to preserve your shopping bag, language preference (marvelle_locale), authentication session, and cookie consent choice (marvelle_consent, stored for 180 days).',
            },
            {
              type: 'paragraph',
              text: 'Analytics and marketing cookies are disabled by default and are only activated if you give explicit consent via our cookie banner. You can review or change your preferences at any time using the “Cookie preferences” link in the footer.',
            },
          ],
        },
        {
          id: 'your-rights',
          heading: 'Your GDPR rights & supervisory authority (CNPD)',
          blocks: [
            {
              type: 'paragraph',
              text: 'Under the GDPR, you have the right to access your personal data, rectify inaccurate data, request erasure (“right to be forgotten”), restrict or object to processing, receive your data in a portable format, and withdraw consent at any time.',
            },
            {
              type: 'paragraph',
              text: 'To exercise any of these rights, email apoio@marvelle.pt. We respond within one business day and fulfil formal requests within the statutory 30-day period.',
            },
            {
              type: 'paragraph',
              text: 'You also have the right to lodge a complaint with the Portuguese supervisory authority — Comissão Nacional de Proteção de Dados (CNPD), Av. D. Carlos I, 134, 1.º, 1200-651 Lisboa, Portugal (https://www.cnpd.pt) — or with the supervisory authority of your EU Member State of residence.',
            },
          ],
        },
        {
          id: 'changes-to-this-policy',
          heading: 'Changes to this policy',
          blocks: [
            {
              type: 'paragraph',
              text: 'We may update this Privacy Policy to reflect legal, technical, or operational changes. When we do, we update the date at the top of this page and, for material changes, notify you by email or via a notice on the store.',
            },
          ],
        },
      ],
      contactTitle: 'Questions about your data?',
      contactNote:
        'To exercise your GDPR rights or ask a question about your personal data, email us. We reply within one business day, and within 30 days for formal requests.',
    }
  }

  return {
    eyebrow: 'Legal · RGPD',
    title: 'Política de Privacidade',
    summary:
      'Que dados pessoais recolhe a Marvelle, quais os fundamentos jurídicos ao abrigo do RGPD, os 8 subcontratantes utilizados e os seus direitos.',
    updated,
    updatedIso: LAST_UPDATED_ISO,
    sections: [
      {
        id: 'who-we-are',
        heading: 'Responsável pelo tratamento e identificação societária',
        blocks: [
          {
            type: 'paragraph',
            text: `Para efeitos do Regulamento Geral sobre a Proteção de Dados (Regulamento (UE) 2016/679 — RGPD) e da Lei n.º 58/2019, de 8 de agosto, o responsável pelo tratamento dos dados pessoais é ${entity}.`,
          },
          {
            type: 'paragraph',
            text: 'Para qualquer questão relacionada com privacidade ou para exercer os seus direitos de titular de dados, contacte-nos através de apoio@marvelle.pt.',
          },
        ],
      },
      {
        id: 'information-we-collect',
        heading: 'Dados pessoais que recolhemos',
        blocks: [
          {
            type: 'paragraph',
            text: 'Consoante a forma como interage com a nossa loja, podemos recolher as seguintes categorias de dados pessoais:',
          },
          {
            type: 'list',
            items: [
              {
                label: 'Dados de encomenda e faturação',
                text: 'nome completo, endereço de e-mail, moradas de envio e faturação, número de telefone, número de identificação fiscal (NIF, quando fornecido) e artigos comprados ou devolvidos.',
              },
              {
                label: 'Dados de pagamento',
                text: 'os pagamentos são processados diretamente pela Shopify e respetivos prestadores autorizados. A Marvelle nunca armazena dados completos de cartões bancários.',
              },
              {
                label: 'Dados da conta de cliente',
                text: 'nome, endereço de e-mail, identificadores de autenticação e preferências quando cria uma conta através do Clerk.',
              },
              {
                label: 'Avaliações e comunicações',
                text: 'mensagens enviadas ao apoio ao cliente e avaliações de produtos que escolha publicar.',
              },
              {
                label: 'Newsletter e marketing',
                text: 'o seu endereço de e-mail e preferências de subscrição quando subscreve as nossas comunicações.',
              },
              {
                label: 'Dados técnicos e de utilização',
                text: 'endereço IP, tipo de navegador e dispositivo, preferência de idioma, registo de consentimento de cookies e (apenas com o seu consentimento) métricas agregadas de utilização.',
              },
            ],
          },
        ],
      },
      {
        id: 'how-we-use-your-information',
        heading: 'Finalidades e fundamentos de licitude (Artigo 6.º do RGPD)',
        blocks: [
          {
            type: 'list',
            items: [
              {
                label: 'Execução de contrato (Art. 6.º, n.º 1, al. b))',
                text: 'processamento de encomendas, pagamentos, entregas, devoluções, reembolsos e gestão da sua conta de cliente.',
              },
              {
                label: 'Cumprimento de obrigações legais (Art. 6.º, n.º 1, al. c))',
                text: 'emissão de faturação, arquivo fiscal e contabilístico obrigatório em Portugal e resposta a reclamações de consumo.',
              },
              {
                label: 'Interesses legítimos (Art. 6.º, n.º 1, al. f))',
                text: 'prevenção de fraude, segurança da plataforma, resposta a pedidos de apoio ao cliente e garantia de estabilidade técnica da loja.',
              },
              {
                label: 'Consentimento (Art. 6.º, n.º 1, al. a))',
                text: 'envio de newsletters (Klaviyo) e ativação de cookies não essenciais de análise ou marketing. Pode retirar o consentimento a qualquer momento, sem comprometer a licitude do tratamento anterior.',
              },
            ],
          },
        ],
      },
      {
        id: 'sharing-your-information',
        heading: 'Subcontratantes e prestadores de serviços',
        blocks: [
          {
            type: 'paragraph',
            text: 'Nunca vendemos os seus dados pessoais. Partilhamos dados apenas com subcontratantes selecionados, vinculados por Acordos de Tratamento de Dados (DPA) nos termos do artigo 28.º do RGPD:',
          },
          {
            type: 'list',
            items: [
              {
                label: 'Shopify',
                text: 'plataforma de comércio eletrónico, gestão de catálogo, saco de compras, checkout seguro, processamento de pagamentos e prevenção de fraude.',
              },
              {
                label: 'Clerk',
                text: 'gestão de autenticação, contas de cliente e sessões seguras.',
              },
              {
                label: 'Sanity',
                text: 'sistema de gestão de conteúdos (CMS) editoriais, configurações da loja e páginas informativas.',
              },
              {
                label: 'Vercel',
                text: 'alojamento web (hosting), rede global de distribuição (CDN) e analítica de desempenho (ativada apenas com consentimento de análise).',
              },
              {
                label: 'Judge.me',
                text: 'recolha, verificação, moderação e apresentação de avaliações de clientes sobre os produtos.',
              },
              {
                label: 'Resend',
                text: 'envio de e-mails transacionais e notificações de apoio ao cliente.',
              },
              {
                label: 'Klaviyo',
                text: 'gestão de subscrições de newsletter e campanhas de comunicação (apenas mediante consentimento explícito).',
              },
              {
                label: 'Sentry (Functional Software, Inc.)',
                text: 'monitorização de erros técnicos e diagnóstico de estabilidade da plataforma (configurado sem recolha de dados pessoais identificáveis por defeito; rastreio de desempenho ativado apenas com consentimento de análise).',
              },
            ],
          },
          {
            type: 'paragraph',
            text: 'Sempre que necessário para a entrega da sua encomenda, partilhamos os dados estritamente indispensáveis com transportadoras e parceiros logísticos, bem como com autoridades fiscais ou judiciais quando exigido por lei.',
          },
        ],
      },
      {
        id: 'international-transfers',
        heading: 'Transferências internacionais de dados',
        blocks: [
          {
            type: 'paragraph',
            text: 'Alguns dos subcontratantes acima identificados podem tratar dados fora do Espaço Económico Europeu (EEE), nomeadamente nos Estados Unidos e no Canadá. Todas as transferências internacionais são realizadas ao abrigo de decisões de adequação da Comissão Europeia (incluindo o Quadro de Privacidade de Dados UE–EUA e a adequação do Canadá) e/ou de Cláusulas Contratuais-Tipo (SCC) complementadas por medidas técnicas adequadas.',
          },
        ],
      },
      {
        id: 'how-long-we-keep-information',
        heading: 'Prazos de conservação dos dados',
        blocks: [
          {
            type: 'list',
            items: [
              {
                label: 'Encomendas, faturas e registos fiscais',
                text: 'conservados durante 10 anos, em cumprimento da legislação fiscal e contabilística portuguesa.',
              },
              {
                label: 'Dados de conta de cliente',
                text: 'conservados enquanto a conta permanecer ativa ou até ao pedido de eliminação.',
              },
              {
                label: 'Newsletter e marketing',
                text: 'conservados até que cancele a subscrição ou retire o consentimento.',
              },
              {
                label: 'Comunicações de apoio ao cliente',
                text: 'conservadas até 3 anos após a resolução do pedido, salvo prazo legal de prescrição superior.',
              },
            ],
          },
        ],
      },
      {
        id: 'cookies',
        heading: 'Cookies e gestão de consentimento',
        blocks: [
          {
            type: 'paragraph',
            text: 'Utilizamos cookies estritamente necessários para manter o saco de compras, a preferência de idioma (marvelle_locale), a sessão autenticada e o registo das suas preferências de cookies (marvelle_consent, válido por 180 dias).',
          },
          {
            type: 'paragraph',
            text: 'Os cookies de análise e marketing encontram-se desativados por predefinição e só são ativados mediante o seu consentimento explícito no banner de cookies. Pode rever ou alterar as suas escolhas em qualquer momento através da ligação «Preferências de cookies» no rodapé do site.',
          },
        ],
      },
      {
        id: 'your-rights',
        heading: 'Os seus direitos (RGPD) e autoridade de controlo (CNPD)',
        blocks: [
          {
            type: 'paragraph',
            text: 'Nos termos do RGPD, tem direito de acesso aos seus dados pessoais, direito de retificação, direito ao apagamento («direito a ser esquecido»), direito à limitação do tratamento, direito de oposição, direito à portabilidade dos dados e direito de retirar o consentimento em qualquer momento.',
          },
          {
            type: 'paragraph',
            text: 'Para exercer qualquer um destes direitos, envie um e-mail para apoio@marvelle.pt. Respondemos habitualmente no prazo de um dia útil e damos resposta formal no prazo legal máximo de 30 dias.',
          },
          {
            type: 'paragraph',
            text: 'Tem ainda o direito de apresentar reclamação junto da autoridade de controlo nacional — Comissão Nacional de Proteção de Dados (CNPD), Av. D. Carlos I, 134, 1.º, 1200-651 Lisboa (https://www.cnpd.pt) — ou junto da autoridade de proteção de dados do seu Estado-Membro de residência.',
          },
        ],
      },
      {
        id: 'changes-to-this-policy',
        heading: 'Alterações a esta política',
        blocks: [
          {
            type: 'paragraph',
            text: 'Podemos atualizar esta Política de Privacidade periodicamente para refletir alterações legais, técnicas ou operacionais. Sempre que o fizermos, atualizaremos a data no topo desta página e, em caso de alterações relevantes, informá-lo-emos por e-mail ou mediante aviso visível na loja.',
          },
        ],
      },
    ],
    contactTitle: 'Dúvidas sobre os seus dados?',
    contactNote:
      'Para exercer os seus direitos ao abrigo do RGPD ou colocar questões sobre privacidade, envie-nos um e-mail. Respondemos no prazo de um dia útil e, para pedidos formais, no prazo legal de 30 dias.',
  }
}

export function getTermsOfService(locale: Locale = DEFAULT_LOCALE): PolicyDocument {
  const updated = formatLastUpdated(locale)
  const entity = getEntityIdentityLine(locale)

  if (locale === 'en') {
    return {
      eyebrow: 'Legal · Terms',
      title: 'Terms of Service',
      summary:
        'The terms and conditions governing the use of the Marvelle online store and purchases made in Portugal, the EU, and the UK.',
      updated,
      updatedIso: LAST_UPDATED_ISO,
      sections: [
        {
          id: 'about-these-terms',
          heading: 'About these terms & seller identification',
          blocks: [
            {
              type: 'paragraph',
              text: `These terms govern your access to and use of the Marvelle online store and any purchase of products placed through it. The store is operated by ${entity}.`,
            },
            {
              type: 'paragraph',
              text: 'By browsing our store or placing an order, you agree to these terms. Where mandatory consumer protection laws in Portugal or your country of residence grant you stronger rights, those mandatory rights always prevail.',
            },
          ],
        },
        {
          id: 'using-our-store',
          heading: 'Using our store',
          blocks: [
            {
              type: 'paragraph',
              text: 'You may browse and use our store for personal, non-commercial purposes. To place an order you must be at least 18 years old (or act with parental/guardian consent) and provide accurate contact, billing, and delivery details.',
            },
            {
              type: 'paragraph',
              text: 'You must not misuse the store — including placing fraudulent orders, attempting to disrupt site availability, or reproducing content without our prior written permission.',
            },
          ],
        },
        {
          id: 'orders-and-acceptance',
          heading: 'Orders and contract formation',
          blocks: [
            {
              type: 'paragraph',
              text: 'Submitting an order constitutes an offer to purchase. After checkout, you receive an automatic order confirmation email. The sales contract is concluded when we dispatch your items. Until dispatch, we may decline or cancel an order if an item is out of stock, a pricing error occurred, or fraud is suspected; any payment already collected will be refunded in full.',
            },
            {
              type: 'paragraph',
              text: 'Product photographs are styled editorial images. Shades may vary slightly depending on screen calibration, and small-batch packaging details may evolve over time.',
            },
          ],
        },
        {
          id: 'prices-and-payment',
          heading: 'Prices, EUR currency, VAT and payment',
          blocks: [
            {
              type: 'paragraph',
              text: 'Prices are displayed in Euros (€) and include VAT at the applicable legal rate. Deliveries within the European Union include all duties; UK deliveries are shipped Delivered Duty Paid (DDP) so no customs charges are due on arrival.',
            },
            {
              type: 'list',
              items: [
                {
                  text: 'Payments are securely processed at checkout via Shopify and authorised payment providers. We do not store full payment card data.',
                },
                {
                  text: 'If your card is denominated in a currency other than EUR, your bank may apply its own exchange rate or foreign transaction fee.',
                },
                {
                  text: 'We may update prices and promotions at any time, but the price applicable to your order is always the one displayed at checkout confirmation.',
                },
              ],
            },
          ],
        },
        {
          id: 'shipping-and-delivery',
          heading: 'Shipping and delivery',
          blocks: [
            {
              type: 'paragraph',
              text: 'Orders leave our Porto studio within 1–2 business days and typically arrive within 2–4 business days in Portugal and across the EU. If delivery is delayed beyond the agreed period or the statutory 30-day maximum, you may cancel the affected order for a full refund.',
            },
            {
              type: 'paragraph',
              text: 'Risk of loss or damage passes to you upon physical delivery to you or to a third party designated by you.',
            },
          ],
        },
        {
          id: 'returns-and-refunds',
          heading: 'Right of withdrawal (DL 24/2014) & returns',
          blocks: [
            {
              type: 'paragraph',
              text: 'Under Portuguese Decree-Law No. 24/2014, consumers have a 14-day statutory right of withdrawal from delivery. In addition, Marvelle offers a voluntary 30-day return policy (for products at least 50% full). Full details are set out in our Refund Policy, which forms an integral part of these terms.',
            },
            {
              type: 'paragraph',
              text: 'Products are covered by the statutory guarantee of conformity under Portuguese Decree-Law No. 84/2021. Nothing in these terms limits your statutory consumer rights.',
            },
          ],
        },
        {
          id: 'client-accounts',
          heading: 'Client accounts',
          blocks: [
            {
              type: 'paragraph',
              text: 'Client accounts are powered by Clerk. You are responsible for keeping your credentials confidential and for all activity under your account. Notify apoio@marvelle.pt immediately if you suspect unauthorised access. You may close your account at any time.',
            },
          ],
        },
        {
          id: 'product-information-and-use',
          heading: 'Cosmetic product information and use',
          blocks: [
            {
              type: 'paragraph',
              text: 'Marvelle products are cosmetic formulations complying with Regulation (EC) No. 1223/2009, not medicinal products. Information on the store is for general guidance and does not constitute medical advice.',
            },
            {
              type: 'paragraph',
              text: 'Always check the ingredient list (INCI) printed on the product packaging received and perform a 48-hour patch test if you have sensitive skin. Discontinue use if irritation occurs.',
            },
          ],
        },
        {
          id: 'intellectual-property',
          heading: 'Intellectual property',
          blocks: [
            {
              type: 'paragraph',
              text: 'All trademarks, wordmarks, visual identity, photography, copy, formulas, and software on this store belong to Marvelle or its licensors. Personal, non-commercial browsing is permitted; any reproduction, scraping, or commercial exploitation requires our prior written consent.',
            },
          ],
        },
        {
          id: 'our-liability',
          heading: 'Liability and force majeure',
          blocks: [
            {
              type: 'paragraph',
              text: 'We are liable for foreseeable loss and damage caused by our breach of these terms or negligence. Nothing in these terms excludes or limits liability for death, personal injury, fraud, or any liability that cannot legally be excluded.',
            },
            {
              type: 'paragraph',
              text: 'We are not liable for delays caused by events beyond our reasonable control (force majeure, carrier strikes, severe weather). If such an event causes a substantial delay, you may cancel the affected order for a full refund.',
            },
          ],
        },
        {
          id: 'governing-law-and-disputes',
          heading: 'Governing law, RAL (CICAP) & Electronic Complaints Book',
          blocks: [
            {
              type: 'paragraph',
              text: 'These terms are governed by the laws of Portugal, without prejudice to mandatory consumer protection provisions of your country of residence.',
            },
            {
              type: 'paragraph',
              text: 'Pursuant to Portuguese Law No. 144/2015, in the event of a consumer dispute you may resort to the competent Alternative Dispute Resolution (RAL) entity: CICAP — Centro de Informação de Consumo e Arbitragem do Porto, Rua Damião de Góis, 31, Loja 6, 4050-225 Porto (https://www.cicap.pt). Additional information is available at Portal do Consumidor (https://www.consumidor.gov.pt).',
            },
            {
              type: 'paragraph',
              text: 'You may also submit a formal complaint via the Portuguese Electronic Complaints Book (Livro de Reclamações Eletrónico) at https://www.livroreclamacoes.pt. Please reach out to apoio@marvelle.pt first — our client care team resolves most issues promptly.',
            },
          ],
        },
      ],
      contactTitle: 'Questions about these terms?',
      contactNote:
        'Our client care team can assist with any question regarding these terms, your order, or your account. Monday to Friday, 9:00–18:00 WEST.',
    }
  }

  return {
    eyebrow: 'Legal · Condições',
    title: 'Termos de Serviço',
    summary:
      'Termos e condições aplicáveis à utilização da loja online Marvelle e às compras efetuadas em Portugal, na UE e no Reino Unido.',
    updated,
    updatedIso: LAST_UPDATED_ISO,
    sections: [
      {
        id: 'about-these-terms',
        heading: 'Sobre estes termos e identificação do vendedor',
        blocks: [
          {
            type: 'paragraph',
            text: `Os presentes termos regulam o acesso e a utilização da loja online Marvelle, bem como a compra de produtos através da mesma. A loja é operada por ${entity}.`,
          },
          {
            type: 'paragraph',
            text: 'Ao navegar na loja ou efetuar uma encomenda, aceita os presentes termos. Sempre que a legislação imperativa de defesa do consumidor em Portugal ou no seu país de residência lhe confira direitos mais favoráveis, esses direitos prevalecem.',
          },
        ],
      },
      {
        id: 'using-our-store',
        heading: 'Utilização da loja',
        blocks: [
          {
            type: 'paragraph',
            text: 'Pode utilizar a loja para fins pessoais e não comerciais. Para efetuar uma encomenda deve ter, pelo menos, 18 anos (ou autorização do representante legal) e fornecer dados verdadeiros e completos de contacto, faturação e entrega.',
          },
          {
            type: 'paragraph',
            text: 'É proibida a utilização abusiva da loja, incluindo a submissão de encomendas fraudulentas, tentativas de interferência técnica ou reprodução de conteúdos sem autorização escrita prévia.',
          },
        ],
      },
      {
        id: 'orders-and-acceptance',
        heading: 'Encomendas e celebração do contrato',
        blocks: [
          {
            type: 'paragraph',
            text: 'A submissão de uma encomenda constitui uma proposta de compra. Após a conclusão do checkout, receberá um e-mail automático de confirmação. O contrato de compra e venda considera-se celebrado com a expedição dos artigos. Até à expedição, podemos recusar ou cancelar uma encomenda em caso de rutura de stock, erro manifesto de preço ou suspeita de fraude, procedendo ao reembolso integral de qualquer montante já cobrado.',
          },
          {
            type: 'paragraph',
            text: 'As fotografias dos produtos têm caráter editorial. As tonalidades podem apresentar ligeiras variações consoante o ecrã utilizado e os detalhes de embalagem podem evoluir entre lotes.',
          },
        ],
      },
      {
        id: 'prices-and-payment',
        heading: 'Preços em Euro (€), IVA e pagamento',
        blocks: [
          {
            type: 'paragraph',
            text: 'Todos os preços são apresentados em Euros (€) e incluem IVA à taxa legal em vigor. As encomendas expedidas dentro da União Europeia não estão sujeitas a direitos aduaneiros; as encomendas para o Reino Unido são enviadas em regime DDP (Delivered Duty Paid), sem encargos adicionais na entrega.',
          },
          {
            type: 'list',
            items: [
              {
                text: 'O pagamento é processado de forma segura no checkout através da Shopify e prestadores de pagamento autorizados. Não armazenamos dados completos de cartões.',
              },
              {
                text: 'Caso utilize um cartão numa moeda diferente do Euro, o seu banco poderá aplicar taxas de câmbio ou comissões próprias.',
              },
              {
                text: 'Os preços e campanhas podem ser atualizados a qualquer momento, aplicando-se sempre o preço confirmado no momento da submissão da encomenda.',
              },
            ],
          },
        ],
      },
      {
        id: 'shipping-and-delivery',
        heading: 'Envio e entrega',
        blocks: [
          {
            type: 'paragraph',
            text: 'As encomendas saem do nosso estúdio no Porto no prazo de 1 a 2 dias úteis e chegam habitualmente em 2 a 4 dias úteis em Portugal e na União Europeia. Em caso de atraso superior ao prazo acordado ou ao prazo legal máximo de 30 dias, pode cancelar a encomenda com reembolso integral.',
          },
          {
            type: 'paragraph',
            text: 'O risco de perda ou dano nos produtos transfere-se para o consumidor no momento da entrega física ao próprio ou a terceiro por si indicado.',
          },
        ],
      },
      {
        id: 'returns-and-refunds',
        heading: 'Direito de livre resolução (DL 24/2014) e devoluções',
        blocks: [
          {
            type: 'paragraph',
            text: 'Nos termos do Decreto-Lei n.º 24/2014, o consumidor dispõe de 14 dias de calendário após a entrega para exercer o direito legal de livre resolução. Adicionalmente, a Marvelle oferece uma política voluntária de devolução em 30 dias (para produtos com pelo menos 50% do conteúdo). As condições completas constam da nossa Política de Reembolso, parte integrante destes termos.',
          },
          {
            type: 'paragraph',
            text: 'Todos os produtos beneficiam da garantia legal de conformidade prevista no Decreto-Lei n.º 84/2021. Nada nestes termos limita os seus direitos legais enquanto consumidor.',
          },
        ],
      },
      {
        id: 'client-accounts',
        heading: 'Contas de cliente',
        blocks: [
          {
            type: 'paragraph',
            text: 'A autenticação das contas de cliente é assegurada pelo Clerk. É responsável pela confidencialidade das suas credenciais e pela atividade realizada na sua conta. Contacte imediatamente apoio@marvelle.pt caso suspeite de acesso não autorizado. Pode solicitar o encerramento da conta a qualquer momento.',
          },
        ],
      },
      {
        id: 'product-information-and-use',
        heading: 'Informação e utilização dos produtos cosméticos',
        blocks: [
          {
            type: 'paragraph',
            text: 'As fórmulas Marvelle são produtos cosméticos conformes com o Regulamento (CE) n.º 1223/2009 e não constituem medicamentos. A informação apresentada na loja tem caráter informativo e não substitui aconselhamento médico ou dermatológico.',
          },
          {
            type: 'paragraph',
            text: 'Verifique sempre a lista de ingredientes (INCI) impressa na embalagem recebida e efetue um teste de sensibilidade de 48 horas em caso de pele reativa. Interrompa a utilização em caso de irritação.',
          },
        ],
      },
      {
        id: 'intellectual-property',
        heading: 'Propriedade intelectual',
        blocks: [
          {
            type: 'paragraph',
            text: 'Todas as marcas, logótipos, identidade visual, fotografias, textos, fórmulas e código desta loja pertencem à Marvelle ou aos seus licenciadores. É permitida a consulta para uso pessoal e não comercial; qualquer reprodução, extração automatizada ou exploração comercial carece de autorização escrita prévia.',
          },
        ],
      },
      {
        id: 'our-liability',
        heading: 'Responsabilidade e força maior',
        blocks: [
          {
            type: 'paragraph',
            text: 'Respondemos pelos danos previsíveis causados por incumprimento destes termos ou negligência. Nada nestes termos exclui ou limita a responsabilidade em casos de morte, danos pessoais, dolo, fraude ou qualquer outra responsabilidade que não possa ser excluída por lei.',
          },
          {
            type: 'paragraph',
            text: 'Não somos responsáveis por atrasos resultantes de acontecimentos de força maior fora do nosso controlo razoável (greves de transportadoras, fenómenos meteorológicos extremos ou interrupções de rede). Em caso de atraso substancial, pode cancelar a encomenda com reembolso integral.',
          },
        ],
      },
      {
        id: 'governing-law-and-disputes',
        heading: 'Lei aplicável, RAL (CICAP) e Livro de Reclamações',
        blocks: [
          {
            type: 'paragraph',
            text: 'Os presentes termos regem-se pela lei portuguesa, sem prejuízo das normas imperativas de proteção do consumidor do país de residência do comprador.',
          },
          {
            type: 'paragraph',
            text: 'Em cumprimento da Lei n.º 144/2015, em caso de litígio de consumo o consumidor pode recorrer à entidade de Resolução Alternativa de Litígios de Consumo (RAL) competente: CICAP — Centro de Informação de Consumo e Arbitragem do Porto, Rua Damião de Góis, 31, Loja 6, 4050-225 Porto (https://www.cicap.pt). Mais informações no Portal do Consumidor (https://www.consumidor.gov.pt).',
          },
          {
            type: 'paragraph',
            text: 'Encontra-se igualmente disponível o Livro de Reclamações Eletrónico em https://www.livroreclamacoes.pt. Em caso de qualquer questão, contacte-nos primeiro através de apoio@marvelle.pt — a nossa equipa resolve a maioria das situações com rapidez.',
          },
        ],
      },
    ],
    contactTitle: 'Dúvidas sobre estes termos?',
    contactNote:
      'A nossa equipa de apoio ao cliente está disponível para esclarecer qualquer questão sobre estes termos, a sua encomenda ou a sua conta. Segunda a sexta-feira, das 9h00 às 18h00 (WEST).',
  }
}

// Backwards-compatible exports (default PT-PT) so existing pages remain valid until Phase 2.
export const privacyPolicy: PolicyDocument = getPrivacyPolicy('pt-PT')
export const refundPolicy: PolicyDocument = getRefundPolicy('pt-PT')
export const termsOfService: PolicyDocument = getTermsOfService('pt-PT')
