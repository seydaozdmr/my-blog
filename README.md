# CrownPro

Antalya ağaç bakım hizmetleri için Türkçe, İngilizce ve Rusça tanıtım sitesi.
Next.js 15 App Router, React 19, TypeScript ve Tailwind CSS kullanır.

## Kurulum ve kontroller

Node.js 22 LTS veya daha yeni bir LTS sürümü kullanın.

```sh
npm ci
npm run dev
```

Geliştirme adresi: http://localhost:3000

```sh
npm run lint        # ESLint
npm run typecheck   # TypeScript
npm test           # İçerik, yönlendirme, SEO, kartlar ve form testleri
npm run build      # Production derlemesi ve sayfa üretimi
npm start          # Production önizlemesi
npm run check      # Yukarıdaki kontrolleri sırayla çalıştırır
```

`package-lock.json` takip edilir; bağımlılıkları değiştirince kilit dosyasını da güncelleyin.

## Yapı

- `src/app/(tr)`: URL öneki olmayan Türkçe rotalar.
- `src/app/en`, `src/app/ru`: İngilizce ve Rusça rotalar.
- `src/components/pages`: Ana sayfa, hizmet listesi/detayı ve iletişim için ortak şablonlar.
- `src/components/layout/SiteLayout.tsx`: Her dil için sunucuda doğru `html lang` değeri ve ortak sayfa iskeleti.
- `src/lib/i18n.ts`: Dil rotaları, canonical ve karşılıklı `hreflang` bağlantıları.
- `src/lib/translations.ts`, `src/lib/contact.ts`: Arayüz ve iletişim çevirileri.
- `src/lib/mdUtils.ts`: Markdown ve frontmatter okuma/doğrulama.
- `src/lib/markdown.ts`: Sunucuda Markdown oluşturma; ham HTML ve tehlikeli URL protokolleri engellenir.
- `src/content/services/{tr,en,ru}`: Dil başına hizmet içerikleri.
- `public/images`, `public/new_images`: Optimize edilmiş WebP görselleri.
- `src/app/fonts`: Yerel Inter yazı tipi ve SIL Open Font License.
- `tests`: Davranış ve içerik tutarlılığı testleri.

Hakkımızda ve gizlilik politikası gibi uzun metinler dil başına ilgili sayfa dosyasında tutulur.

## Hostinger ve Site CMS

Üretimde yerel CI panelindeki CrownPro işini veya `~/Developer/yerel-ci/yerel-deploy.sh crownpro` komutunu kullanın.
`durum` sürümleri karşılaştırır. `deneme` imajı yerelde derler. Docker üretim derlemesi CMS_ENABLED=1 ile çalışır.
CMS_ORIGIN yalnızca sunucunun özel ağındaki Site CMS adresidir. Next.js, crownpro sitesinin yayın API’sini
her istekte okur. CMS kapalıysa sağlık kontrolü başarısız olur. Taslaklar sunulmaz.

CrownPro yönetimi https://antalyaagacbudama.com/admin/ adresinde açılır. Ortak CMS hesabınızla bu alanda ayrı oturum açın. Firma ve mesai bilgileri üç dilde ortaktır. Ana sayfa, tanıtım,
iletişim ve hizmet kayıtlarını dil bazında düzenleyin. Hizmetler için üç dilde aynı kodu kullanın.
Bir dilin ana sayfası yayından kaldırılırsa ziyaretçiler o dilin hizmet listesine yönlendirilir. Kaydet taslak oluşturur. Yayınla değişikliği yeni isteklere açar. Görsel seçilmezse paketli fotoğraf kullanılır.
Menü, alt bilgi, görseller, kurumsal bölümler, SEO, gizlilik ve form alanları panelden değişir.
Kaydedilen kaydın önizlemesi diğer alanların yayındaki sürümünü kullanır. Önizlemede betikler, harita ve form gönderimi kapalıdır.
İlk kurulumda 28 koleksiyonda 49 kayıt oluşur. Önceki şemaya yalnızca yeni alanlar ve koleksiyonlar eklenir. Geçişten önce yedek alınır.
Önce ortak CMS sürümünü yayınlayın. İki servis aynı özel anahtar dosyasını kullanır.
Caddy geçişi yalnızca bilinen CrownPro yapılandırmasını değiştirir.
Başarısız geçişte önceki imaj geri yüklenir. DNS geçişini geri almak için eski web kayıtlarını saklayın.

## Blog

CrownPro panelinde **TR · Blog yazıları → Yeni kayıt** yolunu kullanın. Başlık, özet, tarih ve Markdown metni zorunludur. Ara başlıklar için `##` kullanın. Yazar, kategori, kapak ve SEO alanları isteğe bağlıdır. Kapak seçilmezse site fotoğrafı kullanılır.

İlk kayıttan önce Ayarlar sekmesindeki URL kodunu kontrol edin. Aynı yazının EN ve RU çevirilerinde de aynı kodu girin. Kod küçük Latin harfleri, rakam ve tire içerebilir. Çeviri yoksa dil seçici ilgili blog listesine gider.

Taslağı kaydettikten sonra önizlemede yazı ve liste arasında geçiş yapabilirsiniz. Yayınla hemen görünür kılar. Tarih sıralama içindir. Yayından kaldırılan yazı listeden ve site haritasından çıkar.

