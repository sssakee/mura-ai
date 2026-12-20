import { describe, expect, it } from 'vitest'
import { makeGame, questions, score, titleFor, QUIZ_LEN } from './data/quiz'
import { byId } from './data/museum'
import { answer, findArtifact, suggestions } from './guide'

describe('викторина', () => {
  it('30 бірегей сұрақ, әр деңгейде 10, әрқайсысы дереккөзі бар жәдігерге сілтейді', () => {
    expect(questions).toHaveLength(30)
    expect(new Set(questions.map(q => q.id)).size).toBe(30)
    for (const l of [1, 2, 3]) expect(questions.filter(q => q.level === l)).toHaveLength(10)
    for (const q of questions) {
      const a = byId(q.artifact)
      expect(a?.sources.length, q.id).toBeGreaterThan(0)
      expect(a?.verification).not.toBe('pending')
      expect(new Set(q.options.map(o => o.kk)).size, q.id).toBe(4)
      for (const l of ['kk', 'ru', 'en'] as const) expect(q.q[l] && q.explain[l]).toBeTruthy()
    }
  })
  it('бір ойында 10 сұрақ қайталанбайды, нұсқалар араласады', () => {
    for (const lvl of [0, 1, 2, 3] as const) {
      const g = makeGame(lvl)
      expect(g).toHaveLength(QUIZ_LEN)
      expect(new Set(g.map(r => r.q.id)).size).toBe(QUIZ_LEN)
      for (const r of g) expect([...r.order].sort()).toEqual([0, 1, 2, 3])
    }
  })
  it('ұпай: 0 және 100, атақ шектері', () => {
    expect(score(Array(10).fill(1))).toBe(0)
    expect(score(Array(10).fill(null))).toBe(0)
    expect(score(Array(10).fill(0))).toBe(100)
    expect(titleFor(100).kk).toBe('Тарих білгірі')
    expect(titleFor(90).kk).toBe('Тарих білгірі')
    expect(titleFor(80).kk).toBe('Мұра зерттеушісі')
    expect(titleFor(60).kk).toBe('Жас тарихшы')
    expect(titleFor(40).kk).toBe('Жаңадан бастаушы')
    expect(titleFor(0).kk).toBe('Жаңадан бастаушы')
  })
})

describe('MURA Guide', () => {
  it('жәдігерді атауы мен баламасынан табады', () => {
    expect(findArtifact('тайказан қашан?')?.id).toBe('A05')
    expect(findArtifact('Қақпа есігі қайда?')?.id).toBe('A07')
    expect(findArtifact('Есік тостағаны неден жасалған?')?.id).toBe('A02')
    expect(findArtifact('Tell me about the Golden Man')?.id).toBe('A01')
  })
  it('дерекке сүйеніп жауап береді, дереккөзін қосады', () => {
    const a = answer('Тайқазан қашан құйылған?', 'kk')
    expect(a.text).toContain('1399')
    expect(a.sources[0].url).toContain('azretsultan.kz')
    expect(answer('Тайказан өлшемі қандай?', 'kk').text).toContain('243,3')
    expect(answer('Where was the Golden Man found?', 'en').text).toContain('Issyk')
    expect(answer('Tell me about the Golden Man', 'en').intent).toBe('about')
  })
  it('контекстегі жәдігерді пайдаланады; дерек жоқ болса ойдан шығармайды', () => {
    expect(answer('қашан жасалған?', 'kk', 'A08').text).toContain('XIV')
    expect(answer('Есік тостағанының өлшемі қандай?', 'kk').miss).toBe(true)
    expect(answer('Сәукеле қашан жасалған?', 'kk').text).toContain('1870–1886')
    expect(answer('бүгін ауа райы қандай', 'kk').miss).toBe(true)
    expect(suggestions('kk', 'A05')).toHaveLength(3)
  })
})
