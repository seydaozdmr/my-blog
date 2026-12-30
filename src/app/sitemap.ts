import { posts } from '@/lib/blog'
import { serviceIndex } from '@/lib/cms'
import type { MetadataRoute } from 'next'
import { getAllServices } from '@/lib/mdUtils'
import { publishedAlternates, locales, localizedUrl, translatedPath } from '@/lib/i18n'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const index = await serviceIndex()
  const entries = await Promise.all(locales.map(async locale => {
    const services = await getAllServices(locale)
    const articles = await posts(locale)
    const paths = [
      '/', '/products', '/about', '/contact',
      ...(articles.length ? ['/blog'] : []),
      ...articles.map(post => '/blog/' + post.slug),
      ...services.filter(service => !service.comingSoon).map(service => `/products/${service.slug}`),
    ]
    return paths.filter(path => translatedPath(locale, path, index) === path).map(pathname => ({
      url: localizedUrl(locale, pathname),
      alternates: { languages: publishedAlternates(locale, pathname, index).languages },
      changeFrequency: pathname === '/about' || pathname === '/contact' ? 'yearly' as const : 'monthly' as const,
      priority: pathname === '/' ? 1 : pathname === '/products' ? 0.9 : 0.7,
    }))
  }))
  return entries.flat()
}
