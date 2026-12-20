// Ролик кадрларын нақты сайттан түсіру (1920×1080). Талап: `npm run dev` іске қосулы, жергілікті Chrome.
// Қолдану: node scripts/capture-frames.mjs [http://localhost:5173/]
import { spawn } from 'node:child_process'
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

const BASE = process.argv[2] ?? 'http://localhost:5173/'
const OUT = resolve('media/video/frames')
const CARDS = 'file://' + resolve('media/video/cards.html')
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const PORT = 9333
const sleep = ms => new Promise(r => setTimeout(r, ms))

const prof = mkdtempSync(join(tmpdir(), 'mura-cdp-'))
const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${prof}`, '--hide-scrollbars',
  '--window-size=1920,1080', '--enable-unsafe-swiftshader', '--allow-file-access-from-files', '--autoplay-policy=no-user-gesture-required', 'about:blank'], { stdio: 'ignore' })

let tgt
for (let i = 0; i < 50 && !tgt; i++) { await sleep(200); try { tgt = (await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()).find(t => t.type === 'page') } catch {} }
const ws = new WebSocket(tgt.webSocketDebuggerUrl)
await new Promise(r => ws.addEventListener('open', r, { once: true }))
let id = 0; const pending = new Map()
ws.addEventListener('message', e => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id) } })
const send = (method, params = {}) => new Promise(r => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })) })
const js = async expr => (await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true })).result?.result?.value
const click = async (x, y) => { for (const type of ['mousePressed', 'mouseReleased']) await send('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 }) }
const clickSel = async sel => { const r = await js(`(() => { const e = ${sel}; if (!e) return null; e.scrollIntoView({ block: 'center' }); const b = e.getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2] })()`); if (!r) throw new Error('табылмады: ' + sel); await sleep(400); await click(...r) }
const go = async (url, wait = 2500) => { await send('Page.navigate', { url: 'about:blank' }); await sleep(150); await send('Page.navigate', { url }); await sleep(wait) }
const q = s => `document.querySelector(${JSON.stringify(s)})`
const byText = (sel, txt) => `[...document.querySelectorAll(${JSON.stringify(sel)})].find(e => (e.getAttribute('aria-label') || e.textContent).includes(${JSON.stringify(txt)}))`

await send('Page.enable')
await send('Emulation.setDeviceMetricsOverride', { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false })
await go(BASE); await js(`localStorage.setItem('mura.lang', 'kk')`)

const A05 = BASE + '#/artifact/A05'
const shots = [
  ['01-hero', async () => go(BASE, 3500)],
  ['02-rim', async () => { await go(A05); await clickSel(`${q('.viewer-tools .icon-btn')}`); await sleep(600)
    const r = await js(`(() => { const b = document.querySelector('dialog.zoom img').getBoundingClientRect(); return [b.x + b.width * .5, b.y + b.height * .3] })()`); await click(...r); await sleep(900) }],
  ['03-map', async () => go(BASE + '#/map', 3000)],
  ['04-logo', async () => go(CARDS, 1500)],
  ['05-halls', async () => go(BASE + '#/museum', 3000)],
  ['06-gallery', async () => go(BASE + '#/gallery', 3000)],
  ['07-3d', async () => { await go(A05); await clickSel(byText('.thumbs button', '3D')); await sleep(6000)
    await js(`${q('.viewer')}.scrollIntoView({ block: 'center' })`); await sleep(300)
    const hs = await js(`(() => { const e = [...document.querySelectorAll('.viewer-stage button')].filter(b => b.offsetParent && /^\\d$/.test(b.textContent.trim()))[2]; if (!e) return null; const b = e.getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2] })()`)
    if (hs) { await click(...hs); await sleep(700) } }],
  ['08-audio', async () => { await go(A05); await clickSel(q('.text-toggle')); await sleep(500) }],
  ['09-karnak', async () => go(BASE + '#/map?a=A05', 3000)],
  ['10-guide', async () => { await go(A05); await clickSel(byText('button.tool', 'MURA Guide')); await sleep(600)
    await js(`(() => { const i = document.getElementById('guide-q'); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(i, 'Тайқазанның салмағы қанша?'); i.dispatchEvent(new Event('input', { bubbles: true })) })()`)
    await sleep(200); await clickSel(q('.guide-form button[type=submit]')); await sleep(1200) }],
  ['11-quiz', async () => { await go(BASE + '#/quiz'); await clickSel(q('.level')); await sleep(800); await clickSel(q('.options button')); await sleep(900) }],
  ['12-end', async () => go(CARDS + '#end', 1500)],
]
const only = process.env.ONLY
for (const [name, fn] of shots) {
  if (only && !name.startsWith(only)) continue
  try { await fn(); const { result } = await send('Page.captureScreenshot', { format: 'png' }); writeFileSync(join(OUT, name + '.png'), Buffer.from(result.data, 'base64')); console.log('✓', name) }
  catch (e) { console.log('✗', name, e.message) }
}
ws.close(); chrome.kill(); await sleep(300); rmSync(prof, { recursive: true, force: true })
