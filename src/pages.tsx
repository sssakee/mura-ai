import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { SHORT_TOUR, artifacts, byId, centuryLabel, centuryOf, hallShort, halls, images, imagesOf, type Artifact, type Img } from './data/museum'
import { abroad, KZ_PATH, MAP_H, MAP_W, project, sites, type Role, type Site } from './data/geo'
import { levelName, makeGame, QUIZ_LEN, score, titleFor, type Round } from './data/quiz'
import { useT, type Key } from './i18n'
import { filterArtifacts, HAS_3D, MATERIALS, type Filters } from './search'
import { ArtifactCard, ArtifactMedia, AudioPlayer, Credit, Icon, StatusBadge, openGuide, pad, roman, smallOf, srcSetOf, useApp } from './components'
import { Cols, HERO_OF, hallRange, StoryNav, useStory } from './home'
import { periodShort } from './gallery'

const Taykazan3D = lazy(() => import('./taykazan3d'))

/** Қысқа экскурсия. Дәптер A01, A05, A09 ұсынады; A09 толық расталмағандықтан A06 (DECISIONS D-07). */
const query = () => new URLSearchParams(location.hash.split('?')[1] ?? '')

// ─────────────────────────── Залдар беті ───────────────────────────
/** Үш зал — үш тарау. Әр залдың басты жәдігері жарық сақинасының алдында, түсі залға сай. */
export function HallsPage() {
  const { lang, t } = useT()
  const { ref, ch, go } = useStory(3)
  return (
    <div className="halls-page">
      <section className="story halls-story" ref={ref} data-ch={ch} aria-labelledby="halls-title">
        <div className="story-stage">
          <i className="story-bar" aria-hidden="true" />
          <div className="ring story-ring" aria-hidden="true" />
          {halls.map((h, i) => {
            const a = byId(HERO_OF[h.id])!, im = imagesOf(a.id)[0]
            return (
              <div key={h.id} className={`story-obj hobj h${h.id} ${ch === i ? 'on' : ''}`} aria-hidden="true">
                <img src={(im.cut ?? im).src} srcSet={srcSetOf((im.cut ?? im).src, (im.cut ?? im).w)} sizes="(max-width: 767px) 100vw, 46vw" alt="" decoding="async" draggable={false} fetchPriority={i === 0 ? 'high' : undefined} />
              </div>
            )
          })}
          <Cols />
          <StoryNav labels={halls.map(h => h.title[lang])} ch={ch} go={go} />
          <header className="story-head">
            <p className="kicker">MURA AI · {t('navHalls')}</p>
            <h1 id="halls-title">{t('hallsHead')}</h1>
          </header>
          {halls.map((h, i) => (
            <div key={h.id} className={`ch c${i}`}>
              <p className="eyebrow">{pad(h.id)} · {h.era[lang]}</p>
              <h2 className="display">{h.title[lang]}</h2>
              <div className="ch-aside">
                <p>{h.intro[lang]}</p>
                <a className="btn btn-primary" href={`#/gallery/${h.id}`}>{t('enterHall')} <Icon name="arrowR" size={18} /></a>
              </div>
              <ul className="ch-items" aria-label={t('hallArtifacts')}>
                {artifacts.filter(a => a.hall === h.id).map(a => (
                  <li key={a.id}><a href={`#/artifact/${a.id}`}><Thumb id={a.id} /><span>{a.id}</span>{a.title[lang]}</a></li>
                ))}
              </ul>
            </div>
          ))}
          <p className="story-meta" aria-hidden="true"><span>{halls[ch].era[lang]} · {hallRange(halls[ch])}</span><b>{pad(ch + 1)} / 03</b></p>
        </div>
      </section>
      <div className="wrap page-tail">
        <h2 className="section-title">{t('hallsIndex')}</h2>
        <div className="hall-index">
          {halls.map(h => (
            <section key={h.id} aria-labelledby={`hi-${h.id}`}>
              <p className="kicker">{pad(h.id)} · {h.era[lang]}</p>
              <h3 id={`hi-${h.id}`} className="h3"><a href={`#/gallery/${h.id}`}>{h.title[lang]}</a></h3>
              <ul>{artifacts.filter(a => a.hall === h.id).map(a => <li key={a.id}><a href={`#/artifact/${a.id}`}><Thumb id={a.id} /><span>{a.id}</span>{a.title[lang]}</a></li>)}</ul>
            </section>
          ))}
        </div>
      </div>
    </div>
  )
}

/** Тізімдегі шағын сурет — безендіру ғана (атауы қасында тұр). Суреті жоқ жәдігерге арка белгісі. */
function Thumb({ id }: { id: string }) {
  const im = imagesOf(id)[0], v = im?.cut ?? im
  return (
    <span className="hidx-thumb" aria-hidden="true">
      {v ? <img src={smallOf(v.src, v.w)} alt="" loading="lazy" decoding="async" className={im.cut ? undefined : 'media-photo'} />
        : <svg viewBox="0 0 120 160" width="22"><path d="M20 150V62a40 40 0 0 1 80 0v88" fill="none" stroke="#C6A56C" strokeWidth="6" /></svg>}
    </span>
  )
}

// ─────────────────────────── Каталог ───────────────────────────
const EMPTY_F: Filters = { q: '', hall: 0, audio: false, favOnly: false, sort: 'museum', era: null, material: '', has3d: false }
const ERAS = [...new Set(artifacts.map(centuryOf).filter((c): c is number => c !== null))].sort((a, b) => a - b)
const MAT_LABEL: Record<string, Record<'kk' | 'ru' | 'en', string>> = {
  gold: { kk: 'Алтын', ru: 'Золото', en: 'Gold' }, silver: { kk: 'Күміс', ru: 'Серебро', en: 'Silver' },
  bronze: { kk: 'Қола', ru: 'Бронза', en: 'Bronze' }, wood: { kk: 'Ағаш', ru: 'Дерево', en: 'Wood' },
}

