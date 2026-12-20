// Қол қимылын тану: MediaPipe Hand Landmarker берген 21 нүктеден (x, y – 0…1, камераның өз кадры).
// Таза функциялар – камерасыз тестіленеді (gesture.test.ts).
export type Pt = { x: number; y: number; z?: number }
export type Pose = 'open' | 'fist' | 'pinch' | 'other'
export type HandEvent =
  | { type: 'next' | 'prev' | 'select' | 'stop' | 'close' }
  | { type: 'rotate'; value: number } // экран енінің үлесі: + оңға
  | { type: 'zoom'; value: number }   // салыстырмалы еселік: >1 жақындау
  | { type: 'dwell'; value: number }  // таңдауға дейінгі үлес 0…1 (индикатор үшін)

const d = (a: Pt, b: Pt) => Math.hypot(a.x - b.x, a.y - b.y)
const TIPS = [8, 12, 16, 20], PIPS = [6, 10, 14, 18]

/** Сұқ, ортан, аты жоқ, шынашақ саусақтардың жазылғаны (бас бармақсыз) */
export const extended = (h: Pt[]) => TIPS.map((tip, i) => d(h[0], h[tip]) > d(h[0], h[PIPS[i]]) * 1.15)

export function pose(h: Pt[]): Pose {
  const palm = d(h[0], h[9]) || 1e-6
  const [idx, mid, ring, pinky] = extended(h)
  const n = [idx, mid, ring, pinky].filter(Boolean).length
  if (n >= 4) return 'open'
  // Ортан, аты жоқ, шынашақ бүгілген; сұқ саусақ алақаннан алыс – бас бармақ пен сұқ саусақ «қысқышы»
  if (!mid && !ring && !pinky && d(h[0], h[8]) / palm > 1.15) return 'pinch'
  if (n === 0) return 'fist'
  return 'other'
}

/** Айна бейнесіндегі алақан ортасы: пайдаланушы қолын өз оңына жылжытса, x өседі */
export const palmX = (h: Pt[]) => 1 - (h[0].x + h[5].x + h[17].x) / 3
export const pinchRatio = (h: Pt[]) => d(h[4], h[8]) / (d(h[0], h[9]) || 1e-6)

/** Уақыт бойынша күй: сырғыту, тоқтап тұру (таңдау), жұдырық, қысқыш, айналдыру.
 *  mode 'gallery' – ашық алақанмен сырғыту және таңдау; 'rotate' – ашық алақан қозғалысы айналдырады. */
export function createTracker(opts: { swipe?: number; dwellMs?: number } = {}) {
  const SWIPE = opts.swipe ?? 0.16, DWELL = opts.dwellMs ?? 1100
  let hist: { t: number; x: number }[] = []
  let still: { t: number; x: number; y: number } | null = null
  let fistSince = 0, fistFired = 0, cool = 0, lastX: number | null = null, pinch0: number | null = null, lastPose: Pose | null = null
  return function update(h: Pt[] | null, t: number, mode: 'gallery' | 'rotate'): HandEvent[] {
    const out: HandEvent[] = []
    if (!h) { hist = []; still = null; fistSince = 0; lastX = null; pinch0 = null; lastPose = null; return out }
    const p = pose(h), x = palmX(h), y = h[9].y
    if (p !== lastPose) { lastX = null; pinch0 = null; still = null; hist = [] }
    lastPose = p
    if (p === 'fist') {
      if (!fistSince) fistSince = t
      if (fistFired === 0 && t - fistSince > 350) { out.push({ type: 'stop' }); fistFired = 1 }
      if (fistFired === 1 && t - fistSince > 1500) { out.push({ type: 'close' }); fistFired = 2 }
      return out
    }
    fistSince = 0; fistFired = 0
    if (p === 'pinch') {
      const r = pinchRatio(h)
      if (pinch0 === null) pinch0 = r
      else if (Math.abs(r - pinch0) > 0.04) { out.push({ type: 'zoom', value: r / pinch0 }); pinch0 = r }
      return out
    }
    if (p !== 'open') return out
    if (mode === 'rotate') {
      if (lastX !== null && Math.abs(x - lastX) > 0.002) out.push({ type: 'rotate', value: x - lastX })
      lastX = x
      return out
    }
    // Галерея: жылдам көлденең қозғалыс – келесі/алдыңғы
    hist.push({ t, x }); hist = hist.filter(s => t - s.t < 450)
    if (t > cool && hist.length > 2) {
      const dx = x - hist[0].x
      if (Math.abs(dx) > SWIPE) { out.push({ type: dx > 0 ? 'next' : 'prev' }); cool = t + 700; hist = []; still = null; return out }
    }
    // Қозғалыссыз ашық алақан – таңдау
    if (!still || Math.hypot(x - still.x, y - still.y) > 0.04) still = { t, x, y }
    else if (t > cool) {
      const k = Math.min(1, (t - still.t) / DWELL)
      out.push({ type: 'dwell', value: k })
      if (k >= 1) { out.push({ type: 'select' }); cool = t + 1500; still = null }
    }
    return out
  }
}
