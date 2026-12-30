import { FilterMenu } from './FilterMenu'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { BlogPost } from '@/lib/cms'
import type { Locale } from '@/lib/translations'
import type journal from '@/lib/journal.json'
import { internalCms } from '@/lib/cmsInternal'
import { localePath } from '@/lib/i18n'
import {
  archiveMonth,
  facetCodes,
  decodePath,
  filterUrl,
  parseFilters,
  selectPosts,
  type Filters,
  type Query,
} from '@/lib/journal'
import { ArticleList } from './ArticleList'

async function counts(locale: Locale) {
  try {
    const result = await internalCms(`reads-${locale}`, { method: 'GET' })
    if (result.ok) {
      const data: { slug: string; recent: number }[] = await result.json()
      return new Map(data.map((row) => [row.slug, row.recent]))
    }
  } catch {
    /* A counter outage should never hide published posts. */
  }
  return new Map<string, number>()
}

type Props = { items: BlogPost[]; locale: Locale; copy: typeof journal.tr; query: Query; parts?: string[] }
export async function Explore({ items, locale, copy, query, parts: rawParts = [] }: Props) {
  const parts = decodePath(rawParts)
  const f = parseFilters(query, parts)
  const base = localePath(locale, '/blog')
  const codes = facetCodes(items, locale)
  const topics = new Map<string, { title: string; count: number }>()
  const tags = new Map<string, string>()
  const months = new Map<string, number>()
  for (const post of items) {
    if (post.category) {
      const key = codes.category(post.category)
      const row = topics.get(key) ?? { title: post.category, count: 0 }
      row.count++
      topics.set(key, row)
    }
    for (const tag of post.tags ?? []) tags.set(codes.tag(tag), tag)
    const date = archiveMonth(post.postDate)
    if (date) months.set(date, (months.get(date) ?? 0) + 1)
  }
  if (
    parts.length &&
    !(
      (parts.length === 2 &&
        ((parts[0] === 'kategori' && topics.has(parts[1])) || (parts[0] === 'etiket' && tags.has(parts[1])))) ||
      (parts.length === 3 && parts[0] === 'arsiv' && months.has(f.arsiv))
    )
  )
    notFound()
  const { page, pages, popular } = selectPosts(items, locale, f, await counts(locale))
  if (f.sayfa > 1 && f.sayfa > pages) notFound()
  const index = { kategori: topics, etiket: tags, arsiv: months }
  const url = (patch: Partial<Filters>) => filterUrl(base, { ...f, sayfa: 1, ...patch }, index)
  const facet = (key: 'kategori' | 'arsiv' | 'etiket', value: string, title: string, count?: number) => {
    const active = f[key] === value
    return (
      <Link
        key={value}
        prefetch={false}
        aria-current={active ? 'true' : undefined}
        href={url({ [key]: active ? '' : value })}
      >
        {title}
        {count !== undefined && <small>{count}</small>}
      </Link>
    )
  }
  const fmt = new Intl.DateTimeFormat(locale, { month: 'long', timeZone: 'UTC' })
  const dates = [...months.keys()].sort().reverse()
  const years = [...new Set(dates.map((d) => d.slice(0, 4)))]
  const [action, params] = url({ ara: '' }).split('?')
  const order = [
    ['', copy.featuredLabel],
    ['yeni', copy.latest],
    ['eski', copy.oldest],
    ['populer', copy.rank],
  ]
  return (
    <>
      <form role="search" action={action} className="journal-search" key={f.ara}>
        {[...new URLSearchParams(params)].map(([key, value]) => (
          <input key={key} type="hidden" name={key} value={value} />
        ))}
        <input
          type="search"
          name="ara"
          maxLength={160}
          defaultValue={f.ara}
          placeholder={copy.search}
          aria-label={copy.search}
        />
        {f.ara && <Link href={url({ ara: '' })}>{copy.clear}</Link>}
        <button type="submit">{copy.search} ↗</button>
        {(f.ara || f.kategori || f.etiket || f.arsiv || f.sira || f.sayfa > 1) && (
          <Link href={base}>{copy.reset} ×</Link>
        )}
      </form>
      <div className="journal-layout">
        <FilterMenu label={copy.filters} key={url({})}>
          {!!topics.size && (
            <section>
              <h2>{copy.topicsLabel}</h2>
              {[...topics].map(([key, row]) => facet('kategori', key, row.title, row.count))}
            </section>
          )}
          {!!popular.length && (
            <section>
              <h2>{copy.popular}</h2>
              <small>{copy.period}</small>
              {popular.map((post, i) => (
                <Link key={post.slug} href={base + '/' + post.slug}>
                  <b>{String(i + 1).padStart(2, '0')}</b>
                  {post.title}
                </Link>
              ))}
            </section>
          )}
          {!!years.length && (
            <section>
              <h2>{copy.archive}</h2>
              {years.map((year) => (
                <details key={year} open={year === (f.arsiv.slice(0, 4) || years[0])}>
                  <summary>{year}</summary>
                  {dates
                    .filter((d) => d.startsWith(year))
                    .map((d) => facet('arsiv', d, fmt.format(new Date(d + '-01')), months.get(d)))}
                </details>
              ))}
            </section>
          )}
          {!!tags.size && (
            <section>
              <h2>{copy.tagsLabel}</h2>
              <div className="journal-tags">{[...tags].map(([key, name]) => facet('etiket', key, name))}</div>
            </section>
          )}
        </FilterMenu>
        <div>
          <nav className="journal-sort" aria-label={copy.orderLabel}>
            {order
              .filter(([key]) => key || items.some((p) => p.featured))
              .map(([key, title]) => (
                <Link
                  key={key}
                  aria-current={
                    (f.sira || (items.some((p) => p.featured) ? '' : 'yeni')) === key ? 'true' : undefined
                  }
                  href={url({ sira: key })}
                >
                  {title}
                </Link>
              ))}
          </nav>
          <div className="journal-tags">
            {f.kategori && facet('kategori', f.kategori, (topics.get(f.kategori)?.title ?? f.kategori) + ' ×')}
            {f.arsiv && facet('arsiv', f.arsiv, f.arsiv + ' ×')}
            {f.etiket && facet('etiket', f.etiket, (tags.get(f.etiket) ?? f.etiket) + ' ×')}
          </div>
          <ArticleList items={page} locale={locale} copy={copy} />
          {pages > 1 && (
            <nav className="journal-pages">
              {f.sayfa > 1 && <Link href={url({ sayfa: f.sayfa - 1 })}>← {copy.prevPage}</Link>}
              <span>
                {f.sayfa} / {pages}
              </span>
              {f.sayfa < pages && <Link href={url({ sayfa: f.sayfa + 1 })}>{copy.nextPage} →</Link>}
            </nav>
          )}
        </div>
      </div>
    </>
  )
}
