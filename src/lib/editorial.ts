import { cache } from 'react'
import { cms } from './cms'
import { contactCopy, type FormCopy } from './contact'
import { getT, type Locale } from './translations'
import journalCopy from './journal.json'
import copy from './editorial.json'

export const editorial = cache(async (locale: Locale) => {
  const data = await cms()
  const defaults = copy[locale]
  const about: Record<string,string> = { ...defaults.about, ...data?.[`about-${locale}`]?.[0] }
  const privacy = { ...defaults.privacy, ...data?.[`privacy-${locale}`]?.[0] }
  const incoming = data?.[`form-${locale}`]?.[0]
  const form: FormCopy = {
    ...contactCopy[locale], ...incoming,
    subjects: incoming?.subjects?.split('\n').map(s => s.trim()).filter(Boolean) ?? contactCopy[locale].subjects,
  }
  const labels = structuredClone(getT(locale))
  const fields = data?.[`ui-${locale}`]?.[0] ?? {}
  for (const [group, entries] of Object.entries(labels)) {
    if (!entries || typeof entries !== 'object') continue
    for (const key of Object.keys(entries)) {
      const override = fields[group + '_' + key]
      if (typeof override === 'string') Object.assign(entries, { [key]: override })
    }
  }
  const journal = { ...journalCopy[locale], ...data?.[`journal-${locale}`]?.[0] }
  return { about, privacy, form, labels, journal }
})
