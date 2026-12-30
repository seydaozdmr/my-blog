import { locales, publishedAlternates } from './i18n'
import { connection } from 'next/server'
import { cache } from 'react'
import type { Locale } from './translations'
import { contactEmail } from './contact'

type Picture = { path: string; alt: string }
interface Home {
  title: string; accent: string; lead: string; team: string; teamAccent: string; teamBody: string
  visit: string; cta: string; ctaAccent: string
  photo1?: Picture; photo2?: Picture; photo3?: Picture; teamPhoto?: Picture
  caption1: string; caption2: string; caption3: string
  feature1: string; feature2: string; feature3: string
  summary1: string; summary2: string; summary3: string
  seoTitle?: string; seoDescription?: string
}
interface Info {
  title: string; intro: string; body: string; contactTitle: string; contactIntro: string
  address: string; aboutPhoto?: Picture; contactPhoto?: Picture
}
interface Settings { phone: string; email: string; experience: number; projects: number; opens: string; closes: string }
interface Service {
  slug: string; title: string; description: string; body: string; order: number
  cover?: Picture; comingSoon?: boolean
}
type Content = { settings: Settings[] } & Record<`home-${Locale}`, Home[]> &
  Record<`info-${Locale}`, Info[]> & Record<`services-${Locale}`, Service[]>

export function media(image?: Picture) {
  return image && /^\/media\/crownpro\/[a-zA-Z0-9_-]+$/.test(image.path) ? image.path : undefined
}

export async function published(): Promise<Content> {
  const response = await fetch(new URL('/api/v1/sites/crownpro', process.env.CMS_ORIGIN), {
    cache: 'no-store', signal: AbortSignal.timeout(3500), redirect: 'error',
  })
  if (!response.ok) throw new Error('CMS HTTP ' + response.status)
  const { slug, content } = await response.json()
  if (slug !== 'crownpro' || !Array.isArray(content?.settings)) throw new Error('Invalid CMS site')
  for (const locale of ['tr', 'en', 'ru']) {
    for (const name of ['home', 'info', 'services']) {
      if (!Array.isArray(content[name + '-' + locale])) throw new Error('Missing CMS collection')
    }
  }
  return content
}

// Share a single published snapshot across layout, metadata and page for this request.
export const cms = cache(async () => {
  if (process.env.CMS_ENABLED !== '1') return null
  await connection()
  return published()
})

export const business = cache(async () => {
  const settings = (await cms())?.settings[0]
  const digits = settings?.phone?.replace(/\D/g, '')
  const phone = digits && /^90\d{10}$/.test(digits) ? digits : '905511672228'
  const email = settings?.email && /^[^\s?&#@]+@[^\s?&#@]+\.[^\s?&#@]+$/.test(settings.email) ? settings.email : contactEmail
  const time = (value: string | undefined, fallback: string) => value && /^([01]\d|2[0-3]):[0-5]\d$/.test(value) ? value : fallback
  return {
    phone, tel: 'tel:+' + phone, whatsapp: 'https://wa.me/' + phone, email,
    display: phone.replace(/^(..)(...)(...)(..)(..)$/, '+$1 $2 $3 $4 $5'),
    experience: settings?.experience ?? 4, projects: settings?.projects ?? 500,
    opens: time(settings?.opens, '08:00'), closes: time(settings?.closes, '18:00'),
  }
})

export const serviceIndex = cache(async () => {
  const content = await cms()
  if (!content) return undefined
  return Object.fromEntries(locales.map(lang => [
    lang, [
      ...(content[`home-${lang}`].length ? ['/'] : []),
      ...content[`services-${lang}`].filter(item => !item.comingSoon).map(item => item.slug),
    ],
  ]))
})

export async function homeAlternates(locale: Locale) {
  return publishedAlternates(locale, '/', await serviceIndex())
}
