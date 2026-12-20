import { useEffect, useRef, useState } from 'react'
import { artifacts, byId, centuryLabel, centuryOf, halls, imagesOf, type Hall } from './data/museum'
import { useT } from './i18n'
import { ArtifactMedia, Icon, pad, srcSetOf } from './components'
import Intro, { wantIntro } from './intro'

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches

// ─────────────────────────── Басты бет ───────────────────────────
export function Home() {
  const { t } = useT()
  const [intro, setIntro] = useState(wantIntro)
  return (
    <div className="home">
      {intro && <Intro onDone={() => setIntro(false)} />}
      <Story />
      <section id="s2" className="halls-section" aria-labelledby="halls-h">
        <div className="wrap">
          <p className="kicker">02 — {t('navHalls')}</p>
          <h2 id="halls-h" className="section-title">{t('hallsHead')}</h2>
          <HallPanels />
        </div>
      </section>
      <Numbers />
      <Strip />
    </div>
  )
}

// ─────────────────────────── Скролл-сахна ───────────────────────────
/** Ұзын секция ішіндегі тұрақты (sticky) сахна: скролл үлесі `--p`, белсенді тарау `data-ch`.
 *  Басты бет пен Залдар беті ортақ қолданады. */
export function useStory(n: number) {
  const ref = useRef<HTMLElement>(null)
  const [ch, setCh] = useState(0)
  useEffect(() => {
    const el = ref.current!, bar = el.querySelector<HTMLElement>('.story-bar')
    let raf = 0, last = -1
    const on = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect(), span = r.height - innerHeight
        const p = span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 0
        // Прогресс – тек бір элементтің transform-ы: бүкіл секцияның стилі қайта есептелмейді
        const v = p.toFixed(4); if (bar && bar.dataset.p !== v) { bar.dataset.p = v; bar.style.transform = `scaleX(${v})` }
        const c = Math.min(n - 1, Math.floor(p * n)); if (c !== last) { last = c; setCh(c) }
      })
    }
    on()
    addEventListener('scroll', on, { passive: true }); addEventListener('resize', on)
    return () => { cancelAnimationFrame(raf); removeEventListener('scroll', on); removeEventListener('resize', on) }
  }, [n])
  const go = (i: number) => {
    const el = ref.current!, top = el.getBoundingClientRect().top + scrollY, span = el.offsetHeight - innerHeight
    scrollTo({ top: top + span * (i + .5) / n, behavior: reduced() ? 'auto' : 'smooth' })
  }
  return { ref, ch, go }
}

/** Сол жақтағы тарау көрсеткіші (референстегі тік слайд белгісі) */
export function StoryNav({ labels, ch, go }: { labels: string[]; ch: number; go: (i: number) => void }) {
  const { t } = useT()
  return (
    <nav className="story-nav" aria-label={t('sections')}>
      {labels.map((l, i) => (
        <button key={i} aria-current={ch === i ? 'step' : undefined} onClick={() => go(i)} aria-label={`${pad(i + 1)} — ${l}`}>
          <span>{pad(i + 1)}</span><i />
        </button>
      ))}
    </nav>
  )
}

const COLS = [0, 1, 2, 3, 4, 5]
export const Cols = () => <div className="cols" aria-hidden="true">{COLS.map(k => <i key={k} style={{ '--k': k } as React.CSSProperties} />)}</div>

