import Link from 'next/link'
import { buttonClasses } from '@/components/ui/button'
import { getDictionary } from '@/lib/i18n/dictionaries'
import { getLocale } from '@/lib/i18n/server'

export default async function NotFound() {
  const locale = await getLocale()
  const t = getDictionary(locale).notFound

  return (
    <div className="mx-auto flex min-h-[60svh] w-full max-w-[680px] flex-col items-center justify-center gap-5 px-6 py-20 text-center">
      <p className="eyebrow flex items-center gap-2 text-muted-foreground">
        <span aria-hidden="true" className="size-1.5 bg-foreground" />
        404
      </p>
      <h1 className="text-balance text-4xl font-medium tracking-tight lg:text-5xl">
        {t.heading}
      </h1>
      <p className="max-w-[46ch] text-pretty text-sm leading-relaxed text-muted-foreground">
        {t.copy}
      </p>
      <div className="flex flex-wrap justify-center gap-2">
        <Link href="/collection/all" className={buttonClasses()}>
          {t.exploreCollection}
        </Link>
        <Link href="/" className={buttonClasses({ variant: 'outline' })}>
          {t.home}
        </Link>
      </div>
    </div>
  )
}
