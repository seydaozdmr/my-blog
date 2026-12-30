import { business, cms, media } from '@/lib/cms'
import { localePath } from '@/lib/i18n'
import type { Locale } from '@/lib/translations'
import { editorial } from '@/lib/editorial'
import Image from 'next/image'
import Link from 'next/link'
import { PageMasthead, ContactBand } from '@/components/layout/PageMasthead'

import aboutCopy from '@/lib/about.json'

const VALUES = [
  {
    icon: (
      <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.955 11.955 0 01.075 12.367c-.024.287-.036.577-.036.87 0 6.627 5.373 12 12 12s12-5.373 12-12c0-.293-.012-.583-.036-.87A11.955 11.955 0 0120.4 6a11.959 11.959 0 01-5.399-1.786M9 3.75l1.5 1.5" />
      </svg>
    ),
  },
  {
    icon: (
      <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M11.35 3.836c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m8.9-4.414c.376.023.75.05 1.124.08 1.131.094 1.976 1.057 1.976 2.192V16.5A2.25 2.25 0 0118 18.75h-2.25m-7.5-10.5H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V18.75m-7.5-10.5h6.375c.621 0 1.125.504 1.125 1.125v9.375" />
      </svg>
    ),
  },
  {
    icon: (
      <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 18v-5.25m0 0a6.01 6.01 0 001.5-.189m-1.5.189a6.01 6.01 0 01-1.5-.189m3.75 7.478a12.06 12.06 0 01-4.5 0m3.75 2.383a14.406 14.406 0 01-3 0M14.25 18v-.192c0-.983.658-1.823 1.508-2.316a7.5 7.5 0 10-7.517 0c.85.493 1.509 1.333 1.509 2.316V18" />
      </svg>
    ),
  },
  {
    icon: (
      <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
      </svg>
    ),
  },
]

