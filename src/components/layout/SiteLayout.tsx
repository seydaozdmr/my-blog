import { business, cms, serviceIndex } from '@/lib/cms'
import localFont from 'next/font/local'
import { Footer } from './Footer'
import { LanguageSwitcher } from '@/components/ui/LanguageSwitcher'
import { StructuredData } from '@/components/SEO/StructuredData'
import type { Locale } from '@/lib/translations'
import '@/app/globals.css'

const inter = localFont({ src: '../../app/fonts/Inter.ttf', display: 'swap', weight: '100 900' })

export async function SiteLayout({ children, locale }: { children: React.ReactNode; locale: Locale }) {
  const data = await cms()
  const info = data?.[`info-${locale}`][0]
  const company = await business()
  return (
    <html lang={locale}>
      <body data-crown-preview={data?.preview || undefined} className={inter.className}>
        <StructuredData
          name={company.name}
          description={info?.intro ?? company.name}
          address={{
            streetAddress: company.district,
            addressLocality: company.city,
            addressRegion: company.city,
            postalCode: company.zip,
            addressCountry: 'TR',
          }}
          phone={company.display}
          email={company.email}
          url="https://antalyaagacbudama.com"
          logo={'https://antalyaagacbudama.com' + (company.logo ?? '/logo.svg')}
          priceRange={company.prices}
          geo={{ latitude: company.latitude, longitude: company.longitude }}
          openingHours={['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
            .map(day => `${day} ${company.opens}-${company.closes}`)}
          sameAs={data ? Object.values(company.social).filter((url): url is string => !!url) : [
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
