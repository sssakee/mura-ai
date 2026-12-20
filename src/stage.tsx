// «Тірі жәдігер» сахнасы: галерея карточкасынан жәдігер ортаға ұшып шығады, тұғыр мен прожектор жарығы пайда болады.
// Тайқазан – 3D көрнекі реконструкция, қалғаны – фото. Барлық ақпарат нүктесі museum.ts дерегінен (ойдан қосылмайды).
// Бөлек chunk: тек сахна ашылғанда жүктеледі.
import { Suspense, lazy, useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { Artifact } from './data/museum'
import type { HandEvent } from './gesture'
import type { Ctl } from './taykazan3d'
import { useT } from './i18n'
import { ArtifactMedia, Icon, StatusBadge } from './components'

const Taykazan3D = lazy(() => import('./taykazan3d'))
const HAS_3D = new Set(['A05'])
type Mode = 'macro' | 'dims' | 'story' | null

export default function Stage({ a, from, onClose, onStep, onView }: {
  a: Artifact; from: DOMRect | null; onClose: () => void; onStep: (d: number) => void; onView: (v: '3d' | 'photo') => void
}) {
  const { lang, t } = useT()
  const has3d = HAS_3D.has(a.id)
  const [view, setView] = useState<'3d' | 'photo'>('photo')
  const [mode, setMode] = useState<Mode>(null)
  const [zoom, setZoom] = useState(1)
  const obj = useRef<HTMLDivElement>(null)
  const closeBtn = useRef<HTMLButtonElement>(null)
  const ctl = useRef<Ctl | null>(null)
  const audio = useRef<HTMLAudioElement>(null)
  const first = useRef(true)

  // Карточкадан ұшып шығу (FLIP): соңғы орнынан бастапқы карточка орнына «кері» қойып, анимациямен қайтарамыз
  useLayoutEffect(() => {
    const el = obj.current
    if (!el || !from || !first.current || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const r = el.getBoundingClientRect()
    const s = Math.min(from.width / r.width, from.height / r.height)
    const dx = from.left + from.width / 2 - (r.left + r.width / 2), dy = from.top + from.height / 2 - (r.top + r.height / 2)
    el.animate([{ transform: `translate(${dx}px, ${dy}px) scale(${s})`, filter: 'brightness(.7)' }, { transform: 'none', filter: 'none' }],
      { duration: 820, easing: 'cubic-bezier(.2,.8,.2,1)' })
  }, [from])

  // Жәдігер ауысқанда: 3D бар болса – ұшып келгеннен кейін 3D-ге өтеміз
  useEffect(() => {
    setMode(null); setZoom(1); audio.current?.pause()
    if (!has3d) { setView('photo'); return }
    const id = setTimeout(() => setView('3d'), first.current ? 900 : 0)
    first.current = false
    return () => clearTimeout(id)
  }, [a.id, has3d])
  useEffect(() => { first.current = false }, [])
  useEffect(() => { onView(view) }, [view, onView])
  useEffect(() => { closeBtn.current?.focus() }, [])
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      else if (e.key === 'ArrowRight' && view === 'photo') onStep(1)
      else if (e.key === 'ArrowLeft' && view === 'photo') onStep(-1)
    }
    addEventListener('keydown', k); return () => removeEventListener('keydown', k)
  }, [onClose, onStep, view])

  // Қол қимылы
  useEffect(() => {
    const on = (e: Event) => {
      const h = (e as CustomEvent<HandEvent>).detail
      if (h.type === 'close') onClose()
      else if (view === '3d') {
        if (h.type === 'rotate') ctl.current?.rotate(h.value * 7)
        else if (h.type === 'zoom') ctl.current?.zoom(h.value)
        else if (h.type === 'stop') ctl.current?.setAuto(false)
      } else {
        if (h.type === 'next' || h.type === 'prev') onStep(h.type === 'next' ? 1 : -1)
        else if (h.type === 'zoom') { setMode('macro'); setZoom(z => Math.min(3.5, Math.max(1, z * h.value))) }
        else if (h.type === 'stop') { setMode(null); setZoom(1) }
      }
    }
    addEventListener('mura:hand', on); return () => removeEventListener('mura:hand', on)
  }, [view, onClose, onStep])

  const toggle = (m: Mode) => {
    const next = mode === m ? null : m
    setMode(next)
    if (m === 'macro') { if (view === '3d') ctl.current?.zoom(next ? 1.8 : 1 / 1.8); else setZoom(next ? 2.4 : 1) }
    if (m === 'story') { const au = audio.current; if (au) { if (next) { au.currentTime = 0; au.play().catch(() => {}) } else au.pause() } }
  }
  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (view !== 'photo' || zoom === 1) return
    const r = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--mx', `${((e.clientX - r.left) / r.width) * 100}%`)
    e.currentTarget.style.setProperty('--my', `${((e.clientY - r.top) / r.height) * 100}%`)
  }

  const points: [string, string][] = ([['period', a.period[lang]], ['material', a.material[lang]], ['kept', a.place.kept?.[lang]]] as [string, string | undefined][])
    .filter((p): p is [string, string] => !!p[1])
  const modes: [Mode | '3d', string, string][] = [
    ...(has3d ? [['3d', 'cube', t('mode360')] as [Mode | '3d', string, string]] : []),
    ['macro', 'zoom', t('modeMacro')], ['dims', 'expand', t('modeDims')], ...(a.audio ? [['story', 'play', t('modeStory')] as [Mode | '3d', string, string]] : []),
  ]

  return (
    <div className="live" role="dialog" aria-modal="true" aria-labelledby="live-h">
      <div className="live-bg" aria-hidden="true" onClick={onClose} />
      <div className="live-beam" aria-hidden="true" />

      <div className={`live-obj ${view === '3d' ? 'is-3d' : ''} ${zoom > 1 ? 'zoomed' : ''}`} ref={obj} onPointerMove={onMove}
        style={{ '--z': zoom } as React.CSSProperties}>
        {view === 'photo' && <div className="live-pedestal" aria-hidden="true"><i /></div>}
        {view === '3d'
          ? <Suspense fallback={<div className="live-media"><ArtifactMedia a={a} eager sizes="60vw" /></div>}><Taykazan3D a={a} ctl={c => { ctl.current = c }} /></Suspense>
          : <div className="live-media" key={a.id}><ArtifactMedia a={a} eager sizes="(max-width: 767px) 90vw, 60vw" /></div>}
      </div>

      {view === 'photo' && (mode === null || mode === 'macro') && zoom === 1 && (
        <ul className="live-points" aria-label={a.title[lang]}>
          {points.map(([k, v], i) => <li key={k} className={`lp lp${i}`} style={{ '--i': i } as React.CSSProperties}><span>{t(k as 'period')}</span>{v}</li>)}
        </ul>
      )}

      <header className="live-head">
        <p className="live-code">{a.id} · <StatusBadge a={a} /></p>
        <h2 id="live-h">{a.title[lang]}</h2>
        <p className="live-short">{a.short[lang]}</p>
      </header>
      <button ref={closeBtn} className="icon-btn live-close" onClick={onClose} aria-label={t('closeStage')} title={t('closeStage')}><Icon name="close" /></button>
      {view === 'photo' && <>
        <button className="icon-btn live-nav prev" onClick={() => onStep(-1)} aria-label={t('prevItem')}><Icon name="arrowL" /></button>
        <button className="icon-btn live-nav next" onClick={() => onStep(1)} aria-label={t('nextItem')}><Icon name="arrowR" /></button>
      </>}

      {mode === 'dims' && (
        <div className="live-panel" role="status">
          {a.dims.length ? <dl className="live-dims">{a.dims.map(d => <div key={d.label.en}><dt>{d.label[lang]}</dt><dd>{d.value}</dd></div>)}</dl> : <p>{t('noDims')}</p>}
        </div>
      )}
      {mode === 'story' && a.audio && <div className="live-panel live-story" role="status"><p>{a.audio[lang]}</p></div>}
      {mode === 'macro' && view === 'photo' && <p className="live-hint">{t('macroHint')}</p>}
      {a.audio && <audio ref={audio} src={`audio/${a.id}-${lang}.mp3`} preload="none" onEnded={() => setMode(m => m === 'story' ? null : m)} />}

      <div className="live-bar" role="toolbar" aria-label={a.title[lang]}>
        {modes.map(([m, ic, label]) => {
          const on = m === '3d' ? view === '3d' : mode === m
          return <button key={m} className="live-mode" aria-pressed={on}
            onClick={() => m === '3d' ? (setMode(null), setZoom(1), setView(v => v === '3d' ? 'photo' : '3d')) : toggle(m)}><Icon name={ic} size={18} />{label}</button>
        })}
        <a className="live-mode live-pass" href={`#/artifact/${a.id}`}>{t('openArtifact')} <Icon name="arrowR" size={16} /></a>
      </div>
    </div>
  )
}
