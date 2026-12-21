// MURA AI — толық функционалдық тест (headless Chrome, CDP; тәуелділіксіз).
// Қолдану: node scripts/e2e.mjs [URL]   (әдепкі: http://localhost:4173/)
// Әр бетті, тілді, іздеуді, таңдаулыны, паспортты, 3D-ні, MURA Guide-ты, картаны, викторинаны, галереяны, мәзірді тексереді.
import { spawn } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const BASE = (process.argv[2] || 'http://localhost:4173/').replace(/#.*$/, '').replace(/\/?$/, '/')
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const PORT = 9600 + Math.floor(Math.random() * 300)
const sleep = ms => new Promise(r => setTimeout(r, ms))
const prof = mkdtempSync(join(tmpdir(), 'mura-e2e-'))
const ch = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${prof}`, '--window-size=1440,900', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required', '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', 'about:blank'], { stdio: 'ignore' })
let tgt; for (let i = 0; i < 60 && !tgt; i++) { await sleep(200); try { tgt = (await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()).find(x => x.type === 'page') } catch {} }
const ws = new WebSocket(tgt.webSocketDebuggerUrl); await new Promise(r => ws.addEventListener('open', r, { once: true }))
let id = 0; const P = new Map(); const errors = []
ws.addEventListener('message', e => {
  const m = JSON.parse(e.data)
  if (m.id) { P.get(m.id)?.(m); P.delete(m.id); return }
  if (m.method === 'Runtime.exceptionThrown') errors.push('JS: ' + (m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text).split('\n')[0])
  if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errors.push('console: ' + m.params.args.map(a => a.value ?? a.description).join(' ').slice(0, 160))
  if (m.method === 'Network.responseReceived' && m.params.response.status >= 400 && !/\.mp3(\?|$)|\/api\/guide$/.test(m.params.response.url)) errors.push(`HTTP ${m.params.response.status} ${m.params.response.url}`)
})
const send = (method, params = {}) => new Promise(r => { const i = ++id; P.set(i, r); ws.send(JSON.stringify({ id: i, method, params })) })
const js = async (expr) => {
  const r = await send('Runtime.evaluate', { expression: `(async () => { ${HELPERS}; ${expr} })()`, awaitPromise: true, returnByValue: true })
  if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description?.split('\n')[0] || 'eval error')
  return r.result?.result?.value
}
const HELPERS = `
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)]
  const wait = ms => new Promise(r => setTimeout(r, ms))
  const until = async (f, ms = 4000) => { const t = Date.now(); while (Date.now() - t < ms) { const v = f(); if (v) return v; await wait(60) } throw new Error('timeout: ' + f.toString().slice(0, 90)) }
  const go = async h => { location.hash = h; await wait(450) }
  const type = (el, v) => { const p = Object.getPrototypeOf(el); Object.getOwnPropertyDescriptor(p, 'value').set.call(el, v); el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true })) }
  const btn = txt => $$('button').find(b => b.textContent.trim().toLowerCase().includes(txt.toLowerCase()))
  const ok = (c, m) => { if (!c) throw new Error(m) }
`
await send('Runtime.enable'); await send('Network.enable'); await send('Page.enable')
// Кіріспе көрініс әдепкіде өткізіледі; оның өз тесті төменде
await send('Page.addScriptToEvaluateOnNewDocument', { source: `if (!location.search.includes('intro')) sessionStorage.setItem('mura.intro', '1'); if (!location.search.includes('tour')) localStorage.setItem('mura.tour', JSON.stringify(['home','museum','gallery','catalog','artifact','map','quiz','collection','tour','about']))` })
const res = []
async function test(name, expr) {
  const before = errors.length
  try { const note = await js(expr); const errs = errors.slice(before); if (errs.length) throw new Error(errs.join(' | ')); res.push([true, name, note ?? '']) }
  catch (e) { res.push([false, name, e.message]) }
}
async function load(hash = '', w = 1440, h = 900) {
  await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: w < 600 })
  await send('Page.navigate', { url: BASE + hash }); await sleep(1800)
}

// ── 1. Барлық маршрут: h1, бұзылған сурет, көлденең асу, JS қатесі ──
const ROUTES = ['', '#/museum', '#/hall/1', '#/hall/2', '#/hall/3', '#/gallery/all', '#/gallery/fav', '#/catalog', '#/map', '#/quiz', '#/collection', '#/about', '#/tour/1', '#/tour/2', '#/tour/3', '#/nope',
  ...Array.from({ length: 12 }, (_, i) => `#/artifact/A${String(i + 1).padStart(2, '0')}`)]
