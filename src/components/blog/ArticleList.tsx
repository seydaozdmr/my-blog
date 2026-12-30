import { minutes } from '@/lib/journal'
import type { BlogPost } from '@/lib/cms'
import { dateLabel, postPhoto } from '@/lib/blog'
import { localePath } from '@/lib/i18n'
import type journal from '@/lib/journal.json'
import Image from 'next/image'
import Link from 'next/link'
import type { Locale } from '@/lib/translations'

function cards(items: BlogPost[], locale: Locale) {
  return items.map((post) => ({
    href: localePath(locale, '/blog/' + post.slug),
    photo: postPhoto(post),
    alt: post.cover?.alt ?? '',
    title: post.title || post.slug,
    summary: post.summary ?? '',
    category: post.category,
    minutes: minutes(post),
    featured: post.featured,
    date: post.postDate,
    dateLabel: dateLabel(locale, post.postDate),
  }))
}

export function ArticleList({
  items,
  locale,
  copy,
}: {
  items: BlogPost[]
  locale: Locale
  copy: typeof journal.tr
}) {
  const matches = cards(items, locale)
  return (
    <>
      {!matches.length && <p role="status">{copy.noMatch}</p>}
      <div className="journal-cards">
        {matches.map((card) => (
          <article key={card.href}>
            <Link href={card.href}>
              <div className="journal-photo">
                <Image
                  fill
                  unoptimized={card.photo.startsWith('/media/')}
                  src={card.photo}
                  alt={card.alt}
                  sizes="(max-width:720px) 90vw, 43vw"
                />
              </div>
              <div className="journal-meta">
                {card.featured && <strong>{copy.featuredLabel}</strong>}
                <span>
                  {card.minutes} {copy.minutes}
                </span>
                {card.category && <span>{card.category}</span>}
                {card.dateLabel && <time dateTime={card.date}>{card.dateLabel}</time>}
              </div>
              <h2>{card.title}</h2>
              <p>{card.summary}</p>
              <span className="editorial-link">
                {copy.read} <span aria-hidden="true">↗</span>
              </span>
            </Link>
          </article>
        ))}
      </div>
    </>
  )
}