function Story() {
  const { lang, t } = useT()
  const tk = byId('A05')!
  const im = imagesOf('A05')[0]
  const [mask, setMask] = useState('') // жарық маскасы — img нақты жүктеген нұсқамен бірдей (екінші жүктеу болмасын)
  const { ref, ch, go } = useStory(3)
  const created = tk.place.created![lang].split(' (')[0]
  return (
    <section className="story home-story" ref={ref} data-ch={ch} aria-labelledby="hero-h">
      <div className="story-stage">
        <i className="story-bar" aria-hidden="true" />
        <div className="ring story-ring" aria-hidden="true" />
        <div className="story-obj tk" aria-hidden="true">
          <img src={im.cut!.src} srcSet={srcSetOf(im.cut!.src, im.cut!.w)} sizes="(max-width: 767px) 100vw, 46vw" width={im.cut!.w} height={im.cut!.h} alt="" fetchPriority="high" decoding="async" draggable={false}
            onLoad={e => setMask(e.currentTarget.currentSrc)} />
          {mask && <span className="tk-light" style={{ WebkitMaskImage: `url(${mask})`, maskImage: `url(${mask})` }} />}
          <span className="tk-shadow" />
        </div>
        <Cols />
        <StoryNav labels={[t('slogan1'), tk.title[lang], t('storyHead')]} ch={ch} go={go} />

        <div className="ch c0">
          <p className="eyebrow">{t('heroEyebrow')}</p>
          <h1 id="hero-h" className="display"><span>{t('slogan1')}</span><span>{t('slogan2')}</span></h1>
          <div className="ch-aside">
            <p>{t('heroSub')}</p>
            <div className="hero-actions">
              <a className="btn btn-primary btn-lg" href="#/museum">{t('enter')} <Icon name="arrowR" size={18} /></a>
              <a className="btn-text" href="#/tour/1"><span className="dot" aria-hidden="true" />{t('tourLabel')}</a>
            </div>
          </div>
        </div>

        <div className="ch c1">
          <ul className="ch-facts">
            <li><strong>{tk.title[lang]}</strong><span>{tk.facts[0][lang]}</span></li>
            <li><strong>{tk.dims[0].value} · {tk.dims[1].value}</strong><span>{tk.dims[0].label[lang]} · {tk.dims[1].label[lang]}</span></li>
            <li><strong>{created}, {tk.period[lang]}</strong><span>{tk.material[lang]}</span></li>
          </ul>
        </div>

        <div className="ch c2">
          <h2 className="display">{t('storyHead')}</h2>
          <div className="ch-cols">
            <p>{tk.facts[1][lang]}</p>
            <p>{tk.facts[2][lang]} <a href="#/artifact/A05">{t('openArtifact')} ↗</a></p>
          </div>
        </div>

        <p className="story-meta" aria-hidden="true"><span>{tk.id} · {tk.title[lang]} · {centuryLabel(centuryOf(tk)!, lang)}</span><b>{pad(ch + 1)} / 03</b></p>
        <span className="scroll-cue" aria-hidden="true"><span>{t('scrollHint')}</span></span>
      </div>
    </section>
  )
}

// ─────────────────────────── Үш зал: ашылатын панельдер ───────────────────────────
export const HERO_OF: Record<number, string> = { 1: 'A01', 2: 'A05', 3: 'A10' }
export const hallRange = (x: Hall) => { const ids = artifacts.filter(a => a.hall === x.id).map(a => a.id); return `${ids[0]}–${ids[ids.length - 1]}` }

function HallPanels() {
  const { lang, t } = useT()
  const [on, setOn] = useState(2)
  return (
    <div className="panels">
      {halls.map(h => (
        <a key={h.id} className={`panel p${h.id}`} href={`#/gallery/${h.id}`} data-on={on === h.id || undefined}
          onMouseEnter={() => setOn(h.id)} onFocus={() => setOn(h.id)}>
          <span className="panel-glow" aria-hidden="true" />
          <span className="panel-n" aria-hidden="true">{pad(h.id)}</span>
          <span className="panel-obj" aria-hidden="true"><ArtifactMedia a={byId(HERO_OF[h.id])!} sizes="140px" /></span>
          <span className="panel-body">
            <span className="panel-era">{h.era[lang]} · {hallRange(h)}</span>
            <span className="panel-t">{h.title[lang]}</span>
            <span className="panel-intro">{h.intro[lang]}</span>
            <span className="panel-go">{t('enterHall')} <Icon name="arrowR" size={16} /></span>
          </span>
        </a>
      ))}
    </div>
  )
}