for (const [w, h] of [[1440, 900], [390, 844]]) {
  await load('', w, h); await js(`localStorage.clear()`)
  for (const r of ROUTES) await test(`${w}px ${r || '#/'}`, `
    await go(${JSON.stringify(r || '#/')}); scrollTo(0, document.body.scrollHeight); await wait(500); scrollTo(0, 0); await wait(150)
    const h1 = $('h1')?.textContent.trim(); ok(h1, 'h1 жоқ')
    const broken = $$('img').filter(i => i.complete && i.naturalWidth === 0 && i.loading !== 'lazy').map(i => i.src.split('/').pop()); ok(!broken.length, 'бұзылған сурет: ' + broken)
    const over = document.documentElement.scrollWidth - innerWidth; ok(over <= 1, 'көлденең асу ' + over + 'px')
    return h1.slice(0, 40)`)
}

await load('#/')
// ── 2. Тіл ауыстыру және сақталуы ──
await test('Тіл: kk → ru → en, қайта жүктегенде сақталады', `
  const nav = () => $('.nav a')?.textContent.trim()
  const kk = nav(); $('.lang-btn').click(); await wait(100); $$('.lang-menu button')[1].click(); await wait(300)
  const ru = nav(); $('.lang-btn').click(); await wait(100); $$('.lang-menu button')[2].click(); await wait(300)
  const en = nav(); ok(kk !== ru && ru !== en, 'мәзір мәтіні өзгермеді: ' + [kk, ru, en]); ok(document.documentElement.lang === 'en', 'html lang = ' + document.documentElement.lang)
  return [kk, ru, en].join(' / ')`)
await send('Page.reload'); await sleep(1500)
await test('Тіл: en қайта жүктеуден кейін', `ok(document.documentElement.lang === 'en', 'lang ' + document.documentElement.lang); $('.lang-btn').click(); await wait(100); $$('.lang-menu button')[0].click(); await wait(300); ok(document.documentElement.lang === 'kk', 'kk-ға қайтпады'); return 'ok'`)

// ── 3. Каталог: іздеу, сүзгі, тазалау ──
await test('Каталог: іздеу «Тайқазан», бос нәтиже, тазалау', `
  await go('#/catalog'); const n = () => $$('main a[href^="#/artifact/"]').map(a => a.getAttribute('href')).filter((v, i, s) => s.indexOf(v) === i)
  const all = n().length; ok(all === 12, 'барлығы ' + all)
  type($('input[type=search]'), 'тайқазан'); await wait(300); ok(n().includes('#/artifact/A05'), 'A05 табылмады: ' + n())
  type($('input[type=search]'), 'zzqqxx'); await wait(300); ok(n().length === 0, 'бос болуы керек: ' + n().length)
  btn('${'Тазалау'}')?.click() || $('.link-btn')?.click(); await wait(300); ok(n().length === 12, 'тазаланбады: ' + n().length)
  return all + ' → A05 → 0 → 12'`)
await test('Каталог: зал сүзгісі', `
  const n = () => new Set($$('main a[href^="#/artifact/"]').map(a => a.getAttribute('href'))).size
  const s = $$('.filters select')[0]; type(s, '3'); await wait(300); const k = n(); ok(k > 0 && k < 12, 'зал 3: ' + k)
  type(s, '0'); await wait(300); return 'зал 3 → ' + k`)

// ── 4. Таңдаулы және коллекция ──
await test('Таңдаулы: карточкадан қосу, санауыш, коллекция, тазалау', `
  await go('#/catalog'); $$('.fav')[0].click(); $$('.fav')[1].click(); await wait(200)
  ok($('.count')?.textContent.trim() === '2', 'санауыш: ' + $('.count')?.textContent)
  await go('#/collection'); const k = new Set($$('main a[href^="#/artifact/"]').map(a => a.getAttribute('href'))).size; ok(k >= 2, 'коллекцияда ' + k)
  await go('#/gallery/fav'); await until(() => $('.gcard'))
  await go('#/collection'); $('.link-btn').click(); await wait(150); $('.btn-primary').click(); await wait(250)
  ok(!$('.count'), 'санауыш қалды'); return 'қосылды 2, тазаланды'`)

