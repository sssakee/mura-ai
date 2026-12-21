// Бетке арналған нұсқаулық: жарық дағы батырмадан батырмаға ауысып, әрқайсысының не істейтінін түсіндіреді.
// Әр бетте алғаш кіргенде бір рет (localStorage), «?» батырмасымен қайта ашылады. Тек интерфейс туралы – тарихи дерек жоқ.
// Көрінбейтін (телефонда жасырылған, бос) элементтің қадамы өздігінен өткізіледі.
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useT } from './i18n'
import { Icon } from './components'

type L3 = [string, string, string]
type Step = { sel?: string; title: L3; text: L3 }
const IDX = { kk: 0, ru: 1, en: 2 } as const
const KEY = 'mura.tour'

const header: Step[] = [
  { sel: '.site-header .nav', title: ['Негізгі бөлімдер', 'Основные разделы', 'Main sections'], text: ['Залдар, барлық жәдігерлер, карта және викторина – осы жерден ауысасыз.', 'Залы, все экспонаты, карта и викторина – переход отсюда.', 'Halls, all artifacts, the map and the quiz – switch here.'] },
  { sel: '.lang-btn', title: ['Тіл', 'Язык', 'Language'], text: ['Сайт тілін ауыстырады: қазақша, орысша, ағылшынша.', 'Меняет язык сайта: казахский, русский, английский.', 'Switches the site language: Kazakh, Russian, English.'] },
  { sel: '.tool[aria-label="MURA Guide"]', title: ['MURA Guide', 'MURA Guide', 'MURA Guide'], text: ['Жәдігерлер туралы сұрақ қойыңыз – гид дереккөзі бар жауап береді.', 'Задайте вопрос об экспонатах – гид ответит со ссылкой на источник.', 'Ask about the artifacts – the guide answers with a source.'] },
  { sel: '.tool[href="#/collection"]', title: ['Сақталғандар', 'Сохранённое', 'Saved'], text: ['♡ белгісімен сақтаған жәдігерлер мен прогресіңіз осында.', 'Здесь экспонаты, отмеченные ♡, и ваш прогресс.', 'Artifacts you marked with ♡ and your progress live here.'] },
  { sel: '.tool[aria-controls="drawer"]', title: ['Мәзір', 'Меню', 'Menu'], text: ['Барлық беттің толық тізімі: каталог, экскурсия, жоба туралы.', 'Полный список страниц: каталог, экскурсия, о проекте.', 'Every page: catalog, tour, about the project.'] },
  { sel: '[data-tour-help]', title: ['Нұсқаулық', 'Подсказки', 'Help'], text: ['Осы түсіндірмені кез келген бетте қайта көру үшін басыңыз.', 'Нажмите, чтобы снова увидеть подсказки на любой странице.', 'Press to replay these tips on any page.'] },
]

