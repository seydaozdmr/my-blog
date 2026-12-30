'use client'

import Image from 'next/image'
import { useEffect, useState, type ReactNode } from 'react'
import { homeCopy } from '@/lib/homeCopy'
import type { Locale } from '@/lib/translations'

const photos = ['dd1d9fab-968d-46c5-b071-ed347f55efa6', 'IMG_1378', 'IMG_2058']

export function HeroSlider({ locale, children, images, captions, controls }: {
  controls?: Partial<Record<'gallery'|'play'|'pause'|'previous'|'next',string>>
  locale: Locale; children: ReactNode; images?: (string | undefined)[]; captions?: string[]
}) {
  const copy = homeCopy[locale]
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onMotion = () => setPlaying(!motion.matches)
    const onVisibility = () => setVisible(!document.hidden)
    onMotion()
    onVisibility()
    motion.addEventListener('change', onMotion)
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      motion.removeEventListener('change', onMotion)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])

  useEffect(() => {
    if (!playing || !visible) return
    const timer = window.setTimeout(() => setIndex((index + 1) % photos.length), 5000)
    return () => window.clearTimeout(timer)
  }, [index, playing, visible])

  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="landscape" role="group" aria-label={(controls?.gallery ?? copy.gallery)}>
        {photos.map((file, i) => (
          <Image key={file} unoptimized={!!images?.[i]} src={images?.[i] ?? '/new_images/' + file + '.webp'} width={1200} height={1600}
            sizes="(max-width: 760px) 100vw, 73vw" priority={i === 0} alt={captions?.[i] ?? copy.captions[i]}
            aria-hidden={i !== index} className={i === index ? 'scene current' : 'scene'} />
        ))}
      </div>
      {children}
      <div className="gallery-bar wrap">
        <div className="photo-note" aria-live={playing ? 'off' : 'polite'}>
          <span id="count">0{index + 1} / 03</span><span>{captions?.[index] ?? copy.captions[index]}</span>
        </div>
        <div className="controls">
          <button type="button" aria-label={playing ? (controls?.pause ?? copy.pause) : (controls?.play ?? copy.play)} onClick={() => setPlaying(!playing)}>{playing ? 'Ⅱ' : '▶'}</button>
          <button type="button" aria-label={(controls?.previous ?? copy.previous)} onClick={() => setIndex((index + photos.length - 1) % photos.length)}>←</button>
          <button type="button" aria-label={(controls?.next ?? copy.next)} onClick={() => setIndex((index + 1) % photos.length)}>→</button>
        </div>
      </div>
    </section>
  )
}