export function Catalog() {
  const { lang, t } = useT()
  const { favs } = useApp()
  // Сүзгілер sessionStorage-та: жәдігерден қайтқанда сақталады. ?hall=2 — галереядан келгенде.
  const [f, setF] = useState<Filters>(() => {
    let saved = EMPTY_F
    try { saved = { ...EMPTY_F, ...JSON.parse(sessionStorage.getItem('mura.filters') ?? '{}') } } catch { /* бос */ }
    const h = Number(query().get('hall'))
    return h >= 1 && h <= 3 ? { ...EMPTY_F, hall: h as Filters['hall'] } : saved
  })
  useEffect(() => sessionStorage.setItem('mura.filters', JSON.stringify(f)), [f])
  const set = <K extends keyof Filters>(k: K, v: Filters[K]) => setF(p => ({ ...p, [k]: v }))
  const list = filterArtifacts(artifacts, f, lang, favs)
  const dirty = JSON.stringify(f) !== JSON.stringify(EMPTY_F)

  return (
    <div className="page">
      <div className="wrap">
        <header className="page-head split">
          <div>
            <p className="kicker">MURA AI · {t('navArtifacts')}</p>
            <h1 className="page-title">{t('catalog')}</h1>
            <p className="lead">{t('catalogLead')}</p>
          </div>
          <a className="btn-text" href="#/gallery"><span className="dot" aria-hidden="true" />{t('gallery')}</a>
        </header>
        <form className="filters" role="search" onSubmit={e => e.preventDefault()}>
          <label className="field search">
            <span>{t('search')}</span>
            <input type="search" value={f.q} placeholder={t('searchPh')} onChange={e => set('q', e.target.value)} />
          </label>
          <label className="field">
            <span>{t('navHalls')}</span>
            <select value={f.hall} onChange={e => set('hall', Number(e.target.value) as Filters['hall'])}>
              <option value={0}>{t('allHalls')}</option>
              {halls.map(h => <option key={h.id} value={h.id}>{roman(h.id)}. {h.title[lang]}</option>)}
            </select>
          </label>
          <label className="field">
            <span>{t('era')}</span>
            <select value={f.era ?? ''} onChange={e => set('era', e.target.value === '' ? null : Number(e.target.value))}>
              <option value="">{t('allEras')}</option>
              {ERAS.map(c => <option key={c} value={c}>{centuryLabel(c, lang)}</option>)}
            </select>
          </label>
          <label className="field">
            <span>{t('materialF')}</span>
            <select value={f.material} onChange={e => set('material', e.target.value)}>
              <option value="">{t('allMaterials')}</option>
              {Object.keys(MATERIALS).map(m => <option key={m} value={m}>{MAT_LABEL[m][lang]}</option>)}
            </select>
          </label>
          <label className="field">
            <span>{t('sort')}</span>
            <select value={f.sort} onChange={e => set('sort', e.target.value as Filters['sort'])}>
              <option value="museum">{t('sortMuseum')}</option>
              <option value="alpha">{t('sortAlpha')}</option>
              <option value="time">{t('sortTime')}</option>
            </select>
          </label>
          <div className="checks">
            <label className="check"><input type="checkbox" checked={f.audio} onChange={e => set('audio', e.target.checked)} /> {t('withAudio')}</label>
            <label className="check"><input type="checkbox" checked={!!f.has3d} onChange={e => set('has3d', e.target.checked)} /> {t('with3d')}</label>
            <label className="check"><input type="checkbox" checked={f.favOnly} onChange={e => set('favOnly', e.target.checked)} /> {t('favOnly')}</label>
          </div>
        </form>
        <div className="results-bar">
          <p aria-live="polite"><strong>{list.length}</strong> / {artifacts.length} {t('found')}</p>
          {dirty && <button className="link-btn" onClick={() => setF(EMPTY_F)}>{t('clear')}</button>}
        </div>
        {list.length ? (
          <div className="grid">{list.map(a => <ArtifactCard key={a.id} a={a} />)}</div>
        ) : (
          <div className="empty">
            <p>{t('noResults')}</p>
            <button className="btn btn-ghost" onClick={() => setF(EMPTY_F)}>{t('clear')}</button>
          </div>
        )}
      </div>
    </div>
  )
}

// ─────────────────────────── Жәдігер паспорты ───────────────────────────
type View = { im: Img; cut: boolean } | '3d'

