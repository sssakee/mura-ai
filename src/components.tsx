import { createContext, useContext, useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { artifacts, byId, hallShort, imagesOf, type Artifact, type Img, type Lang } from './data/museum'
import { LangCtx, useT, type Key } from './i18n'
import { Tour, openTour } from './tour'
import { answer, detectIntent, suggestions, type Answer } from './guide'
import { askAI, LIMITS } from './ai'

/** Таңдаулы, қаралғандар және MURA Guide — барлық бетке ортақ */
export const AppCtx = createContext<{
  favs: string[]; toggleFav: (id: string) => void; clearFavs: () => void
  viewed: string[]; markViewed: (id: string) => void; clearViewed: () => void
}>(null!)
export const useApp = () => useContext(AppCtx)

const ROMAN = ['', 'I', 'II', 'III']
export const roman = (n: number) => ROMAN[n]
export const pad = (n: number) => String(n).padStart(2, '0')

// ─────────── Белгілер: бір стиль, сызығы 1,6 px ───────────
const P: Record<string, ReactNode> = {
  arrowR: <path d="M5 12h14M13 6l6 6-6 6" />,
  arrowL: <path d="M19 12H5M11 6l-6 6 6 6" />,
  heart: <path d="M12 20 4.6 12.8a4.4 4.4 0 0 1 6.2-6.2L12 7.8l1.2-1.2a4.4 4.4 0 0 1 6.2 6.2Z" />,
  menu: <path d="M4 9h16M4 15h16" />,
  close: <path d="M6 6l12 12M18 6 6 18" />,
  chat: <path d="M5 5h14v10H10l-4 4v-4H5Z" />,
  play: <path d="M9 6.5v11l9-5.5Z" />,
  pause: <path d="M9 6v12M15 6v12" />,
  back: <><path d="M4 12a8 8 0 1 0 2.4-5.7" /><path d="M4 4v4h4" /></>,
  fwd: <><path d="M20 12a8 8 0 1 1-2.4-5.7" /><path d="M20 4v4h-4" /></>,
  zoom: <><circle cx="11" cy="11" r="6" /><path d="m20 20-4.6-4.6M11 8v6M8 11h6" /></>,
  expand: <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />,
  hand: <><path d="M8 13V6.5a1.5 1.5 0 0 1 3 0V11M11 11V4.5a1.5 1.5 0 0 1 3 0V11M14 11V6a1.5 1.5 0 0 1 3 0v7.5c0 4-2.6 7-6.5 7-3 0-5-1.7-6-4.2L3.1 12a1.4 1.4 0 0 1 2.4-1.4L8 13" /></>,
  handSwipe: <><path d="M8 13V6.5a1.5 1.5 0 0 1 3 0V11M11 11V4.5a1.5 1.5 0 0 1 3 0V11M14 11V6a1.5 1.5 0 0 1 3 0v7.5c0 4-2.6 7-6.5 7-3 0-5-1.7-6-4.2L3.1 12a1.4 1.4 0 0 1 2.4-1.4L8 13" /><path d="M18.5 3.5h4M21 1.5l1.5 2L21 5.5M5.5 3.5h-4M3 1.5l-1.5 2L3 5.5" /></>,
  pinch: <><path d="M7 21v-4.5c0-1.6.7-2.8 2-3.8l5.2-4.2a1.9 1.9 0 0 1 2.5 2.8L13.4 14" /><path d="M10.6 11.3 8 6.3a1.8 1.8 0 0 1 3.2-1.7l2.4 4.3" /><path d="M18.5 3.5l1.5-1.5M20 7h2" /></>,
  fist: <><path d="M6.5 11V9.5a1.5 1.5 0 0 1 3 0V11M9.5 10V8.5a1.5 1.5 0 0 1 3 0V10M12.5 10V8.8a1.5 1.5 0 0 1 3 0V10M15.5 10.3a1.5 1.5 0 0 1 3 0V14c0 3.6-2.6 6.5-6.2 6.5S6 17.6 6 14v-1" /><path d="M6 14.5h4a1.6 1.6 0 0 0 0-3.2H6.5" /></>,
  help: <><circle cx="12" cy="12" r="9" /><path d="M9.6 9.3a2.5 2.5 0 0 1 4.8.9c0 1.7-2.4 2.2-2.4 3.8M12 17.2v.1" /></>,
  cube: <><path d="m12 3 8 4.5v9L12 21l-8-4.5v-9Z" /><path d="m4 7.5 8 4.5 8-4.5M12 12v9" /></>,
  list: <path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01" />,
  link: <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />,
  ext: <path d="M14 5h5v5M19 5l-8 8M17 14v5H5V7h5" />,
  text: <path d="M5 6h14M5 10h14M5 14h9M5 18h6" />,
  rotate: <><path d="M20 12a8 8 0 0 1-14.3 4.9" /><path d="M4 12A8 8 0 0 1 18.3 7.1" /><path d="M18 3v4.5h-4.5M6 21v-4.5h4.5" /></>,
}
export function Icon({ name, size = 20 }: { name: keyof typeof P | string; size?: number }) {
  return <svg className="ico" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{P[name]}</svg>
}

export function Logo({ size = 36 }: { size?: number }) {
  // Арка (музей қақпасы, Тайқазан ернеуінің доғасы) + М. Ашылғанда сызылып шығады, доға бойымен жарық «кометасы» жүреді,
  // төбедегі нүкте — шаңырақ көзі / ЖИ сигналы. Анимация тек CSS, prefers-reduced-motion-да өшеді.
  const g = 'lg' + useId().replace(/[^a-zA-Z0-9]/g, '')
  const arch = 'M7 37V18a13 13 0 0 1 26 0v19'
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true" className="logo-mark">
      <defs>
        <linearGradient id={g} x1="7" y1="37" x2="33" y2="5" gradientUnits="userSpaceOnUse">
          <stop offset="0" style={{ stopColor: 'var(--gold)' }} />
          <stop offset=".55" style={{ stopColor: 'var(--focus)' }} />
          <stop offset="1" style={{ stopColor: 'var(--sky)' }} />
        </linearGradient>
      </defs>
      <circle className="lm-halo" cx="20" cy="20" r="18.5" pathLength={100} />
      <path className="lm-arch" d={arch} pathLength={100} stroke={`url(#${g})`} />
      <path className="lm-m" d="M13 34V20.5l7 8 7-8V34" pathLength={100} stroke={`url(#${g})`} />
      <path className="lm-comet" d={arch} pathLength={100} />
      <circle className="lm-dot" cx="20" cy="5" r="1.7" />
    </svg>
  )
}

