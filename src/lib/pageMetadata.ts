import type { Metadata } from 'next'
import { business, cms, homeAlternates, media } from './cms'
import { localizedUrl, getAlternates, socialImages, siteUrl } from './i18n'
import type { Locale } from './translations'
import copy from './editorial.json'

export async function pageMetadata(locale: Locale, page: 'home' | 'products' | 'about' | 'contact' | 'privacy'): Promise<Metadata> {
  const data = await cms()
  const company = await business()
  const home = data?.[`home-${locale}`][0]
  const info = data?.[`info-${locale}`][0]
  const isHome = page === 'home'
  const path = isHome ? '/' : '/' + page
  const defaults = copy[locale].seo
  const base = (isHome ? home?.seoTitle : info?.[`${page}TitleSeo`]) || defaults[`${page}Title`]
  const title = isHome ? base : base + ' | ' + company.name
  const description = (isHome ? home?.seoDescription : info?.[`${page}DescriptionSeo`]) || defaults[`${page}Description`]
  const picture = media(isHome ? home?.seoImage : info?.[`${page}ImageSeo`])
  const images = picture ? [siteUrl + picture] : socialImages(locale)
  return {
    title: {absolute: title}, description,
    alternates: isHome ? await homeAlternates(locale) : getAlternates(locale,path),
    ...(page === 'privacy' && {robots:{index:false,follow:false}}),
    openGraph: { title, description, images, url: localizedUrl(locale,path), siteName: company.name,
      locale: {tr:'tr_TR',en:'en_US',ru:'ru_RU'}[locale], type:'website' },
    twitter: {card:'summary_large_image',title,description,images},
  }
}