function MediaViewer({ a }: { a: Artifact }) {
  const { lang, t } = useT()
  const ims = imagesOf(a.id)
  const views: View[] = ims.flatMap((im, i) => (i === 0 && im.cut ? [{ im, cut: true }, { im, cut: false }] : [{ im, cut: false }]))
  if (HAS_3D.includes(a.id)) views.push('3d')
  const [v, setV] = useState(0)
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null)
  const dlg = useRef<HTMLDialogElement>(null)
  const fig = useRef<HTMLElement>(null)
  const view = views[v]
  const im = view && view !== '3d' ? view.im : ims[0]

  if (!ims.length) return <figure className="viewer"><div className="viewer-stage"><ArtifactMedia a={a} /></div></figure>
  return (
    <figure className="viewer" ref={fig}>
      <div className={`viewer-stage ${view === '3d' ? 'is-3d' : 'tilt'}`}>
        {view === '3d' ? (
          <Suspense fallback={<p className="viewer-loading">{t('loading3d')}</p>}><Taykazan3D a={a} /></Suspense>
        ) : (
          <img key={view.im.src + view.cut} className={view.cut ? 'media-cut' : 'media-photo'} src={view.cut ? view.im.cut!.src : view.im.src} sizes="(max-width: 900px) 92vw, 50vw"
            srcSet={view.cut ? srcSetOf(view.im.cut!.src, view.im.cut!.w) : srcSetOf(view.im.src, view.im.w)}
            width={view.cut ? view.im.cut!.w : view.im.w} height={view.cut ? view.im.cut!.h : view.im.h} alt={view.im.alt[lang]} decoding="async" />
        )}
      </div>
      <div className="viewer-bar">
        {views.length > 1 && <div className="thumbs" role="group" aria-label={t('photoView')}>
          {views.map((x, i) => (
            <button key={i} aria-pressed={i === v} onClick={() => setV(i)} aria-label={x === '3d' ? t('view3d') : `${t('photoView')} ${i + 1}`}>
              {x === '3d' ? <><Icon name="cube" /><span>3D</span></> : <img src={x.cut ? smallOf(x.im.cut!.src, x.im.cut!.w) : smallOf(x.im.src, x.im.w)} alt="" loading="lazy" />}
            </button>
          ))}
        </div>}
        {view !== '3d' && <div className="viewer-tools">
          <button className="icon-btn" onClick={() => { setZoom(null); dlg.current?.showModal() }} aria-label={t('zoom')} title={t('zoom')}><Icon name="zoom" /></button>
          <button className="icon-btn" onClick={() => fig.current?.requestFullscreen?.()} aria-label={t('fullscreen')} title={t('fullscreen')}><Icon name="expand" /></button>
        </div>}
      </div>
      {view !== '3d' && <figcaption><Credit im={im} />{view.cut && <span className="credit"> ({t('bgRemoved')})</span>}</figcaption>}
      <dialog ref={dlg} className="zoom" aria-label={im.alt[lang]} onClick={e => { if (e.target === dlg.current) dlg.current.close() }}>
        <button className="icon-btn zoom-close" onClick={() => dlg.current?.close()} aria-label={t('close')}><Icon name="close" /></button>
        <img src={im.src} alt={im.alt[lang]} className={zoom ? 'zoomed' : ''} style={zoom ? { transformOrigin: `${zoom.x}% ${zoom.y}%` } : undefined}
          onClick={e => { const r = e.currentTarget.getBoundingClientRect(); setZoom(z => z ? null : { x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 }) }} />
      </dialog>
    </figure>
  )
}

export function ArtifactPage({ a, tourStep }: { a: Artifact; tourStep?: number }) {
  const { lang, t } = useT()
  const { favs, toggleFav, markViewed } = useApp()
  const [copied, setCopied] = useState(false)
  useEffect(() => markViewed(a.id), [a.id])
  const i = artifacts.indexOf(a)
  const prev = artifacts[(i + artifacts.length - 1) % artifacts.length]
  const next = artifacts[(i + 1) % artifacts.length]
  const fav = favs.includes(a.id)
  const copy = async () => {
    const url = location.href.split('#')[0] + `#/artifact/${a.id}`
    try { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 1800) } catch { prompt(t('copy'), url) }
  }
  const place = ([['created', a.place.created], ['foundAt', a.place.found], ['kept', a.place.kept]] as const).filter(([, v]) => v)
  const onMap = sites.some(s => s.links.some(l => l.artifact === a.id))

  return (
    <article className="page artifact">
      <div className="wrap">
        {tourStep !== undefined && <TourBar step={tourStep} />}
        <nav className="crumbs" aria-label="breadcrumb">
          <a href="#/museum">{t('navHalls')}</a><span aria-hidden="true">/</span>
          <a href={`#/gallery/${a.hall}/${a.id}`}>{hallShort[a.hall][lang]}</a><span aria-hidden="true">/</span>
          <span aria-current="page">{a.title[lang]}</span>
        </nav>
        <div className="passport">
          <MediaViewer key={a.id} a={a} />
          <div className="passport-info">
            <p className="passport-code">{a.id} · {periodShort(a, lang)} <StatusBadge a={a} /></p>
            <h1 className="passport-title">{a.title[lang]}</h1>
            <p className="lead">{a.short[lang]}</p>
            <dl className="meta">
              <div><dt>{t('period')}</dt><dd>{a.period[lang]}</dd></div>
              {a.material[lang] && <div><dt>{t('material')}</dt><dd>{a.material[lang]}</dd></div>}
              {place.map(([k, v]) => <div key={k}><dt>{t(k)}</dt><dd>{v![lang]}</dd></div>)}
            </dl>
            {a.dims.length > 0 && <dl className="dims">{a.dims.map((d, j) => <div key={j}><dt>{d.label[lang]}</dt><dd>{d.value}</dd></div>)}</dl>}
            <AudioPlayer a={a} />
            <div className="actions">
              <button className={`btn ${fav ? 'btn-primary' : 'btn-ghost'}`} aria-pressed={fav} onClick={() => toggleFav(a.id)}><Icon name="heart" size={18} />{t(fav ? 'saved' : 'save')}</button>
              <button className="btn btn-ghost" onClick={copy}><Icon name="link" size={18} />{t(copied ? 'copied' : 'copy')}</button>
              <button className="btn btn-ghost" onClick={() => openGuide(a.id)}><Icon name="chat" size={18} />{t('askGuide')}</button>
            </div>
          </div>
        </div>

        <div className="artifact-body">
          <div className="prose">
            {a.history[lang] && <section><h2>{t('history')}</h2><p>{a.history[lang]}</p></section>}
            {a.facts.length > 0 && <section><h2>{t('facts')}</h2><ol className="facts">{a.facts.slice(0, 3).map((f, j) => <li key={j}><span>{pad(j + 1)}</span>{f[lang]}</li>)}</ol></section>}
          </div>
          <aside className="side">
            <section className="note"><h2 className="h4">{t('guideQ')}</h2><p>{a.question[lang]}</p></section>
            {onMap && <section><h2 className="h4">{t('navMap')}</h2><MiniMap id={a.id} /><a className="btn-text" href={`#/map?a=${a.id}`}><span className="dot" aria-hidden="true" />{t('mapTitle')}</a></section>}
            {a.sources.length > 0 && <section><h2 className="h4">{t('sources')}</h2><ul className="sources">
              {a.sources.map(s => <li key={s.url}><a href={s.url} target="_blank" rel="noreferrer">{s.title} ↗</a><span> · {t('checked')} {s.checked}</span></li>)}
            </ul></section>}
            {a.gaps.length > 0 && <section><h2 className="h4">{t('gaps')}</h2><ul className="gaps">{a.gaps.map(g => <li key={g}>{g}</li>)}</ul></section>}
          </aside>
        </div>

        {tourStep === undefined && <>
          <section className="related" aria-labelledby="rel-h">
            <h2 id="rel-h" className="h3">{t('related')}</h2>
            <div className="grid">{artifacts.filter(x => x.hall === a.hall && x.id !== a.id).map(x => <ArtifactCard key={x.id} a={x} />)}</div>
          </section>
          <nav className="pager" aria-label={t('navArtifacts')}>
            <a href={`#/artifact/${prev.id}`}><Icon name="arrowL" size={18} /><span><small>{t('prev')}</small>{prev.title[lang]}</span></a>
            <a href={`#/artifact/${next.id}`}><span><small>{t('next')}</small>{next.title[lang]}</span><Icon name="arrowR" size={18} /></a>
          </nav>
        </>}
      </div>
    </article>
  )
}