// ── 5. Жәдігер паспорты: суреттер, үлкейту, сілтеме, гид, 3D ──
await test('Паспорт A05: нобайлар, үлкейту диалогы', `
  await go('#/artifact/A05'); const th = $$('button[aria-pressed]').filter(b => b.closest('.thumbs, .viewer, figure, main'))
  ok(th.length >= 3, 'нобай ' + th.length); th[1].click(); await wait(250); ok(th[1].getAttribute('aria-pressed') === 'true', 'нобай таңдалмады')
  th[0].click(); await wait(200); $$('button[aria-label]').find(b => b.title && b.querySelector('svg') && /zoom|үлкей|увелич/i.test(b.getAttribute('aria-label'))).click(); await wait(250)
  ok($('dialog.zoom')?.open, 'диалог ашылмады'); $('.zoom-close').click(); await wait(200); ok(!$('dialog.zoom').open, 'жабылмады'); return th.length + ' нобай'`)
await test('Паспорт A05: 3D реконструкция жүктеледі', `
  const b = $$('button[aria-pressed]').find(b => /3d/i.test(b.textContent + b.getAttribute('aria-label'))); ok(b, '3D батырмасы жоқ'); b.click()
  await until(() => $('canvas'), 8000); await wait(600); const c = $('canvas'); ok(c.width > 100, 'canvas ' + c.width); return 'canvas ' + c.width + '×' + c.height`)
await test('Паспорт: таңдаулыға қосу/алу, гидке сұрақ', `
  await go('#/artifact/A02'); const fb = $$('main .btn').find(b => b.querySelector('svg') && /таңдау|сақта|♡/i.test(b.textContent)) || $$('main .btn')[0]
  fb.click(); await wait(150); ok($('.count')?.textContent === '1', 'қосылмады'); fb.click(); await wait(150); ok(!$('.count'), 'алынбады')
  btn('${'Гид'}')?.click() || $$('main .btn').at(-1).click(); await until(() => $('.guide-ctx')); ok(/A02/.test($('.guide-ctx').textContent), 'контекст: ' + $('.guide-ctx').textContent)
  return $('.guide-ctx').textContent.trim()`)

// ── 6. MURA Guide ──
await test('MURA Guide: ұсыныс, еркін сұрақ, белгісіз сұрақ, тазалау', `
  const log = () => $('.guide-log').innerText.trim()
  $('.guide-suggest .chip').click(); await until(() => log().length > 20)
  const a1 = log().length; type($('.guide-form input'), 'Тайқазан қай жылы құйылған?'); $('.guide-form button[type=submit]').click(); await wait(300)
  ok(/1399/.test(log()), 'жауапта 1399 жоқ'); type($('.guide-form input'), 'кварк глюон плазмасы'); $('.guide-form button[type=submit]').click(); await wait(300)
  await until(() => !$('.bubble.typing'), 25000); ok(log().length > a1, 'жауап жоқ'); const src = $$('.bubble-tag').at(-1)?.textContent; $('.guide-clear').click(); await wait(150); ok(!$('.guide-clear'), 'тазаланбады')
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); await wait(250); return 'жауап 1399 бар; еркін сұраққа: ' + src`)

// ── 7. Карта мен уақыт ──
await test('Карта: орын таңдау, дәуір, уақыт сызығы, тазалау', `
  await go('#/map'); ok($('.map svg path'), 'шекара жоқ'); const rows = $$('.site-row'); ok(rows.length >= 5, 'орын ' + rows.length)
  rows[2].click(); await wait(200); ok(rows[2].classList.contains('sel'), 'орын таңдалмады')
  const era = $$('.tl-era')[1]; era.click(); await wait(200); ok(era.getAttribute('aria-pressed') === 'true', 'дәуір')
  const it = $('.tl-item'); it?.click(); await wait(150); $$('.link-btn').at(-1)?.click(); await wait(150)
  ok(era.getAttribute('aria-pressed') === 'false', 'тазаланбады'); return rows.length + ' орын, ' + $$('.tl-era').length + ' дәуір'`)

// ── 8. Викторина: толық өту ──
await test('Викторина: деңгей, барлық сұрақ, нәтиже, қате талдау, қайта', `
  await go('#/quiz'); $$('.level')[1].click(); await wait(200); let q = 0
  while ($('.options') && q < 40) { $('.options .option').click(); await wait(120); $('.explain .btn-primary').click(); await wait(180); q++ }
  await until(() => $('.score')); const sc = $('.score').textContent.trim(); btn('${'талда'}')?.click() || $$('.btn-ghost')[0].click(); await wait(200)
  ok($('.review') || $('.quiz-result p:not(.score):not(.kicker)'), 'талдау ашылмады')
  $('.quiz-result .btn-primary').click(); await wait(200); ok($('.options'), 'қайта басталмады'); return q + ' сұрақ, ' + sc`)

