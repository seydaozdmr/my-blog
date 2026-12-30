import { published } from '@/lib/cms'

export const dynamic = 'force-dynamic'
export async function GET() {
  try {
    await published()
    return new Response('ok')
  } catch {
    return new Response('unavailable', { status: 503 })
  }
}
