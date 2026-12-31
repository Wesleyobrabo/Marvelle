import { SignIn } from '@clerk/nextjs'
import type { Metadata } from 'next'
import { getDictionary } from '@/lib/i18n/dictionaries'
import { getLocale } from '@/lib/i18n/server'

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale()
  const isEn = locale === 'en'
  return {
    title: isEn ? 'Sign In' : 'Iniciar sessão',
    description: isEn
      ? 'Sign in to your Marvelle client account.'
      : 'Inicie sessão na sua conta de cliente Marvelle.',
    robots: { index: false, follow: false },
  }
}

export default async function SignInPage() {
  const locale = await getLocale()
  const dict = getDictionary(locale)
  const isEn = locale === 'en'

  return (
    <div className="flex min-h-[70svh] w-full flex-col items-center justify-center bg-[#ffffff] px-4 py-12 sm:px-6 lg:py-20">
      <div className="mb-6 flex flex-col items-center gap-2 text-center">
        <p className="eyebrow flex items-center gap-2 text-muted-foreground">
          <span aria-hidden="true" className="size-1.5 rounded-full bg-foreground" />
          {dict.account.heading}
        </p>
        <h1 className="text-balance text-3xl font-medium tracking-tight">
          {isEn ? 'Welcome back' : 'Bem-vindo de volta'}
        </h1>
      </div>

      <SignIn
        routing="path"
        path="/sign-in"
        signUpUrl="/sign-up"
        fallbackRedirectUrl="/account"
      />
    </div>
  )
}
