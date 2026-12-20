// Кіріспе көрініс (~6 с). Түркістандағы Қожа Ахмет Ясауи кесенесінің пештағынан (порталынан) шабыт алған кіреберіс:
// көгілдір-кобальт плиткалы жиек, үшкір арка, ою-өрнекті ағаш қақпа, қола шегелер мен тұтқа сақиналары.
// Қараңғыдан портал ашылады → саңылаудан жарық → қақпа ішке қарай ашылып, ішінде жарық сақинасы мен Тайқазан көрінеді
// → «камера» ішке кіріп, басты беттің дәл сол көрінісіне жалғасады.
// Сызба – жобаның өз SVG-сі (бөтен сурет жоқ); Тайқазан суреті – басты беттегі сол файл (лицензиясы: research/licenses/images.md).
// Тек басты бетте, сессияда бір рет; «Өткізу», Esc, Enter, Space өткізеді; reduced-motion-да көрсетілмейді.
// Жүктеме: SVG бір рет растрланады, анимация тек transform/opacity; шаң canvas-ы көрініс біткенде тоқтайды.
import { useEffect, useRef } from 'react'
import { useT } from './i18n'
import { imagesOf } from './data/museum'
import { srcSetOf } from './components'

const KEY = 'mura.intro'
export const wantIntro = () => {
  try { return !sessionStorage.getItem(KEY) && !matchMedia('(prefers-reduced-motion: reduce)').matches } catch { return false }
}

// Үшкір арка (төрт орталықты) – ойықтың да, қақпаның да пішіні. Ені 300, биіктігі 520, ұшы y=0
const ARCH = 'M0 520V200C0 112 62 44 150 0C238 44 300 112 300 200V520Z'

/** Қақпаның бір жармасы (150×520). Оң жақ жарма – айна көшірмесі. */
function Leaf({ side }: { side: 'l' | 'r' }) {
  const id = `lf-${side}`
  return (
    <svg viewBox="0 0 150 520" preserveAspectRatio="none" aria-hidden="true" style={side === 'r' ? { transform: 'scaleX(-1)' } : undefined}>
      <defs>
        <clipPath id={`${id}-c`}><path d="M0 520V200C0 112 62 44 150 0V520Z" /></clipPath>
        <linearGradient id={`${id}-w`} x1="0" x2="1">
          <stop offset="0" stopColor="#2a1a0f" /><stop offset=".55" stopColor="#3d2615" /><stop offset=".92" stopColor="#2b1b10" /><stop offset="1" stopColor="#140c06" />
        </linearGradient>
        <radialGradient id={`${id}-stud`} cx=".35" cy=".3" r=".75"><stop offset="0" stopColor="#ffe7b3" /><stop offset=".35" stopColor="#c9964e" /><stop offset="1" stopColor="#4a2f14" /></radialGradient>
        <filter id={`${id}-g`} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9 0.018" numOctaves="2" seed={side === 'l' ? 3 : 7} />
          <feColorMatrix values="0 0 0 0 0.08  0 0 0 0 0.04  0 0 0 0 0.01  0 0 0 0.55 0" />
          <feComposite in2="SourceGraphic" operator="in" />
        </filter>
      </defs>
      <g clipPath={`url(#${id}-c)`}>
        <rect width="150" height="520" fill={`url(#${id}-w)`} />
        <rect width="150" height="520" filter={`url(#${id}-g)`} fill="#000" />
        {/* Жиектеме және үш панель (қашалған ойық әсері: қара ішкі сызық + алтын жиек) */}
        <g fill="none" strokeLinejoin="round">
          <path d="M10 512V204C10 124 66 62 140 20V512Z" stroke="#120a05" strokeWidth="3" />
          <path d="M12 512V204C12 126 67 64 140 23V512Z" stroke="#b8894a" strokeWidth=".9" opacity=".7" />
          <path d="M26 196C28 140 70 92 126 62V196Z" stroke="#120a05" strokeWidth="2.4" /><path d="M27.5 195C29.5 141 71 94 125 64V195Z" stroke="#d9ac5e" strokeWidth=".8" />
          <rect x="26" y="214" width="100" height="150" stroke="#120a05" strokeWidth="2.4" /><rect x="27.5" y="215.5" width="97" height="147" stroke="#d9ac5e" strokeWidth=".8" />
          <rect x="26" y="382" width="100" height="112" stroke="#120a05" strokeWidth="2.4" /><rect x="27.5" y="383.5" width="97" height="109" stroke="#d9ac5e" strokeWidth=".8" />
        </g>
        {/* Жоғарғы панель: күн шапағы */}
        <g stroke="#d9ac5e" strokeWidth=".7" opacity=".75" fill="none">
          {Array.from({ length: 7 }, (_, i) => { const a = (190 + i * 11.5) * Math.PI / 180; return <path key={i} d={`M118 190L${(118 + Math.cos(a) * 80).toFixed(1)} ${(190 + Math.sin(a) * 80).toFixed(1)}`} /> })}
          <circle cx="118" cy="190" r="9" fill="#2b1b10" />
        </g>
        {/* Ортаңғы панель: сегіз қырлы жұлдыз (гирих) ішінде қошқар мүйіз */}
        <g transform="translate(76 289)" fill="none" stroke="#d9ac5e">
          <path d="M0-58L16-38 41-41 38-16 58 0 38 16 41 41 16 38 0 58-16 38-41 41-38 16-58 0-38-16-41-41-16-38Z" strokeWidth="1.1" />
          <path d="M0-46L13-30 33-33 30-13 46 0 30 13 33 33 13 30 0 46-13 30-33 33-30 13-46 0-30-13-33-33-13-30Z" strokeWidth=".6" opacity=".6" />
          <path d="M0-20C0-31-12-36-20-30C-27-24-24-13-16-13C-11-13-10-19-14-20M0-20C0-31 12-36 20-30C27-24 24-13 16-13C11-13 10-19 14-20M0 20C0 31-12 36-20 30C-27 24-24 13-16 13C-11 13-10 19-14 20M0 20C0 31 12 36 20 30C27 24 24 13 16 13C11 13 10 19 14 20M0-20V20" strokeWidth="1.6" strokeLinecap="round" />
        </g>
        {/* Төменгі панель: шебер ойған тор */}
        <g stroke="#d9ac5e" strokeWidth=".6" opacity=".55" fill="none">
          {Array.from({ length: 5 }, (_, i) => <path key={`a${i}`} d={`M${28 + i * 24} 384L${28 + i * 24 + 48} 492`} />)}
          {Array.from({ length: 5 }, (_, i) => <path key={`b${i}`} d={`M${124 - i * 24} 384L${124 - i * 24 - 48} 492`} />)}
        </g>
        {/* Қола шегелер */}
        {[[18, 230], [18, 300], [18, 370], [18, 440], [18, 500], [76, 206], [76, 373], [76, 503]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="3.4" fill={`url(#${id}-stud)`} />)}
        {/* Тұтқа сақинасы (ортаңғы жиекте) */}
        <g transform="translate(136 300)"><circle r="5" fill={`url(#${id}-stud)`} /><circle cy="15" r="11" fill="none" stroke="#9c7138" strokeWidth="2.6" /><circle cy="15" r="11" fill="none" stroke="#f0cf8a" strokeWidth=".8" opacity=".7" /></g>
        {/* Көлем: ортаңғы жиекке қарай қараю */}
        <rect width="150" height="520" fill="url(#intro-shade)" />
      </g>
    </svg>
  )
}

