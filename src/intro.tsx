// Кіріспе көрініс (~5,5 с): қараңғыда алтын шаң → оюлы музей есігі → саңылаудан сәуле → есік ашылып, «камера» ішке кіреді
// → басты беттің жарық сақинасы мен Тайқазаны жанады. Тек басты бетте, сессияда бір рет; «Өткізу», Esc, Enter өткізеді.
// Қозғалысты азайту режимінде көрсетілмейді. Тек CSS transform/opacity және бір шағын canvas – басқа жүктеме жоқ.
import { useEffect, useRef } from 'react'
import { useT } from './i18n'

const KEY = 'mura.intro'
export const wantIntro = () => {
  try { return !sessionStorage.getItem(KEY) && !matchMedia('(prefers-reduced-motion: reduce)').matches } catch { return false }
}

// Қошқар мүйіз ою – есік жармасының ортасында (сызу – жобаның өз нұсқасы)
const HORN = 'M75 230C75 214 61 205 50 212C40 219 43 234 54 235C61 236 63 228 58 225M75 230C75 214 89 205 100 212C110 219 107 234 96 235C89 236 87 228 92 225'
  + 'M75 274C75 290 61 299 50 292C40 285 43 270 54 269C61 268 63 276 58 279M75 274C75 290 89 299 100 292C110 285 107 270 96 269C89 268 87 276 92 279M75 230V274'
const HALF = 'M0 460V170Q0 40 150 0V460Z' // үшкір арканың сол жартысы

function Leaf() {
  return (
    <svg viewBox="0 0 150 460" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="ib" x1="0" x2="1"><stop offset="0" stopColor="#3a2818" /><stop offset=".7" stopColor="#24180e" /><stop offset="1" stopColor="#120c07" /></linearGradient>
      </defs>
      <path d={HALF} fill="url(#ib)" />
      <g fill="none" stroke="#d9ac5e" strokeWidth="1.4" strokeLinecap="round" opacity=".85">
        <path d="M12 452V174Q12 56 140 14V452Z" opacity=".6" />
        <path d="M24 150Q30 78 128 40V150Z" />
        <path d="M75 70l14 22-14 22-14-22z" />
        <path d="M75 186L120 252 75 318 30 252Z" />
        <path d={HORN} strokeWidth="2" />
        <path d="M24 344h104v96H24z" />
        <path d="M50 392c0-14 25-14 25 0s25 14 25 0M50 392c0 14 25 14 25 0" />
      </g>
      <g fill="#d9ac5e" opacity=".7">{[170, 334].flatMap(y => [36, 75, 114].map(x => <circle key={`${x}-${y}`} cx={x} cy={y} r="2.2" />))}</g>
    </svg>
  )
}

function useDust(ref: React.RefObject<HTMLCanvasElement | null>) {
  useEffect(() => {
    const c = ref.current!, ctx = c.getContext('2d')
    if (!ctx) return
    const dpr = Math.min(devicePixelRatio, 1.5)
    const size = () => { c.width = innerWidth * dpr; c.height = innerHeight * dpr }
    size(); addEventListener('resize', size)
    const N = innerWidth < 700 ? 45 : 80
    const ps = Array.from({ length: N }, () => ({ x: Math.random(), y: Math.random(), r: .5 + Math.random() * 1.6, v: .00025 + Math.random() * .0007, ph: Math.random() * 6.3 }))
    let raf = 0
    const loop = (t: number) => {
      raf = requestAnimationFrame(loop)
      ctx.clearRect(0, 0, c.width, c.height)
      for (const p of ps) {
        p.y -= p.v; if (p.y < -.02) { p.y = 1.02; p.x = Math.random() }
        const a = .25 + .55 * (.5 + .5 * Math.sin(t / 700 + p.ph))
        ctx.fillStyle = `rgba(242,215,156,${a.toFixed(2)})`
        ctx.beginPath(); ctx.arc((p.x + Math.sin(t / 3000 + p.ph) * .01) * c.width, p.y * c.height, p.r * dpr, 0, 6.3); ctx.fill()
      }
    }
    raf = requestAnimationFrame(loop)
    return () => { cancelAnimationFrame(raf); removeEventListener('resize', size) }
  }, [ref])
}

export default function Intro({ onDone }: { onDone: () => void }) {
  const { t } = useT()
  const root = useRef<HTMLDivElement>(null)
  const dust = useRef<HTMLCanvasElement>(null)
  const skip = useRef<HTMLButtonElement>(null)
  const done = useRef(onDone); done.current = onDone
  useDust(dust)

  useEffect(() => {
    try { sessionStorage.setItem(KEY, '1') } catch { /* жеке режим */ }
    const html = document.documentElement
    html.classList.add('intro-on')
    skip.current?.focus({ preventScroll: true })
    let ended = false
    const reveal = () => html.classList.remove('intro-on') // басты беттің сақина мен Тайқазан анимациялары осы сәтте басталады
    const end = () => { if (ended) return; ended = true; reveal(); root.current?.classList.add('out'); setTimeout(() => done.current(), 450) }
    const t1 = setTimeout(reveal, 4300), t2 = setTimeout(() => { ended = true; done.current() }, 5600)
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') { e.preventDefault(); end() } }
    addEventListener('keydown', k)
    ;(root.current as HTMLDivElement & { skipIntro?: () => void }).skipIntro = end
    return () => { clearTimeout(t1); clearTimeout(t2); removeEventListener('keydown', k); reveal() }
  }, [])

  return (
    <div className="intro" ref={root}>
      <canvas className="intro-dust" ref={dust} aria-hidden="true" />
      <div className="intro-scene" aria-hidden="true">
        <div className="intro-arch">
          <svg className="intro-frame" viewBox="0 0 360 500" aria-hidden="true">
            <path d="M8 496V188Q8 54 180 6Q352 54 352 188V496" fill="none" stroke="#d9ac5e" strokeWidth="2" opacity=".75" />
            <path d="M20 496V190Q20 66 180 20Q340 66 340 190V496" fill="none" stroke="#d9ac5e" strokeWidth="1" opacity=".45" strokeDasharray="2 5" />
          </svg>
          <div className="intro-opening">
            <div className="intro-flood" />
            <div className="intro-gap" />
            <div className="intro-door l"><Leaf /></div>
            <div className="intro-door r"><Leaf /></div>
          </div>
        </div>
      </div>
      <div className="intro-cap" aria-hidden="true">
        <p className="intro-brand">MURA <b>AI</b></p>
        <p className="intro-slogan">{t('slogan1')} {t('slogan2')}</p>
        <p className="intro-line">{t('introLine')}</p>
      </div>
      <button ref={skip} className="intro-skip" onClick={() => (root.current as HTMLDivElement & { skipIntro?: () => void }).skipIntro?.()}>{t('introSkip')} →</button>
    </div>
  )
}
