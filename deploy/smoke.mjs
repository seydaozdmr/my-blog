import assert from 'node:assert/strict'
const origin = 'http://127.0.0.1:3000'
const sitemap = await (await fetch(origin + '/sitemap.xml')).text()
const paths = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => new URL(m[1]).pathname)
assert(paths.length >= 12, 'Missing sitemap')
for (const path of [...paths, '/privacy', '/en/privacy', '/ru/privacy']) {
  const res = await fetch(origin + path, { redirect: 'manual' })
  assert.equal(res.status, 200, path)
  const html = await res.text()
  assert.match(html, /<h1[ >]/, path)
  assert(html.includes('lang="' + (/^\/(en|ru)(?:\/|$)/.exec(path)?.[1] ?? 'tr') + '"'), path)
  assert(!html.includes('NEXT_HTTP_ERROR_FALLBACK'), path)
}
console.log('Verified CMS routes:', paths.length + 3)
