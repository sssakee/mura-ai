import { StrictMode, useCallback, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import './fonts.css'
import './styles.css'
import { byId } from './data/museum'
import { LangCtx, useLangState } from './i18n'
import { useRoute, useStoredList } from './store'
import { AppCtx, Layout } from './components'
import { Home } from './home'
import { Gallery, type Scope } from './gallery'
import { About, ArtifactPage, Catalog, Collection, HallsPage, MapPage, NotFound, Quiz, SHORT_TOUR } from './pages'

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
        <Layout route={route}><Page route={route} /></Layout>
      </AppCtx.Provider>
    </LangCtx.Provider>
  )
}

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