const PAGES: Record<string, Step[]> = {
  home: [
    { title: ['MURA AI-ға қош келдіңіз', 'Добро пожаловать в MURA AI', 'Welcome to MURA AI'], text: ['Қысқа нұсқаулық: әр батырма не істейтінін көрсетеміз. «Келесі» басыңыз немесе → пернесін.', 'Короткая подсказка: покажем, что делает каждая кнопка. Нажмите «Далее» или →.', 'A short guide to what each button does. Press “Next” or →.'] },
    ...header.slice(0, 5),
    { sel: '.c0 .hero-actions .btn-primary', title: ['Музейге кіру', 'Войти в музей', 'Enter the museum'], text: ['Үш залға апарады: әр зал – бір дәуір.', 'Ведёт в три зала: каждый зал – одна эпоха.', 'Leads to three halls, one era each.'] },
    { sel: '.c0 .hero-actions .btn-text', title: ['Қысқа экскурсия', 'Короткая экскурсия', 'Short tour'], text: ['Үш негізгі жәдігерді ретімен көрсететін дайын маршрут.', 'Готовый маршрут по трём главным экспонатам.', 'A ready route through three key artifacts.'] },
    { sel: '.home-story .story-nav', title: ['Тараулар', 'Главы', 'Chapters'], text: ['Бетті төмен айналдырыңыз немесе осы сызықтарды басып, тарауларға өтіңіз.', 'Прокрутите вниз или нажмите на эти линии, чтобы перейти к главам.', 'Scroll down or tap these lines to jump between chapters.'] },
    header[5],
  ],
  museum: [
    { sel: '.halls-story .story-nav', title: ['Үш зал', 'Три зала', 'Three halls'], text: ['Төмен айналдырсаңыз, залдар бірінен соң бірі ашылады. Сызықтарды басып та ауысуға болады.', 'При прокрутке залы открываются по очереди. Можно нажимать на линии.', 'Scroll and the halls open one by one, or tap the lines.'] },
    { sel: '.halls-story .ch .btn-primary', title: ['Залға кіру', 'Войти в зал', 'Enter the hall'], text: ['Осы залдың жәдігерлерін 3D-галереяда ашады.', 'Открывает экспонаты зала в 3D-галерее.', 'Opens this hall’s artifacts in the 3D gallery.'] },
    { sel: '.halls-story .ch-items', title: ['Жәдігерлер', 'Экспонаты', 'Artifacts'], text: ['Кез келгенін басып, бірден оның бетіне өтіңіз.', 'Нажмите любой, чтобы сразу открыть его страницу.', 'Tap any to open its page directly.'] },
    header[5],
  ],
  gallery: [
    { sel: '.g-stage', title: ['3D-галерея', '3D-галерея', '3D gallery'], text: ['Карточкаларды саусақпен сырғытыңыз, ← → пернелерін басыңыз немесе бүйірдегі карточканы басыңыз.', 'Листайте карточки пальцем, клавишами ← → или нажмите боковую карточку.', 'Swipe the cards, use ← → keys, or tap a side card.'] },
    { sel: '.gcard[data-slot="c"] .gcard-open', title: ['Жәдігерді ашу', 'Открыть экспонат', 'Open the artifact'], text: ['Толық паспорт: суреттер, тарих, аудиогид. Ортадағы карточканы басса – «Тірі жәдігер» сахнасы ашылады.', 'Полный паспорт: фото, история, аудиогид. Нажатие на центральную карточку открывает сцену «Живой экспонат».', 'The full passport: photos, history, audio. Tapping the centre card opens the “Living artifact” stage.'] },
    { sel: '.g-pill', title: ['Басқару', 'Управление', 'Controls'], text: ['Алдыңғы / келесі жәдігер және ♡ – сақтау.', 'Предыдущий / следующий экспонат и ♡ – сохранить.', 'Previous / next artifact and ♡ to save.'] },
    { sel: '.g-scopes', title: ['Залдар бойынша', 'По залам', 'By hall'], text: ['I, II, III – бір залдың жәдігерлері ғана; ☰ – кесте түрінде көру.', 'I, II, III – только один зал; ☰ – вид списком.', 'I, II, III – one hall only; ☰ – list view.'] },
    { sel: '.g-hand', title: ['Қолмен басқару', 'Управление рукой', 'Hand control'], text: ['Камера арқылы қол қимылымен ауыстыру. Камера тек рұқсатыңызбен қосылады, бейне құрылғыдан шықпайды.', 'Переключение жестами через камеру. Камера включается только с вашего разрешения, видео не покидает устройство.', 'Switch with hand gestures via the camera. It turns on only with your consent; video never leaves the device.'] },
    header[5],
  ],
  catalog: [
    { sel: '.filters .search', title: ['Іздеу', 'Поиск', 'Search'], text: ['Атауын, дәуірін, орнын не материалын жазыңыз.', 'Введите название, эпоху, место или материал.', 'Type a name, era, place or material.'] },
    { sel: '.filters', title: ['Сүзгілер', 'Фильтры', 'Filters'], text: ['Зал, дәуір, материал бойынша тарылтып, ретін өзгертіңіз.', 'Сужайте по залу, эпохе, материалу и меняйте порядок.', 'Narrow by hall, era, material and change the order.'] },
    { sel: '.grid > :first-child', title: ['Жәдігер карточкасы', 'Карточка экспоната', 'Artifact card'], text: ['Басыңыз – толық бет ашылады. ♡ – сақтау.', 'Нажмите – откроется полная страница. ♡ – сохранить.', 'Tap to open the full page. ♡ saves it.'] },
    header[5],
  ],
  artifact: [
    { sel: '.viewer-stage', title: ['Суреттер', 'Изображения', 'Images'], text: ['Жәдігердің суреті. Тінтуірмен қозғасаңыз, сәл бұрылады.', 'Изображение экспоната. Слегка поворачивается за курсором.', 'The artifact image; it tilts slightly with the pointer.'] },
    { sel: '.thumbs', title: ['Ракурстар және 3D', 'Ракурсы и 3D', 'Views and 3D'], text: ['Басқа суретке немесе 3D-реконструкцияға ауысыңыз.', 'Переключитесь на другое фото или 3D-реконструкцию.', 'Switch to another photo or the 3D reconstruction.'] },
    { sel: '.viewer-tools', title: ['Үлкейту', 'Увеличение', 'Zoom'], text: ['Суретті үлкейтіп немесе толық экранда қараңыз.', 'Увеличьте фото или откройте на весь экран.', 'Zoom in or view full screen.'] },
    { sel: '.passport-code .badge', title: ['Тексеру күйі', 'Статус проверки', 'Verification'], text: ['Деректің қаншалықты расталғанын көрсетеді: расталды, ішінара, тексерілуде.', 'Показывает, насколько подтверждены данные: подтверждено, частично, на проверке.', 'Shows how well the data is confirmed: verified, partial, pending.'] },
    { sel: '.player', title: ['Аудиогид', 'Аудиогид', 'Audio guide'], text: ['Жәдігер туралы әңгімені тыңдаңыз; мәтінін де ашуға болады.', 'Послушайте рассказ об экспонате; текст тоже можно открыть.', 'Listen to the story; the transcript can be opened too.'] },
    { sel: '.passport .actions', title: ['Әрекеттер', 'Действия', 'Actions'], text: ['Сақтау, сілтемені көшіру және гидке осы жәдігер туралы сұрақ қою.', 'Сохранить, скопировать ссылку и спросить гида об этом экспонате.', 'Save, copy the link and ask the guide about this artifact.'] },
    header[5],
  ],
  map: [
    { sel: '.map', title: ['Карта', 'Карта', 'Map'], text: ['Нүктені басыңыз – сол жерге байланысты жәдігерлер оң жақта шығады.', 'Нажмите на точку – справа появятся связанные экспонаты.', 'Tap a point to see its artifacts on the side.'] },
    { sel: '.map-side', title: ['Таңдалған орын', 'Выбранное место', 'Selected place'], text: ['Табылған, жасалған не сақталған жәдігерлер және Wikidata сілтемесі.', 'Найденные, созданные или хранящиеся экспонаты и ссылка Wikidata.', 'Artifacts found, made or kept here, plus a Wikidata link.'] },
    { sel: '.tl', title: ['Уақыт сызығы', 'Линия времени', 'Timeline'], text: ['Жәдігерлер дәуір бойынша ретімен. Біреуін басып, бетін ашыңыз.', 'Экспонаты по эпохам. Нажмите, чтобы открыть страницу.', 'Artifacts by era. Tap one to open it.'] },
    header[5],
  ],
  quiz: [
    { sel: '.levels', title: ['Деңгей таңдаңыз', 'Выберите уровень', 'Pick a level'], text: ['Әр деңгейде 10 сұрақ. Әр жауаптың астында дереккөзі көрсетіледі.', 'В каждом уровне 10 вопросов. Под каждым ответом указан источник.', '10 questions per level, each answer with its source.'] },
    header[5],
  ],
  collection: [
    { sel: '.progress-grid', title: ['Прогресс', 'Прогресс', 'Progress'], text: ['Қанша жәдігер көргеніңіз және экскурсия барысы – тек осы құрылғыда сақталады.', 'Сколько экспонатов вы видели и ход экскурсии – хранится только на этом устройстве.', 'How many artifacts you’ve seen and tour progress – stored on this device only.'] },
    header[5],
  ],
  tour: [
    { sel: '.tourbar', title: ['Экскурсия', 'Экскурсия', 'Tour'], text: ['Маршрут бойынша келесі жәдігерге осы жерден өтесіз.', 'Отсюда переход к следующему экспонату маршрута.', 'Move to the next artifact of the route here.'] },
    { sel: '.player', title: ['Аудиогид', 'Аудиогид', 'Audio guide'], text: ['Әр аялдамада жәдігер туралы әңгімені тыңдаңыз.', 'На каждой остановке слушайте рассказ об экспонате.', 'Listen to the story at each stop.'] },
    header[5],
  ],
  about: [
    { title: ['Жоба туралы', 'О проекте', 'About'], text: ['Мақсат, ЖИ этикасы, дереккөздер мен лицензиялар осы бетте. Нұсқаулықты қайта көру үшін жоғарыдағы «?» батырмасын басыңыз.', 'Цели, этика ИИ, источники и лицензии – на этой странице. Чтобы снова увидеть подсказки, нажмите «?» вверху.', 'Goals, AI ethics, sources and licences are here. Press “?” at the top to replay the tips.'] },
  ],
}
const pageKey = (p: string) => p === '' ? 'home' : p === 'hall' ? 'gallery' : p

