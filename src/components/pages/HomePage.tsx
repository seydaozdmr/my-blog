import { editorial } from '@/lib/editorial'
import { redirect } from 'next/navigation'
import { business, cms, media } from '@/lib/cms'
import Image from 'next/image'
import Link from 'next/link'
import { HeroSlider } from '@/components/hero/HeroSlider'
import { Logo } from '@/components/ui/Logo'
import { localePath } from '@/lib/i18n'
import { homeCopy } from '@/lib/homeCopy'
import { getAllServices } from '@/lib/mdUtils'
import { type Locale } from '@/lib/translations'
import '../../../public/tirmanis/anasayfa.css'

const featured = [
  { slug: 'guvenli-agac-kesimi', image: 'IMG_0029', width: 1440 },
  { slug: 'palmiye-budama', image: 'IMG_1612', width: 1080 },
  { slug: 'agac-kablolama-destekleme', image: 'IMG_1378', width: 1440 },
]

export async function HomePage({ locale }: { locale: Locale }) {
  const { journal, labels: t, about } = await editorial(locale)
  const company = await business()
  const snapshot = await cms()
  const home = snapshot?.[`home-${locale}`][0]
  if (snapshot && !home) redirect(localePath(locale, '/products'))
  const copy = home ? {
    ...homeCopy[locale],
    team: home.teamMenu ?? homeCopy[locale].team, discover: home.discover ?? homeCopy[locale].discover,
    teamLabel: home.teamLabel ?? homeCopy[locale].teamLabel, teamLink: home.teamLink ?? homeCopy[locale].teamLink,
    expertise: [home.expertise ?? homeCopy[locale].expertise[0], home.expertiseAccent ?? homeCopy[locale].expertise[1]],
    headline: [home.title, home.accent], lead: home.lead,
    teamTitle: [home.team, home.teamAccent], teamBody: home.teamBody, visit: home.visit,
    contactTitle: [home.cta, home.ctaAccent], services: [home.feature1, home.feature2, home.feature3],
    descriptions: [home.summary1, home.summary2, home.summary3],
  } : homeCopy[locale]
  const services = await getAllServices(locale)
  const selected = featured.flatMap(({ slug, image, width }, i) => {
    const slot = (i+1) as 1|2|3
    slug = home?.[`featuredSlug${slot}`] || slug
    const custom = media(home?.[`featuredImage${slot}`])
    const service = services.find(item => item.slug === slug && !item.comingSoon)
    return service ? [{ slug, image, custom, width, title: copy.services[i], description: copy.descriptions[i], link: service.title }] : []
  })

  return (
    <div className="field-home" id="baslangic">
      <a className="skip" href="#hizmetler">{copy.discover}</a>
      <div className="opening">
        <header className="wrap">
          <Link className="brand" href={localePath(locale)} aria-label={t.footer.home}><Logo variant="white" width={144} /></Link>
          <nav aria-label={t.footer.quickLinks}><a href="#hizmetler">{t.footer.services}</a><a href="#ekip">{copy.team}</a><Link href={localePath(locale, '/blog')}>{journal.menu}</Link></nav>
          <a className="header-link" href={company.tel}>{t.productList.callNow}<span aria-hidden="true">↗</span></a>
        </header>
        <HeroSlider locale={locale} images={[media(home?.photo1), media(home?.photo2), media(home?.photo3)]}
          controls={home && {gallery:home.gallery,play:home.play,pause:home.pause,previous:home.previous,next:home.next}}
          captions={home && [home.caption1, home.caption2, home.caption3]}>
          <div className="hero-content wrap">
            <p className="place"><span aria-hidden="true" />{t.hero.tagline}</p>
            <h1 id="hero-title">{copy.headline[0]}<br /><em>{copy.headline[1]}</em></h1>
            <p className="lead">{copy.lead}</p>
            <div className="hero-actions">
              <a className="action" href={company.whatsapp}>{home?.whatsapp ?? 'WhatsApp'} <span aria-hidden="true">↗</span></a>
              <a className="discover-link" href="#hizmetler">{copy.discover} ↓</a>
            </div>
          </div>
        </HeroSlider>
      </div>
      <dl className="facts wrap">
        <div><dt>{about.stat2}</dt><dd>{company.experience}</dd></div>
        <div><dt>{about.stat1}</dt><dd>{company.projects}<span>+</span></dd></div>
        <div><dt>{about.stat3}</dt><dd>{about.number3}</dd></div>
      </dl>
      <section id="hizmetler" className="services wrap">
        <div className="section-heading">
          <h2>{copy.expertise[0]} <em>{copy.expertise[1]}</em></h2>
          <Link className="ink-link" href={localePath(locale, '/products')}>{t.services.viewAll} ↗</Link>
        </div>
        <div className="service-grid interactive native-services">
          <div className="service-plate" aria-hidden="true">
            {selected[0] && <Image unoptimized={!!selected[0].custom} src={selected[0].custom ?? '/new_images/' + selected[0].image + '.webp'} alt="" width={selected[0].width} height={1920} sizes="45vw" />}
          </div>
          <div className="service-list">
            {selected.map((service, index) => (
              <details key={service.slug} name="bakim" open={index === 0}>
                <summary>{service.title}<span className="toggle" aria-hidden="true" /></summary>
                <div className="service-body">
                  <Image unoptimized={!!service.custom} src={service.custom ?? '/new_images/' + service.image + '.webp'} alt={service.title} width={service.width} height={1920} sizes="(max-width: 760px) 90vw, 45vw" />
                  <p>{service.description}</p>
                  <Link className="ink-link" href={localePath(locale, '/products/' + service.slug)}>{service.link} ↗</Link>
                </div>
              </details>
            ))}
          </div>
        </div>
      </section>
      <section id="ekip" className="team">
        <div className="team-inner wrap">
          <div className="team-copy">
            <p className="kicker">{copy.teamLabel}</p>
            <h2>{copy.teamTitle[0]} <em>{copy.teamTitle[1]}</em></h2>
            <p>{copy.teamBody}</p><Link className="ink-link" href={localePath(locale, '/about')}>{copy.teamLink} ↗</Link>
          </div>
          <figure><Image unoptimized={!!media(home?.teamPhoto)} src={media(home?.teamPhoto) ?? "/new_images/IMG_2053.webp"} alt={copy.teamLabel} width={1440} height={1920} sizes="(max-width: 760px) 90vw, 43vw" /></figure>
        </div>
      </section>
      <section id="iletisim" className="home-contact">
        <div className="wrap foot-inner">
          <div><p className="kicker">{copy.visit}</p><h2>{copy.contactTitle[0]} <em>{copy.contactTitle[1]}</em></h2></div>
          <div className="contact"><a href={company.tel}>{company.display} ↗</a><Link className="ink-link" href={localePath(locale, '/contact')}>{t.footer.contactLink} ↗</Link></div>
        </div>
      </section>
    </div>
  )
}
