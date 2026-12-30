import { internalCms } from '@/lib/cmsInternal'

const attempts = new Map<string, { count: number; expires: number }>()
function allowed(ip: string) {
  const now = Date.now()
  const entry = attempts.get(ip)
  if (entry && entry.expires > now) return ++entry.count <= 5
  for (const [key, value] of attempts) if (value.expires <= now) attempts.delete(key)
  if (attempts.size >= 10000) return false
  attempts.set(ip, { count: 1, expires: now + 600000 })
  return true
}

function reply(status: number) {
  return Response.json({ ok: status === 201 }, { status, headers: { 'Cache-Control': 'no-store' } })
}

export async function POST(request: Request) {
  const origin = request.headers.get('origin')
  const host = request.headers.get('host')
  const local = /^http:\/\/(127[.]0[.]0[.]1|localhost):[0-9]+$/.test(origin ?? '')
  if (origin === 'null' || !origin || (!local && origin !== 'https://antalyaagacbudama.com') || new URL(origin).host !== host) return reply(403)
  if (request.headers.get('content-type')?.split(';')[0] !== 'application/json') return reply(415)
  if (!allowed(request.headers.get('x-real-ip') || 'unknown')) return reply(429)
  const reader = request.body?.getReader()
  if (!reader) return reply(400)
  const fields: Record<string,string> = {}
  try {
    const chunks = []
    let size = 0
    while (true) {
      const {done,value} = await reader.read()
      if (done) break
      if ((size += value.length) > 16384) { await reader.cancel(); return reply(413) }
      chunks.push(value)
    }
    const input = JSON.parse(Buffer.concat(chunks).toString())
    if (input.website) return reply(400)
    for (const key of ['locale','name','email','phone','subject','message']) {
      const value = input[key] ?? (key === 'phone' ? '' : null)
      if (typeof value !== 'string' || (key !== 'phone' && !value.trim())) return reply(400)
      fields[key] = value.trim()
    }
  } catch { return reply(400) }
  try {
    const result = await internalCms('contact', {
      method: 'POST', headers: {'content-type':'application/json'}, body: JSON.stringify(fields),
    })
    if (result.status === 201 && (await result.json()).ok === true) return reply(201)
    return reply([400,429].includes(result.status) ? result.status : 503)
  } catch { return reply(503) }
}
