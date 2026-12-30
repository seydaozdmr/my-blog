'use client'

import { usePathname, useRouter } from 'next/navigation'
import { getPathLocale, localePath, stripLocale } from '@/lib/i18n'

export function LanguageSwitcher() {
  const pathname = usePathname()
  const router = useRouter()

  const currentLocale = getPathLocale(pathname)
  const isEn = currentLocale === 'en'
  const isRu = currentLocale === 'ru'
  const isTr = currentLocale === 'tr'
  const basePath = stripLocale(pathname)

  function switchTo(locale: 'tr' | 'en' | 'ru') {
    document.cookie = `NEXT_LOCALE=${locale}; path=/; max-age=31536000`
    router.push(localePath(locale, basePath) + window.location.search + window.location.hash)
  }

  return (
    <div className="fixed bottom-6 right-6 max-sm:static max-sm:justify-center max-sm:rounded-none z-50 flex items-center gap-1 bg-white/95 backdrop-blur-sm border border-gray-200 rounded-full px-3 py-1.5 shadow-lg text-sm font-semibold">
      <button
        onClick={() => switchTo('tr')}
        className={`px-2 py-0.5 rounded-full transition-colors ${isTr ? 'bg-[#233b2d] text-white' : 'text-[#536452] hover:text-[#172c22]'}`}
        aria-label="Türkçe"
      >
        TR
      </button>
      <span className="text-gray-300">|</span>
      <button
        onClick={() => switchTo('en')}
        className={`px-2 py-0.5 rounded-full transition-colors ${isEn ? 'bg-[#233b2d] text-white' : 'text-[#536452] hover:text-[#172c22]'}`}
        aria-label="English"
      >
        EN
      </button>
      <span className="text-gray-300">|</span>
      <button
        onClick={() => switchTo('ru')}
        className={`px-2 py-0.5 rounded-full transition-colors ${isRu ? 'bg-[#233b2d] text-white' : 'text-[#536452] hover:text-[#172c22]'}`}
        aria-label="Русский"
      >
        RU
      </button>
    </div>
  )
}