// ── 9. Галерея ──
await test('Галерея: келесі/алдыңғы, нүктелер, ашу', `
  await go('#/gallery/all'); await until(() => $('.gcard')); const cur = () => location.hash
  const a = cur(); $$('.icon-btn').find(b => /келесі|next|след/i.test(b.getAttribute('aria-label') || '')).click(); await wait(500); const b = cur(); ok(a !== b, 'ауыспады')
  const reg = $('main [role=region][tabindex]'); reg.focus(); reg.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true })); await wait(500); ok(cur() !== b, 'ArrowRight ауыспады')
  $$('.icon-btn').find(b => /алдыңғы|prev|пред/i.test(b.getAttribute('aria-label') || '')).click(); await wait(500); ok(cur() === b, 'алдыңғы ауыспады')
  const dot = $('button[aria-current="true"]'); if (dot) { dot.parentElement.children[0].click(); await wait(400); ok(cur() === a, 'нүкте ауыстырмады') }
  await go('#/gallery/1/A02'); await wait(300); ok(/A02|Есік/.test(document.body.innerText), 'терең сілтеме A02'); return 'ok'`)

await test('Тірі жәдігер: карточка → сахна, режимдер, Escape', `
  await go('#/gallery/all/A01'); await until(() => $('.gcard[data-slot="c"]')); $('.gcard[data-slot="c"]').click()
  await until(() => $('.live')); ok($('.gallery.g-living'), 'галерея күңгірттенбеді'); await until(() => $('.live-media img')?.complete)
  ok($$('.lp').length >= 2, 'ақпарат нүктесі ' + $$('.lp').length)
  btn('${'Өлшемдер'}').click(); await wait(200); ok($('.live-panel'), 'өлшем панелі жоқ')
  $('.live-nav.next').click(); await wait(300); ok(/A02/.test($('.live-code').textContent), 'сахнада келесіге өтпеді: ' + $('.live-code').textContent)
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); await wait(300); ok(!$('.live'), 'Escape жаппады')
  return 'A01 → A02'`)
await load('#/gallery/all/A05')
await test('Тірі жәдігер: Тайқазан 3D ашылады', `
  await until(() => $('.gcard[data-slot="c"]'), 6000); $('.gcard[data-slot="c"]').click()
  await until(() => $('.live .three canvas'), 8000); ok($('.live-pass')?.getAttribute('href') === '#/artifact/A05', 'паспорт сілтемесі')
  $('.live-close').click(); await wait(300); ok(!$('.live'), 'жабылмады'); return '3D canvas бар'`)
await test('Қол қимылы оқиғалары: келесі, таңдау, жабу', `
  await go('#/gallery/all/A01'); await until(() => $('.gcard')); await wait(300); const fire = type => dispatchEvent(new CustomEvent('mura:hand', { detail: { type } }))
  fire('next'); await wait(500); ok(/A02/.test(location.hash), 'next: ' + location.hash)
  fire('select'); await until(() => $('.live')); fire('next'); await wait(300); ok(/A03/.test($('.live-code').textContent), 'сахнада next')
  fire('close'); await wait(300); ok(!$('.live'), 'close жаппады'); return 'ok'`)
await test('Қолмен басқару: келісім → камера (жалған) → MediaPipe моделі', `
  $('.g-hand').click(); await until(() => $('.hand-ask')); btn('${'Камераны қосу'}').click()
  await until(() => $('.hand-pose')?.textContent.trim() || $('.hand-ask [role=alert]'), 30000)
  ok(!$('.hand-ask [role=alert]'), $('.hand-ask [role=alert]')?.textContent || '')
  const v = $('.hand-cam video'); ok(v.videoWidth > 0, 'бейне жоқ'); const st = $('.hand-pose').textContent
  await wait(1500); ok(v.srcObject?.getVideoTracks()[0]?.readyState === 'live', 'камера өшіп қалды')
  const f1 = +($('.hand-pip').dataset.frames || 0); await wait(1200); const f2 = +($('.hand-pip').dataset.frames || 0)
  ok(f2 > f1 && f2 >= 15, 'тану циклі жүрмейді: ' + f1 + ' → ' + f2)
  $('.hand-off').click(); await wait(200); ok(!$('.hand-pip'), 'өшпеді'); return 'камера live, ' + f2 + ' кадр өңделді, ' + v.videoWidth + '×' + v.videoHeight + ', күй: ' + st`)