function Portal() {
  return (
    <svg className="intro-portal" viewBox="0 0 600 760" aria-hidden="true">
      <defs>
        {/* Плитка: кобальт фонда көгілдір сегіз қырлы жұлдыз және ақ түйін */}
        <pattern id="intro-tile" width="28" height="28" patternUnits="userSpaceOnUse" patternTransform="scale(1.43)">
          <rect width="28" height="28" fill="#123a6b" />
          <path d="M14 3L17 9.5 24 7.6 22 14 24 20.4 17 18.5 14 25 11 18.5 4 20.4 6 14 4 7.6 11 9.5Z" fill="#2fb3c7" />
          <circle cx="14" cy="14" r="2.6" fill="#f3ead6" />
          <path d="M0 0L3 3M28 0L25 3M0 28L3 25M28 28L25 25" stroke="#f3ead6" strokeWidth="1.2" />
        </pattern>
        <pattern id="intro-brick" width="40" height="16" patternUnits="userSpaceOnUse">
          <rect width="40" height="16" fill="#2a1c12" /><path d="M0 15.5H40M20 0V8M0 8H40M0 8V16M40 8V16" stroke="#170f09" strokeWidth="1" />
        </pattern>
        <linearGradient id="intro-shade" x1="0" x2="1"><stop offset="0" stopColor="#000" stopOpacity=".05" /><stop offset=".8" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".35" /></linearGradient>
        <radialGradient id="intro-niche" cx=".5" cy=".15" r=".9"><stop offset="0" stopColor="#3a2617" /><stop offset=".6" stopColor="#140d08" /><stop offset="1" stopColor="#070504" /></radialGradient>
        <radialGradient id="intro-lamp" cx=".5" cy=".45" r=".65"><stop offset="0" stopColor="#000" stopOpacity="0" /><stop offset=".7" stopColor="#000" stopOpacity=".3" /><stop offset="1" stopColor="#000" stopOpacity=".85" /></radialGradient>
      </defs>
      {/* Пештақ: кірпіш қабырға, плиткалы жиек, ішкі алтын сызықтар */}
      <rect x="0" y="0" width="600" height="760" fill="url(#intro-brick)" />
      <path d="M0 0H600V760H556V44H44V760H0Z" fill="url(#intro-tile)" />
      <path d="M44 760V44H556V760" fill="none" stroke="#d9ac5e" strokeWidth="1.4" />
      <path d="M58 760V58H542V760" fill="none" stroke="#d9ac5e" strokeWidth=".6" opacity=".55" />
      {/* Ойық (арка): алтын және көгілдір жиек, ішінде терең көлеңке */}
      <g transform="translate(150 200)">
        <path d={ARCH} transform="translate(-26 -40) scale(1.1733 1.0769)" fill="#0b0705" stroke="#d9ac5e" strokeWidth="1.1" />
        <path d={ARCH} transform="translate(-13 -20) scale(1.0867 1.0385)" fill="none" stroke="#2fb3c7" strokeWidth="6" opacity=".5" />
        <path d={ARCH} fill="url(#intro-niche)" />
      </g>
      {/* Арка бұрыштары (спандрель): алтын шиыршық пен жұлдыз */}
      <g fill="none" stroke="#d9ac5e" strokeWidth="1" opacity=".7">
        <path d="M84 196C114 132 168 104 228 100M84 196C98 160 124 144 148 150C162 154 160 170 148 168" />
        <path d="M516 196C486 132 432 104 372 100M516 196C502 160 476 144 452 150C438 154 440 170 452 168" />
        <circle cx="300" cy="110" r="18" /><path d="M300 92L305 105 318 110 305 115 300 128 295 115 282 110 295 105Z" fill="#d9ac5e" opacity=".8" />
      </g>
      <rect width="600" height="760" fill="url(#intro-lamp)" />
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
    const N = innerWidth < 700 ? 40 : 70
    const ps = Array.from({ length: N }, () => ({ x: Math.random(), y: Math.random(), r: .4 + Math.random() * 1.4, v: .0002 + Math.random() * .0006, ph: Math.random() * 6.3 }))
    let raf = 0
    const loop = (t: number) => {
      raf = requestAnimationFrame(loop)
      ctx.clearRect(0, 0, c.width, c.height)
      for (const p of ps) {
        p.y -= p.v; if (p.y < -.02) { p.y = 1.02; p.x = Math.random() }
        const beam = Math.max(0, 1 - Math.abs(p.x - .5) * 5) // ортадағы жарық бағанасында шаң жарқынырақ
        const a = (.18 + .5 * (.5 + .5 * Math.sin(t / 700 + p.ph))) * (.55 + beam * .9)
        ctx.fillStyle = `rgba(242,215,156,${Math.min(1, a).toFixed(2)})`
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
  const end = useRef(() => {})
  useDust(dust)
  const tk = imagesOf('A05')[0]?.cut

  useEffect(() => {
    try { sessionStorage.setItem(KEY, '1') } catch { /* жеке режим */ }
    const html = document.documentElement
    html.classList.add('intro-on')
    skip.current?.focus({ preventScroll: true })
    let ended = false
    const reveal = () => html.classList.remove('intro-on') // басты беттің сақина мен Тайқазан анимациялары осы сәтте басталады
    end.current = () => { if (ended) return; ended = true; reveal(); root.current?.classList.add('out'); setTimeout(() => done.current(), 450) }
    const t1 = setTimeout(reveal, 4700), t2 = setTimeout(() => { ended = true; done.current() }, 6100)
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') { e.preventDefault(); end.current() } }
    addEventListener('keydown', k)
    return () => { clearTimeout(t1); clearTimeout(t2); removeEventListener('keydown', k); reveal() }
  }, [])

  return (
    <div className="intro" ref={root}>
      <canvas className="intro-dust" ref={dust} aria-hidden="true" />
      <div className="intro-scene" aria-hidden="true">
        <div className="intro-cam">
          <Portal />
          {/* Қақпа ойығы: ішінде – жарық залы, сақина, Тайқазан; алдында – екі жарма */}
          <div className="intro-door">
            <div className="intro-hall">
              <i className="intro-rays" />
              <i className="intro-ring" />
              {tk && <img className="intro-tk" src={tk.src} srcSet={srcSetOf(tk.src, tk.w)} sizes="30vw" width={tk.w} height={tk.h} alt="" decoding="async" />}
            </div>
            <i className="intro-gap" />
            <div className="intro-leaf l"><Leaf side="l" /><i /></div>
            <div className="intro-leaf r"><Leaf side="r" /><i /></div>
          </div>
          <i className="intro-floor" />
          <i className="intro-sweep" />
        </div>
      </div>
      <div className="intro-cap" aria-hidden="true">
        <p className="intro-brand">MURA<b>AI</b></p>
        <p className="intro-slogan">{t('slogan1')} {t('slogan2')}</p>
        <p className="intro-line">{t('introLine')}</p>
      </div>
      <button ref={skip} className="intro-skip" onClick={() => end.current()}>{t('introSkip')}<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" /></svg></button>
    </div>
  )
}
