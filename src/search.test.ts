import { describe, expect, it } from 'vitest'
import { artifacts, halls } from './data/museum'
import { filterArtifacts, type Filters } from './search'

const audioFiles = Object.keys(import.meta.glob('../public/audio/*.mp3'))
const base: Filters = { q: '', hall: 0, audio: false, favOnly: false, sort: 'museum' }
const ids = (f: Partial<Filters>, favs: string[] = []) => filterArtifacts(artifacts, { ...base, ...f }, 'kk', favs).map(a => a.id)

describe('іздеу (дәптер, 12-бет сынағы)', () => {
  it('Тайқазан екі жазылуда да табылады', () => {
    expect(ids({ q: 'Тайқазан' })).toContain('A05')
    expect(ids({ q: 'тайказан' })).toContain('A05')
  })
  it('Сақ және Түркістан', () => {
    expect(ids({ q: 'Сақ' })).toEqual(expect.arrayContaining(['A01', 'A02']))
    expect(ids({ q: 'Түркістан' })).toEqual(expect.arrayContaining(['A05', 'A06', 'A07']))
  })
  it('сүзгілер бірге жұмыс істейді, бос нәтиже бос массив', () => {
    expect(ids({ hall: 2, audio: true })).toEqual(['A05', 'A06', 'A07', 'A08'])
    expect(ids({ q: 'тайқазан', hall: 1 })).toEqual([])
    expect(ids({ favOnly: true }, ['A08'])).toEqual(['A08'])
  })
  it('уақыт бойынша сұрыптау', () => {
    const t = ids({ sort: 'time', hall: 2 })
    expect(t[0]).toBe('A07')
    expect(t.at(-1)).toBe('A05')
  })
})

describe('деректер тұтастығы', () => {
  it('12 бірегей ID, әр залда 4', () => {
    expect(new Set(artifacts.map(a => a.id)).size).toBe(12)
    for (const h of halls) expect(artifacts.filter(a => a.hall === h.id)).toHaveLength(4)
  })
  it('verified/partial жәдігерде дереккөз бар, pending-те факт жоқ', () => {
    for (const a of artifacts) {
      if (a.verification === 'pending') expect(a.facts).toHaveLength(0)
      else expect(a.sources.length).toBeGreaterThan(0)
    }
  })
  it('үш тілде атау бос емес', () => {
    for (const a of artifacts) for (const l of ['kk', 'ru', 'en'] as const) expect(a.title[l]).not.toBe('')
  })
  it('аудиогид мәтіні бар әр жәдігерде үш тілдің дауыс файлы бар', () => {
    for (const a of artifacts) if (a.audio) for (const l of ['kk', 'ru', 'en'] as const)
      expect(audioFiles).toContain(`../public/audio/${a.id}-${l}.mp3`)
  })
})

describe('қосымша сүзгілер', () => {
  const base = { q: '', hall: 0 as const, audio: false, favOnly: false, sort: 'museum' as const }
  it('дәуір, материал және 3D бойынша сүзеді', () => {
    expect(filterArtifacts(artifacts, { ...base, era: 14 }, 'kk', []).map(a => a.id)).toEqual(['A05', 'A06', 'A07', 'A08'])
    expect(filterArtifacts(artifacts, { ...base, era: -4 }, 'kk', []).map(a => a.id)).toEqual(['A01', 'A02', 'A03'])
    expect(filterArtifacts(artifacts, { ...base, material: 'silver' }, 'kk', []).map(a => a.id)).toEqual(['A02', 'A06'])
    expect(filterArtifacts(artifacts, { ...base, has3d: true }, 'kk', []).map(a => a.id)).toEqual(['A05'])
  })
})
