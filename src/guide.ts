// MURA Guide-тың жергілікті бөлігі — генеративті модель ЕМЕС (генеративті бөлігі: src/ai.ts + api/guide.ts). Сұрақты қалыпқа келтіріп, museum.ts ішіндегі тексерілген
// деректен жауап құрастырады. Қорда жоқ мәліметті ойдан шығармайды: нақтылауды ұсынады.
import { artifacts, byId, halls, type Artifact, type L, type Lang, type Source } from './data/museum'
import { norm } from './search'

export type Intent = 'when' | 'kept' | 'found' | 'made' | 'material' | 'size' | 'who' | 'facts' | 'about'
export interface Answer { text: string; artifact?: string; sources: Source[]; intent?: Intent; miss?: boolean; ai?: boolean }

// Кілт сөздер norm() арқылы қалыпқа келтірілген түрде салыстырылады
const INTENTS: [Intent, string[]][] = [
  ['size', ['олшем', 'биикт', 'диаметр', 'салмаг', 'сыйымд', 'литр', 'размер', 'высот', 'вес', 'весит', 'вмещ', 'size', 'tall', 'height', 'weigh', 'how big', 'diameter', 'capacity', 'litre', 'liter', 'кор номир', 'инвентар', 'inventory']],
  ['made', ['кайда жасал', 'кайда куйыл', 'жасалган жер', 'где созд', 'где отлит', 'где сдела', 'where was it made', 'where made', 'where cast', 'made in']],
  ['found', ['табылд', 'табылг', 'кайдан табыл', 'найден', 'нашли', 'раскоп', 'found', 'discover', 'excavat']],
  ['kept', ['сакта', 'кайда тур', 'музей', 'хран', 'где сейчас', 'kept', 'where is it', 'museum', 'now']],
  ['when', ['кашан', 'кай жыл', 'кай гасыр', 'мерзим', 'жылы', 'когда', 'какой год', 'какой век', 'век', 'when', 'year', 'century', 'date', 'old']],
  ['material', ['неден', 'материал', 'из чего', 'металл', 'made of', 'material']],
  ['who', ['ким', 'шебер', 'кто', 'мастер', 'who', 'master', 'maker']],
  ['facts', ['кызык', 'факт', 'интерес', 'fact', 'interesting']],
  ['about', ['туралы', 'деген не', 'бул не', 'расскаж', 'что такое', 'about', 'what is', 'tell me']],
]

const TXT: Record<string, L> = {
  noArtifact: { kk: 'Қай жәдігер туралы сұрап тұрсыз? Атауын жазыңыз, мысалы: «Тайқазан қашан жасалған?»', ru: 'О каком экспонате вопрос? Напишите название, например: «Когда отлит Тайказан?»', en: 'Which artifact do you mean? Name it, e.g. “When was the Taikazan cast?”' },
  noData: { kk: 'Бұл мәлімет қорда әлі жоқ: ол тексерілуде. Басқа сұрақ қойып көріңіз — мерзімі, орны, өлшемі немесе фактілері туралы.', ru: 'Этих данных пока нет: они проверяются. Спросите о дате, месте, размерах или фактах.', en: 'That detail is not in the verified base yet. Try asking about the date, place, size or facts.' },
  count: { kk: 'MURA AI-да 3 зал және 12 жәдігер бар', ru: 'В MURA AI 3 зала и 12 экспонатов', en: 'MURA AI has 3 halls and 12 artifacts' },
}

