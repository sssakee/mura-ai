// Vercel Function: MURA Guide → Google Gemini (тегін деңгей). Кілт тек осы жерде, орта айнымалысынан оқылады.
// Vercel → Settings → Environment Variables: GEMINI_API_KEY (міндетті), GEMINI_MODEL (міндетті емес).
import { parseBody, systemPrompt } from '../src/ai.js'

declare const process: { env: Record<string, string | undefined> }
const MODEL = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite'

// ponytail: инстанс ішіндегі жадтағы шектеу (IP-ге минутына 8 сұрау); инстанстар көбейсе дәл емес — қажет болса Vercel Firewall rate limit
const hits = new Map<string, number[]>()
function limited(ip: string) {
  const now = Date.now(), xs = (hits.get(ip) ?? []).filter(t => now - t < 60_000)
  xs.push(now); hits.set(ip, xs)
  if (hits.size > 5000) hits.clear()
  return xs.length > 8
}

const json = (status: number, body: object) => Response.json(body, { status, headers: { 'cache-control': 'no-store' } })

export async function POST(req: Request) {
  const key = process.env.GEMINI_API_KEY
  if (!key) return json(503, { error: 'not-configured' })
  const origin = req.headers.get('origin')
  if (origin && new URL(origin).host !== new URL(req.url).host) return json(403, { error: 'origin' })
  if (limited(req.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'unknown')) return json(429, { error: 'rate' })

  const body = parseBody(await req.json().catch(() => null))
  if (!body) return json(400, { error: 'bad-request' })

  try {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt(body.lang, body.ctx) }] },
        contents: [...body.history.map(t => ({ role: t.role, parts: [{ text: t.text }] })), { role: 'user', parts: [{ text: body.q }] }],
        generationConfig: { temperature: 0.3, maxOutputTokens: 700 },
      }),
      signal: AbortSignal.timeout(18000),
    })
    if (!r.ok) return json(r.status === 429 ? 429 : 502, { error: 'upstream', status: r.status })
    const d = await r.json() as { candidates?: { content?: { parts?: { text?: string }[] } }[] }
    const text = d.candidates?.[0]?.content?.parts?.map(p => p.text ?? '').join('').trim()
    return text ? json(200, { text, model: MODEL }) : json(502, { error: 'empty' })
  } catch {
    return json(504, { error: 'timeout' })
  }
}
