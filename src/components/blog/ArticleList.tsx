'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import type { Locale } from '@/lib/translations'

export type Card = {
  href:string; photo:string; alt:string; title:string; summary:string; category?:string; date?:string; dateLabel:string
}

interface Props {
  cards: Card[]
  locale: Locale
  copy: {search:string;clear:string;noMatch:string;read:string}
  searchable?: boolean
}

export function ArticleList({ cards, locale, copy, searchable }: Props) {
  const [search, setSearch] = useState('')
  const normalize = (value:string) => value.toLocaleLowerCase(locale).normalize('NFC')
  const query = normalize(search.trim())
  const matches = cards.filter(card => normalize([card.title,card.summary,card.category].join(' ')).includes(query))
  return <>
    {searchable && cards.length > 1 && <div className="journal-search">
      <input type="search" value={search} onChange={e=>setSearch(e.target.value)} placeholder={copy.search} aria-label={copy.search} />
      {search && <button type="button" onClick={()=>setSearch('')}>{copy.clear}</button>}
    </div>}
    {!matches.length && <p role="status">{copy.noMatch}</p>}
    <div className="journal-cards">
      {matches.map(card => <article key={card.href}>
        <Link href={card.href}>
          <div className="journal-photo">
            <Image fill unoptimized={card.photo.startsWith('/media/')} src={card.photo} alt={card.alt} sizes="(max-width:720px) 90vw, 43vw" />
          </div>
          <div className="journal-meta">{card.category && <span>{card.category}</span>}
            {card.dateLabel && <time dateTime={card.date}>{card.dateLabel}</time>}
          </div>
          <h2>{card.title}</h2>
          <p>{card.summary}</p>
          <span className="editorial-link">{copy.read} <span aria-hidden="true">↗</span></span>
        </Link>
      </article>)}
    </div>
  </>
}
