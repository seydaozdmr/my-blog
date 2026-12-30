import { describe, it, expect, vi } from 'vitest'
import { NextRequest } from 'next/server'
import { middleware } from '@/middleware'
import { translatedPath, publishedAlternates } from '@/lib/i18n'
import { posts, article, dateLabel } from '@/lib/blog'
import { cms } from '@/lib/cms'

vi.mock('@/lib/cms', () => ({ cms:vi.fn() }))

describe('Blog', () => {
  it.each(['/blog','/blog/deneme'])('keeps %s in Turkish even with a language preference', path => {
    const res = middleware(new NextRequest('https://example.com' + path, {headers:{cookie:'NEXT_LOCALE=ru'}}))
    expect(res.headers.get('location')).toBeNull()
  })
  it('handles missing translations separately from services with the same slug', () => {
    const index = {tr:['/blog/deneme'],en:['deneme'],ru:['/blog/deneme']}
    expect(Object.keys(publishedAlternates('tr','/blog',index).languages)).toEqual(['tr','ru','x-default'])
    expect(translatedPath('en','/blog',index)).toBe('/blog')
    expect(translatedPath('en','/blog/deneme',index)).toBe('/blog')
    expect(translatedPath('en','/products/deneme',index)).toBe('/products/deneme')
    expect(Object.keys(publishedAlternates('tr','/blog/deneme',index).languages)).toEqual(['tr','ru','x-default'])
  })
  it('starts empty and does not invent fallback posts', async () => {
    vi.mocked(cms).mockResolvedValue(null)
    expect(await posts('tr')).toEqual([])
    await expect(article('tr','missing')).rejects.toThrow(/404/)
  })
  it('sorts published posts by date with a stable slug tie-breaker', async () => {
    const items = [{slug:'c',postDate:'2026-01-20'},{slug:'b',postDate:'2026-10-01'},{slug:'a',postDate:'2026-10-01'}]
    vi.mocked(cms).mockResolvedValue({'blog-en':items} as unknown as Awaited<ReturnType<typeof cms>>)
    expect((await posts('en')).map(post=>post.slug)).toEqual(['a','b','c'])
    expect(items[0].slug).toBe('c')
    expect(dateLabel('tr',items[0].postDate)).toBe('20 Ocak 2026')
    expect(dateLabel('en',undefined)).toBe('')
  })
})