/** Сұрақтағы жәдігерді табу: ең ұзын сәйкес келген атау/балама жеңеді */
export function findArtifact(q: string): Artifact | undefined {
  const n = ' ' + norm(q) + ' '
  let best: Artifact | undefined, len = 0
  for (const a of artifacts) {
    const names = [a.id, ...a.aliases, a.title.kk, a.title.ru, a.title.en].map(norm).filter(x => x.length > 2)
    for (const x of names) if (n.includes(' ' + x) && x.length > len && !['ясауи', 'ясави', 'туркистан', 'туркестан', 'turkistan', 'темир', 'тимур', 'timur', 'кола', 'бронза', 'bronze', 'музыка', 'music', 'аспап', 'инструмент', 'instrument', 'есик'].includes(x)) { best = a; len = x.length }
  }
  // «Есік» — әрі қорған, әрі «есік» (дверь) сөзі: тостаған айтылмаса — Алтын адам
  if (!best && /\s(есик|иссык|issyk)/.test(n)) best = /тостаг|чаш|cup|жазу|надпис|inscri/.test(n) ? byId('A02') : byId('A01')
  return best
}

export function detectIntent(q: string): Intent | undefined {
  const n = ' ' + norm(q)
  return INTENTS.find(([, keys]) => keys.some(k => n.includes(' ' + k)))?.[0]
}

const join = (xs: string[]) => xs.filter(Boolean).join(' ')

export function answer(q: string, lang: Lang, contextId?: string): Answer {
  const n = norm(q)
  if (!n) return { text: TXT.noArtifact[lang], sources: [], miss: true }
  if (/(канша|сколько|how many).*(жадигер|экспонат|артефакт|artifact|зал|hall)/.test(n)) {
    return { text: `${TXT.count[lang]}: ${halls.map(h => h.title[lang]).join(', ')}.`, sources: [] }
  }
  const a = findArtifact(q) ?? (contextId ? byId(contextId) : undefined)
  const intent = detectIntent(q) ?? 'about'
  if (!a) return { text: TXT.noArtifact[lang], sources: [], intent, miss: true }

  const T = a.title[lang]
  const body: Record<Intent, string> = {
    when: a.precision === 'unknown' ? '' : `${T}: ${a.period[lang]}.`,
    kept: a.place.kept ? `${T}: ${a.place.kept[lang]}.` : '',
    found: a.place.found ? `${T}: ${a.place.found[lang]}.` : '',
    made: a.place.created ? `${T}: ${a.place.created[lang]}.` : '',
    material: a.material[lang] ? `${T}: ${a.material[lang]}.` : '',
    size: a.dims.length ? `${T}: ${a.dims.map(d => `${d.label[lang].toLowerCase()} — ${d.value}`).join('; ')}.` : '',
    who: a.history[lang] ? (a.history[lang].split(/(?<=\.)\s/).find(s => /шебер|мастер|master|басқар|руковод|led by|экспедиция|expedition/i.test(s)) ?? '') : '',
    facts: a.facts.length ? join(a.facts.map(f => f[lang])) : '',
    about: a.short[lang],
  }
  const text = body[intent]
  if (!text || a.verification === 'pending') return { text: TXT.noData[lang], artifact: a.id, sources: a.sources, intent, miss: true }
  return { text, artifact: a.id, sources: a.sources, intent }
}

/** Контекске сай ұсынылған үш сұрақ */
export function suggestions(lang: Lang, contextId?: string): string[] {
  const a = contextId ? byId(contextId) : undefined
  const S: Record<Lang, (t: string) => string[]> = {
    kk: t => [`${t} қашан жасалған?`, `${t} өлшемі қандай?`, `${t} қайда сақталады?`],
    ru: t => [`Когда создан ${t}?`, `Какие размеры у экспоната «${t}»?`, `Где хранится ${t}?`],
    en: t => [`When was the ${t} made?`, `How big is the ${t}?`, `Where is the ${t} kept?`],
  }
  if (a && a.verification !== 'pending') return S[lang](a.title[lang])
  return { kk: ['Тайқазан қашан құйылған?', 'Алтын адам қайдан табылды?', 'Лауханың биіктігі қанша?'], ru: ['Когда отлит Тайказан?', 'Где найден Золотой человек?', 'Какова высота Лаухи?'], en: ['When was the Taikazan cast?', 'Where was the Golden Man found?', 'How tall is the Laukha?'] }[lang]
}