function TourBar({ step }: { step: number }) {
  const { lang, t } = useT()
  const n = SHORT_TOUR.length
  return (
    <div className="tourbar" role="region" aria-label={t('tourLabel')}>
      <span>{t('tourLabel')} · {step}/{n} · <strong>{byId(SHORT_TOUR[step - 1])!.title[lang]}</strong></span>
      <progress max={n} value={step} aria-label={`${step}/${n}`} />
      <span className="tour-nav">
        {step > 1 && <a href={`#/tour/${step - 1}`}>← {t('prev')}</a>}
        {step < n ? <a className="btn btn-primary sm" href={`#/tour/${step + 1}`}>{t('next')} →</a>
          : <a className="btn btn-primary sm" href="#/collection">{t('finish')} →</a>}
      </span>
    </div>
  )
}

// ─────────────────────────── Карта мен уақыт ───────────────────────────
const SHAPE: Record<Role, (x: number, y: number) => React.ReactNode> = {
  found: (x, y) => <circle cx={x} cy={y} r="7" />,
  created: (x, y) => <rect x={x - 6} y={y - 6} width="12" height="12" transform={`rotate(45 ${x} ${y})`} />,
  kept: (x, y) => <rect x={x - 6} y={y - 6} width="12" height="12" />,
}
const ROLE_KEY: Record<Role, Key> = { found: 'foundAt', created: 'created', kept: 'kept' }
const LABEL_DY: Record<string, number> = { qarnaq: -12, yasawi: 20, almaty: -16 }
const LABEL_LEFT = new Set(['berel']) // жақын/шеткі нүктелердің жазуы сол жаққа

function MiniMap({ id }: { id: string }) {
  const here = sites.filter(s => s.links.some(l => l.artifact === id))
  return (
    <svg className="minimap" viewBox={`0 0 ${MAP_W} ${MAP_H}`} aria-hidden="true">
      <path className="kz" d={KZ_PATH} />
      {here.map(s => { const [x, y] = project(s.lat, s.lon); return <g key={s.id} className="mk on">{SHAPE[s.links.find(l => l.artifact === id)!.role](x, y)}<circle cx={x} cy={y} r="20" className="mk-ring" /></g> })}
    </svg>
  )
}

