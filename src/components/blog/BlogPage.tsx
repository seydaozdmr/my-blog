import Link from 'next/link'
import { business, media, type BlogPost } from '@/lib/cms'
import { article, dateLabel, postPhoto, posts } from '@/lib/blog'
import { editorial } from '@/lib/editorial'
import { localePath, localizedUrl, siteUrl } from '@/lib/i18n'
import { renderMarkdown } from '@/lib/markdown'
import type { Locale } from '@/lib/translations'
import { PageMasthead } from '@/components/layout/PageMasthead'
import { ArticleList } from './ArticleList'
import './blog.css'

function cards(items: BlogPost[], locale: Locale) {
  return items.map(post => ({
    href: localePath(locale, '/blog/' + post.slug), photo: postPhoto(post), alt: post.cover?.alt ?? '',
    title: post.title || post.slug, summary: post.summary ?? '', category: post.category,
    date: post.postDate, dateLabel: dateLabel(locale, post.postDate),
  }))
}

export async function BlogPage({ locale }: {locale:Locale}) {
  const {journal} = await editorial(locale)
  const items = await posts(locale)
  return <>
    <PageMasthead locale={locale} section="blog" title={journal.title}
      image={media(journal.cover) ?? '/new_images/IMG_2058.webp'} position="50% 40%">
      {journal.intro}
    </PageMasthead>
    <div className="inner-wrap journal">
      {items.length ? <ArticleList cards={cards(items,locale)} copy={journal} locale={locale} searchable /> :
        <div className="journal-empty">
          <p>{journal.empty}</p>
          <Link className="editorial-link" href={localePath(locale,'/products')}>{journal.services} ↗</Link>
        </div>}
    </div>
  </>
}

export async function ArticlePage({ locale, slug }: {locale:Locale; slug:string}) {
  const post = await article(locale, slug)
  const {journal} = await editorial(locale)
  const company = await business()
  const others = (await posts(locale)).filter(item=>item.slug !== slug).slice(0,2)
  const schema = {
    '@context':'https://schema.org', '@type':'BlogPosting',
    headline:post.title, description:post.summary, inLanguage:locale, datePublished:post.postDate,
    articleSection:post.category, mainEntityOfPage:localizedUrl(locale,'/blog/'+slug),
    image:siteUrl + (media(post.seoImage) ?? postPhoto(post)),
    author:post.author ? {'@type':'Person',name:post.author} : {'@type':'Organization',name:company.name},
    publisher:{'@type':'Organization',name:company.name},
  }
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema).replace(/</g,'\\u003c')}} />
    <article className="journal-story">
      <PageMasthead locale={locale} section="blog" title={post.title || slug} image={postPhoto(post)}>
        {post.summary}
      </PageMasthead>
      <div className="inner-wrap journal">
        <div className="reading-column">
          <Link className="editorial-link" href={localePath(locale,'/blog')}>← {journal.back}</Link>
          <div className="journal-meta">
            {post.category && <span>{post.category}</span>}
            {dateLabel(locale,post.postDate) && <time dateTime={post.postDate}>{dateLabel(locale,post.postDate)}</time>}
            {post.author && <span>{post.author}</span>}
          </div>
          <div className="reading-text" dangerouslySetInnerHTML={{__html:renderMarkdown(post.body ?? '')}} />
        </div>
      </div>
    </article>
    {!!others.length && <section className="inner-wrap journal journal-more">
      <h2 className="editorial-heading">{journal.more}</h2>
      <ArticleList cards={cards(others,locale)} copy={journal} locale={locale} />
    </section>}
  </>
}
