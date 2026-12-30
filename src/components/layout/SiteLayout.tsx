import { business, serviceIndex } from '@/lib/cms'
import localFont from 'next/font/local'
import { Footer } from './Footer'
import { LanguageSwitcher } from '@/components/ui/LanguageSwitcher'
import { StructuredData } from '@/components/SEO/StructuredData'
import type { Locale } from '@/lib/translations'
import '@/app/globals.css'

const inter = localFont({ src: '../../app/fonts/Inter.ttf', display: 'swap', weight: '100 900' })

export async function SiteLayout({ children, locale }: { children: React.ReactNode; locale: Locale }) {
  const company = await business()
  return (
    <html lang={locale}>
      <body className={inter.className}>
        <StructuredData
          name="CrownPro"
          description="Antalya'da profesyonel ağaç budama, kesme ve bakım hizmetleri"
          address={{
            streetAddress: 'Muratpaşa',
            addressLocality: 'Antalya',
            addressRegion: 'Antalya',
            postalCode: '07000',
            addressCountry: 'TR',
          }}
          phone={company.display}
          email={company.email}
          url="https://antalyaagacbudama.com"
          logo="https://antalyaagacbudama.com/logo.svg"
          priceRange="₺₺₺"
          geo={{ latitude: 36.8969, longitude: 30.7133 }}
          openingHours={['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
            .map(day => `${day} ${company.opens}-${company.closes}`)}
          sameAs={[
            'https://www.instagram.com/crownprotr/',
            'https://www.tiktok.com/@crownprotr',
            'https://www.facebook.com/crownprotr',
            'https://www.youtube.com/@crownprotr',
          ]}
        />
        <LanguageSwitcher services={await serviceIndex()} />
        <main>{children}</main>
        <Footer locale={locale} basePath={locale === "tr" ? "" : `/${locale}`} />
      </body>
    </html>
  )
}
