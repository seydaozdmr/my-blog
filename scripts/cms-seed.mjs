import { readFileSync, readdirSync } from 'node:fs'
import matter from 'gray-matter'
import { homeCopy } from '../src/lib/homeCopy.ts'
import { contactCopy, contactEmail } from '../src/lib/contact.ts'
import about from '../src/lib/about.json' with { type: 'json' }

const schema = {}, entries = []
function collection(code, label, fields, singleton = true) {
  schema[code] = { label, singleton, fields: fields.map(([key, label, type = 'text', required = true]) =>
    ({ key, label, type, required })) }
  return (fields, slug = 'main') => entries.push({ collection: code, slug, fields })
}
collection('settings', 'Firma ve mesai', [
  ['phone', 'Telefon (90 ile başlayan 12 rakam)'], ['email', 'E-posta'], ['experience', 'Deneyim yılı', 'number'],
  ['projects', 'Tamamlanan proje sayısı', 'number'], ['opens', 'Açılış (SS:DD)'], ['closes', 'Kapanış (SS:DD)'],
])({ phone: '905511672228', email: contactEmail, experience: 4, projects: 500, opens: '08:00', closes: '18:00' })

for (const lang of ['tr', 'en', 'ru']) {
  const h = homeCopy[lang], c = contactCopy[lang], prefix = lang.toUpperCase() + ' · '
  const extra = {}, fields = []
  for (let i = 1; i <= 3; i++) {
    fields.push(['photo' + i, 'Slayt ' + i, 'image', false], ['caption' + i, 'Fotoğraf açıklaması ' + i],
      ['feature' + i, 'Öne çıkan hizmet ' + i], ['summary' + i, 'Hizmet özeti ' + i, 'textarea'])
    extra['caption' + i] = h.captions[i-1]
    extra['feature' + i] = h.services[i-1]
    extra['summary' + i] = h.descriptions[i-1]
  }
  collection('home-' + lang, prefix + 'Ana sayfa', [
    ['title', 'Başlık'], ['accent', 'Vurgu'], ['lead', 'Giriş', 'textarea'], ...fields,
    ['team', 'Ekip başlığı'], ['teamAccent', 'Ekip vurgusu'], ['teamBody', 'Ekip metni', 'textarea'],
    ['teamPhoto', 'Ekip görseli', 'image', false], ['visit', 'Keşif'], ['cta', 'Çağrı'], ['ctaAccent', 'Çağrı vurgusu'],
    ['seoTitle', 'SEO başlığı', 'text', false], ['seoDescription', 'SEO açıklaması', 'textarea', false],
  ])({ title: h.headline[0], accent: h.headline[1], lead: h.lead, ...extra, team: h.teamTitle[0],
    teamAccent: h.teamTitle[1], teamBody: h.teamBody, visit: h.visit, cta: h.contactTitle[0], ctaAccent: h.contactTitle[1] })
  collection('info-' + lang, prefix + 'Hakkımızda ve iletişim', [
    ['title', 'Hakkımızda başlığı'], ['intro', 'Giriş', 'textarea'], ['body', 'Tanıtım (paragraflar arasında boş satır)', 'textarea'],
    ['aboutPhoto', 'Hakkımızda görseli', 'image', false], ['contactTitle', 'İletişim başlığı'],
    ['contactIntro', 'İletişim açıklaması', 'textarea'], ['address', 'Adres'], ['contactPhoto', 'İletişim görseli', 'image', false],
  ])({ ...about[lang], contactTitle: c.title, contactIntro: c.subtitle, address: c.location })
  const add = collection('services-' + lang, prefix + 'Hizmetler', [
    ['title', 'Hizmet adı'], ['description', 'Özet', 'textarea'], ['body', 'Metin (Markdown)', 'textarea', false],
    ['order', 'Sıra', 'number'], ['comingSoon', 'Yakında', 'checkbox', false], ['cover', 'Kapak', 'image', false],
  ], false)
  const dir = 'src/content/services/' + lang
  for (const file of readdirSync(dir).filter(name => name.endsWith('.md'))) {
    const { data, content } = matter(readFileSync(dir + '/' + file, 'utf8'))
    add({ title: data.title, description: data.description, body: content, order: data.order,
      comingSoon: data.comingSoon ?? false }, file.slice(0, -3))
  }
}
process.stdout.write(JSON.stringify({ schema, entries }))
