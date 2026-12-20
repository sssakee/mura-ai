import { lazy, StrictMode, Suspense, useCallback, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import './fonts.css'
import './styles.css'
import { byId, SHORT_TOUR } from './data/museum'
import { LangCtx, useLangState } from './i18n'
import { useRoute, useStoredList } from './store'
import { AppCtx, Layout } from './components'
import { Home } from './home'
import { Gallery, type Scope } from './gallery'
// Басты беттен басқа беттер (карта шекарасы, викторина сұрақтары т.б.) — бөлек chunk: басты бет жылдамырақ ашылады
const pages = () => import('./pages')
const About = lazy(() => pages().then(m => ({ default: m.About })))
const ArtifactPage = lazy(() => pages().then(m => ({ default: m.ArtifactPage })))
const Catalog = lazy(() => pages().then(m => ({ default: m.Catalog })))
const Collection = lazy(() => pages().then(m => ({ default: m.Collection })))
const HallsPage = lazy(() => pages().then(m => ({ default: m.HallsPage })))
const MapPage = lazy(() => pages().then(m => ({ default: m.MapPage })))
const NotFound = lazy(() => pages().then(m => ({ default: m.NotFound })))
const Quiz = lazy(() => pages().then(m => ({ default: m.Quiz })))

const scopeOf = (s?: string): Scope | null => (!s || s === 'all' ? 'all' : s === 'fav' ? 'fav' : ['1', '2', '3'].includes(s) ? (Number(s) as 1 | 2 | 3) : null)

function Page({ route }: { route: string[] }) {
  const [p, arg, sub] = route
  if (!p) return <Home />
  if (p === 'museum') return <HallsPage />
  if (p === 'hall' && ['1', '2', '3'].includes(arg)) return <Gallery key={arg} scope={Number(arg) as 1 | 2 | 3} />
  if (p === 'gallery' && scopeOf(arg)) return <Gallery key={arg ?? 'all'} scope={scopeOf(arg)!} initialId={sub} />
  if (p === 'catalog') return <Catalog />
  if (p === 'map') return <MapPage key={location.hash} />
  if (p === 'quiz') return <Quiz />
  if (p === 'collection') return <Collection />
  if (p === 'about') return <About />
  if (p === 'artifact' && byId(arg)) return <ArtifactPage key={arg} a={byId(arg)!} />
  const step = Number(arg)
  if (p === 'tour' && step >= 1 && step <= SHORT_TOUR.length) return <ArtifactPage key={`t${step}`} a={byId(SHORT_TOUR[step - 1])!} tourStep={step} />
  return <NotFound />
}

function App() {
  const langState = useLangState()
  const route = useRoute()
  const favs = useStoredList('mura.favs')
  const viewed = useStoredList('mura.viewed')
  const markViewed = useCallback(viewed.add, [])
  useEffect(() => {
    const a = route[0] === 'artifact' ? byId(route[1]) : undefined
    document.title = a ? `${a.title[langState.lang]} — MURA AI` : 'MURA AI — Өткенді таны. Тарихты сез.'
  }, [route.join('/'), langState.lang])
  return (
    <LangCtx.Provider value={langState}>
      <AppCtx.Provider value={{ favs: favs.list, toggleFav: favs.toggle, clearFavs: favs.clear, viewed: viewed.list, markViewed, clearViewed: viewed.clear }}>
        <Layout route={route}><Suspense fallback={<div className="page" />}><Page route={route} /></Suspense></Layout>
      </AppCtx.Provider>
    </LangCtx.Provider>
  )
}

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
