import { describe, expect, it } from 'vitest'
import { createTracker, pose, type Pt } from './gesture'

// Синтетикалық қол: білезік (cx, 0.8), саусақтар жоғары қарай. curled – бүгілген саусақтар индексі (0 – сұқ … 3 – шынашақ)
function hand(cx: number, curled: number[] = [], pinchGap = 0.15): Pt[] {
  const p: Pt[] = Array.from({ length: 21 }, () => ({ x: cx, y: 0.8 }))
  p[0] = { x: cx, y: 0.8 }
  p[1] = { x: cx - 0.06, y: 0.74 }; p[2] = { x: cx - 0.09, y: 0.68 }; p[3] = { x: cx - 0.11, y: 0.63 }
  ;[[5, -0.045], [9, -0.015], [13, 0.015], [17, 0.045]].forEach(([mcp, dx], f) => {
    const x = cx + dx, c = curled.includes(f)
    p[mcp] = { x, y: 0.6 }
    p[mcp + 1] = { x, y: 0.5 }                     // pip
    p[mcp + 2] = { x, y: c ? 0.6 : 0.42 }
    p[mcp + 3] = { x, y: c ? 0.68 : 0.35 }         // tip
  })
  p[4] = { x: p[8].x - pinchGap, y: p[8].y }      // бас бармақ ұшы сұқ саусақтан pinchGap қашықтықта
  return p
}

describe('қол қимылы', () => {
  it('ашық алақан, жұдырық және қысқыш танылады', () => {
    expect(pose(hand(0.5))).toBe('open')
    expect(pose(hand(0.5, [0, 1, 2, 3]))).toBe('fist')
    expect(pose(hand(0.5, [1, 2, 3]))).toBe('pinch')
    expect(pose(hand(0.5, [2, 3]))).toBe('other')
  })

  it('ашық алақанды өз оңыңа жылжыту – келесі, солға – алдыңғы (айна бейнесі)', () => {
    const tr = createTracker()
    const ev: string[] = []
    // камера кадрында x кемиді = пайдаланушы қолын өз оңына апарады
    for (let i = 0; i <= 6; i++) ev.push(...tr(hand(0.7 - i * 0.05), i * 50, 'gallery').map(e => e.type))
    expect(ev).toContain('next')
    const ev2: string[] = []
    for (let i = 0; i <= 6; i++) ev2.push(...tr(hand(0.3 + i * 0.05), 2000 + i * 50, 'gallery').map(e => e.type))
    expect(ev2).toContain('prev')
  })

  it('қозғалыссыз ашық алақан ~1 с – таңдау; жұдырық – тоқтату, ұзақ жұдырық – жабу', () => {
    const tr = createTracker()
    const ev: string[] = []
    for (let t = 0; t <= 1300; t += 50) ev.push(...tr(hand(0.5), t, 'gallery').map(e => e.type))
    expect(ev).toContain('select')
    const ev2: string[] = []
    for (let t = 3000; t <= 4700; t += 50) ev2.push(...tr(hand(0.5, [0, 1, 2, 3]), t, 'gallery').map(e => e.type))
    expect(ev2.filter(e => e === 'stop')).toHaveLength(1)
    expect(ev2.filter(e => e === 'close')).toHaveLength(1)
  })

  it('айналдыру режимінде алақан қозғалысы бұрыш береді, қысқыш – масштаб', () => {
    const tr = createTracker()
    tr(hand(0.6), 0, 'rotate')
    const r = tr(hand(0.55), 40, 'rotate')
    expect(r[0]).toMatchObject({ type: 'rotate' })
    expect((r[0] as { value: number }).value).toBeGreaterThan(0)
    tr(hand(0.5, [1, 2, 3], 0.05), 100, 'rotate')
    const z = tr(hand(0.5, [1, 2, 3], 0.15), 140, 'rotate')
    expect(z[0]).toMatchObject({ type: 'zoom' })
    expect((z[0] as { value: number }).value).toBeGreaterThan(1)
  })

  it('қол жоғалса күй тазарады', () => {
    const tr = createTracker()
    expect(tr(null, 0, 'gallery')).toEqual([])
  })
})
