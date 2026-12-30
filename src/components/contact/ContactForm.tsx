'use client'

import { useState, type FormEvent } from 'react'
import { contactCopy, contactEmail, type FormCopy } from '@/lib/contact'
import type { Locale } from '@/lib/translations'

export default function ContactForm({ locale = 'tr', email = contactEmail, whatsapp, copy, delivery = true }: { delivery?: boolean; copy?: FormCopy; locale?: Locale; email?: string; whatsapp?: string }) {
  const t = copy ?? contactCopy[locale]
  const [status, setStatus] = useState<'sending'|'limited'|'success'|'failure'>()
  const inputClass = 'w-full px-4 py-3 rounded-md border border-[#b9c2b3] bg-[#fbfaf5] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#7c895c] focus:border-transparent transition-all text-gray-800 placeholder:text-gray-400'
  const labelClass = 'block text-sm font-semibold text-gray-700 mb-2'

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    const field = (key: string) => String(fields.get(key) ?? '').trim()
    const submitter = (event.nativeEvent as SubmitEvent).submitter
    if (whatsapp && (!delivery || submitter?.getAttribute('value') === 'whatsapp')) {
      const message = [field('name'), field('subject'), field('message')].join('\n')
      window.location.href = whatsapp + '?text=' + encodeURIComponent(message)
      return
    }
    const form = event.currentTarget
    setStatus('sending')
    try {
      const result = await fetch('/api/contact', {
        method: 'POST', headers: {'Content-Type':'application/json'},
        body: JSON.stringify({...Object.fromEntries(fields), locale}),
      })
      if (result.status === 201 && (await result.json()).ok) {
        form.reset()
        setStatus('success')
      } else setStatus(result.status === 429 ? 'limited' : 'failure')
    } catch { setStatus('failure') }
  }

  return (
    <form action="/api/contact" method="post" onSubmit={handleSubmit} className="space-y-6" aria-describedby="contact-form-note">
      <input hidden name="website" autoComplete="off" tabIndex={-1} />
      <p id="contact-form-note" className="text-sm text-gray-600">{delivery ? t.note : t.whatsappNote}</p>
      <div className="grid md:grid-cols-2 gap-5">
        <div>
          <label htmlFor="name" className={labelClass}>{t.name} *</label>
          <input type="text" id="name" name="name" autoComplete="name" required maxLength={100} placeholder={t.namePlaceholder} className={inputClass} />
        </div>
        <div>
          <label htmlFor="email" className={labelClass}>{t.email} *</label>
          <input type="email" id="email" name="email" autoComplete="email" required maxLength={254} placeholder={t.emailPlaceholder} className={inputClass} />
        </div>
      </div>
      <div className="grid md:grid-cols-2 gap-5">
        <div>
          <label htmlFor="phone" className={labelClass}>{t.phone}</label>
          <input type="tel" id="phone" name="phone" autoComplete="tel" maxLength={40} placeholder={t.phonePlaceholder} className={inputClass} />
        </div>
        <div>
          <label htmlFor="subject" className={labelClass}>{t.subject} *</label>
          <select id="subject" name="subject" required defaultValue="" className={inputClass}>
            <option value="" disabled>{t.chooseSubject}</option>
            {t.subjects.map(subject => <option key={subject} value={subject}>{subject}</option>)}
          </select>
        </div>
      </div>
      <div>
        <label htmlFor="message" className={labelClass}>{t.message} *</label>
        <textarea id="message" name="message" required rows={5} maxLength={2000} placeholder={t.messagePlaceholder} className={`${inputClass} resize-none`} />
      </div>
      {status && <p role="status" className="text-sm text-green-800 bg-green-50 rounded-xl p-4">{t[status]}</p>}
      {delivery && <button type="submit" disabled={status === 'sending'} className="w-full bg-[#172c22] hover:bg-[#294832] text-white font-bold py-4 px-8 rounded-full transition-colors text-lg">{t.submit}</button>}
      {whatsapp && <>
        {delivery && <p className="text-sm text-gray-600">{t.whatsappNote}</p>}
        <button type="submit" disabled={status === 'sending'} value="whatsapp" className="w-full bg-[#295f40] text-white font-bold py-4 rounded-full">{t.whatsapp}</button>
      </>}
      <a href={`mailto:${email}`} className="block text-sm text-[#34513c] underline break-all">{email}</a>
    </form>
  )
}
