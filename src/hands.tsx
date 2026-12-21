// Қолмен басқару: Google MediaPipe Hand Landmarker (Apache 2.0) – қолдың 21 нүктесін құрылғының өзінде табады.
// Камера тек келушінің келісімімен қосылады; бейне ешқайда жіберілмейді. Бөлек chunk – тек батырма басылғанда жүктеледі.
// Табылған қимыл `mura:hand` оқиғасы ретінде таратылады (галерея мен жәдігер сахнасы тыңдайды).
import { useEffect, useRef, useState } from 'react'
import { createTracker, palmX, pose, type HandEvent, type Pose, type Pt } from './gesture'
import { useT } from './i18n'
import { Icon } from './components'

// Алдымен сайттың өз доменінен (Vercel проксиі), болмаса Google-дың ресми URL-інен
const MODELS = ['mediapipe/hand_landmarker.task', 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task']
const LINKS = [[0, 1], [1, 2], [2, 3], [3, 4], [0, 5], [5, 6], [6, 7], [7, 8], [5, 9], [9, 10], [10, 11], [11, 12], [9, 13], [13, 14], [14, 15], [15, 16], [13, 17], [17, 18], [18, 19], [19, 20], [0, 17]]
export const emitHand = (e: HandEvent) => dispatchEvent(new CustomEvent<HandEvent>('mura:hand', { detail: e }))

type Phase = 'ask' | 'loading' | 'on' | 'denied' | 'fail' | 'nosupport'
const errText = (e: unknown) => String((e as Error)?.message ?? e).slice(0, 160)

export default function HandControl({ mode, onClose }: { mode: 'gallery' | 'rotate'; onClose: () => void }) {
  const { t } = useT()
  const [phase, setPhase] = useState<Phase>('ask')
  const [cur, setCur] = useState<Pose | null>(null)
  const [run, setRun] = useState(0)
  const [why, setWhy] = useState('')
  const video = useRef<HTMLVideoElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const modeRef = useRef(mode); modeRef.current = mode
  const allow = useRef<HTMLButtonElement>(null)
  const pip = useRef<HTMLElement>(null)
  const cursor = useRef<HTMLDivElement>(null)

  useEffect(() => { if (phase === 'ask') allow.current?.focus() }, [phase])
  useEffect(() => {
    if (phase === 'on' || phase === 'loading') return // сахнаның өз Escape-і бар; камераны тек батырма өшіреді
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    addEventListener('keydown', k); return () => removeEventListener('keydown', k)
  }, [onClose, phase])

  // Камера мен модель бір рет іске қосылады (run). phase-ке тәуелді болса, 'on' күйіне өткенде cleanup камераны өшіріп тастайды.
  useEffect(() => {
    if (!run) return
    let stream: MediaStream | null = null, raf = 0, dead = false
    type HL = import('@mediapipe/tasks-vision').HandLandmarker
    let hl: HL | null = null, make: (d: 'GPU' | 'CPU') => Promise<HL> = null!, gpu = true, errs = 0, swapping = false
    ;(async () => {
      // ideal – қатаң өлшем емес: кей камера (телефон, ескі веб-камера) 640×480 бермесе де ағын ашылады
      try { stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } }, audio: false }) }
      catch (e) { if (!dead) { setWhy(errText(e)); setPhase('denied') } return }
      try {
        const { FilesetResolver, HandLandmarker } = await import('@mediapipe/tasks-vision')
        const fs = await FilesetResolver.forVisionTasks(new URL(`mediapipe/${__MP_VER__}`, document.baseURI).href)
        // Модель бір рет жүктеледі (екі көзден), содан соң GPU, болмаса CPU
        let buf: Uint8Array | null = null, last: unknown
        for (const m of MODELS) {
          try { const r = await fetch(new URL(m, document.baseURI)); if (!r.ok) throw Error(`HTTP ${r.status}`); buf = new Uint8Array(await r.arrayBuffer()); break }
          catch (e) { last = e }
        }
        if (!buf) throw Error(`модель: ${errText(last)}`)
        const model = buf
        make = (delegate: 'GPU' | 'CPU') => HandLandmarker.createFromOptions(fs, { baseOptions: { modelAssetBuffer: model, delegate }, runningMode: 'VIDEO', numHands: 1 })
        hl = await make('GPU').catch(() => { gpu = false; return make('CPU') })
      } catch (e) { console.error('[MURA hand]', e); if (!dead) { setWhy(errText(e)); setPhase('fail') } stream.getTracks().forEach(s => s.stop()); return }
      if (dead) { hl.close(); stream.getTracks().forEach(s => s.stop()); return }
      // iOS (Safari да, iPhone-дағы Chrome да WebKit): бейне ішкі, дыбыссыз болмаса ойнамайды
      const v = video.current!; v.muted = true; v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.srcObject = stream
      await v.play().catch(() => {})
      if (v.readyState < 1) await new Promise(r => v.addEventListener('loadedmetadata', r, { once: true }))
      if (v.videoWidth) { canvas.current!.width = v.videoWidth / 2; canvas.current!.height = v.videoHeight / 2 }
      if (dead) return
      setPhase('on')
      const track = createTracker(), ctx = canvas.current!.getContext('2d')!
      let last = -1, lastT = 0, shown: Pose | null = null, frames = 0, cx = -1, cy = -1
      const loop = () => {
        raf = requestAnimationFrame(loop)
        const now = performance.now()
        if (swapping || document.hidden || v.readyState < 2 || (v.currentTime === last && now - lastT < 200)) return
        if (v.paused) v.play().catch(() => {})
        last = v.currentTime; lastT = now
        let h: Pt[] | null
        try { h = (hl!.detectForVideo(v, now).landmarks[0] ?? null) as Pt[] | null; errs = 0 }
        catch {
          // GPU кей браузерде (әсіресе WebKit) іске қосылып, кейін істемей қалады – бір рет CPU-ға ауысамыз
          if (++errs < 3) return
          if (gpu) { gpu = false; swapping = true; hl!.close(); make('CPU').then(x => { hl = x; errs = 0; swapping = false }, e => { if (!dead) { setWhy(errText(e)); setPhase('fail') } }) }
          else if (!dead) { cancelAnimationFrame(raf); setWhy('detect'); setPhase('fail') }
          return
        }
        const c = canvas.current!; ctx.clearRect(0, 0, c.width, c.height)
        if (h) {
          ctx.strokeStyle = 'rgba(229,207,158,.9)'; ctx.lineWidth = 2; ctx.beginPath()
          for (const [a, b] of LINKS) { ctx.moveTo((1 - h[a].x) * c.width, h[a].y * c.height); ctx.lineTo((1 - h[b].x) * c.width, h[b].y * c.height) }
          ctx.stroke(); ctx.fillStyle = '#46c4dc'
          for (const p of h) { ctx.beginPath(); ctx.arc((1 - p.x) * c.width, p.y * c.height, 2.5, 0, 7); ctx.fill() }
        }
        const p = h ? pose(h) : null
        if (p !== shown) { shown = p; setCur(p) }
        if (++frames % 15 === 0) pip.current?.setAttribute('data-frames', String(frames))
        // Экрандағы курсор: алақан ортасы, кадрдың орталық 70%-ы бүкіл экранға созылады, жұмсақ ізбен
        const cu = cursor.current
        if (cu) {
          if (!h) cu.classList.remove('on')
          else {
            const tx = Math.min(1, Math.max(0, (palmX(h) - .15) / .7)) * innerWidth, ty = Math.min(1, Math.max(0, (h[9].y - .15) / .7)) * innerHeight
            cx = cx < 0 ? tx : cx + (tx - cx) * .35; cy = cy < 0 ? ty : cy + (ty - cy) * .35
            cu.style.transform = `translate(${cx.toFixed(1)}px, ${cy.toFixed(1)}px)`
            cu.classList.add('on'); cu.dataset.pose = p ?? ''
          }
        }
        let nd = 0
        for (const e of track(h, now, modeRef.current)) {
          if (e.type === 'dwell') nd = e.value
          else { emitHand(e); if (cu && e.type !== 'rotate' && e.type !== 'zoom') { cu.classList.remove('pulse'); void cu.offsetWidth; cu.classList.add('pulse') } }
        }
        cu?.style.setProperty('--dw', nd.toFixed(2))
      }
      loop()
    })()
    return () => { dead = true; cancelAnimationFrame(raf); stream?.getTracks().forEach(s => s.stop()); hl?.close() }
  }, [run])

  const legend: [string, string][] = mode === 'rotate'
    ? [['rotate', t('gRotate')], ['pinch', t('gPinch')], ['fist', t('gFist')], ['fist', t('gFistLong')]]
    : [['handSwipe', t('gSwipe')], ['hand', t('gHold')], ['pinch', t('gPinch')], ['fist', t('gFistLong')]]
  const poseLabel = cur === 'open' ? t('poseOpen') : cur === 'fist' ? t('poseFist') : cur === 'pinch' ? t('posePinch') : cur ? '…' : t('handNoHand')

  if (phase === 'ask' || phase === 'denied' || phase === 'fail' || phase === 'nosupport') return (
    <div className="hand-ask" role="dialog" aria-modal="true" aria-labelledby="hand-h">
      <div className="hand-ask-card">
        <span className="hand-ask-ico"><Icon name="hand" size={34} /></span>
        <h2 id="hand-h">{t('handCtl')}</h2>
        {phase === 'ask' ? <>
          <p>{t('handAsk')}</p>
          <p className="small muted">{t('handPrivacy')}</p>
          <div className="hand-ask-btns">
            <button ref={allow} className="btn btn-primary" onClick={() => { if (!navigator.mediaDevices?.getUserMedia) { setPhase('nosupport'); return } setPhase('loading'); setRun(1) }}>{t('handAllow')}</button>
            <button className="btn btn-ghost" onClick={onClose}>{t('handCancel')}</button>
          </div>
        </> : <>
          <p role="alert">{t(phase === 'denied' ? 'handNoCam' : phase === 'nosupport' ? 'handNoSupport' : 'handFail')}</p>
          {why && <p className="hand-why">{why}</p>}
          <div className="hand-ask-btns">
            {phase !== 'nosupport' && <button className="btn btn-primary" onClick={() => { setWhy(''); setPhase('loading'); setRun(r => r + 1) }}>{t('handRetry')}</button>}
            <button className="btn btn-ghost" onClick={onClose}>{t('handCancel')}</button>
          </div>
        </>}
      </div>
    </div>
  )

  return (
    <>
    <div className="hand-cursor" ref={cursor} aria-hidden="true"><svg viewBox="0 0 48 48"><circle className="hc-ring" cx="24" cy="24" r="20" pathLength="1" /><circle className="hc-dot" cx="24" cy="24" r="6" /></svg></div>
    <aside className="hand-pip" ref={pip} aria-label={t('handCtl')}>
      <div className="hand-cam">
        <video ref={video} muted playsInline aria-hidden="true" />
        <canvas ref={canvas} width={240} height={180} aria-hidden="true" />
        {phase === 'loading' && <p className="hand-status">{t('handLoading')}</p>}
      </div>
      <p className="hand-pose" aria-live="polite">{phase === 'on' ? poseLabel : ''}</p>
      <ul className="hand-legend">{legend.map(([g, l]) => <li key={l}><Icon name={g} size={18} />{l}</li>)}</ul>
      <button className="icon-btn hand-off" onClick={onClose} aria-label={t('handStop')} title={t('handStop')}><Icon name="close" /></button>
    </aside>
    </>
  )
}
