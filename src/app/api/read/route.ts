import { createHmac, randomBytes } from 'node:crypto'
import { internalCms } from '@/lib/cmsInternal'

const salt = randomBytes(32)
const buckets = new Map<string, number>()
let windowStart = Date.now()

export async function POST(request: Request) {
  const h = request.headers
  const agent = h.get('user-agent')
  const origin = h.get('origin')
  if (
    !origin ||
    (origin !== 'https://antalyaagacbudama.com' && !/^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin)) ||
    new URL(origin).host !== h.get('host') ||
    h.get('x-journal') !== 'read' ||
    !agent ||
    /bot|spider|crawler|headless|preview|lighthouse|curl|wget|facebookexternalhit/i.test(agent)
  )
    return new Response(null, { status: 403 })
  const params = new URL(request.url).searchParams
  const locale = params.get('lang'),
    slug = params.get('slug')
  if (
    !['tr', 'en', 'ru'].includes(locale ?? '') ||
    !slug ||
    slug.length > 64 ||
    !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)
  )
    return new Response(null, { status: 400 })

  // Caddy overwrites X-Real-IP. Never send a raw address or user agent to the CMS.
  const hash = (value: string) => createHmac('sha256', salt).update(value).digest('hex')
  const ip = hash(h.get('x-real-ip') || 'local')
  if (Date.now() - windowStart >= 60000) {
    buckets.clear()
    windowStart = Date.now()
  }
  const count = buckets.get(ip) ?? 0
  if (count >= 40 || (!count && buckets.size >= 10000)) return new Response(null, { status: 429 })
  buckets.set(ip, count + 1)
  try {
    const response = await internalCms('read', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ locale, slug, visitor: hash(ip + agent) }),
    })
    return new Response(null, { status: response.ok ? 204 : response.status })
  } catch {
    return new Response(null, { status: 503 })
  }
}