export function StatusBadge({ a }: { a: Artifact }) {
  const { t } = useT()
  return <span className={`badge badge-${a.verification}`}>{t(`status_${a.verification}` as Key)}</span>
}

/** srcset: scripts/variants.sh жасайтын 240/480/800 px нұсқалары (ережесі бірдей: түпнұсқадан ≥15 % кіші) */
export function srcSetOf(src: string, w: number) {
  const vs = [240, 480, 800].filter(v => v * 100 < w * 85)
  return vs.length ? [...vs.map(v => `${src.replace(/\.webp$/, `-${v}.webp`)} ${v}w`), `${src} ${w}w`].join(', ') : undefined
}
/** Ең кіші нұсқа (нобайларға) */
export const smallOf = (src: string, w: number) => (w * 85 > 24000 ? src.replace(/\.webp$/, '-240.webp') : src)

/** Жәдігердің басты бейнесі: фоны алынған нұсқа, болмаса фото, болмаса «көрнекі нобай» */
export function ArtifactMedia({ a, prefer = 'cut', eager, sizes = '360px' }: { a: Artifact; prefer?: 'cut' | 'photo'; eager?: boolean; sizes?: string }) {
  const { lang, t } = useT()
  const im = imagesOf(a.id)[0]
  if (!im) {
    return (
      <div className="sketch" role="img" aria-label={`${a.title[lang]} — ${t('visualSketch')}`}>
        <svg viewBox="0 0 120 160" aria-hidden="true"><path d="M20 150V62a40 40 0 0 1 80 0v88" /><path d="M8 150h104" /></svg>
        <span className="sketch-id">{a.id}</span>
        <span className="sketch-note">{t('visualSketch')}</span>
      </div>
    )
  }
  const v = prefer === 'cut' && im.cut ? im.cut : im
  return <img className={v === im ? 'media-photo' : 'media-cut'} src={v.src} srcSet={srcSetOf(v.src, v.w)} width={v.w} height={v.h} alt={im.alt[lang]} loading={eager ? 'eager' : 'lazy'} decoding="async" sizes={sizes} draggable={false} />
}

