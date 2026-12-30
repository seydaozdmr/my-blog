import { cache } from 'react'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { business, cms, media, serviceIndex, type BlogPost } from './cms'
import { editorial } from './editorial'
import { localizedUrl, publishedAlternates, siteUrl } from './i18n'
import type { Locale } from './translations'

export const posts = cache(async (locale: Locale) => {
  const items = (await cms())?.[`blog-${locale}`] ?? []
  return [...items].sort((a,b) => (b.postDate ?? '').localeCompare(a.postDate ?? '') || a.slug.localeCompare(b.slug))
})

export async function article(locale: Locale, slug: string) {
  const post = (await posts(locale)).find(item => item.slug === slug)
  if (!post) notFound()
  return post
}

export function dateLabel(locale: Locale, date?: string) {
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(Date.parse(date))) return ''
  return new Intl.DateTimeFormat(locale, {dateStyle:'long', timeZone:'UTC'}).format(new Date(date))
}

export function postPhoto(post?: BlogPost) {
  return media(post?.cover) ?? '/new_images/IMG_2058.webp'
}

export async function blogMetadata(locale: Locale, slug?: string): Promise<Metadata> {
  const post = slug ? await article(locale,slug) : undefined
  const {journal} = await editorial(locale)
  const company = await business()
  const page = post ?? journal
  const path = post ? '/blog/' + post.slug : '/blog'
  const title = (page.seoTitle || page.title || journal.menu) + ' | ' + company.name
  const description = page.seoDescription || post?.summary || journal.intro
  const images = [siteUrl + (media(page.seoImage) ?? media(page.cover) ?? media(journal.cover) ?? '/new_images/IMG_2058.webp')]
  return {
    title: {absolute:title}, description,
    alternates: publishedAlternates(locale, path, await serviceIndex()),
    ...(!post && !(await posts(locale)).length && {robots:{index:false,follow:true}}),
    openGraph: {title, description, images, url:localizedUrl(locale,path), siteName:company.name,
      locale: {tr:'tr_TR',en:'en_US',ru:'ru_RU'}[locale],
      ...(post ? {type:'article', publishedTime:post.postDate, section:post.category} : {type:'website'})},
    twitter: {card:'summary_large_image',title,description,images},
  }
}
