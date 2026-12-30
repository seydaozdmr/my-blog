import { readFileSync, readdirSync } from 'node:fs'
import journal from '../src/lib/journal.json' with { type: 'json' }
import editorial from '../src/lib/editorial.json' with { type: 'json' }
import { dict } from '../src/lib/translations.ts'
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
  ['name','Firma adı'], ['logo','Logo (açık renk)','image',false], ['map','Google Maps yerleştirme adresi','url',false],
  ['district','İlçe'], ['city','İl'], ['zip','Posta kodu'], ['latitude','Enlem'], ['longitude','Boylam'], ['prices','Fiyat aralığı'],
  ...['Instagram','Facebook','Youtube','Tiktok'].map(label=>['social'+label,label,'url',false]),
  ['phone', 'Telefon (90 ile başlayan 12 rakam)'], ['email', 'E-posta'], ['experience', 'Deneyim yılı', 'number'],
  ['projects', 'Tamamlanan proje sayısı', 'number'], ['opens', 'Açılış (SS:DD)'], ['closes', 'Kapanış (SS:DD)'],
] )({ name:'CrownPro', district:'Muratpaşa', city:'Antalya', zip:'07000', latitude:'36.8969', longitude:'30.7133', prices:'₺₺₺',
  socialInstagram:'https://www.instagram.com/crownprotr/', socialFacebook:'https://www.facebook.com/crownprotr',
  socialYoutube:'https://www.youtube.com/@crownprotr', socialTiktok:'https://www.tiktok.com/@crownprotr',
  map:'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d102123.83619428958!2d30.65089354179688!3d36.89023849999999!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x14c39aaeddadadc1%3A0x95c69f73f9e32e33!2sAntalya%20Merkez%2C%20Antalya!5e0!3m2!1str!2str!4v1682343456789!5m2!1str!2str', phone: '905511672228', email: contactEmail, experience: 4, projects: 500, opens: '08:00', closes: '18:00' })

