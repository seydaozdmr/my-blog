'use client'
import { useEffect } from 'react'

export function Read({ locale, slug }: { locale: string; slug: string }) {
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>
    function schedule() {
      clearTimeout(timer)
      if (document.visibilityState !== 'visible' || navigator.webdriver) return
      timer = setTimeout(() => {
        document.removeEventListener('visibilitychange', schedule)
        const query = new URLSearchParams({ lang: locale, slug })
        fetch('/api/read?' + query, { method: 'POST', headers: { 'X-Journal': 'read' } }).catch(() => {})
      }, 4000)
    }
    schedule()
    document.addEventListener('visibilitychange', schedule)
    return () => {
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', schedule)
    }
  }, [locale, slug])
  return null
}
