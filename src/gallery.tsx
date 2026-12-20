import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import type { HandEvent } from './gesture'
import { artifacts, centuryLabel, centuryOf, hallShort, type Artifact, type Lang } from './data/museum'
import { useT } from './i18n'
import { ArtifactMedia, Icon, pad, roman, useApp } from './components'

export type Scope = 'all' | 'fav' | 1 | 2 | 3

const Stage = lazy(() => import('./stage'))
const HandControl = lazy(() => import('./hands'))

// Экран оқырманына: «Тайқазан, 12 жәдігердің бесіншісі»
const KK_ORD = ['', 'бірінші', 'екінші', 'үшінші', 'төртінші', 'бесінші', 'алтыншы', 'жетінші', 'сегізінші', 'тоғызыншы', 'оныншы', 'он бірінші', 'он екінші']
const announce = (a: Artifact, i: number, n: number, lang: Lang) =>
  lang === 'kk' ? `${a.title.kk}, ${n} жәдігердің ${KK_ORD[i]}${KK_ORD[i].endsWith('ы') ? 'сы' : 'сі'}` : lang === 'ru' ? `${a.title.ru}, ${i} из ${n}` : `${a.title.en}, ${i} of ${n}`

export const periodShort = (a: Artifact, lang: Lang) => { const c = centuryOf(a); return a.precision === 'year' ? a.period[lang] : c !== null ? centuryLabel(c, lang) : a.period[lang] }