export function MapPage() {
  const { lang, t } = useT()
  const [selA, setSelA] = useState<string | null>(() => query().get('a'))
  const [era, setEra] = useState<number | 'u' | null>(null)
  // Бастапқыда ең көп жәдігер байланысқан орын ашық тұрады — бүйір панель бос қалмайды
  const [site, setSite] = useState<Site | null>(() => { const a = query().get('a'); return (a ? sites.find(s => s.links.some(l => l.artifact === a)) : undefined) ?? [...sites].sort((x, y) => y.links.length - x.links.length)[0] })
  const eraOk = (id: string) => era === null ? true : era === 'u' ? centuryOf(byId(id)!) === null : centuryOf(byId(id)!) === era
  const lit = (s: Site) => s.links.some(l => (selA ? l.artifact === selA : true) && eraOk(l.artifact))
  const groups = [...ERAS.map(c => ({ key: c as number | 'u', label: centuryLabel(c, lang), items: artifacts.filter(a => centuryOf(a) === c) })),
    { key: 'u' as const, label: t('undated'), items: artifacts.filter(a => centuryOf(a) === null) }]
  const pick = (s: Site) => { setSite(s); setSelA(null) }
  const info = (s: Site) => (
    <div className="site-info">
      <h2 className="h3">{s.name[lang]}</h2>
      <ul>{s.links.map(l => { const a = byId(l.artifact)!; return <li key={l.artifact + l.role}><span className={`role role-${l.role}`}>{t(ROLE_KEY[l.role])}</span><a href={`#/artifact/${a.id}`}>{a.id} · {a.title[lang]}</a></li> })}</ul>
      <a className="small" href={`https://www.wikidata.org/wiki/${s.wikidata}`} target="_blank" rel="noreferrer">Wikidata {s.wikidata} ↗</a>
    </div>
  )
  return (
    <div className="page">
      <div className="wrap">
        <header className="page-head">
          <p className="kicker">MURA AI · {t('navMap')}</p>
          <h1 className="page-title">{t('mapTitle')}</h1>
          <p className="lead">{t('mapLead')}</p>
        </header>
        <div className="map-grid">
          <figure className="map">
            <svg viewBox={`-20 -20 ${MAP_W + 40} ${MAP_H + 40}`} role="group" aria-label={t('mapTitle')}>
              <path className="kz" d={KZ_PATH} />
              {sites.map(s => {
                const [x, y] = project(s.lat, s.lon)
                return (
                  <g key={s.id} className={`mk ${lit(s) ? 'on' : 'off'} ${site?.id === s.id ? 'sel' : ''}`} role="button" tabIndex={0} aria-pressed={site?.id === s.id}
                    aria-label={`${s.name[lang]}: ${s.links.map(l => `${byId(l.artifact)!.title[lang]} (${t(ROLE_KEY[l.role])})`).join(', ')}`}
                    onClick={() => pick(s)} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(s) } }}>
                    <circle cx={x} cy={y} r="22" className="mk-hit" />
                    {site?.id === s.id && <circle cx={x} cy={y} r="17" className="mk-ring" />}
                    {SHAPE[s.links[0].role](x, y)}
                    <text x={LABEL_LEFT.has(s.id) ? x - 14 : x + 14} y={y + (LABEL_DY[s.id] ?? 5)} textAnchor={LABEL_LEFT.has(s.id) ? 'end' : 'start'} className="mk-label">{s.name[lang].split(',')[0]}</text>
                  </g>
                )
              })}
            </svg>
            <figcaption className="legend">
              {(['found', 'created', 'kept'] as Role[]).map(r => <span key={r}><svg width="16" height="16" viewBox="-8 -8 16 16" aria-hidden="true" className="mk on">{SHAPE[r](0, 0)}</svg>{t(ROLE_KEY[r])}</span>)}
              <span className="credit">Natural Earth · Wikidata</span>
            </figcaption>
          </figure>
          <aside className="map-side" aria-live="polite">
            {site ? info(site) : <p className="muted">{t('sitesList')} ↓</p>}
          </aside>
        </div>

        <section className="timeline" aria-labelledby="tl-h">
          <div className="tl-head">
            <h2 id="tl-h" className="h3">{t('timeline')}</h2>
            <p className="tl-legend"><span className="tl-dot exact" />{t('exactYear')}<span className="tl-dot approx" />{t('approx')}</p>
          </div>
          <ol className="tl">
            {groups.map(g => (
              <li key={String(g.key)} className={era === g.key ? 'sel' : ''}>
                <button className="tl-era" aria-pressed={era === g.key} onClick={() => setEra(e => e === g.key ? null : g.key)}>{g.label}</button>
                <ul>{g.items.map(a => (
                  <li key={a.id}>
                    <button className={`tl-item ${selA === a.id ? 'sel' : ''}`} aria-pressed={selA === a.id} onClick={() => { setSelA(s => s === a.id ? null : a.id); setSite(sites.find(s => s.links.some(l => l.artifact === a.id)) ?? null) }}>
                      <span className={`tl-dot ${a.precision === 'year' ? 'exact' : a.precision === 'century' ? 'approx' : 'none'}`} aria-hidden="true" />
                      <span className="tl-when">{a.precision === 'year' ? a.year : a.precision === 'century' ? '≈' : '?'}</span>
                      {a.title[lang]}
                    </button>
                  </li>
                ))}</ul>
              </li>
            ))}
          </ol>
          {(era !== null || selA) && <button className="link-btn" onClick={() => { setEra(null); setSelA(null) }}>{t('clear')}</button>}
        </section>

        <section className="sites-list" aria-labelledby="sl-h">
          <h2 id="sl-h" className="h3">{t('sitesList')}</h2>
          <div className="sites-cols">
            {sites.map(s => <button key={s.id} className={`site-row ${site?.id === s.id ? 'sel' : ''}`} onClick={() => { pick(s); scrollTo({ top: 0, behavior: 'smooth' }) }}><strong>{s.name[lang]}</strong><span>{s.links.map(l => `${l.artifact} · ${t(ROLE_KEY[l.role]).toLowerCase()}`).join('; ')}</span></button>)}
          </div>
          <h3 className="h4">{t('abroad')}</h3>
          <ul className="abroad">{abroad.map(s => <li key={s.id}>{info(s)}</li>)}</ul>
        </section>
      </div>
    </div>
  )
}