export function Credit({ im }: { im: Img }) {
  const { lang, t } = useT()
  return (
    <p className="credit">
      {im.caption && <>{im.caption[lang]} </>}
      {t('photoBy')}: {im.author} · <a href={im.licenseUrl} target="_blank" rel="noreferrer">{im.license}</a> · <a href={im.page} target="_blank" rel="noreferrer">Wikimedia Commons ↗</a>
    </p>
  )
}

/** Каталог карточкасы: фото, код, атау, дәуір бір тік осьте */
export function ArtifactCard({ a }: { a: Artifact }) {
  const { lang, t } = useT()
  const { favs, toggleFav, viewed } = useApp()
  const fav = favs.includes(a.id)
  return (
    <article className="card">
      <a href={`#/artifact/${a.id}`} className="card-link">
        <div className="card-media tilt"><ArtifactMedia a={a} sizes="(max-width: 767px) 90vw, 320px" /></div>
        <div className="card-body">
          <p className="card-code">{a.id} · {hallShort[a.hall][lang]}</p>
          <h3>{a.title[lang]}</h3>
          <p className="card-period">{a.period[lang]}</p>
          <div className="card-tags">
            <StatusBadge a={a} />
            {a.audio && <span className="tag">{t('audioGuide')}</span>}
            {viewed.includes(a.id) && <span className="tag">✓ {t('viewed')}</span>}
          </div>
        </div>
      </a>
      <button className={`fav ${fav ? 'on' : ''}`} onClick={() => toggleFav(a.id)} aria-pressed={fav} aria-label={`${t(fav ? 'saved' : 'save')}: ${a.title[lang]}`}>
        <Icon name="heart" />
      </button>
    </article>
  )
}

