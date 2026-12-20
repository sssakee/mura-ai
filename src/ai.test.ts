import { afterEach, describe, expect, it, vi } from 'vitest'
import { parseBody, systemPrompt, toAnswer } from './ai'

describe('MURA Guide · Gemini бөлігі', () => {
  it('кірісті тексереді', () => {
    expect(parseBody({ q: 'Тайқазан?', lang: 'kk' })).toMatchObject({ q: 'Тайқазан?', lang: 'kk', history: [] })
    expect(parseBody({ q: '', lang: 'kk' })).toBeNull()
    expect(parseBody({ q: 'x'.repeat(601), lang: 'kk' })).toBeNull()
    expect(parseBody({ q: 'hi', lang: 'de' })).toBeNull()
    expect(parseBody({ q: 'hi', lang: 'en', ctx: 'A99' })).toBeNull()
    const h = parseBody({ q: 'hi', lang: 'en', history: [{ role: 'model', text: 'a' }, { role: 'user', text: 'b' }, { role: 'x', text: 'c' }] })!.history
    expect(h).toEqual([{ role: 'user', text: 'b' }])
  })
  it('промптқа музей дерегі мен жауап тілі кіреді', () => {
    const p = systemPrompt('ru', 'A05')
    expect(p).toContain('Russian'); expect(p).toContain('[A05]'); expect(p).toContain('1399'); expect(p).toContain('[A12]')
    expect(p).toMatch(/looking at \[A05\]/)
  })
  it('жауаптан жәдігер мен нақты дереккөзді алады', () => {
    const a = toAnswer('**Тайқазан** [A05] 1399 жылы құйылған.')
    expect(a).toMatchObject({ artifact: 'A05', ai: true, text: 'Тайқазан 1399 жылы құйылған.' })
    expect(a.sources.length).toBeGreaterThan(0)
    expect(toAnswer('Жалпы білім: ...').artifact).toBeUndefined()
  })
})

describe('api/guide', () => {
  afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); vi.resetModules() })
  const req = (body: unknown, origin = 'https://mura.test') =>
    new Request('https://mura.test/api/guide', { method: 'POST', headers: { 'content-type': 'application/json', origin, 'x-forwarded-for': String(Math.random()) }, body: JSON.stringify(body) })

  it('кілт жоқ болса 503 (клиент жергілікті қорға ауысады)', async () => {
    vi.stubEnv('GEMINI_API_KEY', '')
    const { POST } = await import('../api/guide')
    expect((await POST(req({ q: 'hi', lang: 'en' }))).status).toBe(503)
  })
  it('бөтен origin — 403, жарамсыз сұрау — 400', async () => {
    vi.stubEnv('GEMINI_API_KEY', 'test-key')
    const { POST } = await import('../api/guide')
    expect((await POST(req({ q: 'hi', lang: 'en' }, 'https://evil.test'))).status).toBe(403)
    expect((await POST(req({ q: '', lang: 'en' }))).status).toBe(400)
  })
  it('Gemini-ге кілтті тақырыпта жібереді, мәтінді қайтарады; 429-ды береді', async () => {
    vi.stubEnv('GEMINI_API_KEY', 'test-key')
    const f = vi.fn(async () => Response.json({ candidates: [{ content: { parts: [{ text: 'Сәлем [A05]' }] } }] }))
    vi.stubGlobal('fetch', f)
    const { POST } = await import('../api/guide')
    const r = await POST(req({ q: 'Тайқазан неге маңызды?', lang: 'kk' }))
    expect(r.status).toBe(200); expect((await r.json()).text).toBe('Сәлем [A05]')
    const [url, init] = f.mock.calls[0] as unknown as [string, RequestInit]
    expect(url).toMatch(/generativelanguage\.googleapis\.com\/v1beta\/models\/.+:generateContent$/)
    expect((init.headers as Record<string, string>)['x-goog-api-key']).toBe('test-key')
    expect(url).not.toContain('test-key')
    f.mockImplementationOnce(async () => new Response('{}', { status: 429 }))
    expect((await POST(req({ q: 'hi', lang: 'en' }))).status).toBe(429)
  })
})
