import type { BlogPost } from './cms'
import type { Locale } from './translations'

export type Query = Record<string, string | string[] | undefined>
export type Filters = { kategori: string; etiket: string; arsiv: string; ara: string; sira: string; sayfa: number }
export const pageSize = 6
export const minutes = (post: BlogPost) =>
  Math.max(1, Math.ceil((post.body?.match(/[\p{L}\p{N}]+/gu)?.length ?? 0) / 200))

function fold(text: string, locale: Locale) {
  const lower = text.normalize('NFC').toLocaleLowerCase(locale)
  return locale === 'ru' ? lower : lower.replaceAll('ı', 'i').normalize('NFD').replace(/\p{M}/gu, '')
}
export function code(value: string, locale: Locale) {
  const key = fold(value, locale)
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-|-$/g, '')
  return key || Array.from(value, (c) => c.codePointAt(0)?.toString(16)).join('-')
}

// Keep readable URLs for ordinary labels. If they collide, distinguish
// the spellings consistently across cards, filters and related articles.
export function facetCodes(posts: BlogPost[], locale: Locale) {
  const normalize = (name: string) => name.trim().normalize('NFC').toLocaleLowerCase(locale)
  function build(names: string[]) {
    const labels = new Set(names.map(normalize))
    const keys = new Map<string, string>()
    const owners = new Set<string>()
    for (const label of [...labels].sort()) {
      const base = code(label, locale)
      const key =
        owners.has(base) || (label !== base && labels.has(base))
          ? base + '--' + Array.from(label, (c) => c.codePointAt(0)?.toString(16)).join('-')
          : base
      keys.set(label, key)
      if (key === base) owners.add(base)
    }
    return (name: string) => keys.get(normalize(name)) ?? code(name, locale)
  }
  return {
    category: build(posts.flatMap((p) => (p.category ? [p.category] : []))),
    tag: build(posts.flatMap((p) => p.tags ?? [])),
  }
}

// Next can deliver percent-encoded path segments, unlike searchParams.
export function decodePath(parts: string[]) {
  try {
    return parts.map((part) => decodeURIComponent(part))
  } catch {
    return ['invalid']
  }
}

export function parseFilters(query: Query, parts: string[] = []): Filters {
  const get = (key: string) => (typeof query[key] === 'string' ? query[key].trim() : '')
  const [name, ...rest] = parts
  const facet = (key: string) => (name === key ? rest.join('-') : get(key))
  return {
    kategori: facet('kategori'),
    etiket: facet('etiket'),
    arsiv: facet('arsiv'),
    ara: get('ara').slice(0, 160),
    sira: ['yeni', 'eski', 'populer'].includes(get('sira')) ? get('sira') : '',
    sayfa: Math.max(1, Math.min(100000, Math.floor(Number(get('sayfa'))) || 1)),
  }
}

type FacetIndex = Record<'kategori' | 'etiket' | 'arsiv', { has: (value: string) => boolean }>

export function filterUrl(base: string, f: Filters, index?: FacetIndex) {
  const params = new URLSearchParams()
  let path = ''
  for (const key of ['kategori', 'etiket', 'arsiv'] as const) {
    const value = f[key]
    if (!value) continue
    if (!path && (!index || index[key].has(value)) && /^[\p{L}\p{N}-]+$/u.test(value)) {
      path = '/' + key + '/' + (key === 'arsiv' ? value.replace('-', '/') : encodeURIComponent(value))
    } else params.set(key, value)
  }
  if (f.ara) params.set('ara', f.ara)
  if (f.sira) params.set('sira', f.sira)
  if (f.sayfa > 1) params.set('sayfa', String(f.sayfa))
  return base + path + (params.size ? '?' + params : '')
}

export function archiveMonth(date?: string) {
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(Date.parse(date))) return ''
  return new Date(date).toISOString().slice(0, 10) === date ? date.slice(0, 7) : ''
}

function facets(post: BlogPost, keys: ReturnType<typeof facetCodes>) {
  return {
    kategori: post.category ? keys.category(post.category) : '',
    etiket: (post.tags ?? []).map(keys.tag),
    arsiv: archiveMonth(post.postDate),
  }
}

export function related(posts: BlogPost[], current: BlogPost, locale: Locale) {
  const codes = facetCodes(posts, locale)
  const here = facets(current, codes)
  return posts
    .filter((p) => p.slug !== current.slug)
    .map((post) => {
      const other = facets(post, codes)
      const score =
        Number(!!here.kategori && here.kategori === other.kategori) +
        new Set(other.etiket.filter((tag) => here.etiket.includes(tag))).size
      return { post, score }
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 2)
    .map((item) => item.post)
}

export function selectPosts(posts: BlogPost[], locale: Locale, f: Filters, reads: Map<string, number>) {
  const codes = facetCodes(posts, locale)
  const terms = fold(f.ara, locale).split(/\s+/).filter(Boolean)
  const hits = (post: BlogPost) => reads.get(post.slug) ?? 0
  const ranked = [...posts]
    .filter((post) => hits(post) > 0)
    .sort((a, b) => hits(b) - hits(a))
    .slice(0, 5)
  const matches = posts.filter((post) => {
    const keys = facets(post, codes)
    if (
      (f.kategori && keys.kategori !== f.kategori) ||
      (f.etiket && !keys.etiket.includes(f.etiket)) ||
      (f.arsiv && keys.arsiv !== f.arsiv)
    )
      return false
    if (!terms.length) return true
    const text = fold([post.title, post.summary, post.category, post.body, ...(post.tags ?? [])].join(' '), locale)
    return terms.every((word) => text.includes(word))
  })
  if (f.sira === 'eski') matches.reverse()
  else if (f.sira === 'populer') matches.sort((a, b) => hits(b) - hits(a))
  else if (!f.sira) matches.sort((a, b) => Number(!!b.featured) - Number(!!a.featured))
  const pages = Math.ceil(matches.length / pageSize)
  const start = (f.sayfa - 1) * pageSize
  return { page: matches.slice(start, start + pageSize), pages, popular: ranked.length >= 2 ? ranked : [] }
}