// ─────────── Аудиогид ───────────
type AudioMode = 'probe' | 'file' | 'tts' | 'none'
const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`
const voiceFor = (lang: Lang) => typeof speechSynthesis !== 'undefined' ? speechSynthesis.getVoices().find(v => v.lang.toLowerCase().startsWith(lang)) : undefined

export function AudioPlayer({ a }: { a: Artifact }) {
  const { lang, t } = useT()
  const text = a.audio?.[lang]
  const el = useRef<HTMLAudioElement>(null)
  const [mode, setMode] = useState<AudioMode>('probe')
  const [playing, setPlaying] = useState(false)
  const [cur, setCur] = useState(0)
  const [dur, setDur] = useState(0)
  const [open, setOpen] = useState(false)
  const key = `${a.id}-${lang}`

  // Бір уақытта тек бір дыбыс: басқа плеер бастаса, бұл тоқтайды
  useEffect(() => {
    const on = (e: Event) => { if ((e as CustomEvent).detail !== key) { el.current?.pause(); if (mode === 'tts') speechSynthesis.cancel(); setPlaying(false) } }
    addEventListener('mura:audio', on)
    return () => removeEventListener('mura:audio', on)
  }, [key, mode])
  useEffect(() => () => { if (typeof speechSynthesis !== 'undefined') speechSynthesis.cancel() }, [key])
  // Файл бұл эффекттен бұрын жүктеліп (не қате беріп) үлгеруі мүмкін: күйді элементтің өзінен оқимыз
  useEffect(() => {
    const au = el.current
    setPlaying(false); setCur(0)
    if (au && au.readyState >= 1) { setMode('file'); setDur(au.duration) }
    else if (au?.error) fallback()
    else { setMode('probe'); setDur(0) }
  }, [key]) // eslint-disable-line react-hooks/exhaustive-deps

  const fallback = () => {
    const decide = () => setMode(voiceFor(lang) ? 'tts' : 'none')
    decide()
    if (typeof speechSynthesis !== 'undefined') speechSynthesis.addEventListener('voiceschanged', decide, { once: true })
  }
  if (!text) return null

  const toggle = () => {
    if (mode === 'file') {
      const au = el.current!
      if (au.paused) { dispatchEvent(new CustomEvent('mura:audio', { detail: key })); au.play() } else au.pause()
    } else if (mode === 'tts') {
      if (playing) { speechSynthesis.cancel(); setPlaying(false); return }
      dispatchEvent(new CustomEvent('mura:audio', { detail: key }))
      const u = new SpeechSynthesisUtterance(text)
      u.voice = voiceFor(lang)!; u.lang = u.voice.lang
      u.onend = u.onerror = () => setPlaying(false)
      speechSynthesis.cancel(); speechSynthesis.speak(u); setPlaying(true)
    }
  }
  const seek = (d: number) => { const au = el.current!; au.currentTime = Math.max(0, Math.min(au.duration || 0, au.currentTime + d)) }

  return (
    <section className="player" aria-label={t('audioGuide')}>
      <audio ref={el} src={`audio/${key}.mp3`} preload="metadata"
        onLoadedMetadata={e => { setMode('file'); setDur(e.currentTarget.duration) }} onError={fallback}
        onTimeUpdate={e => setCur(e.currentTarget.currentTime)} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)} />
      <div className="player-row">
        {(mode === 'file' || mode === 'tts') && (
          <button className="play" onClick={toggle} aria-label={t(playing ? 'pause' : 'play')}><Icon name={playing ? 'pause' : 'play'} size={22} /></button>
        )}
        <div className="player-main">
          <p className="player-label">{t('audioGuide')} · {a.title[lang]}</p>
          {mode === 'file' && <>
            <input className="seek" type="range" min={0} max={dur || 0} step={0.1} value={cur} onChange={e => { el.current!.currentTime = Number(e.target.value) }} aria-label={`${fmt(cur)} / ${fmt(dur)}`} />
            <p className="player-time"><span>{fmt(cur)}</span><span>{fmt(dur)}</span></p>
          </>}
          {mode === 'tts' && <p className="player-note">{t('ttsVoice')}</p>}
          {mode === 'none' && <p className="player-note">{t('audioMissing')}</p>}
        </div>
        {mode === 'file' && <div className="player-skip">
          <button className="icon-btn" onClick={() => seek(-10)} aria-label={t('back10')}><Icon name="back" /><span aria-hidden="true">10</span></button>
          <button className="icon-btn" onClick={() => seek(10)} aria-label={t('fwd10')}><Icon name="fwd" /><span aria-hidden="true">10</span></button>
        </div>}
      </div>
      <button className="text-toggle" aria-expanded={open || mode === 'none'} onClick={() => setOpen(o => !o)} hidden={mode === 'none'}>
        <Icon name="text" size={18} /> {t(open ? 'hideText' : 'readText')}
      </button>
      {(open || mode === 'none') && <blockquote className="transcript">{text}</blockquote>}
      <p className="player-foot">{t('audioNote')}</p>
    </section>
  )
}

// ─────────── MURA Guide панелі ───────────
interface Msg { me: boolean; a?: Answer; text: string }

function GuidePanel({ open, ctx, onClose }: { open: boolean; ctx?: string; onClose: () => void }) {
  const { lang, t } = useT()
  const [msgs, setMsgs] = useState<Msg[]>([])
  const [q, setQ] = useState('')
  const input = useRef<HTMLInputElement>(null)
  const log = useRef<HTMLDivElement>(null)
  const ctxA = ctx ? byId(ctx) : undefined
  useEffect(() => { if (open) setTimeout(() => input.current?.focus(), 60) }, [open])
  useEffect(() => { log.current?.scrollTo({ top: log.current.scrollHeight }) }, [msgs])
  const [busy, setBusy] = useState(false)
  // Нақты дерек сұрағы (мерзімі, орны, өлшемі…) — тексерілген қордан бірден; қалғаны — Gemini; ол қолжетімсіз болса — қайтадан қор
  const ask = async (text: string) => {
    if (!text.trim() || busy) return
    const local = answer(text, lang, ctx)
    const exact = !local.miss && !!detectIntent(text)
    setMsgs(m => [...m, { me: true, text }]); setQ('')
    let a = local
    if (!exact) {
      setBusy(true)
      a = await askAI(text, lang, ctx, msgs.slice(-LIMITS.turns).map(m => ({ role: m.me ? 'user' : 'model', text: m.text }))) ?? local
      setBusy(false)
    }
    setMsgs(m => [...m, { me: false, text: a.text, a }])
  }
  return (
    <aside className={`guide ${open ? 'open' : ''}`} role="dialog" aria-modal="false" aria-labelledby="guide-title" hidden={!open}>
      <header className="guide-head">
        <div>
          <h2 id="guide-title">MURA Guide</h2>
          <p>{t('guideSub')}</p>
        </div>
        <button className="icon-btn" onClick={onClose} aria-label={t('close')}><Icon name="close" /></button>
      </header>
      {ctxA && <p className="guide-ctx"><span>{t('context')}</span> {ctxA.id} · {ctxA.title[lang]}</p>}
      <div className="guide-log" ref={log} aria-live="polite">
        <p className="bubble">{t('guideHello')}</p>
        {msgs.map((m, i) => (
          <div key={i} className={`bubble ${m.me ? 'me' : ''} ${m.a?.miss ? 'miss' : ''}`}>
            <p>{m.text}</p>
            {!m.me && m.a && <p className="bubble-tag">{m.a.ai ? t('srcAI') : t('srcLocal')}</p>}
            {!m.me && m.a?.artifact && !m.a.miss && <a className="bubble-link" href={`#/artifact/${m.a.artifact}`}>{t('openArtifact')} →</a>}
            {!m.me && m.a && m.a.sources.length > 0 && !m.a.miss && <p className="bubble-src">{t('source')}: <a href={m.a.sources[0].url} target="_blank" rel="noreferrer">{m.a.sources[0].title} ↗</a></p>}
          </div>
        ))}
        {busy && <p className="bubble typing" aria-label={t('thinking')}><i /><i /><i /></p>}
      </div>
      <div className="guide-suggest">
        {suggestions(lang, ctx).map(s => <button key={s} className="chip" onClick={() => ask(s)}>{s}</button>)}
      </div>
      <form className="guide-form" onSubmit={e => { e.preventDefault(); ask(q) }}>
        <label className="sr" htmlFor="guide-q">{t('guidePh')}</label>
        <input id="guide-q" ref={input} value={q} onChange={e => setQ(e.target.value)} placeholder={t('guidePh')} autoComplete="off" />
        <button className="btn btn-primary" type="submit" disabled={busy}>{t('send')}</button>
      </form>
      <p className="guide-note">{t('guideNote')}</p>
      {msgs.length > 0 && <button className="link-btn guide-clear" onClick={() => setMsgs([])}>{t('clearChat')}</button>}
    </aside>
  )
}

