import { publishedAlternates, translatedPath } from '@/lib/i18n'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { media, published } from '@/lib/cms'

afterEach(() => {
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
})

describe('CrownPro CMS', () => {
  it('accepts only media under the CrownPro namespace', () => {
    const path = '/media/crownpro/7b2a-1d'
    expect(media({ path, alt: 'Tree' })).toBe(path)
    for (const invalid of ['/media/tufan/id', '/media/crownpro/../other', 'https://example.com/a']) {
      expect(media({ path: invalid, alt: '' })).toBeUndefined()
    }
  })

  it('reads the public endpoint and rejects another site or incomplete snapshots', async () => {
    vi.stubEnv('CMS_ORIGIN', 'http://cms.test')
    const content = Object.fromEntries(['settings', ...['tr', 'en', 'ru'].flatMap(lang =>
      ['home', 'info', 'services'].map(name => name + '-' + lang))].map(name => [name, []]))
    const fetcher = vi.fn().mockResolvedValueOnce(Response.json({ slug: 'crownpro', content }))
      .mockResolvedValueOnce(Response.json({ slug: 'tufan', content }))
      .mockResolvedValueOnce(Response.json({ slug: 'crownpro', content: { settings: [] } }))
    vi.stubGlobal('fetch', fetcher)
    expect(await published()).toEqual(content)
    expect(fetcher.mock.calls[0][0].href).toBe('http://cms.test/api/v1/sites/crownpro')
    await expect(published()).rejects.toThrow('Invalid CMS')
    await expect(published()).rejects.toThrow('Missing CMS')
  })
})

it('omits unavailable translations and switches to the target catalogue', () => {
  const index = { tr: [], en: ['tree'], ru: [] }
  const path = '/products/tree'
  expect(translatedPath('ru', path, index)).toBe('/products')
  expect(translatedPath('en', path, index)).toBe(path)
  expect(Object.keys(publishedAlternates('en', path, index).languages)).toEqual(['en'])
})

it('routes withdrawn landing pages to the catalogue and removes their alternates', () => {
  const index = { tr: ['/'], en: [], ru: ['/'] }
  expect(translatedPath('en', '/', index)).toBe('/products')
  expect(Object.keys(publishedAlternates('tr', '/', index).languages)).toEqual(['tr', 'ru', 'x-default'])
  expect(translatedPath('en', '/', undefined)).toBe('/')
})