**TR · Blog sayfası** ve diğer dil karşılıklarından liste başlığını, kapak görselini, menü etiketini, boş durum metnini ve SEO bilgilerini yönetin. Blog başlangıçta boştur. İkinci yazıyla arama görünür. İlk yayın öncesinde liste sayfası noindex olarak sunulur.

## CMS kapalıyken yerel içerik ekleme

Aynı slug ile üç dilde Markdown dosyası oluşturun:

```text
src/content/services/tr/yeni-hizmet.md
src/content/services/en/yeni-hizmet.md
src/content/services/ru/yeni-hizmet.md
```

```yaml
---
id: 10
title: "Hizmet başlığı"
description: "Kısa açıklama"
image: "/new_images/yeni-hizmet.webp"
imagePosition: "center"
order: 10
key: "yeni-hizmet"
comingSoon: false
---
```

`id` benzersiz tam sayı, `order` sayısal sıralama değeridir. `date` isteğe bağlıdır.
`comingSoon: true` olan hizmetler listelerde gösterilir; ana sayfa kartları bağlantısızdır,
detay sayfaları ve sitemap kayıtları üretilmez. İçeriğin yayına alınması için yeniden build gerekir.

Yeni JPEG/PNG görsellerini `public` altına koyup içerik veya bileşende kullanın; ardından:

```sh
npm run optimize:images
```

Bu komut kullanılan JPEG/PNG dosyalarını en fazla 1920 px olacak şekilde WebP’ye dönüştürür,
kod/içerik yollarını günceller ve dönüştürdüğü orijinalleri kaldırır. Kullanılmayan dosyaları silmez.

## CMS olmadan Vercel dağıtımı

Vercel projesinde **Next.js** preset’i, `npm ci` kurulum komutu ve `npm run build`
derleme komutu kullanılır. Output Directory varsayılan bırakılır; ortam değişkeni gerekmez.

İçerik sayfaları build sırasında önceden oluşturulur. Proje `output: 'export'` kullanmaz:
Vercel dil yönlendirmeleri için middleware ve görsel optimizasyonunu sağlar. Yalnızca dosya
barındıran başka bir platforma geçişte bunlar için ayrıca statik export uyarlaması gerekir.

`NEXT_LOCALE` çerezi kullanıcının seçimini bir yıl saklar. Ön ekli bir dil rotası doğrudan
açıldığında o dil kullanılır; doğrudan hizmet detayları bağlantının dilinde açılır. Diğer rotalarda önce çerez, sonra `Accept-Language` değerlendirilir.
Query parametreleri yönlendirmede korunur.

## İletişim ve kişisel veri

WhatsApp seçildiğinde ad, konu ve mesaj WhatsApp’a aktarılır. Gönderimi kullanıcı tamamlar. Gönder düğmesi /api/contact üzerinden mesajı CMS’ye kaydeder. Yönetici veya yayıncı Gelen Kutusu üzerinden mesajları okuyabilir ve silebilir. Aktif veritabanındaki mesajlar 90 gün sonra temizlenir.
CMS olmadan telefon, WhatsApp ve doğrudan e-posta bağlantıları kullanılabilir.

Mesaj kayıtlarını veya müşteri verilerini repoya eklemeyin. `src/content/messages/` Git’te
yok sayılır. Önceden takip edilen mesajlar çalışma ağacından kaldırılmıştır; mevcut Git
geçmişi değiştirilmemiştir. Bu dosyalar geçmiş commit’lerde bulunabilir.

## SEO

Canonical ve `tr`, `en`, `ru`, `x-default` alternatifleri ortak yardımcıdan üretilir.
Sitemap yalnızca aktif ve indekslenebilir sayfaları içerir. Gizlilik sayfaları `noindex` kalır.
Paylaşım görselleri ve yazı tipi yereldir; build sırasında harici font/emoji servisine ihtiyaç yoktur.

Build sonrası üretilmiş HTML’i kontrol etmek için:

```sh
npm run verify:build
```

## Bağımlılık denetimi

Next.js 15.5.29 kullanılır; Next.js içindeki PostCSS sürümü, `overrides` üzerinden doğrudan
bağımlılıktaki güncel 8.5.x sürümüyle eşitlenir.

18 Kasım 2026 denetiminde npm’in geliştirme araçları için bildirdiği kalan uyarılar aynı
Picomatch kaydına dayanıyordu: [GHSA-fc5q-39xc-vjpf](https://github.com/advisories/GHSA-fc5q-39xc-vjpf).
GitHub bu kaydı aynı gün geri çekmişti; npm veritabanı henüz bunu yansıtmıyordu. Uyarı gizlenmez,
`npm audit` çıktısı bu yüzden sıfır olmayabilir. Başka bir advisory görülürse ayrıca değerlendirilmelidir.

### Yönetim adresini geri alma

Kendi alan adında panel sunmayan eski bir sürüme dönmeden önce sunucuda yeni CrownPro
sürüm dizininden `bash deploy/restore-panel.sh` çalıştırın. Bu işlem sadece CrownPro
bloğunu önceki yönlendirmeye döndürür. Ardından önceki web ve gerekiyorsa CMS sürümüne dönün.
