import assert from 'node:assert/strict'
const origin = 'http://127.0.0.1:3000'
const sitemap = await (await fetch(origin + '/sitemap.xml')).text()
const paths = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => new URL(m[1]).pathname)
for (const prefix of ['', '/en', '/ru']) {
  for (const base of ['/products', '/contact', '/about']) assert(paths.includes(prefix + base), 'Missing route ' + prefix + base)
  const blog = prefix + '/blog'
  assert.equal(paths.includes(blog), paths.some(path => path.startsWith(blog + '/')), 'Blog index visibility')
  if (!paths.includes(blog)) paths.push(blog)
  if (!paths.includes(prefix || '/')) {
    const res = await fetch(origin + (prefix || '/'), { redirect: 'manual' })
    assert.equal(res.headers.get('location'), prefix + '/products')
  }
}
for (const path of [...paths, '/privacy', '/en/privacy', '/ru/privacy']) {
  const res = await fetch(origin + path, { redirect: 'manual' })
  assert.equal(res.status, 200, path)
  const html = await res.text()
  if (path.endsWith('/contact')) assert(html.includes('action="/api/contact"'), path)
  assert.match(html, /<h1[ >]/, path)
  assert(html.includes('lang="' + (/^\/(en|ru)(?:\/|$)/.exec(path)?.[1] ?? 'tr') + '"'), path)
  assert(!html.includes('NEXT_HTTP_ERROR_FALLBACK'), path)
}
console.log('Verified CMS routes:', paths.length + 3)

// A malformed address must reach the private CMS validator and never create a row.
const rejected = await fetch(origin + '/api/contact', {
  method:'POST', headers:{origin, 'Content-Type':'application/json'},
  body:JSON.stringify({locale:'tr', name:'Smoke', email:'invalid', subject:'Smoke', message:'Smoke'}),
})
assert.equal(rejected.status,400,'Contact validation')