// ─────────────────────────── Викторина ───────────────────────────
export function Quiz() {
  const { lang, t } = useT()
  const [level, setLevel] = useState<0 | 1 | 2 | 3>(0)
  const [rounds, setRounds] = useState<Round[] | null>(null)
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState<(number | null)[]>([])
  const [reviewing, setReviewing] = useState(false)
  const [name, setName] = useState('')
  const head = useRef<HTMLHeadingElement>(null)
  useEffect(() => { if (rounds) head.current?.focus() }, [step, rounds])

  const start = (l: 0 | 1 | 2 | 3) => { setLevel(l); setRounds(makeGame(l)); setStep(0); setAnswers([]); setReviewing(false) }
  if (!rounds) return (
    <div className="page"><div className="wrap narrow">
      <header className="page-head">
        <p className="kicker">MURA AI · {t('navQuiz')}</p>
        <h1 className="page-title">{t('quizWord')}</h1>
        <p className="lead">{t('quizLead')}</p>
      </header>
      <h2 className="h4">{t('chooseLevel')}</h2>
      <div className="levels">
        {([1, 2, 3, 0] as const).map(l => (
          <button key={l} className="level" onClick={() => start(l)}>
            <span className="level-n">{l === 0 ? '1–3' : pad(l)}</span>
            <strong>{levelName[l][lang]}</strong>
            <span>{QUIZ_LEN} · {t('question').toLowerCase()}</span>
          </button>
        ))}
      </div>
    </div></div>
  )

  if (step >= rounds.length) {
    const pts = score(answers)
    const wrong = rounds.map((r, i) => ({ r, a: answers[i] })).filter(x => x.a !== 0)
    return (
      <div className="page"><div className="wrap narrow quiz-result">
        <p className="kicker">{t('quizWord')} · {levelName[level][lang]}</p>
        <h1 className="page-title" ref={head} tabIndex={-1}>{titleFor(pts)[lang]}</h1>
        <p className="score"><strong>{pts}</strong> / 100 {t('points')}</p>
        <div className="actions">
          <button className="btn btn-primary" onClick={() => start(level)}>{t('again')}</button>
          <button className="btn btn-ghost" onClick={() => setReviewing(r => !r)} aria-expanded={reviewing}>{t('review')}</button>
        </div>
        {reviewing && (wrong.length ? <ol className="review">{wrong.map(({ r, a }) => (
          <li key={r.q.id}>
            <p><strong>{r.q.q[lang]}</strong></p>
            <p className="bad">{t('yourAnswer')}: {a == null ? '—' : r.q.options[a][lang]}</p>
            <p className="good">{t('correct')}: {r.q.options[0][lang]}</p>
            <p className="muted">{r.q.explain[lang]} <a href={`#/artifact/${r.q.artifact}`}>{byId(r.q.artifact)!.title[lang]} →</a></p>
          </li>
        ))}</ol> : <p>{t('noMistakes')}</p>)}
        <section className="cert">
          <h2 className="h4">{t('certTitle')}</h2>
          <label className="field"><span>{t('yourName')}</span><input value={name} maxLength={40} onChange={e => setName(e.target.value)} autoComplete="off" /></label>
          <button className="btn btn-ghost" onClick={() => certificate({ name, pts, title: titleFor(pts)[lang], level: levelName[level][lang], lang })}>{t('certificate')}</button>
          <p className="muted small">{t('certNote')}</p>
        </section>
      </div></div>
    )
  }

  const r = rounds[step]
  const picked = answers[step]
  const answered = picked !== undefined
  const choose = (orig: number) => { if (answered) return; const next = [...answers]; next[step] = orig; setAnswers(next) }
  const src = byId(r.q.artifact)!.sources[0]
  return (
    <div className="page"><div className="wrap narrow quiz">
      <div className="quiz-top">
        <p className="kicker">{t('question')} {pad(step + 1)} / {pad(rounds.length)} · {levelName[level][lang]}</p>
        <i className="quiz-bar"><b style={{ width: `${((step + (answered ? 1 : 0)) / rounds.length) * 100}%` }} /></i>
      </div>
      <h1 className="quiz-q" ref={head} tabIndex={-1}>{r.q.q[lang]}</h1>
      <div className="options" role="group" aria-label={r.q.q[lang]}>
        {r.order.map((orig, k) => {
          const state = !answered ? '' : orig === 0 ? 'good' : orig === picked ? 'bad' : 'dim'
          return (
            <button key={orig} className={`option ${state}`} onClick={() => choose(orig)} aria-disabled={answered || undefined}>
              <span className="opt-k" aria-hidden="true">{'ABCD'[k]}</span><span className="opt-t">{r.q.options[orig][lang]}</span>
              {state === 'good' && <span className="opt-s">✓ {t('correct')}</span>}
              {state === 'bad' && <span className="opt-s">✗ {t('wrong')}</span>}
            </button>
          )
        })}
      </div>
      {answered && <div className="explain" aria-live="polite">
        <p><strong>{picked === 0 ? t('correct') : t('wrong')}.</strong> {r.q.explain[lang]}</p>
        <p className="small muted">{t('source')}: <a href={src.url} target="_blank" rel="noreferrer">{src.title} ↗</a></p>
        <button className="btn btn-primary" onClick={() => setStep(s => s + 1)}>{step === rounds.length - 1 ? t('results') : t('nextQ')} <Icon name="arrowR" size={18} /></button>
      </div>}
    </div></div>
  )
}