// ─────────── Қаңқа: мәзір, жүйе мәзірі, төменгі бөлік ───────────
const NAV: [string, Key, string[]][] = [
  ['#/museum', 'navHalls', ['museum']],
  ['#/gallery', 'navArtifacts', ['gallery', 'hall', 'catalog', 'artifact', 'tour']],
  ['#/map', 'navMap', ['map']],
  ['#/quiz', 'navQuiz', ['quiz']],
]
const MORE: [string, Key][] = [['#/', 'home'], ['#/museum', 'navHalls'], ['#/gallery', 'gallery'], ['#/catalog', 'catalog'], ['#/map', 'mapTitle'], ['#/quiz', 'navQuiz'], ['#/tour/1', 'tourLabel'], ['#/collection', 'collection'], ['#/about', 'about']]
const LANGS: [Lang, string][] = [['kk', 'ҚАЗ'], ['ru', 'РУС'], ['en', 'ENG']]

// Скролл кезінде бөлімдердің біртіндеп пайда болуы. Қозғалысты азайту режимінде өшеді.
// Анимация біткен соң класс алынады — hover әсерлеріне кедергі жоқ.
const REVEAL = ['.page-head > *', '.section-title', '.panels', '.hall-index > section', '.hall-index li', '.numbers-head > *', '.figures > div', '.source-line',
  '.grid > *', '.passport-info > *', '.viewer', '.prose > section', '.facts li', '.side > section', '.related > h2', '.pager', '.levels > *', '.timeline', '.map-grid',
  '.footer-grid > *', '.filters', '.results-bar'].join(',')
function useReveal(key: string) {
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return
    const done = (el: HTMLElement) => { el.classList.remove('rv', 'in'); el.style.removeProperty('--rd') }
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return
      const el = e.target as HTMLElement
      io.unobserve(el); el.classList.add('in')
      setTimeout(() => done(el), 1500)
    }), { rootMargin: '0px 0px -8% 0px' })
    // Синхронды: бет ауысуының жаңа суретіне дейін жасырылады (жыпылықтамайды)
    const seen = new Map<Element, number>()
    document.querySelectorAll<HTMLElement>(REVEAL).forEach(el => {
      if (el.closest('.story, .gallery, .guide, .drawer')) return
      const n = seen.get(el.parentElement!) ?? 0; seen.set(el.parentElement!, n + 1)
      el.style.setProperty('--rd', String(Math.min(n, 6)))
      el.classList.add('rv'); io.observe(el)
    })
    return () => { io.disconnect(); document.querySelectorAll<HTMLElement>('.rv').forEach(done) }
  }, [key])
}

