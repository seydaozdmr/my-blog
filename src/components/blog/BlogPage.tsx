import Link from 'next/link'
import { business, media, cms } from '@/lib/cms'
import { article, dateLabel, postPhoto, posts } from '@/lib/blog'
import { editorial } from '@/lib/editorial'
import { localePath, localizedUrl, siteUrl } from '@/lib/i18n'
import { renderMarkdown } from '@/lib/markdown'
import type { Locale } from '@/lib/translations'
import { PageMasthead } from '@/components/layout/PageMasthead'
import { ArticleList } from './ArticleList'
import { Explore } from './Explore'
import { Read } from './Read'
import { facetCodes, minutes, related, type Query } from '@/lib/journal'
import { notFound } from 'next/navigation'
import './blog.css'

export async function BlogPage({
  locale,
  query,
  parts,
}: {
  locale: Locale
  query: Promise<Query>
  parts?: string[]
}) {
  const { journal } = await editorial(locale)
  const items = await posts(locale)
  if (!items.length && parts) notFound()
  return (
    <>
      <PageMasthead
        locale={locale}
        section="blog"
        title={journal.title}
        image={media(journal.cover) ?? '/new_images/IMG_2058.webp'}
        position="50% 40%"
      >
        {journal.intro}
      </PageMasthead>
      <div className="inner-wrap journal">
        {items.length ? (
          <Explore items={items} copy={journal} locale={locale} query={await query} parts={parts} />
        ) : (
          <div className="journal-empty">
            <p>{journal.empty}</p>
            <Link className="editorial-link" href={localePath(locale, '/products')}>
              {journal.services} ↗
            </Link>
          </div>
        )}
      </div>
    </>
  )
}

export async function ArticlePage({ locale, slug }: { locale: Locale; slug: string }) {
  const post = await article(locale, slug)
  const { journal } = await editorial(locale)
  const company = await business()
  const items = await posts(locale)
  const codes = facetCodes(items, locale)
  const others = related(items, post, locale)
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.summary,
    inLanguage: locale,
    datePublished: post.postDate,
    keywords: post.tags,
    articleSection: post.category,
    mainEntityOfPage: localizedUrl(locale, '/blog/' + slug),
    image: siteUrl + (media(post.seoImage) ?? postPhoto(post)),
    author: post.author
      ? { '@type': 'Person', name: post.author }
      : { '@type': 'Organization', name: company.name },
    publisher: { '@type': 'Organization', name: company.name },
  }
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }}
      />
      {!(await cms())?.preview && <Read locale={locale} slug={slug} />}
      <article className="journal-story">
        <PageMasthead locale={locale} section="blog" title={post.title || slug} image={postPhoto(post)}>
          {post.summary}
        </PageMasthead>
        <div className="inner-wrap journal">
          <div className="reading-column">
            <Link className="editorial-link" href={localePath(locale, '/blog')}>
              ← {journal.back}
            </Link>
            <div className="journal-meta">
              {post.category && (
                <Link href={localePath(locale, '/blog/kategori/' + codes.category(post.category))}>
                  {post.category}
                </Link>
              )}
              {dateLabel(locale, post.postDate) && (
                <time dateTime={post.postDate}>{dateLabel(locale, post.postDate)}</time>
              )}
              <span>
                {minutes(post)} {journal.minutes}
              </span>
              {post.author && <span>{post.author}</span>}
            </div>
            <div className="reading-text" dangerouslySetInnerHTML={{ __html: renderMarkdown(post.body ?? '') }} />
            <div className="journal-tags">
              {[...new Set(post.tags)].map((tag) => (
                <Link key={tag} href={localePath(locale, '/blog/etiket/' + codes.tag(tag))}>
                  {tag}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </article>
      {!!others.length && (
        <section className="inner-wrap journal journal-more">
          <h2 className="editorial-heading">{journal.more}</h2>
          <ArticleList items={others} copy={journal} locale={locale} />
        </section>
      )}
    </>
  )
}