/** Ойын сертификаты: тек браузерде Canvas арқылы жасалады, серверге ештеңе жіберілмейді */
async function certificate({ name, pts, title, level, lang }: { name: string; pts: number; title: string; level: string; lang: 'kk' | 'ru' | 'en' }) {
  const W = 1600, H = 1000
  const c = document.createElement('canvas'); c.width = W; c.height = H
  const g = c.getContext('2d')!
  await Promise.all(['400 64px "Noto Serif"', '400 24px "Noto Sans"', '500 24px "Noto Sans"'].map(f => document.fonts.load(f, 'ӘҒҚҢӨҰҮҺІ')))
  g.fillStyle = '#090D12'; g.fillRect(0, 0, W, H)
  const glow = g.createRadialGradient(W * .74, H * .34, 10, W * .74, H * .34, 520)
  glow.addColorStop(0, 'rgba(198,165,108,.22)'); glow.addColorStop(1, 'rgba(198,165,108,0)')
  g.fillStyle = glow; g.fillRect(0, 0, W, H)
  g.strokeStyle = 'rgba(198,165,108,.55)'; g.lineWidth = 1.5; g.strokeRect(48, 48, W - 96, H - 96)
  g.beginPath(); g.arc(W * .74, H * .34, 220, 0, Math.PI * 2); g.strokeStyle = 'rgba(245,240,230,.6)'; g.lineWidth = 4; g.stroke()
  g.strokeStyle = '#C6A56C'; g.lineWidth = 3 // логотип: арка + М
  g.beginPath(); g.moveTo(120, 190); g.lineTo(120, 140); g.arc(152, 140, 32, Math.PI, 0); g.lineTo(184, 190); g.stroke()
  g.beginPath(); g.moveTo(135, 182); g.lineTo(135, 146); g.lineTo(152, 166); g.lineTo(169, 146); g.lineTo(169, 182); g.stroke()
  const L = { kk: ['Сертификат', 'Викторина нәтижесі', 'ұпай', 'Ойын сертификаты · MURA AI виртуалды музейі'], ru: ['Сертификат', 'Результат викторины', 'баллов', 'Игровой сертификат · виртуальный музей MURA AI'], en: ['Certificate', 'Quiz result', 'points', 'Game certificate · MURA AI virtual museum'] }[lang]
  g.fillStyle = '#F5F0E6'; g.font = '500 26px "Noto Sans"'; g.fillText('MURA AI', 210, 176)
  g.fillStyle = '#C6A56C'; g.font = '500 22px "Noto Sans"'; g.fillText(L[0].toUpperCase(), 120, 330)
  g.fillStyle = '#F5F0E6'; g.font = '400 84px "Noto Serif"'; g.fillText(title, 116, 430)
  if (name.trim()) { g.font = '400 44px "Noto Serif"'; g.fillStyle = '#E5CF9E'; g.fillText(name.trim(), 120, 520) }
  g.fillStyle = '#C3BFB6'; g.font = '400 28px "Noto Sans"'; g.fillText(`${L[1]} · ${level}`, 120, 600)
  g.fillStyle = '#F5F0E6'; g.font = '400 120px "Noto Serif"'; g.fillText(String(pts), 116, 760)
  const w = g.measureText(String(pts)).width
  g.fillStyle = '#C3BFB6'; g.font = '400 30px "Noto Sans"'; g.fillText(`/ 100 ${L[2]}`, 116 + w + 18, 760)
  g.font = '400 22px "Noto Sans"'; g.fillText(`${L[3]} · ${new Date().toLocaleDateString(lang === 'kk' ? 'kk-KZ' : lang)}`, 120, 900)
  c.toBlob(b => { if (!b) return; const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `MURA-AI-certificate-${pts}.png`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000) }, 'image/png')
}

// ─────────────────────────── Менің коллекциям ───────────────────────────
export function Collection() {
  const { lang, t } = useT()
  const { favs, viewed, clearFavs, clearViewed } = useApp()
  const [confirm, setConfirm] = useState(false)
  const list = (ids: string[]) => ids.map(byId).filter(Boolean) as Artifact[]
  const tourDone = SHORT_TOUR.filter(id => viewed.includes(id)).length
  return (
    <div className="page"><div className="wrap">
      <header className="page-head">
        <p className="kicker">MURA AI · {t('favs')}</p>
        <h1 className="page-title">{t('collection')}</h1>
      </header>
      <div className="progress-grid">
        <div className="progress-line">
          <p>{t('viewed')}: <strong>{viewed.length}</strong> / {artifacts.length}</p>
          <progress max={artifacts.length} value={viewed.length} aria-label={t('viewed')} />
        </div>
        <div className="progress-line">
          <p>{t('tourProgress')}: <strong>{tourDone}</strong> / {SHORT_TOUR.length} <span className="muted">· {SHORT_TOUR.map(id => byId(id)!.title[lang]).join(' → ')}</span></p>
          <progress max={SHORT_TOUR.length} value={tourDone} aria-label={t('tourProgress')} />
        </div>
      </div>
      <section className="section">
        <div className="section-bar">
          <h2 className="h3">{t('favOnly')} · {favs.length}</h2>
          {favs.length > 0 && <a className="btn-text" href="#/gallery/fav"><span className="dot" aria-hidden="true" />{t('gallery')}</a>}
        </div>
        {favs.length ? <div className="grid">{list(favs).map(a => <ArtifactCard key={a.id} a={a} />)}</div>
          : <div className="empty"><p className="muted">{t('favEmpty')}</p><a className="btn btn-ghost" href="#/gallery">{t('gallery')}</a></div>}
      </section>
      {(favs.length > 0 || viewed.length > 0) && <section className="section clear-box">
        {!confirm ? <button className="link-btn" onClick={() => setConfirm(true)}>{t('clearAll')}</button> : (
          <div role="alertdialog" aria-labelledby="cc-t" className="confirm">
            <p id="cc-t">{t('confirmClear')}</p>
            <button className="btn btn-primary" onClick={() => { clearFavs(); clearViewed(); setConfirm(false) }}>{t('yesClear')}</button>
            <button className="btn btn-ghost" autoFocus onClick={() => setConfirm(false)}>{t('cancel')}</button>
          </div>
        )}
      </section>}
    </div></div>
  )
}