export async function AboutPage({ locale }: { locale: Locale }) {
  const { about: text } = await editorial(locale)
  const info = (await cms())?.[`info-${locale}`][0]
  const company = await business()
  const stats = [company.projects + '+', company.experience, text.number3, text.number4]
    .map((value, i) => ({ value, label: text[`stat${i + 1}`] }))
  const values = VALUES.map(({ icon }, i) => ({ icon, title: text[`value${i + 1}`], desc: text[`detail${i + 1}`] }))
  return (
    <>
      {/* Hero */}
      <PageMasthead locale={locale} section="about" title={info?.title ?? aboutCopy[locale].title} image={media(info?.aboutPhoto) ?? "/new_images/IMG_1378.webp"} position="50% 62%">{info?.intro ?? aboutCopy[locale].intro}</PageMasthead>

      {/* Who we are */}
      <section className="about-section py-16 md:py-24">
        <div className="container mx-auto px-6 max-w-6xl">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-14 items-center">
            <div className="grid grid-cols-2 gap-3 h-[440px]">
              <div className="relative overflow-hidden col-span-2 h-64">
                <Image
                  unoptimized={!!media(info?.photo1)}
                  src={media(info?.photo1) ?? "/new_images/IMG_2053.webp"}
                  alt={info?.photo1?.alt ?? text.badgeTeam}
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover object-[center_30%]"
                  priority
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
                <div className="absolute bottom-4 left-4 bg-white/90 backdrop-blur-sm rounded-xl px-4 py-2 shadow">
                  <p className="text-xs font-semibold text-[#466447] uppercase tracking-wider mb-0.5">{text.badge}</p>
                  <p className="text-sm font-bold text-gray-900">{text.badgeTeam}</p>
                </div>
              </div>
              <div className="relative overflow-hidden">
                <Image
                  unoptimized={!!media(info?.photo2)}
                  src={media(info?.photo2) ?? "/new_images/IMG_1446.webp"}
                  alt={info?.photo2?.alt ?? text.badgeTeam}
                  fill
                  sizes="25vw"
                  className="object-cover object-[center_20%]"
                />
              </div>
              <div className="relative overflow-hidden">
                <Image
                  unoptimized={!!media(info?.photo3)}
                  src={media(info?.photo3) ?? "/new_images/IMG_0108.webp"}
                  alt={info?.photo3?.alt ?? text.badgeTeam}
                  fill
                  sizes="25vw"
                  className="object-cover object-center"
                />
              </div>
            </div>

            <div className="space-y-6">
              <div>
                <span className="inline-block page-kicker mb-4">
                  {text.eyebrow}
                </span>
                <h2 className="editorial-heading mb-6 leading-tight">
                  {text.heading} <span className="text-[#466447]">{text.accent}</span>
                </h2>
              </div>

              <div className="space-y-4 text-gray-600 leading-relaxed">
                {(info?.body ?? aboutCopy[locale].body).split(/\n\s*\n/).map((paragraph, i) => <p key={i}>{paragraph}</p>)}
              </div>

              <div className="pt-4">
                <Link
                  href={localePath(locale, '/contact')}
                  className="inline-flex items-center gap-2 bg-[#172c22] hover:bg-[#294832] text-white font-bold py-3 px-8 rounded-full transition-all duration-300 hover:scale-105"
                >
                  {text.visit}
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                  </svg>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="about-facts py-14">
        <div className="container mx-auto px-6 max-w-5xl">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center text-white">
            {stats.map((s) => (
              <div key={s.label}>
                <div className="font-serif text-5xl md:text-6xl text-[#ffd197] mb-2">{s.value}</div>
                <div className="text-white/70 text-sm font-medium uppercase tracking-wide">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="about-section py-16 md:py-24">
        <div className="container mx-auto px-6 max-w-6xl">
          <div className="mb-14">
            <span className="inline-block page-kicker mb-4">
              {text.philosophy}
            </span>
            <h2 className="editorial-heading">
              {text.values}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {values.map((v) => (
              <div
                key={v.title}
                className="flex gap-5 border-t border-[#bdc5b6] py-7"
              >
                <div className="w-14 h-14 bg-[#e4e6d7] text-[#466447] rounded-xl flex items-center justify-center flex-shrink-0">
                  {v.icon}
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-900 mb-2">{v.title}</h3>
                  <p className="text-gray-500 text-sm leading-relaxed">{v.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {text.why && (
      <section className="about-section py-16 md:py-24">
        <div className="container mx-auto px-6 max-w-4xl">
          <div className="border-t border-[#bdc5b6] pt-10">
            <div className="flex items-start gap-6 mb-8">
              <div className="w-14 h-14 bg-[#e4e6d7] text-[#466447] rounded-xl flex items-center justify-center flex-shrink-0">
                <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4.26 10.147a60.436 60.436 0 00-.491 6.347A48.627 48.627 0 0112 20.904a48.627 48.627 0 018.232-4.41 60.46 60.46 0 00-.491-6.347m-15.482 0a50.57 50.57 0 00-2.658-.813A59.905 59.905 0 0112 3.493a59.902 59.902 0 0110.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.697 50.697 0 0112 13.489a50.702 50.702 0 017.74-3.342M6.75 15a.75.75 0 100-1.5.75.75 0 000 1.5zm0 0v-3.675A55.378 55.378 0 0112 8.443m-7.007 11.55A5.981 5.981 0 006.75 15.75v-1.5" />
                </svg>
              </div>
              <div>
                <h2 className="editorial-heading mb-2">
                  {text.why}
                </h2>
                <p className="text-[#466447] font-medium text-sm">{text.standards}</p>
              </div>
            </div>

            <div className="space-y-4 text-gray-600 leading-relaxed">
              <p>
                {text.paragraph1}
              </p>
              <p>
                {text.paragraph2}
              </p>
              <p>
                {text.paragraph3}
              </p>
            </div>
          </div>
        </div>
      </section>

      )}
      <ContactBand locale={locale} title={text.cta} message={text.message}>
        {text.ctaBody}
      </ContactBand>
    </>
  )
}