/** Медиа контейнерлері (`.tilt`) тінтуірге қарай 3D еңкейеді, жарығы мен көлеңкесі жылжиды.
 *  Бір ғана құжат тыңдаушысы; сенсорлық экран мен қозғалысты азайту режимінде жоқ. */
function useTilt() {
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !matchMedia('(hover: hover) and (pointer: fine)').matches) return
    let cur: HTMLElement | null = null, raf = 0
    const reset = (el: HTMLElement) => { el.classList.remove('tilting'); ['--rx', '--ry', '--gx', '--gy', '--sx'].forEach(k => el.style.removeProperty(k)) }
    const on = (e: PointerEvent) => {
      cancelAnimationFrame(raf)
      const el = (e.target as Element).closest?.<HTMLElement>('.tilt') ?? null
      if (cur && cur !== el) reset(cur)
      cur = el
      if (!el) return
      raf = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5
        el.classList.add('tilting')
        el.style.setProperty('--rx', `${(-y * 12).toFixed(2)}deg`); el.style.setProperty('--ry', `${(x * 14).toFixed(2)}deg`)
        el.style.setProperty('--gx', `${((x + .5) * 100).toFixed(1)}%`); el.style.setProperty('--gy', `${((y + .5) * 100).toFixed(1)}%`)
        el.style.setProperty('--sx', x.toFixed(3))
      })
    }
    document.addEventListener('pointermove', on, { passive: true })
    return () => { document.removeEventListener('pointermove', on); cancelAnimationFrame(raf); if (cur) reset(cur) }
  }, [])
}

