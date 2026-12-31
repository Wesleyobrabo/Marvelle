'use client'

import { Show, SignIn, UserProfile, useClerk, useUser } from '@clerk/nextjs'
import Link from 'next/link'
import { useLocale } from '@/components/i18n/LocaleProvider'
import { buttonClasses } from '@/components/ui/button'
import { MarvelleLoader } from '@/components/ui/marvelle-loader'

export function AccountView() {
  const { user, isLoaded } = useUser()
  const { signOut } = useClerk()
  const { locale, dict } = useLocale()
  const isEn = locale === 'en'

  if (!isLoaded) {
    return (
      <MarvelleLoader
        fullScreen
        size="lg"
        label={isEn ? 'Loading account' : 'A carregar conta'}
      />
    )
  }

  const displayName = user?.firstName || user?.fullName || (isEn ? 'Client' : 'Cliente')
  const primaryEmail = user?.primaryEmailAddress?.emailAddress ?? ''

  return (
    <div className="min-h-[70svh] w-full bg-[#ffffff]">
      <div className="mx-auto flex w-full max-w-[960px] flex-col gap-8 px-4 py-12 sm:px-6 lg:px-10 lg:py-16">
        <Show when="signed-out">
          <div className="flex flex-col items-center gap-6 text-center">
            <div className="flex flex-col items-center gap-3">
              <p className="eyebrow flex items-center gap-2 text-muted-foreground">
                <span aria-hidden="true" className="size-1.5 rounded-full bg-foreground" />
                {dict.account.eyebrow}
              </p>
              <h1 className="text-balance text-4xl font-medium tracking-tight lg:text-5xl">
                {dict.account.heading}
              </h1>
              <p className="max-w-[52ch] text-pretty text-sm leading-relaxed text-muted-foreground lg:text-base">
                {isEn
                  ? 'Sign in to manage your Marvelle profile, saved details and studio updates.'
                  : 'Inicie sessão para gerir o seu perfil Marvelle, dados guardados e atualizações do estúdio.'}
              </p>
            </div>

            <SignIn
              routing="path"
              path="/account"
              signUpUrl="/sign-up"
              forceRedirectUrl="/account"
            />

            <Link
              href="/client-care#shipping-returns"
              className={buttonClasses({
                variant: 'outline',
                className: 'rounded-full bg-background/80 px-6',
              })}
            >
              {dict.account.shippingReturns}
            </Link>
          </div>
        </Show>

        <Show when="signed-in">
          <header className="flex flex-col gap-5 border-b border-black/10 pb-8 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex flex-col gap-2">
              <p className="eyebrow flex items-center gap-2 text-muted-foreground">
                <span aria-hidden="true" className="size-1.5 rounded-full bg-foreground" />
                {dict.account.heading}
              </p>
              <h1 className="text-balance text-3xl font-medium tracking-tight lg:text-4xl">
                {isEn ? `Hello, ${displayName}` : `Olá, ${displayName}`}
              </h1>
              {primaryEmail && (
                <p className="text-sm text-foreground/65">{primaryEmail}</p>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              <Link
                href="/collection/all"
                className={buttonClasses({
                  size: 'sm',
                  className: 'rounded-full px-5',
                })}
              >
                {dict.nav.shop}
              </Link>
              <Link
                href="/client-care#shipping-returns"
                className={buttonClasses({
                  variant: 'outline',
                  size: 'sm',
                  className: 'rounded-full bg-background/80 px-5',
                })}
              >
                {dict.account.shippingReturns}
              </Link>
              <button
                type="button"
                onClick={() => void signOut({ redirectUrl: '/' })}
                className={buttonClasses({
                  variant: 'subtle',
                  size: 'sm',
                  className: 'rounded-full px-5',
                })}
              >
                {isEn ? 'Sign out' : 'Terminar sessão'}
              </button>
            </div>
          </header>

          <div className="flex w-full justify-center pb-24 lg:pb-6">
            <UserProfile
              routing="path"
              path="/account"
              appearance={{
                elements: {
                  rootBox: 'w-full max-w-full',
                  cardBox:
                    'w-full max-w-full rounded-[26px] overflow-hidden border border-black/10 bg-[#ffffff] shadow-[8px_8px_20px_#e5e5e5,-8px_-8px_20px_#ffffff]',
                  navbarMobileMenuRow:
                    'rounded-none bg-[#ffffff] border-b border-black/10',
                  scrollBox: 'rounded-none bg-[#ffffff] shadow-none',
                  pageScrollBox: 'rounded-none bg-[#ffffff]',
                },
              }}
            />
          </div>
        </Show>
      </div>
    </div>
  )
}