export function Gallery({ scope, initialId }: { scope: Scope; initialId?: string }) {
  const { lang, t } = useT()
  const { favs, toggleFav } = useApp()
  const list = scope === 'all' ? artifacts : scope === 'fav' ? artifacts.filter(a => favs.includes(a.id)) : artifacts.filter(a => a.hall === scope)
  const n = list.length
  const [active, setActive] = useState(() => Math.max(0, list.findIndex(a => a.id === initialId)))
  const idx = Math.min(active, Math.max(0, n - 1))
  const cur = list[idx]
  const circular = n > 5
  const drag = useRef<{ x: number; y: number; moved: boolean } | null>(null)
  const stage = useRef<HTMLDivElement>(null)
  const [live, setLive] = useState<{ from: DOMRect | null } | null>(null)
  const [hands, setHands] = useState(false)
  const [handMode, setHandMode] = useState<'gallery' | 'rotate'>('gallery')

  // Маршрутта ID сақталады: паспорттан қайтқанда сол жәдігер ортада тұрады
  useEffect(() => { if (cur) history.replaceState(null, '', `#/gallery/${scope}/${cur.id}`) }, [cur?.id, scope])
  // Сілтеме не «Артқа» арқылы сол залдың басқа жәдігеріне келсе – ортаға соны қоямыз
  useEffect(() => { const i = list.findIndex(a => a.id === initialId); if (i >= 0) setActive(i) }, [initialId]) // eslint-disable-line react-hooks/exhaustive-deps

  const clampTo = (i: number) => circular ? ((i % n) + n) % n : Math.max(0, Math.min(n - 1, i))
  const go = (i: number) => setActive(clampTo(i))
  const step = (d: number) => setActive(a => clampTo(Math.min(a, n - 1) + d)) // жылдам басқанда әр басу есептеледі
  const offset = (i: number) => {
    let o = i - idx
    if (circular) { if (o > n / 2) o -= n; if (o < -n / 2) o += n }
    return o
  }
  // «Тірі жәдігер»: орталық карточканың суреті сахнаға ұшып шығады
  const openLive = () => {
    const m = stage.current?.querySelector('.gcard[data-slot="c"] .gcard-media')
    setLive({ from: m?.getBoundingClientRect() ?? null })
  }
  const closeLive = useCallback(() => { setLive(null); setHandMode('gallery'); stage.current?.focus() }, [])
  const onView = useCallback((v: '3d' | 'photo') => setHandMode(v === '3d' ? 'rotate' : 'gallery'), [])
  const stepCb = useCallback((d: number) => step(d), [n, circular]) // eslint-disable-line react-hooks/exhaustive-deps
  // Қол қимылы галереяда (сахна жабық кезде)
  useEffect(() => {
    if (live) return
    const on = (e: Event) => {
      const h = (e as CustomEvent<HandEvent>).detail
      if (h.type === 'next') step(1); else if (h.type === 'prev') step(-1); else if (h.type === 'select') openLive()
    }
    addEventListener('mura:hand', on); return () => removeEventListener('mura:hand', on)
  })

  const onKey = (e: React.KeyboardEvent) => {
    if (e.target !== e.currentTarget) return
    if (e.key === 'ArrowRight') { e.preventDefault(); step(1) }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1) }
    else if (e.key === 'Home') { e.preventDefault(); go(0) }
    else if (e.key === 'End') { e.preventDefault(); go(n - 1) }
    else if (e.key === 'Enter' && cur) openLive()
  }
  // Көлденең сырғыту: шегі 40 px; тік қозғалыс басым болса — табиғи скролл
  const onDown = (e: React.PointerEvent) => { drag.current = { x: e.clientX, y: e.clientY, moved: false } }
  const onUp = (e: React.PointerEvent) => {
    const d = drag.current
    if (!d) return
    const dx = e.clientX - d.x, dy = e.clientY - d.y
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) { d.moved = true; step(dx < 0 ? 1 : -1) }
    setTimeout(() => { drag.current = null }, 0)
  }
  const onCardClick = (a: Artifact, o: number) => {
    if (drag.current?.moved) return
    if (o === 0) openLive(); else go(idx + o)
  }

  const scopes: [Scope, string][] = [['all', t('allArtifacts')], [1, `${roman(1)}`], [2, roman(2)], [3, roman(3)], ['fav', '♡']]
  const title = scope === 'all' ? t('allArtifacts') : scope === 'fav' ? t('favs') : hallShort[scope][lang]

  return (
    <div className={`gallery ${live ? 'g-living' : ''}`}>
      <div className="g-backdrop" aria-hidden="true"><i /><i /></div>
      <div className="g-top">
        <div>
          <p className="kicker">{t('gallery')}</p>
          <h1 className="g-title">{title}</h1>
        </div>
        <nav className="g-scopes" aria-label={t('navHalls')}>
          {scopes.map(([s, label]) => (
            <a key={s} href={`#/gallery/${s}`} aria-current={scope === s ? 'page' : undefined} aria-label={s === 'fav' ? t('favs') : typeof s === 'number' ? hallShort[s][lang] : undefined}>{label}</a>
          ))}
          <a className="g-list" href={typeof scope === 'number' ? `#/catalog?hall=${scope}` : '#/catalog'}><Icon name="list" size={18} />{t('listView')}</a>
        </nav>
      </div>

      {n === 0 ? (
        <div className="g-empty"><p>{t('favEmpty')}</p><a className="btn btn-ghost" href="#/gallery/all">{t('allArtifacts')}</a></div>
      ) : <>
        <div className="g-stage" ref={stage} tabIndex={0} role="region" aria-roledescription="carousel" aria-label={`${t('gallery')}: ${title}. ${t('galleryHint')}`}
          onKeyDown={onKey} onPointerDown={onDown} onPointerUp={onUp} onPointerCancel={() => { drag.current = null }}>
          <div className="g-pedestal" aria-hidden="true" />
          <div className="g-ring" data-n={Math.min(n, 5)}>
            {list.map((a, i) => {
              const o = offset(i)
              const ao = Math.abs(o)
              const slot = o === 0 ? 'c' : ao === 1 ? 'n' : ao === 2 && n >= 5 ? 'f' : 'h'
              return (
                <div key={a.id} className="gcard" data-slot={slot} style={{ '--side': Math.sign(o) || 0 } as React.CSSProperties}
                  aria-hidden={o !== 0} onClick={() => onCardClick(a, o)}>
                  <div className="gcard-media tilt"><ArtifactMedia a={a} eager={ao <= 1} sizes="(max-width: 767px) 80vw, 360px" /></div>
                  <div className="gcard-body">
                    <p className="gcard-code">{a.id} · {periodShort(a, lang)}</p>
                    <span className="gline" aria-hidden="true" />
                    <h2 className="gcard-title">{a.title[lang]}</h2>
                    <p className="gcard-short">{a.short[lang]}</p>
                    <a className="gcard-open" href={`#/artifact/${a.id}`} tabIndex={o === 0 ? 0 : -1} onClick={e => e.stopPropagation()}>{t('openArtifact')} <Icon name="arrowR" size={16} /></a>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        <div className="g-controls">
          <div className="g-pill">
            {n > 1 && <button className="icon-btn" onClick={() => step(-1)} disabled={!circular && idx === 0} aria-label={t('prevItem')}><Icon name="arrowL" /></button>}
            <p className="g-pill-mid"><span>{cur.id} · {hallShort[cur.hall][lang]}</span></p>
            <button className={`icon-btn fav-btn ${favs.includes(cur.id) ? 'on' : ''}`} onClick={() => toggleFav(cur.id)} aria-pressed={favs.includes(cur.id)} aria-label={`${t(favs.includes(cur.id) ? 'saved' : 'save')}: ${cur.title[lang]}`}><Icon name="heart" /></button>
            {n > 1 && <button className="icon-btn" onClick={() => step(1)} disabled={!circular && idx === n - 1} aria-label={t('nextItem')}><Icon name="arrowR" /></button>}
          </div>
          {n > 1 && (n <= 4 ? (
            <div className="g-dots" role="group" aria-label={title}>
              {list.map((a, i) => <button key={a.id} aria-current={i === idx ? 'true' : undefined} aria-label={a.title[lang]} onClick={() => go(i)}><span /></button>)}
            </div>
          ) : (
            <div className="g-progress" aria-hidden="true">
              <span>{pad(idx + 1)} / {pad(n)}</span>
              <i><b style={{ width: `${((idx + 1) / n) * 100}%` }} /></i>
            </div>
          ))}
        </div>
        <button className={`g-hand ${hands ? 'on' : ''}`} onClick={() => setHands(h => !h)} aria-pressed={hands}>
          <span aria-hidden="true">✋</span>{t('handCtl')}
        </button>
        <p className="sr" aria-live="polite">{announce(cur, idx + 1, n, lang)}</p>
        {live && cur && createPortal(<Suspense fallback={null}><Stage a={cur} from={live.from} onClose={closeLive} onStep={stepCb} onView={onView} /></Suspense>, document.body)}
        {hands && createPortal(<Suspense fallback={null}><HandControl mode={handMode} onClose={() => setHands(false)} /></Suspense>, document.body)}
      </>}
    </div>
  )
}
