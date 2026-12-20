import { useEffect, useState } from 'react'
import { flushSync } from 'react-dom'

/** localStorage-та сақталатын тізім (таңдаулы, қаралғандар). Серверге ештеңе жіберілмейді. */
export function useStoredList(key: string) {
  const [list, setList] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem(key) ?? '[]') } catch { return [] }
  })
  useEffect(() => { localStorage.setItem(key, JSON.stringify(list)) }, [key, list])
  const toggle = (id: string) => setList(l => (l.includes(id) ? l.filter(x => x !== id) : [...l, id]))
  const add = (id: string) => setList(l => (l.includes(id) ? l : [...l, id]))
  const clear = () => setList([])
  return { list, toggle, add, clear }
}

const routeOf = () => location.hash.replace(/^#\/?/, '').split('?')[0].split('/').filter(Boolean)

/** Hash-маршрут: #/artifact/A05 → ['artifact', 'A05'].
 *  Сілтеме басылса — бет басына; «Артқа» басылса — сол беттің скролл орны қалпына келеді. */
export function useRoute(): string[] {
  const [route, setRoute] = useState(routeOf)
  useEffect(() => {
    const pos: Record<string, number> = JSON.parse(sessionStorage.getItem('mura.scroll') ?? '{}')
    let fresh = false, last = location.hash, prev = routeOf()
    const onClick = (e: MouseEvent) => { if ((e.target as Element).closest?.('a[href^="#/"]')) fresh = true }
    const onHash = () => {
      pos[last] = scrollY
      sessionStorage.setItem('mura.scroll', JSON.stringify(pos))
      last = location.hash
      const next = routeOf()
      const y = fresh ? 0 : pos[location.hash] ?? 0
      fresh = false
      const apply = () => setRoute(r => (r.join('/') === next.join('/') ? r : next))
      // Бет ауысуы: браузердің View Transitions API-і (бар болса). Галерея ішінде және қозғалысты азайтқанда — бірден.
      const doc = document as Document & { startViewTransition?: (cb: () => void) => { skipTransition(): void; ready: Promise<void>; finished: Promise<void> } }
      const sameView = next[0] === 'gallery' && prev[0] === 'gallery'
      prev = next
      if (doc.startViewTransition && !sameView && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        // Кадр салынбаса (фондағы қойынды) callback кешігуі мүмкін — 250 мс кейін бетті бірден ауыстырамыз
        let done = false
        const run = () => { if (done) return; done = true; flushSync(apply); scrollTo(0, y) }
        const vt = doc.startViewTransition(run)
        vt.ready.catch(() => {}); vt.finished.catch(() => {}) // өткізіп жіберілген ауысу — қате емес
        setTimeout(() => { if (!done) { vt.skipTransition(); run() } }, 250)
      } else {
        apply()
        requestAnimationFrame(() => requestAnimationFrame(() => scrollTo(0, y)))
      }
    }
    addEventListener('click', onClick, true)
    addEventListener('hashchange', onHash)
    return () => { removeEventListener('click', onClick, true); removeEventListener('hashchange', onHash) }
  }, [])
  return route
}
