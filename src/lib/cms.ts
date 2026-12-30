import { headers } from 'next/headers'
import { internalCms } from './cmsInternal'
import { locales, publishedAlternates } from './i18n'
import { connection } from 'next/server'
import { cache } from 'react'
import type { Locale } from './translations'
import { contactEmail } from './contact'

export type Picture = { path: string; alt: string }
type Slots = 1 | 2 | 3
type ExtraHome = Partial<Record<`featuredImage${Slots}`, Picture> & Record<`featuredSlug${Slots}`,string>>
type Page = 'products' | 'about' | 'privacy' | 'contact'
type InfoSeo = Partial<Record<`${Page}TitleSeo` | `${Page}DescriptionSeo`,string> & Record<`${Page}ImageSeo` | `photo${Slots}` | 'productsPhoto',Picture>>
interface Home extends ExtraHome {
  discover?:string; teamMenu?:string; teamLink?:string; teamLabel?:string; whatsapp?:string
  gallery?:string; pause?:string; play?:string; previous?:string; next?:string
  expertise?:string; expertiseAccent?:string; seoImage?:Picture
  title: string; accent: string; lead: string; team: string; teamAccent: string; teamBody: string
  visit: string; cta: string; ctaAccent: string
  photo1?: Picture; photo2?: Picture; photo3?: Picture; teamPhoto?: Picture
  caption1: string; caption2: string; caption3: string
  feature1: string; feature2: string; feature3: string
  summary1: string; summary2: string; summary3: string
  seoTitle?: string; seoDescription?: string
}
interface Info extends InfoSeo {
  title: string; intro: string; body: string; contactTitle: string; contactIntro: string
  address: string; aboutPhoto?: Picture; contactPhoto?: Picture
}
interface Settings {
  name?:string; logo?:Picture; map?:string; district?:string; city?:string; zip?:string; latitude?:string; longitude?:string; prices?:string
  socialInstagram?:string; socialFacebook?:string; socialTiktok?:string; socialYoutube?:string
  phone: string; email: string; experience: number; projects: number; opens: string; closes: string }
interface Service {
  slug: string; title: string; description: string; body: string; order: number
  seoTitle?:string; seoDescription?:string; seoImage?:Picture; cover?: Picture; comingSoon?: boolean
}
export interface BlogPost {
  slug: string
  title?: string
  summary?: string
  postDate?: string
  body?: string
  tags?: string[]
  featured?: boolean
  category?: string
  author?: string
  cover?: Picture
  seoTitle?: string
  seoDescription?: string
  seoImage?: Picture
}
type JournalSettings = Partial<typeof import('./journal.json')['tr']> &
  Pick<BlogPost, 'cover' | 'seoTitle' | 'seoDescription' | 'seoImage'>
type Content = Partial<Record<`blog-${Locale}`, BlogPost[]> & Record<`journal-${Locale}`, JournalSettings[]>> & { settings: Settings[]; preview?:boolean } &
  Partial<Record<`${'form'|'privacy'|'ui'|'about'}-${Locale}`,Record<string,string>[]>> & Record<`home-${Locale}`, Home[]> &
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
  const ticket = (await headers()).get('x-crown-preview')
  if (ticket && /^[a-f0-9-]{36}$/.test(ticket)) {
    const res = await internalCms('preview', {headers:{'x-crown-preview':ticket}})
    if (!res.ok) throw new Error('Invalid preview')
    const snapshot = await res.json()
    if (snapshot.slug !== 'crownpro') throw new Error('Invalid tenant')
    return {...snapshot.content, preview:true} as Content
  }
  return published()
})

export const business = cache(async () => {
  const settings = (await cms())?.settings[0]
  const digits = settings?.phone?.replace(/\D/g, '')
  const phone = digits && /^90\d{10}$/.test(digits) ? digits : '905511672228'
  const email = settings?.email && /^[^\s?&#@]+@[^\s?&#@]+\.[^\s?&#@]+$/.test(settings.email) ? settings.email : contactEmail
  const time = (value: string | undefined, fallback: string) => value && /^([01]\d|2[0-3]):[0-5]\d$/.test(value) ? value : fallback
  const social = {
    Instagram: settings?.socialInstagram, Facebook: settings?.socialFacebook,
    TikTok: settings?.socialTiktok, YouTube: settings?.socialYoutube,
  }
  return {
    name: settings?.name || 'CrownPro', logo: media(settings?.logo), social,
    map: settings?.map?.startsWith('https://www.google.com/maps/embed?') ? settings.map : undefined,
    district: settings?.district || 'Muratpaşa', city: settings?.city || 'Antalya',
    zip:settings?.zip || '07000', prices:settings?.prices || '₺₺₺',
    latitude:Number(settings?.latitude) || 36.8969, longitude:Number(settings?.longitude) || 30.7133,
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
      ...(content[`blog-${lang}`] ?? []).map(post => '/blog/' + post.slug),
      ...content[`services-${lang}`].filter(item => !item.comingSoon).map(item => item.slug),
    ],
  ]))
})

export async function homeAlternates(locale: Locale) {
  return publishedAlternates(locale, '/', await serviceIndex())
}
