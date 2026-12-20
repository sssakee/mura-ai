// MURA Guide-тың генеративті бөлігі (Google Gemini, тегін деңгей).
// Кілт ТЕК серверде (api/guide.ts, Vercel орта айнымалысы). Браузер тек өз сайтымыздың /api/guide-ына сұрау жібереді.
// Модельге музейдің тексерілген деректері беріледі; дереккөз сілтемелері модельден емес, museum.ts-тен алынады.
import { artifacts, byId, halls, type Lang } from './data/museum.js'
import type { Answer } from './guide.js'

export interface Turn { role: 'user' | 'model'; text: string }
export const LIMITS = { q: 600, turn: 1500, turns: 6 }
const LANG_NAME: Record<Lang, string> = { kk: 'Kazakh (Cyrillic)', ru: 'Russian', en: 'English' }

/** Модельге берілетін нұсқау + музей дерегі (сұрау тілінде) */
export function systemPrompt(lang: Lang, ctx?: string): string {
  const data = artifacts.map(a => [
    `[${a.id}] ${a.title[lang]} — hall ${a.hall}: ${halls.find(h => h.id === a.hall)!.title[lang]}`,
    `verification: ${a.verification}`,
    `period: ${a.period[lang]}; material: ${a.material[lang]}`,
    a.place.created && `created: ${a.place.created[lang]}`, a.place.found && `found: ${a.place.found[lang]}`, a.place.kept && `kept: ${a.place.kept[lang]}`,
    a.dims.length && `dimensions: ${a.dims.map(d => `${d.label[lang]} ${d.value}`).join('; ')}`,
    `summary: ${a.short[lang]}`, `history: ${a.history[lang]}`,
    a.facts.length && `facts: ${a.facts.map(f => f[lang]).join(' | ')}`,
    a.gaps.length && `not yet verified / unknown: ${a.gaps.join('; ')}`,
  ].filter(Boolean).join('\n')).join('\n\n')
  const c = ctx && byId(ctx)
  return `You are MURA Guide, the guide of MURA AI — a student virtual museum of Kazakhstan's historical artifacts (Abai Kazakh National Pedagogical University). The museum has 3 halls and 12 artifacts, listed below as MUSEUM DATA.

Rules:
- Always answer in ${LANG_NAME[lang]}, in plain text without markdown, 2–6 sentences, warm and clear for school and university visitors.
- About the museum's artifacts, use ONLY the MUSEUM DATA. If a detail is not there, say it is not in the museum's verified data yet. Never contradict the data.
- When you mention a museum artifact, put its id in square brackets once, e.g. [A05].
- You may answer other questions (Kazakhstan's history and culture, or anything general) from general knowledge. Then begin with the words meaning "From general knowledge:" in the answer language, keep it brief, and say plainly when you are not sure.
- Never invent dates, names, numbers, quotations, inscriptions or sources. Do not give links. Prefer "unknown" to guessing.
- Separate scholarly hypotheses from confirmed facts. Do not ask the visitor for personal data.
${c ? `\nThe visitor is now looking at [${c.id}] ${c.title[lang]}; questions without a name refer to it.\n` : ''}
MUSEUM DATA:
${data}`
}

/** Сервер жағындағы кіріс тексерісі: жарамсыз болса null */
export function parseBody(b: unknown): { q: string; lang: Lang; ctx?: string; history: Turn[] } | null {
  if (!b || typeof b !== 'object') return null
  const { q, lang, ctx, history } = b as Record<string, unknown>
  if (typeof q !== 'string' || !q.trim() || q.length > LIMITS.q) return null
  if (lang !== 'kk' && lang !== 'ru' && lang !== 'en') return null
  if (ctx !== undefined && (typeof ctx !== 'string' || !byId(ctx))) return null
  const h = Array.isArray(history) ? history.slice(-LIMITS.turns) : []
  const turns = h.filter((t): t is Turn => !!t && (t.role === 'user' || t.role === 'model') && typeof t.text === 'string' && t.text.length <= LIMITS.turn)
  // Gemini user-мен басталатын кезекті күтеді
  while (turns[0]?.role === 'model') turns.shift()
  return { q: q.trim(), lang, ctx: ctx as string | undefined, history: turns }
}

/** Модель жауабынан [A05] белгілерін алып, жәдігер мен оның нақты дереккөзін қосу */
export function toAnswer(text: string): Answer {
  const id = text.match(/\[(A(?:0[1-9]|1[0-2]))\]/)?.[1]
  const a = id ? byId(id) : undefined
  const clean = text.replace(/\s*\[A\d\d\]/g, '').replace(/[*#_`]+/g, '').trim()
  return { text: clean, artifact: a?.id, sources: a?.sources ?? [], ai: true }
}

/** Браузер: /api/guide-қа сұрау. Желі жоқ, кілт жоқ, квота бітсе — null (жергілікті қор жауап береді). */
export async function askAI(q: string, lang: Lang, ctx: string | undefined, history: Turn[]): Promise<Answer | null> {
  try {
    const r = await fetch('api/guide', {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ q, lang, ctx, history }), signal: AbortSignal.timeout(20000),
    })
    if (!r.ok) return null
    const { text } = await r.json() as { text?: string }
    return text ? toAnswer(text) : null
  } catch { return null }
}
