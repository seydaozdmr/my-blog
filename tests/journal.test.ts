import { describe, it, expect, vi } from 'vitest'
import {
  archiveMonth,
  facetCodes,
  code,
  decodePath,
  parseFilters,
  filterUrl,
  minutes,
  related,
  selectPosts,
} from '@/lib/journal'
import { internalCms } from '@/lib/cmsInternal'
import { POST } from '@/app/api/read/route'

vi.mock('@/lib/cmsInternal', () => ({ internalCms: vi.fn() }))
const posts = Array.from({ length: 8 }, (_, i) => ({
  slug: 'p' + i,
  title: 'Yazı ' + i,
  category: i % 2 ? 'Peyzaj' : 'Ağaç Bakımı',
  tags: i === 4 ? ['Çam', 'Bahçe'] : ['Bahçe'],
  postDate: i < 5 ? '2026-12-20' : '2025-10-01',
  body: i === 4 ? 'İğne yapraklı' : 'Budama',
  featured: i === 6,
}))
const ranked = new Map(posts.map((p, i) => [p.slug, i]))
const run = (query: Record<string, string>) => selectPosts(posts, 'tr', parseFilters(query), ranked)
describe('Blog discovery', () => {
  it('ignores invalid and incomplete draft dates in the archive', () => {
    for (const date of [undefined, '2026-13-01', '2026-02-29', '2026-12']) expect(archiveMonth(date)).toBe('')
    expect(archiveMonth('2024-02-29')).toBe('2024-02')
  })
  it('keeps unknown query filters out of canonical paths when changing sort order', () => {
    const index = { kategori: new Set(['bakim']), etiket: new Set(['cam']), arsiv: new Set<string>() }
    const f = parseFilters({ kategori: 'missing', etiket: 'cam', sira: 'eski' })
    expect(filterUrl('/blog', f, index)).toBe('/blog/etiket/cam?kategori=missing&sira=eski')
  })
  it('separates distinct labels that share a search spelling', () => {
    const items = ['Kâr', 'Kar'].map((tag, i) => ({ slug: String(i), tags: [tag], category: tag }))
    const keys = facetCodes(items, 'tr')
    expect(keys.tag('Kar')).toBe('kar')
    expect(keys.tag('Kâr')).not.toBe('kar')
    const f = parseFilters({ etiket: keys.tag('Kâr'), kategori: keys.category('Kâr') })
    expect(selectPosts(items, 'tr', f, new Map()).page).toEqual([items[0]])
    expect(selectPosts(items, 'tr', parseFilters({ ara: 'kar' }), new Map()).page).toHaveLength(2)
  })
  it('combines categories, tags, body search and archive, preserving an encoded URL', () => {
    const f = parseFilters({ ara: 'igne bahçe', etiket: 'cam', arsiv: '2026-12' }, ['kategori', 'agac-bakimi'])
    expect(filterUrl('/blog', f)).toBe('/blog/kategori/agac-bakimi?etiket=cam&arsiv=2026-12&ara=igne+bah%C3%A7e')
    expect(selectPosts(posts, 'tr', f, ranked).page).toEqual([posts[4]])
    expect(run({ arsiv: '2025-10', etiket: 'cam' }).page).toEqual([])
    expect(decodePath(['etiket', encodeURIComponent('сосна')])).toEqual(['etiket', 'сосна'])
    expect(decodePath(['etiket', '%zz'])).toEqual(['invalid'])
    expect(code('Уход за деревьями', 'ru')).toBe('уход-за-деревьями')
    expect(filterUrl('/blog', parseFilters({}, ['arsiv', '2026', '12']))).toBe('/blog/arsiv/2026/12')
  })
  it('paginates, honors explicit ordering and hides sparse stats', () => {
    expect(run({}).page[0]).toBe(posts[6])
    expect(run({ sira: 'yeni' }).page[0]).toBe(posts[0])
    expect(run({ sira: 'eski' }).page[0]).toBe(posts[7])
    expect(run({ sira: 'populer' }).page[0]).toBe(posts[7])
    expect(run({ sayfa: '2' }).page).toHaveLength(2)
    expect(run({}).popular).toHaveLength(5)
    expect(selectPosts(posts, 'tr', parseFilters({}), new Map([['p0', 2]])).popular).toEqual([])
    expect(related(posts, posts[0], 'tr')[0]).toBe(posts[2])
    expect(minutes({ ...posts[0], body: 'word '.repeat(201) })).toBe(2)
  })
  it('filters bots and cross-origin calls and sends an opaque visitor identifier', async () => {
    const origin = 'https://antalyaagacbudama.com'
    const read = (agent: string, source = origin) =>
      POST(
        new Request(origin + '/api/read?lang=ru&slug=tree', {
          method: 'POST',
          headers: {
            origin: source,
            host: 'antalyaagacbudama.com',
            'user-agent': agent,
            'x-real-ip': '192.0.2.2',
            'x-journal': 'read',
          },
        }),
      )
    expect((await read('Googlebot')).status).toBe(403)
    expect((await read('Browser', 'https://example.org')).status).toBe(403)
    expect(internalCms).not.toHaveBeenCalled()
    vi.mocked(internalCms).mockResolvedValueOnce(Response.json({ ok: true }))
    expect((await read('Browser')).status).toBe(204)
    expect(JSON.parse(String(vi.mocked(internalCms).mock.calls[0][1].body))).toEqual({
      locale: 'ru',
      slug: 'tree',
      visitor: expect.stringMatching(/^[a-f0-9]{64}$/),
    })
  })
})
