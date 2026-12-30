import { readFile } from 'node:fs/promises'

export async function internalCms(path: 'contact' | 'preview' | 'read' | `reads-${import('./translations').Locale}`, options: RequestInit) {
  const keyFile = process.env.CROWN_KEY_FILE
  if (!keyFile) throw Error('CMS integration not configured')
  const key = (await readFile(keyFile, 'utf8')).trim()
  if (key.length < 32) throw Error('CMS key unavailable')
  const headers = new Headers(options.headers)
  headers.set('Authorization', 'Bearer ' + key)
  return fetch(new URL('/internal/crownpro/' + path, process.env.CMS_ORIGIN), {
    ...options, headers, cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(5000),
  })
}