await js(`sessionStorage.removeItem('mura.intro')`); await send('Emulation.clearDeviceMetricsOverride'); await send('Page.navigate', { url: BASE + '?intro#/' }); await sleep(1500)
await test('Кіріспе көрініс: есік, өткізу, бір рет', `
  await until(() => $('.intro'), 6000)
  ok(document.documentElement.classList.contains('intro-on'), 'intro-on жоқ'); btn('${'Өткізу'}').click(); await wait(700)
  ok(!$('.intro'), 'өткізілмеді'); ok(!document.documentElement.classList.contains('intro-on'), 'класс қалды'); return 'ok'`)
await send('Page.reload'); await sleep(1500)
await test('Кіріспе көрініс: сессияда бір рет', `await wait(300); ok(!$('.intro'), 'қайта көрсетілді'); return 'ok'`)

// ── 10. Басты бет, залдар, мәзір ──
await test('Басты бет: скролл-сахна тараулары, зал панельдері', `
  await go('#/'); const nav = $$('.story-nav button'); ok(nav.length === 3, 'тарау ' + nav.length)
  nav[2].click(); await until(() => $('.story-stage, .story')?.closest('[data-ch]')?.dataset.ch === '2' || $('[data-ch="2"]'), 4000)
  const p = $$('a[href^="#/gallery/"]').filter(a => a.closest('.panels')); ok(p.length === 3, 'панель ' + p.length); return 'тарау 3, панель 3'`)
await test('Залдар беті: 3 тарау, «Залға кіру»', `
  await go('#/museum'); const l = $$('main a[href^="#/gallery/"], main a[href^="#/hall/"]'); ok(l.length >= 3, 'сілтеме ' + l.length); return l.length + ' сілтеме'`)
await test('Мәзір: ашу, Escape, сілтеме', `
  $$('.tool[aria-controls=drawer]')[0].click(); await wait(400); ok($('.tool[aria-controls=drawer]').getAttribute('aria-expanded') === 'true', 'ашылмады')
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); await wait(400)
  ok($('.tool[aria-controls=drawer]').getAttribute('aria-expanded') === 'false', 'Escape жаппады'); return 'ok'`)
await test('Аудиогид: ойнатқыш бар, мәтін ашылады', `
  await go('#/artifact/A05'); await until(() => $('.player .seek'), 6000); const au = $('.player audio')
  ok(au && au.duration > 5, 'дауыс файлы жүктелмеді'); ok($('.play'), 'ойнату батырмасы жоқ')
  $('.text-toggle').click(); await wait(150); ok($('.transcript'), 'мәтін ашылмады'); return 'A05-kk ' + au.duration.toFixed(1) + ' с, мәтін бар'`)

// ── 11. Бет нұсқаулығы ──
await js(`localStorage.removeItem('mura.tour')`); await send('Page.navigate', { url: BASE + '?tour#/catalog' }); await sleep(2600)
await test('Нұсқаулық: алғаш кіргенде ашылады, қадам ауысады, Escape жабады', `
  await until(() => $('.tour-card'), 4000); ok($('.tour-spot:not(.center)'), 'жарық нысанда емес')
  const c1 = $('.tour-count').textContent; $('.tour-btns .btn-primary').click(); await wait(500)
  ok($('.tour-count').textContent !== c1, 'қадам ауыспады')
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); await wait(300)
  ok(!$('.tour'), 'жабылмады'); ok(JSON.parse(localStorage.getItem('mura.tour')).includes('catalog'), 'есте сақталмады')
  $('[data-tour-help]').click(); await wait(400); ok($('.tour-card'), '«?» ашпады')
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); await wait(300); return c1.trim() + ' → келесі, қайта ашу ok'`)

ws.close(); ch.kill(); await sleep(300); rmSync(prof, { recursive: true, force: true })
const bad = res.filter(r => !r[0])
for (const [ok, n, note] of res) console.log(`${ok ? '✓' : '✗'} ${n}${note ? ' — ' + note : ''}`)
console.log(`\n${res.length - bad.length}/${res.length} өтті · ${BASE}`)
process.exit(bad.length ? 1 : 0)
