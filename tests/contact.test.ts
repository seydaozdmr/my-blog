import { describe, expect, it, vi } from 'vitest'
import { POST } from '@/app/api/contact/route'
import { internalCms } from '@/lib/cmsInternal'

vi.mock('@/lib/cmsInternal', () => ({ internalCms: vi.fn() }))
const origin = 'https://antalyaagacbudama.com'
const message = {locale:'tr', name:'Test', email:'test@example.com', subject:'Test', message:'Merhaba'}
function send(data: object, ip: string, source = origin) {
  return POST(new Request(origin + '/api/contact', {
    method:'POST', headers:{'Content-Type':'application/json', origin:source, host:new URL(origin).host, 'x-real-ip':ip},
    body:JSON.stringify(data),
  }))
}

describe('Contact delivery', () => {
  it('rejects cross-origin, automated and oversized submissions before CMS access', async () => {
    expect((await send(message,'a','https://example.com')).status).toBe(403)
    expect((await send({...message, website:'spam'},'a')).status).toBe(400)
    expect((await send({...message, message:'x'.repeat(17000)},'a')).status).toBe(413)
    expect(internalCms).not.toHaveBeenCalled()
  })
  it('sends only message fields and requires confirmation before success', async () => {
    vi.mocked(internalCms).mockResolvedValueOnce(Response.json({ok:true},{status:201}))
    const result = await send({...message,extra:'omit'},'b')
    expect(result.status).toBe(201)
    expect(JSON.parse(String(vi.mocked(internalCms).mock.calls[0][1].body))).toEqual({...message,phone:''})
    vi.mocked(internalCms).mockRejectedValueOnce(Error('offline'))
    expect((await send(message,'b')).status).toBe(503)
  })
  it('limits repeated requests by address', async () => {
    for (let i=0;i<5;i++) expect((await send({},'c')).status).toBe(400)
    expect((await send({},'c')).status).toBe(429)
  })
})