// ─────────────────────────── Коллекция жолағы ───────────────────────────
/** Баяу жылжитын арка-витриналар. Тінтуір не фокус келсе тоқтайды; қозғалысты азайтқанда — көлденең айналдыру. */
function Strip() {
  const { lang, t } = useT()
  const row = (copy: boolean) => artifacts.map(a => (
    <li key={a.id + copy} aria-hidden={copy || undefined}>
      <a href={`#/artifact/${a.id}`} tabIndex={copy ? -1 : undefined}>
        <span className="niche tilt"><ArtifactMedia a={a} sizes="220px" /></span>
        <span className="strip-code">{a.id} · {centuryOf(a) !== null ? centuryLabel(centuryOf(a)!, lang) : a.period[lang]}</span>
        <span className="strip-title">{a.title[lang]}</span>
      </a>
    </li>
  ))
  return (
    <section id="s4" className="strip" aria-labelledby="strip-h">
      <div className="wrap strip-head">
        <div>
          <p className="kicker">04 — {t('stripKicker')}</p>
          <h2 id="strip-h" className="section-title">{t('stripHead')}</h2>
        </div>
        <div>
          <p className="muted">{t('stripLead')}</p>
          <a className="btn-text" href="#/gallery"><span className="dot" aria-hidden="true" />{t('allArtifacts')}</a>
        </div>
      </div>
      <div className="strip-viewport">
        <ul className="strip-track">{row(false)}{row(true)}</ul>
      </div>
    </section>
  )
}

// ─────────────────────────── Тайқазан сандармен ───────────────────────────
function Numbers() {
  const { lang, t } = useT()
  const tk = byId('A05')!
  return (
    <section id="s3" className="numbers" aria-labelledby="num-h">
      <div className="wrap numbers-grid">
        <div className="numbers-head">
          <p className="kicker">03 — {t('featured')}</p>
          <h2 id="num-h" className="section-title">{t('numbersHead')}</h2>
          <p className="muted">{t('numbersLead')}</p>
          <div className="hall-actions">
            <a className="btn btn-primary" href="#/gallery/all/A05">{t('gallery')} <Icon name="arrowR" size={18} /></a>
            <a className="btn-text" href="#/artifact/A05"><span className="dot" aria-hidden="true" />{t('openArtifact')}</a>
          </div>
        </div>
        <DimsDiagram />
        <dl className="figures">
          {tk.dims.map(d => <div key={d.label.en}><dt>{d.label[lang]}</dt><dd><CountUp text={d.value} /></dd></div>)}
          <div><dt>{t('period')}</dt><dd><CountUp text={tk.period[lang]} /></dd></div>
        </dl>
        <p className="source-line">{t('sources')}: <a href={tk.sources[0].url} target="_blank" rel="noreferrer">{tk.sources[0].title} ↗</a></p>
      </div>
    </section>
  )
}

/** Өлшем сызбасы: пропорция 158,3 / 243,3. Сызықтар нысаннан тыс. Пішін — шартты сұлба. */
/** Экранға кіргенде сан 0-ден нақты мәніне дейін өседі. Экран оқу құралы үшін — дайын мән. */
function CountUp({ text }: { text: string }) {
  const m = text.match(/^(\D*)([\d\s ]*\d(?:,\d+)?)(.*)$/)
  const ref = useRef<HTMLSpanElement>(null)
  const [shown, setShown] = useState(m && !reduced() ? m[1] + '0' + m[3] : text)
  useEffect(() => {
    if (!m || reduced()) return
    const num = Number(m[2].replace(/[\s ]/g, '').replace(',', '.')), dec = m[2].includes(',') ? 1 : 0, sep = /[\s ]/.test(m[2])
    const fmt = (v: number) => { let s = v.toFixed(dec).replace('.', ','); if (sep) s = s.replace(/\B(?=(\d{3})+(?!\d))/g, ' '); return m[1] + s + m[3] }
    let raf = 0
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      io.disconnect()
      const t0 = performance.now(), dur = 1600
      const tick = (now: number) => { const k = Math.min(1, (now - t0) / dur); setShown(fmt(num * (1 - Math.pow(1 - k, 4)))); if (k < 1) raf = requestAnimationFrame(tick) }
      raf = requestAnimationFrame(tick)
    }, { threshold: .6 })
    io.observe(ref.current!)
    return () => { io.disconnect(); cancelAnimationFrame(raf) }
  }, [text])
  return <><span className="sr">{text}</span><span ref={ref} aria-hidden="true">{shown}</span></>
}

