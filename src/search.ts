import { centuryOf, type Artifact, type Lang } from './data/museum'

// Қазақ әріптерін орыс баламасына келтіреміз: «тайказан» → «тайқазан» табылады.
const KZ: Record<string, string> = { 'ә': 'а', 'ғ': 'г', 'қ': 'к', 'ң': 'н', 'ө': 'о', 'ұ': 'у', 'ү': 'у', 'һ': 'х', 'і': 'и', 'ё': 'е' }

export const norm = (s: string) =>
  s.toLowerCase().replace(/[әғқңөұүһіё]/g, c => KZ[c]).replace(/[«»"'.,!?—-]/g, ' ').replace(/\s+/g, ' ').trim()

export function haystack(a: Artifact): string {
  const parts = [a.id, ...a.aliases]
  for (const l of ['kk', 'ru', 'en'] as Lang[]) {
    parts.push(a.title[l], a.period[l], a.material[l], a.short[l], a.place.created?.[l] ?? '', a.place.found?.[l] ?? '', a.place.kept?.[l] ?? '')
  }
  return norm(parts.join(' '))
}

export interface Filters { q: string; hall: 0 | 1 | 2 | 3; audio: boolean; favOnly: boolean; sort: 'museum' | 'alpha' | 'time'; era?: number | null; material?: string; has3d?: boolean }

/** Материал сүзгісі: кілт → барлық тілдегі түбірлер (norm арқылы) */
export const MATERIALS: Record<string, string[]> = {
  gold: ['алтын', 'золот', 'gold'],
  silver: ['кумис', 'серебр', 'silver'],
  bronze: ['кола', 'бронз', 'bronze'],
  wood: ['агаш', 'дерев', 'wood'],
}
export const HAS_3D = ['A05']

export function filterArtifacts(list: Artifact[], f: Filters, lang: Lang, favs: string[]): Artifact[] {
  const words = norm(f.q).split(' ').filter(Boolean)
  const out = list.filter(a =>
    (f.hall === 0 || a.hall === f.hall) &&
    (!f.audio || !!a.audio) &&
    (!f.favOnly || favs.includes(a.id)) &&
    (f.era == null || centuryOf(a) === f.era) &&
    (!f.material || MATERIALS[f.material]?.some(m => norm(a.material.kk + ' ' + a.material.ru + ' ' + a.material.en).includes(m))) &&
    (!f.has3d || HAS_3D.includes(a.id)) &&
    words.every(w => haystack(a).includes(w)),
  )
  if (f.sort === 'alpha') out.sort((x, y) => x.title[lang].localeCompare(y.title[lang], lang))
  if (f.sort === 'time') out.sort((x, y) => x.year - y.year)
  return out
}
