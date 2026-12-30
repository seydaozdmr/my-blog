import { business } from '@/lib/cms'
import { getAlternates } from '@/lib/i18n'
import { Metadata } from 'next'
import { PageMasthead } from '@/components/layout/PageMasthead'

export const metadata: Metadata = {
  title: 'Gizlilik Politikası',
  description: 'CrownPro gizlilik politikası — kişisel verileriniz ve çerez kullanımı hakkında bilgi.',
  alternates: getAlternates('tr', '/privacy'),
  robots: { index: false, follow: false },
}

export default async function PrivacyPage() {
  const company = await business()
  return (
    <>
      <PageMasthead locale="tr" section="privacy" title="Gizlilik Politikası" />
      <div className="inner-wrap policy-page">
        <div className="reading-column space-y-8">
          <div>
            <p className="text-sm text-stone-600">Son güncelleme: 18 Kasım 2026</p>
          </div>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-gray-800">1. Genel Bilgi</h2>
            <p className="text-gray-600 leading-relaxed">
              Bu gizlilik politikası, <strong>CrownPro</strong> (<a href="https://antalyaagacbudama.com" className="text-[#37543d] hover:underline">antalyaagacbudama.com</a>) web sitesinin ziyaretçilerine ait verilerin nasıl toplandığını, kullanıldığını ve korunduğunu açıklamaktadır.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-gray-800">2. Toplanan Veriler</h2>
            <h3 className="font-semibold text-gray-700">İletişim Formu</h3>
            <p className="text-gray-600 leading-relaxed">
              İletişim formuna yazdığınız ad soyad, e-posta adresi, isteğe bağlı telefon numarası, konu ve mesaj, cihazınızdaki e-posta uygulamasında taslak hazırlamak için kullanılır. Form bu bilgileri site sunucusuna göndermez veya dosyaya kaydetmez. Taslağı e-posta uygulamanızda gönderirseniz mesajınız bize ulaşır ve talebinize yanıt vermek için kullanılır. WhatsApp’ı seçerseniz adınız, konu ve mesajınız taslak oluşturmak için WhatsApp’a aktarılır. Mesajı uygulamada gönderirsiniz.
            </p>
            <h3 className="font-semibold text-gray-700 mt-4">IP Adresi</h3>
            <p className="text-gray-600 leading-relaxed">
              Form siteye bir gönderim isteği yapmadığı için form gönderimine ait bir IP kaydı oluşturulmaz.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-gray-800">3. Çerez (Cookie) Kullanımı</h2>
            <p className="text-gray-600 leading-relaxed">
              Sitemiz yalnızca <strong>bir adet fonksiyonel çerez</strong> kullanmaktadır:
            </p>
            <div className="overflow-x-auto bg-[#eae9dd] p-4">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-gray-500 border-b border-gray-200">
                    <th className="pb-2 font-semibold">Çerez Adı</th>
                    <th className="pb-2 font-semibold">Amaç</th>
                    <th className="pb-2 font-semibold">Süre</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="text-gray-700">
                    <td className="pt-3 font-mono text-[#37543d]">NEXT_LOCALE</td>
                    <td className="pt-3">Dil tercihinizi hatırlamak</td>
                    <td className="pt-3">1 yıl</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="text-gray-600 leading-relaxed">
              Bu çerez, tarayıcı dil ayarınıza göre otomatik seçilen dili (Türkçe, İngilizce veya Rusça) kaydeder. Kişisel veri içermez; izleme, reklam veya analitik amacıyla kullanılmaz.
            </p>
            <p className="text-gray-600 leading-relaxed">
              Dil tercihini dil düğmeleriyle değiştirebilir, çerezi tarayıcı ayarlarınızdan silebilirsiniz.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-gray-800">4. Üçüncü Taraf Servisler</h2>
            <p className="text-gray-600 leading-relaxed">
              Sitemizde Google Analytics, Facebook Pixel veya benzer izleme araçları kullanılmamaktadır. İletişim sayfasındaki Google Maps haritası yüklendiğinde tarayıcınız Google’a bağlanır. Gönderdiğiniz e-postalar e-posta sağlayıcınız üzerinden iletilir. Harita, e-posta ve sosyal medya servislerinin veri işlemleri kendi gizlilik politikalarına tabidir.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-gray-800">5. Haklarınız</h2>
            <p className="text-gray-600 leading-relaxed">
              GDPR ve KVKK kapsamında aşağıdaki haklara sahipsiniz:
            </p>
            <ul className="list-disc pl-5 space-y-1 text-gray-600">
              <li>Verilerinize erişim talep etme</li>
              <li>Verilerinizin silinmesini isteme</li>
              <li>Verilerinizin düzeltilmesini talep etme</li>
              <li>İşleme itiraz etme</li>
            </ul>
            <p className="text-gray-600 leading-relaxed">
              Talepleriniz için: <a href={`mailto:${company.email}`} className="text-[#37543d] hover:underline">{company.email}</a>
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-gray-800">6. İletişim</h2>
            <p className="text-gray-600 leading-relaxed">
              CrownPro — Muratpaşa, Antalya, Türkiye<br />
              E-posta: <a href={`mailto:${company.email}`} className="text-[#37543d] hover:underline">{company.email}</a><br />
              Tel: <a href={company.tel} className="text-[#37543d] hover:underline">{company.display}</a>
            </p>
          </section>
        </div>
      </div>
    </>
  )
}
