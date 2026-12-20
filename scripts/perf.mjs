// MURA AI — айналдыру жүктемесін өлшеу (headless Chrome, CDP tracing; тәуелділіксіз).
// Қолдану: node scripts/perf.mjs [URL]   (әдепкі: http://localhost:4173/)
// Әр бетті CPU 4× баяулатып, бірқалыпты айналдырады да, Chrome trace-тен нақты жұмыс уақытын жинайды:
// стиль+layout (негізгі ағын), paint (жазу), raster (пикселге айналдыру), JS. Сан аз болған сайын – тегіс.
// IDLE=1 – айналдырусыз 4 с бос тұрғандағы жұмыс (шексіз анимациялардың құны).
import { spawn } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const BASE = (process.argv[2] || 'http://localhost:4173/').replace(/#.*$/, '').replace(/\/?$/, '/')
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const PORT = 9300 + Math.floor(Math.random() * 300)
const sleep = ms => new Promise(r => setTimeout(r, ms))
const prof = mkdtempSync(join(tmpdir(), 'mura-perf-'))
const ch = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${prof}`, '--window-size=1440,900', 'about:blank'], { stdio: 'ignore' })
let tgt; for (let i = 0; i < 60 && !tgt; i++) { await sleep(200); try { tgt = (await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()).find(x => x.type === 'page') } catch {} }
const ws = new WebSocket(tgt.webSocketDebuggerUrl); await new Promise(r => ws.addEventListener('open', r, { once: true }))
let id = 0; const P = new Map(); let trace = [], traceDone = null
ws.addEventListener('message', e => {
  const m = JSON.parse(e.data)
  if (m.id) { P.get(m.id)?.(m); P.delete(m.id) }
  else if (m.method === 'Tracing.dataCollected') trace.push(...m.params.value)
  else if (m.method === 'Tracing.tracingComplete') traceDone?.()
})
const send = (method, params = {}) => new Promise(r => { const i = ++id; P.set(i, r); ws.send(JSON.stringify({ id: i, method, params })) })
const js = async expr => (await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true })).result?.result?.value

const GROUPS = { style: ['UpdateLayoutTree', 'Layout', 'PrePaint', 'Layerize'], paint: ['Paint', 'PaintImage'], raster: ['RasterTask'], js: ['FunctionCall', 'EvaluateScript', 'TimerFire', 'FireAnimationFrame'] }
await send('Page.enable'); await send('Runtime.enable')
await send('Page.addScriptToEvaluateOnNewDocument', { source: `sessionStorage.setItem('mura.intro', '1')` })
const ROUTES = (process.env.ROUTES || '#/,#/museum,#/gallery/all,#/artifact/A05,#/catalog,#/about').split(',')
const SCROLL_MS = 4000
const total = { style: 0, paint: 0, raster: 0, js: 0 }
for (const [w, h] of [[1440, 900], [390, 844]]) {
  await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: w < 600 ? 2 : 1, mobile: w < 600 })
  for (const r of ROUTES) {
    await send('Emulation.setCPUThrottlingRate', { rate: 1 })
    await send('Page.navigate', { url: BASE + r }); await sleep(2500)
    await send('Emulation.setCPUThrottlingRate', { rate: 4 })
    trace = []
    await send('Tracing.start', { traceConfig: { includedCategories: ['devtools.timeline', 'disabled-by-default-devtools.timeline', 'cc'] } })
    // Галереяда айналдыру жоқ – оның орнына 4 рет келесі жәдігерге өтеміз
    const h0 = await js(`(async () => {
      const max = document.documentElement.scrollHeight - innerHeight, t0 = performance.now()
      if (${!!process.env.IDLE}) { await new Promise(r => setTimeout(r, ${SCROLL_MS})); return -1 }
      if (max < 50) { for (let i = 0; i < 4; i++) { document.querySelector('[aria-label*="елесі"], [aria-label*="ext"]')?.click(); await new Promise(r => setTimeout(r, ${SCROLL_MS / 4})) } return 0 }
      await new Promise(res => { const f = now => { const k = Math.min(1, (now - t0) / ${SCROLL_MS}); scrollTo(0, max * k); k < 1 ? requestAnimationFrame(f) : res() }; requestAnimationFrame(f) })
      return max })()`)
    const done = new Promise(r => { traceDone = r }); await send('Tracing.end'); await done
    const sum = Object.fromEntries(Object.entries(GROUPS).map(([k, names]) => [k, trace.filter(e => e.ph === 'X' && names.includes(e.name)).reduce((a, e) => a + (e.dur || 0), 0) / 1000]))
    for (const k in total) total[k] += sum[k]
    if (process.env.TOP) { const by = {}; for (const e of trace) if (e.ph === 'X' && e.name === 'FunctionCall') { const d = e.args?.data || {}; const k = (d.functionName || '?') + ' ' + (d.url || '').split('/').pop() + ':' + d.lineNumber + ':' + d.columnNumber; by[k] = (by[k] || 0) + e.dur / 1000 }
      console.log(Object.entries(by).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, v]) => `    ${v.toFixed(0)} мс  ${k}`).join('\n')) }
    console.log(`${String(w).padStart(4)}px ${r.padEnd(15)} стиль+layout ${sum.style.toFixed(0).padStart(5)} мс · paint ${sum.paint.toFixed(0).padStart(5)} мс · raster ${sum.raster.toFixed(0).padStart(5)} мс · JS ${sum.js.toFixed(0).padStart(5)} мс${h0 === -1 ? ' (бос тұр)' : h0 ? '' : ' (галерея: 4 ауысу)'}`)
  }
}
ws.close(); ch.kill(); await sleep(300); rmSync(prof, { recursive: true, force: true })
console.log(`\nБарлығы (${SCROLL_MS / 1000} с айналдыру × ${ROUTES.length * 2} бет): стиль+layout ${total.style.toFixed(0)} · paint ${total.paint.toFixed(0)} · raster ${total.raster.toFixed(0)} · JS ${total.js.toFixed(0)} мс`)