// ─────────────────────────── Жоба туралы ───────────────────────────
export function About() {
  const { lang, t } = useT()
  const allSources = [...new Map(artifacts.flatMap(a => a.sources).map(s => [s.url, s])).values()]
  const text = {
    kk: { goal: 'Мақсат', goalT: 'Қазақстанның тарихи жәдігерлерін сурет, дыбыс және интерактивті тапсырма арқылы зерттеуге мүмкіндік беретін қазақтілді виртуалды музей құру және ЖИ көмегімен дайындалған мазмұнның сенімділігін ресми деректермен тексеру.', ethics: 'ЖИ этикасы', e: ['Әр факт дереккөзге сілтейді; дереккөзі жоқ мәлімет жарияланбайды.', 'Әр жәдігердің тексеру күйі ашық көрсетіледі: расталды, ішінара расталды, тексерілуде.', 'Жәдігердің өз атынан сөйлеуі — көркем тәсіл, бұл ашық жазылады.', 'Суреттер ашық лицензиямен алынған; авторы мен лицензиясы әр суреттің астында.', '3D модель — көрнекі реконструкция, түпнұсқаның дәл көшірмесі емес.', 'MURA Guide нақты дерек сұрағына тексерілген қордан, еркін сұраққа Google Gemini арқылы жауап береді; әр жауаптың көзі белгіленеді.', 'Аудиогид дауысы — ЖИ синтезі (ElevenLabs): ол сайттағы тексерілген мәтінді оқиды.', 'Келушінің деректері тек осы браузерде сақталады, серверге жіберілмейді.'],
      ai: 'Сайттың коды, құрылымы және құжаттары Claude Code (Anthropic) көмегімен жасалды. MURA Guide еркін сұрақтарға Google Gemini (тегін деңгей) арқылы жауап береді, аудиогид дауысы ElevenLabs-та синтезделді. Барлық тарихи мәлімет дереккөзбен салыстырылды; түпкілікті тексеруді команда жүргізеді.' },
    ru: { goal: 'Цель', goalT: 'Создать казахоязычный виртуальный музей, где исторические артефакты Казахстана можно изучать через изображение, звук и интерактив, а достоверность подготовленного с ИИ контента проверять по официальным данным.', ethics: 'Этика ИИ', e: ['Каждый факт ссылается на источник; данные без источника не публикуются.', 'Статус проверки каждого экспоната показан открыто.', 'Рассказ от лица предмета — художественный приём, и это указано.', 'Изображения взяты под открытыми лицензиями; автор и лицензия указаны под каждым.', '3D-модель — наглядная реконструкция, не точная копия.', 'MURA Guide отвечает на фактические вопросы из проверенной базы, а на свободные — через Google Gemini; источник каждого ответа отмечен.', 'Голос аудиогида синтезирован ИИ (ElevenLabs) и читает проверенный текст с сайта.', 'Данные посетителя хранятся только в браузере.'],
      ai: 'Код, структура и документы сайта созданы с помощью Claude Code (Anthropic). На свободные вопросы MURA Guide отвечает через Google Gemini (бесплатный уровень), голос аудиогида синтезирован в ElevenLabs. Исторические данные сверены с источниками; итоговую проверку проводит команда.' },
    en: { goal: 'Goal', goalT: 'To build a Kazakh-language virtual museum where Kazakhstan’s historical artifacts can be explored through image, sound and interaction, and to check AI-assisted content against official sources.', ethics: 'AI ethics', e: ['Every fact links to a source; unsourced claims are not published.', 'Each artifact’s verification status is shown openly.', 'Objects speaking in the first person is a stated literary device.', 'Images are openly licensed; author and licence appear under each one.', 'The 3D model is an illustrative reconstruction, not an exact copy.', 'MURA Guide answers factual questions from verified data and open questions via Google Gemini; each answer shows its source.', 'The audio guide voice is AI-generated (ElevenLabs) and reads the verified text shown on the site.', 'Visitor data stays in this browser only.'],
      ai: 'The site’s code, structure and documents were built with Claude Code (Anthropic). MURA Guide answers open questions via Google Gemini (free tier), and the audio guide voice was generated with ElevenLabs. Historical data was checked against sources; the team carries out the final review.' },
  }[lang]
  const imgs = Object.entries(images).flatMap(([id, list]) => list.map(im => ({ id, im })))
  return (
    <div className="page"><div className="wrap narrow">
      <header className="page-head">
        <p className="kicker">MURA AI</p>
        <h1 className="page-title">{t('about')}</h1>
        <p className="lead">{t('slogan1')} {t('slogan2')}</p>
      </header>
      <section className="prose"><h2>{text.goal}</h2><p>{text.goalT}</p></section>
      <section className="prose"><h2>{text.ethics}</h2><ul>{text.e.map(x => <li key={x}>{x}</li>)}</ul></section>
      <section className="prose"><h2>{t('aiTools')}</h2><p>{text.ai}</p></section>
      <section className="prose"><h2>{t('licenses')}</h2>
        <ul className="lic">{imgs.map(({ id, im }) => <li key={im.src}><span className="lic-id">{id}</span><div><p>{im.alt[lang]}</p><Credit im={im} /></div></li>)}</ul>
        <p className="small muted">Natural Earth (public domain) · Wikidata (CC0) · Forum · Onest · Cormorant Garamond (SIL OFL 1.1) · Three.js (MIT) · Google MediaPipe Hand Landmarker (Apache 2.0) · аудиогид дауысы: ElevenLabs</p>
      </section>
      <section className="prose"><h2>{t('sources')}</h2><ul className="sources">{allSources.map(s => <li key={s.url}><a href={s.url} target="_blank" rel="noreferrer">{s.title} ↗</a> <span className="small muted">· {t('checked')} {s.checked}</span></li>)}</ul></section>
      <p className="muted small">{t('footerNote')}</p>
    </div></div>
  )
}

export function NotFound() {
  const { t } = useT()
  return <div className="page"><div className="wrap empty"><h1 className="page-title">{t('notFound')}</h1><a className="btn btn-primary" href="#/">{t('backHome')}</a></div></div>
}
