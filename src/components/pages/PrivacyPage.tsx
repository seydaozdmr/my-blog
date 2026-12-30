import { business, cms } from '@/lib/cms'
import type { Locale } from '@/lib/translations'
import { editorial } from '@/lib/editorial'
import { PageMasthead } from '@/components/layout/PageMasthead'

export async function PrivacyPage({ locale }: { locale: Locale }) {
  const { privacy: text, form } = await editorial(locale)
  const info = (await cms())?.[`info-${locale}`][0]
  const company = await business()
  return (
    <>
      <PageMasthead locale={locale} section="privacy" title={text.title} />
      <div className="inner-wrap policy-page">
        <div className="reading-column space-y-8">
          <div>
            <p className="text-sm text-stone-600">{text.date}</p>
          </div>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-gray-800">{text.section1}</h2>
            <p className="text-gray-600 leading-relaxed">{text.overview}</p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-gray-800">{text.section2}</h2>
            <h3 className="font-semibold text-gray-700">{text.subtitle1}</h3>
            <p className="text-gray-600 leading-relaxed">{text.form}</p>
            <h3 className="font-semibold text-gray-700 mt-4">{text.subtitle2}</h3>
            <p className="text-gray-600 leading-relaxed">{text.ip}</p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-gray-800">{text.section3}</h2>
            <p className="text-gray-600 leading-relaxed">{text.cookies}</p>
            <div className="overflow-x-auto bg-[#eae9dd] p-4">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-gray-500 border-b border-gray-200">
                    <th className="pb-2 font-semibold">{text.column1}</th>
                    <th className="pb-2 font-semibold">{text.column2}</th>
                    <th className="pb-2 font-semibold">{text.column3}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="text-gray-700">
                    <td className="pt-3 font-mono text-[#37543d]">{text.cell1}</td>
                    <td className="pt-3">{text.cell2}</td>
                    <td className="pt-3">{text.cell3}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="text-gray-600 leading-relaxed">{text.language}</p>
            <p className="text-gray-600 leading-relaxed">{text.preference}</p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-gray-800">{text.section4}</h2>
            <p className="text-gray-600 leading-relaxed">{text.third}</p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-gray-800">{text.section5}</h2>
            <p className="text-gray-600 leading-relaxed">{text.rights}</p>
            <ul className="list-disc pl-5 space-y-1 text-gray-600">
              <li>{text.right1}</li>
              <li>{text.right2}</li>
              <li>{text.right3}</li>
              <li>{text.right4}</li>
            </ul>
            <p className="text-gray-600 leading-relaxed">{text.request} <a href={`mailto:${company.email}`}>{company.email}</a></p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-gray-800">{text.section6}</h2>
            <p className="text-gray-600 leading-relaxed">{company.name} — {info?.address ?? form.location}<br />
              {form.email} · <a href={`mailto:${company.email}`}>{company.email}</a><br />
              {form.phone} · <a href={company.tel}>{company.display}</a></p>
          </section>
        </div>
      </div>
    </>
  )
}