for (const lang of ['tr', 'en', 'ru']) {
  const h = homeCopy[lang], c = contactCopy[lang], prefix = lang.toUpperCase() + ' · '
  const seo = [['seoTitle','SEO başlığı','text',false],['seoDescription','SEO açıklaması','textarea',false],['seoImage','Paylaşım görseli','image',false]]
  collection('blog-'+lang, prefix+'Blog yazıları', [
    ['title','Başlık'], ['summary','Kısa özet','textarea'], ['postDate','Yazı tarihi'],
    ['category','Konu başlığı','text',false], ['tags','Etiketler','list',false],
    ['featured','Öne çıkan yazı','checkbox',false], ['author','Yazar','text',false],
    ['body','Yazı (Markdown, ara başlık için ## kullanın)','textarea'],
    ['cover','Kapak fotoğrafı','image',false], ...seo,
  ], false)
  collection('journal-'+lang, prefix+'Blog sayfası', [
    ['menu','Menü etiketi'], ['title','Sayfa başlığı'], ['intro','Giriş','textarea'],
    ['empty','Henüz yazı yok mesajı'], ['services','Hizmetler bağlantısı'], ['read','Okuma bağlantısı'],
    ['back','Listeye dön'], ['more','Diğer yazılar'], ['search','Arama etiketi'], ['noMatch','Sonuç yok mesajı'],
    ['topics','Konu seçenekleri','list',false], ['tagOptions','Etiket seçenekleri','list',false],
    ['filters','Filtreler'],
    ['topicsLabel','Konu başlığı'],
    ['tagsLabel','Etiket başlığı'],
    ['archive','Arşiv başlığı'],
    ['popular','Okunanlar başlığı'],
    ['period','İstatistik dönemi'],
    ['featuredLabel','Öne çıkan etiketi'],
    ['minutes','Okuma süresi birimi'],
    ['orderLabel','Sıralama'],
    ['latest','Yeni'],
    ['oldest','Eski'],
    ['rank','Popüler'],
    ['reset','Filtre sıfırlama'],
    ['nextPage','Sonraki'],
    ['prevPage','Önceki'],
    ['clear','Aramayı temizle'], ['cover','Sayfa kapağı','image',false], ...seo,
  ])(journal[lang])
  const extra = {}, fields = []
  for (let i = 1; i <= 3; i++) {
    fields.push(['photo' + i, 'Slayt ' + i, 'image', false], ['caption' + i, 'Fotoğraf açıklaması ' + i],
      ['feature' + i, 'Öne çıkan hizmet ' + i], ['summary' + i, 'Hizmet özeti ' + i, 'textarea'])
    fields.push(['featuredImage'+i,'Hizmet fotoğrafı '+i,'image',false],['featuredSlug'+i,'Hizmet kodu '+i])
    extra['featuredSlug'+i] = ['guvenli-agac-kesimi','palmiye-budama','agac-kablolama-destekleme'][i-1]
    extra['caption' + i] = h.captions[i-1]
    extra['feature' + i] = h.services[i-1]
    extra['summary' + i] = h.descriptions[i-1]
  }
  const controls = {discover:'Keşfet', teamMenu:'Ekip menüsü', gallery:'Galeri', pause:'Durdur', play:'Oynat', previous:'Önceki', next:'Sonraki',teamLabel:'Ekip etiketi',teamLink:'Ekip bağlantısı'}
  for (const [key,label] of Object.entries(controls)) { fields.push([key,label]); extra[key] = key === 'teamMenu' ? h.team : h[key] }
  collection('home-' + lang, prefix + 'Ana sayfa', [
    ['title', 'Başlık'], ['accent', 'Vurgu'], ['lead', 'Giriş', 'textarea'], ...fields,
    ['expertise','Uzmanlık başlığı'],['expertiseAccent','Uzmanlık vurgusu'],['whatsapp','WhatsApp düğmesi'],
    ['team', 'Ekip başlığı'], ['teamAccent', 'Ekip vurgusu'], ['teamBody', 'Ekip metni', 'textarea'],
    ['teamPhoto', 'Ekip görseli', 'image', false], ['visit', 'Keşif'], ['cta', 'Çağrı'], ['ctaAccent', 'Çağrı vurgusu'],
    ['seoImage','Paylaşım görseli','image',false],['seoTitle', 'SEO başlığı', 'text', false], ['seoDescription', 'SEO açıklaması', 'textarea', false],
  ])({ title: h.headline[0], accent: h.headline[1], lead: h.lead, ...extra, expertise:h.expertise[0], expertiseAccent:h.expertise[1], whatsapp:'WhatsApp', team: h.teamTitle[0],
    teamAccent: h.teamTitle[1], teamBody: h.teamBody, visit: h.visit, cta: h.contactTitle[0], ctaAccent: h.contactTitle[1] })
  collection('info-' + lang, prefix + 'Hakkımızda ve iletişim', [
    ['title', 'Hakkımızda başlığı'], ['intro', 'Giriş', 'textarea'], ['body', 'Tanıtım (paragraflar arasında boş satır)', 'textarea'],
    ...[1,2,3].map(i=>['photo'+i,'Hakkımızda fotoğrafı '+i,'image',false]),
    ['productsPhoto','Hizmet listesi kapağı','image',false],
    ...['about','products','contact','privacy'].flatMap((page,i)=>{
      const label=['Hakkımızda','Hizmetler','İletişim','Gizlilik'][i]
      return [[page+'TitleSeo',label+' SEO başlığı','text',false],[page+'DescriptionSeo',label+' SEO açıklaması','textarea',false],
        [page+'ImageSeo',label+' paylaşım görseli','image',false]]
    }),
    ['aboutPhoto', 'Hakkımızda görseli', 'image', false], ['contactTitle', 'İletişim başlığı'],
    ['contactIntro', 'İletişim açıklaması', 'textarea'], ['address', 'Adres'], ['contactPhoto', 'İletişim görseli', 'image', false],
  ])({ ...Object.fromEntries(Object.entries(editorial[lang].seo).filter(([key])=>!key.startsWith('home')).map(([key,value])=>[key+'Seo',value])), ...about[lang], contactTitle: c.title, contactIntro: c.subtitle, address: c.location })
  const labels = {
    about: ['Rozet','Rozet altı','Üst yazı','Başlık','Vurgu','Keşif düğmesi','Değerler üst yazısı','Değerler başlığı','Sertifika başlığı','Standartlar','Paragraf 1','Paragraf 2','Paragraf 3','Çağrı açıklaması','Çağrı başlığı','Mesaj düğmesi',...Array.from({length:4},(_,i)=>['Değer '+(i+1),'Açıklama '+(i+1)]).flat(),'Proje etiketi','Deneyim etiketi','Acil hizmet etiketi','Acil saatler','Memnuniyet etiketi','Memnuniyet oranı'],
    privacy: ['Başlık',...[1,2,3,4,5,6].map(i=>'Bölüm '+i),'Form başlığı','IP başlığı','Hak 1','Hak 2','Hak 3','Hak 4','Ad sütunu','Amaç sütunu','Süre sütunu','Çerez','Amaç','Süre','Güncelleme','Giriş','İletişim formu','IP adresi','Çerezler','Dil','Tercihler','Üçüncü taraflar','Haklar','Başvuru'],
  }
  for (const kind of ['about','privacy']) {
    const values = editorial[lang][kind]
    collection(kind+'-'+lang,prefix+(kind==='about'?'Kurumsal bölümler':'Gizlilik'),
      Object.keys(values).map((key,i)=>[key,labels[kind][i],editorial.tr[kind][key].length>65?'textarea':'text',!!editorial.ru[kind][key]]))(values)
  }
  const form = Object.fromEntries(Object.entries(c).filter(([key])=>!['title','subtitle','location'].includes(key)))
  form.subjects = c.subjects.join('\n')
  collection('form-'+lang,prefix+'İletişim formu',Object.keys(form).map(key=>[key,key==='subjects'?'Konular (satır başına bir konu)':contactCopy.tr[key].slice(0,88),key==='subjects'||form[key].length>65?'textarea':'text']))(form)
  const ui = {}, uiFields = []
  for (const [group,keys] of Object.entries({
    hero:['tagline'], about:['label'], services:['subtitle','learnMore','viewAll'], productsPage:['heroTitle'],
    footer:Object.keys(dict.tr.footer), productList:Object.keys(dict.tr.productList).filter(k=>!['comingSoonBtn','comingSoonBadge'].includes(k)),
    serviceDetail:Object.keys(dict.tr.serviceDetail)
  })) {
    for (const key of keys) {
      const id = group+'_'+key
      const label = {hero:'Üst',about:'Menü',services:'Hizmet',productsPage:'Liste',footer:'Alt',productList:'Kart',serviceDetail:'Detay'}[group]
      uiFields.push([id,(label+' · '+dict.tr[group][key]).slice(0,96),dict.tr[group][key].length>65?'textarea':'text'])
      ui[id]=dict[lang][group][key]
    }
  }
  collection('ui-'+lang,prefix+'Menü, hizmetler ve alt bilgi',uiFields)(ui)
  const add = collection('services-' + lang, prefix + 'Hizmetler', [
    ['title', 'Hizmet adı'], ['description', 'Özet', 'textarea'], ['body', 'Metin (Markdown)', 'textarea', false],
    ['seoTitle','SEO başlığı','text',false],['seoDescription','SEO açıklaması','textarea',false],['seoImage','Paylaşım görseli','image',false],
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