const seen = (): string[] => { try { return JSON.parse(localStorage.getItem(KEY) ?? '[]') } catch { return [] } }
const markSeen = (k: string) => { try { localStorage.setItem(KEY, JSON.stringify([...new Set([...seen(), k])])) } catch { /* жеке режим */ } }
export const openTour = () => dispatchEvent(new Event('mura:tour'))

// strict: мөлдір (opacity 0) емес – залдардағы белсенді тарауды табу үшін; әйтпесе айналдырғанда пайда болатын элемент те жарайды
const visible = (el: Element, strict: boolean) => {
  const r = el.getBoundingClientRect()
  if (r.width < 2 || r.height < 2) return false
  const cv = (el as HTMLElement).checkVisibility
  return cv ? cv.call(el, { opacityProperty: strict, visibilityProperty: true }) : getComputedStyle(el).visibility !== 'hidden'
}
const find = (sel?: string): HTMLElement | null => {
  if (!sel) return null
  const els = [...document.querySelectorAll<HTMLElement>(sel)]
  return els.find(e => visible(e, true)) ?? els.find(e => visible(e, false)) ?? null
}

export function Tour({ page }: { page: string }) {
  const { lang } = useT()
  const key = pageKey(page)
  const all = PAGES[key]
  const [steps, setSteps] = useState<Step[] | null>(null)
  const [i, setI] = useState(0)
  const [box, setBox] = useState<DOMRect | null>(null)
  const spot = useRef<HTMLDivElement>(null)
  const next = useRef<HTMLButtonElement>(null)
  const back = useRef(-1 as 1 | -1)

  // Бұл құрылғыда көрінбейтін қадамдар басында алынады – санауыш нақты болады
  const start = useCallback(() => { if (all) { back.current = 1; setI(0); setSteps(all.filter(s => !s.sel || find(s.sel))) } }, [all])
  const close = useCallback(() => { markSeen(key); setSteps(null); setBox(null) }, [key])

  // Алғаш кіргенде: кіріспе көрініс біткен соң, бет орныққанда
  useEffect(() => {
    setSteps(null)
    if (!all || seen().includes(key)) return
    let tm = 0
    const wait = () => { tm = window.setTimeout(() => document.querySelector('.intro, .hand-ask, .live') ? wait() : start(), 1100) }
    wait()
    return () => clearTimeout(tm)
  }, [key, all, start])
  useEffect(() => { addEventListener('mura:tour', start); return () => removeEventListener('mura:tour', start) }, [start])

  const step = steps?.[i]
  // Көрінбейтін нысана – қадам өткізіледі (бағытты сақтап)
  useLayoutEffect(() => {
    if (!steps || !step) return
    if (step.sel && !find(step.sel)) {
      const j = i + back.current
      if (j >= 0 && j < steps.length) setI(j); else if (j >= steps.length) close(); else { back.current = 1; setI(i + 1) }
    }
  }, [steps, step, i, close])

  // Нысанды экранға әкеліп, орнын әр кадрда бақылау (айналдыру, анимация)
  useEffect(() => {
    if (!step) return
    const el = find(step.sel)
    if (!el) { setBox(null); next.current?.focus({ preventScroll: true }); return }
    const r0 = el.getBoundingClientRect()
    if (r0.top < 70 || r0.bottom > innerHeight - 40) el.scrollIntoView({ block: 'center', behavior: 'smooth' })
    let raf = 0, last = ''
    const loop = () => {
      raf = requestAnimationFrame(loop)
      const r = el.getBoundingClientRect(), s = `${r.x|0},${r.y|0},${r.width|0},${r.height|0}`
      if (s !== last) { last = s; setBox(r) }
    }
    loop()
    next.current?.focus({ preventScroll: true })
    return () => cancelAnimationFrame(raf)
  }, [step])

  useEffect(() => {
    if (!steps) return
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.preventDefault(); close() }
      else if (e.key === 'ArrowRight') { e.preventDefault(); go(1) }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1) }
    }
    addEventListener('keydown', k, true); return () => removeEventListener('keydown', k, true)
  })

  if (!steps || !step) return null
  const L = IDX[lang]
  const n = steps.length
  const go = (d: 1 | -1) => { back.current = d; const j = i + d; if (j >= n) close(); else if (j >= 0) setI(j) }
  const ui = {
    next: ['Келесі', 'Далее', 'Next'][L], prev: ['Артқа', 'Назад', 'Back'][L], done: ['Түсінікті', 'Понятно', 'Got it'][L], skip: ['Өткізу', 'Пропустить', 'Skip'][L],
  }

  // Карточка орны: нысанның астында, сыймаса үстінде; телефонда – төменгі не жоғарғы жиекте
  const pad = 8, mobile = innerWidth < 640
  const b = box && step.sel ? { x: box.x - pad, y: box.y - pad, w: box.width + pad * 2, h: box.height + pad * 2 } : null
  let cardStyle: React.CSSProperties
  if (!b) cardStyle = { left: '50%', top: '50%', transform: 'translate(-50%, -50%)' }
  else if (mobile) cardStyle = b.y + b.h / 2 > innerHeight * .55 ? { left: 12, right: 12, top: 'calc(var(--hh, 62px) + 8px)' } : { left: 12, right: 12, bottom: 12 }
  else {
    // Астында → үстінде → оң/сол жағында → экранның төменгі ортасында (нысан тым биік болса)
    const w = 360, H = 240, cx = Math.min(Math.max(12, b.x + b.w / 2 - w / 2), innerWidth - w - 12)
    const top = Math.min(Math.max(12, b.y), innerHeight - H - 12)
    if (b.y + b.h + 14 + H < innerHeight) cardStyle = { left: cx, top: b.y + b.h + 14, width: w }
    else if (b.y - 14 - H > 0) cardStyle = { left: cx, bottom: innerHeight - b.y + 14, width: w }
    else if (innerWidth - b.x - b.w - 14 > w + 12) cardStyle = { left: b.x + b.w + 14, top, width: w }
    else if (b.x - 14 > w + 12) cardStyle = { left: b.x - 14 - w, top, width: w }
    else cardStyle = { left: cx, bottom: 16, width: w }
  }

  return (
    <div className="tour" role="presentation" onClick={e => { if (e.target === e.currentTarget) go(1) }}>
      <div ref={spot} className={`tour-spot ${b ? '' : 'center'}`} aria-hidden="true"
        style={b ? { transform: `translate(${b.x}px, ${b.y}px)`, width: b.w, height: b.h } : undefined}>
        {b && <i className="tour-tap" />}
      </div>
      <div key={i} className="tour-card" style={cardStyle} role="dialog" aria-modal="true" aria-labelledby="tour-h" aria-describedby="tour-p">
        <p className="tour-count" aria-hidden="true">{String(i + 1).padStart(2, '0')} <span>/ {String(n).padStart(2, '0')}</span></p>
        <h2 id="tour-h">{step.title[L]}</h2>
        <p id="tour-p">{step.text[L]}</p>
        <div className="tour-dots" aria-hidden="true">{steps.map((_, j) => <i key={j} className={j === i ? 'on' : j < i ? 'past' : ''} />)}</div>
        <div className="tour-btns">
          <button className="tour-skip" onClick={close}>{ui.skip}</button>
          {i > 0 && <button className="btn btn-ghost sm" onClick={() => go(-1)}><Icon name="arrowL" size={16} />{ui.prev}</button>}
          <button ref={next} className="btn btn-primary sm" onClick={() => go(1)}>{i === n - 1 ? ui.done : ui.next}{i < n - 1 && <Icon name="arrowR" size={16} />}</button>
        </div>
      </div>
    </div>
  )
}
