import { SignUp } from '@clerk/nextjs'
import type { Metadata } from 'next'
import { getDictionary } from '@/lib/i18n/dictionaries'
import { getLocale } from '@/lib/i18n/server'

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale()
  const isEn = locale === 'en'
  return {
    title: isEn ? 'Create Account' : 'Criar conta',
    description: isEn
      ? 'Create your Marvelle client account.'
      : 'Crie a sua conta de cliente Marvelle.',
    robots: { index: false, follow: false },
  }
}

export default async function SignUpPage() {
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
          {isEn ? 'Create your account' : 'Crie a sua conta'}
        </h1>
      </div>

      <SignUp
        routing="path"
        path="/sign-up"
        signInUrl="/sign-in"
        fallbackRedirectUrl="/account"
      />
    </div>
  )
}