export function Layout({ route, children }: { route: string[]; children: ReactNode }) {
  const { lang, setLang } = useContext(LangCtx)
  const { t } = useT()
  const { favs } = useApp()
  const [menu, setMenu] = useState(false)
  const [langOpen, setLangOpen] = useState(false)
  const [guide, setGuide] = useState<{ open: boolean; ctx?: string }>({ open: false })
  const [scrolled, setScrolled] = useState(false)
  const menuBtn = useRef<HTMLButtonElement>(null)
  const langBtn = useRef<HTMLButtonElement>(null)
  const opener = useRef<HTMLElement | null>(null)
  const page = route[0] ?? ''
  const glass = page === 'gallery' || page === 'hall'

  useEffect(() => { setMenu(false); setLangOpen(false) }, [route.join('/')])
  useReveal(route.join('/'))
  useTilt()
  useEffect(() => {
    // Айналдыру кезінде сәндік шексіз анимациялар кідіреді (styles.css: .scrolling) – кадрлар айналдыруға жұмсалады
    const html = document.documentElement; let tm = 0, was: boolean | null = null
    // setState тек мән өзгергенде: әйтпесе әр scroll оқиғасы бүкіл беттің React-рендерін тудырады
    const on = () => { const v = scrollY > 8; if (v !== was) { was = v; setScrolled(v) } if (!tm) html.classList.add('scrolling'); clearTimeout(tm); tm = window.setTimeout(() => { tm = 0; html.classList.remove('scrolling') }, 200) }
    on(); addEventListener('scroll', on, { passive: true })
    return () => { clearTimeout(tm); removeEventListener('scroll', on) }
  }, [])
  // Escape терезені жабады және фокусты ашқан элементке қайтарады
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      if (langOpen) { setLangOpen(false); langBtn.current?.focus() }
      else if (menu) { setMenu(false); menuBtn.current?.focus() }
      else if (guide.open) { setGuide(g => ({ ...g, open: false })); opener.current?.focus() }
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [menu, langOpen, guide.open])
  useEffect(() => {
    const on = (e: Event) => { opener.current = document.activeElement as HTMLElement; setGuide({ open: true, ctx: (e as CustomEvent).detail }) }
    addEventListener('mura:guide', on)
    return () => removeEventListener('mura:guide', on)
  }, [])
  useEffect(() => { document.body.classList.toggle('locked', menu) }, [menu])

  return (
    <>
      <a className="skip" href="#main" onClick={e => { e.preventDefault(); document.getElementById('main')?.focus() }}>{t('skip')}</a>
      <header className={`site-header ${scrolled ? 'scrolled' : ''} ${glass ? 'glass' : ''}`}>
        <div className="header-row">
          <a href="#/" className="brand" aria-label="MURA AI — басты бет">
            <Logo size={34} /><span className="brand-name">MURA <span>AI</span></span>
          </a>
          <nav className="nav" aria-label={t('menu')}>
            {NAV.map(([href, k, pages]) => <a key={href} href={href} aria-current={pages.includes(page) ? 'page' : undefined}>{t(k)}</a>)}
          </nav>
          <div className="tools">
            <div className="lang-pick">
              <button ref={langBtn} className="tool lang-btn" aria-haspopup="true" aria-expanded={langOpen} onClick={() => setLangOpen(o => !o)} aria-label={`${t('langLabel')}: ${LANGS.find(l => l[0] === lang)![1]}`}>
                {LANGS.find(l => l[0] === lang)![1]}
              </button>
              {langOpen && <div className="lang-menu" role="group" aria-label={t('langLabel')}>
                {LANGS.map(([l, label]) => <button key={l} aria-pressed={lang === l} onClick={() => { setLang(l); setLangOpen(false); langBtn.current?.focus() }}>{label}</button>)}
              </div>}
            </div>
            <button className="tool" data-tour-help onClick={openTour} aria-label={t('tourHelp')} title={t('tourHelp')}><Icon name="help" /></button>
            <button className="tool" onClick={e => { opener.current = e.currentTarget; setGuide(g => ({ open: !g.open, ctx: page === 'artifact' || page === 'tour' ? currentArtifact(route) : undefined })) }} aria-expanded={guide.open} aria-label="MURA Guide"><Icon name="chat" /></button>
            <a className="tool" href="#/collection" aria-label={`${t('favs')}: ${favs.length}`}>
              <Icon name="heart" />{favs.length > 0 && <span className="count" aria-hidden="true">{favs.length}</span>}
            </a>
            <button ref={menuBtn} className="tool" aria-expanded={menu} aria-controls="drawer" onClick={() => setMenu(o => !o)} aria-label={t(menu ? 'close' : 'menu')}>
              <Icon name={menu ? 'close' : 'menu'} />
            </button>
          </div>
        </div>
      </header>

      <div id="drawer" className={`drawer ${menu ? 'open' : ''}`} hidden={!menu}>
        <nav aria-label={t('sections')} className="drawer-nav">
          {MORE.map(([href, k], i) => <a key={href} href={href}><span>{pad(i + 1)}</span>{t(k)}</a>)}
        </nav>
        <div className="drawer-foot">
          <div className="drawer-btns">
            <button className="btn btn-ghost" onClick={() => { setMenu(false); setGuide({ open: true, ctx: currentArtifact(route) }) }}>MURA Guide</button>
            <button className="btn btn-ghost" onClick={() => { setMenu(false); setTimeout(openTour, 300) }}><Icon name="help" size={18} />{t('tourHelp')}</button>
          </div>
          <p className="muted small">{t('slogan1')} {t('slogan2')}</p>
        </div>
      </div>

      <main id="main" tabIndex={-1}>{children}</main>

      <Tour page={page} />
      <GuidePanel open={guide.open} ctx={guide.ctx} onClose={() => { setGuide(g => ({ ...g, open: false })); opener.current?.focus() }} />

      {!glass && <footer className="site-footer">
        <div className="wrap footer-grid">
          <div>
            <a href="#/" className="brand"><Logo size={30} /><span className="brand-name">MURA <span>AI</span></span></a>
            <p className="muted small">{t('slogan1')} {t('slogan2')}</p>
          </div>
          <nav aria-label="Footer">{MORE.slice(1).map(([href, k]) => <a key={href} href={href}>{t(k)}</a>)}</nav>
          <p className="muted small">{t('footerNote')}<br />{artifacts.filter(a => a.verification === 'verified').length}/{artifacts.length} {t('statVerified')}. <a href="#/about">{t('licenses')}</a></p>
        </div>
      </footer>}
    </>
  )
}

const currentArtifact = (route: string[]) => route[0] === 'artifact' ? route[1] : undefined
export const openGuide = (ctx?: string) => dispatchEvent(new CustomEvent('mura:guide', { detail: ctx }))