export function DimsDiagram() {
  const { lang } = useT()
  const tk = byId('A05')!
  const fig = useRef<HTMLElement>(null)
  useEffect(() => {
    const el = fig.current!
    if (reduced()) { el.classList.add('on'); return }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.add('on'); io.disconnect() } }, { threshold: .35 })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  const W = 486.6, H = 316.6 // 243,3 × 2 және 158,3 × 2
  const x0 = 60, y0 = 60
  return (
    <figure className="dims-fig" ref={fig}>
      <svg viewBox="0 0 690 440" role="img" aria-label={`${tk.dims[0].label[lang]} ${tk.dims[0].value}, ${tk.dims[1].label[lang]} ${tk.dims[1].value}`}>
        <defs><radialGradient id="dimglow" cx="50%" cy="45%" r="50%"><stop offset="0" stopColor="#C6A56C" stopOpacity=".16" /><stop offset="1" stopColor="#C6A56C" stopOpacity="0" /></radialGradient></defs>
        <ellipse className="glow" cx={x0 + W / 2} cy={y0 + H / 2} rx={W / 1.6} ry={H / 1.3} fill="url(#dimglow)" />
        <g fill="none" stroke="#E5CF9E" strokeOpacity=".75" strokeWidth="1.4">
          <path className="draw" pathLength={1} d={`M${x0} ${y0 + 6} C ${x0 + 10} ${y0 + 150}, ${x0 + 120} ${y0 + 200}, ${x0 + W / 2 - 52} ${y0 + 206} L ${x0 + W / 2 - 40} ${y0 + 236} C ${x0 + W / 2 - 64} ${y0 + 270}, ${x0 + W / 2 - 86} ${y0 + 296}, ${x0 + W / 2 - 92} ${y0 + H} H ${x0 + W / 2 + 92} C ${x0 + W / 2 + 86} ${y0 + 296}, ${x0 + W / 2 + 64} ${y0 + 270}, ${x0 + W / 2 + 40} ${y0 + 236} L ${x0 + W / 2 + 52} ${y0 + 206} C ${x0 + W - 120} ${y0 + 200}, ${x0 + W - 10} ${y0 + 150}, ${x0 + W} ${y0 + 6}`} />
          <ellipse className="draw" pathLength={1} cx={x0 + W / 2} cy={y0 + 6} rx={W / 2} ry="12" />
        </g>
        <g stroke="#C6A56C" strokeWidth="1" fill="#C6A56C">
          <path className="draw d2" pathLength={1} d={`M${x0} ${y0 - 34}H${x0 + W}M${x0} ${y0 - 42}v16M${x0 + W} ${y0 - 42}v16`} />
          <path className="draw d2" pathLength={1} d={`M${x0 + W + 40} ${y0 + 6}V${y0 + H}M${x0 + W + 32} ${y0 + 6}h16M${x0 + W + 32} ${y0 + H}h16`} />
        </g>
        <text x={x0 + W / 2} y={y0 - 46} textAnchor="middle" className="dim-t">{tk.dims[1].value}</text>
        <text x={x0 + W + 54} y={y0 + H / 2} className="dim-t" dominantBaseline="middle">{tk.dims[0].value}</text>
      </svg>
    </figure>
  )
}
