// Қолмен басқару: Google MediaPipe Hand Landmarker (Apache 2.0) – қолдың 21 нүктесін құрылғының өзінде табады.
// Камера тек келушінің келісімімен қосылады; бейне ешқайда жіберілмейді. Бөлек chunk – тек батырма басылғанда жүктеледі.
// Табылған қимыл `mura:hand` оқиғасы ретінде таратылады (галерея мен жәдігер сахнасы тыңдайды).
import { useEffect, useRef, useState } from 'react'
import { createTracker, pose, type HandEvent, type Pose, type Pt } from './gesture'
import { useT } from './i18n'
import { Icon } from './components'

const MODEL = 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task'
const LINKS = [[0, 1], [1, 2], [2, 3], [3, 4], [0, 5], [5, 6], [6, 7], [7, 8], [5, 9], [9, 10], [10, 11], [11, 12], [9, 13], [13, 14], [14, 15], [15, 16], [13, 17], [17, 18], [18, 19], [19, 20], [0, 17]]
export const emitHand = (e: HandEvent) => dispatchEvent(new CustomEvent<HandEvent>('mura:hand', { detail: e }))

type Phase = 'ask' | 'loading' | 'on' | 'denied' | 'fail'

export default function HandControl({ mode, onClose }: { mode: 'gallery' | 'rotate'; onClose: () => void }) {
  const { t } = useT()
  const [phase, setPhase] = useState<Phase>('ask')
  const [cur, setCur] = useState<Pose | null>(null)
  const [dwell, setDwell] = useState(0)
  const video = useRef<HTMLVideoElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const modeRef = useRef(mode); modeRef.current = mode
  const allow = useRef<HTMLButtonElement>(null)

  useEffect(() => { if (phase === 'ask') allow.current?.focus() }, [phase])
  useEffect(() => {
    if (phase === 'on' || phase === 'loading') return // сахнаның өз Escape-і бар; камераны тек батырма өшіреді
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    addEventListener('keydown', k); return () => removeEventListener('keydown', k)
  }, [onClose, phase])

  useEffect(() => {
    if (phase !== 'loading') return
    let stream: MediaStream | null = null, raf = 0, dead = false
    let hl: import('@mediapipe/tasks-vision').HandLandmarker | null = null
    ;(async () => {
      try { stream = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480, facingMode: 'user' }, audio: false }) }
      catch { if (!dead) setPhase('denied'); return }
      try {
        const { FilesetResolver, HandLandmarker } = await import('@mediapipe/tasks-vision')
        const fs = await FilesetResolver.forVisionTasks(new URL(`mediapipe/${__MP_VER__}`, document.baseURI).href)
        const opts = (delegate: 'GPU' | 'CPU') => ({ baseOptions: { modelAssetPath: MODEL, delegate }, runningMode: 'VIDEO' as const, numHands: 1 })
        hl = await HandLandmarker.createFromOptions(fs, opts('GPU')).catch(() => HandLandmarker.createFromOptions(fs, opts('CPU')))
      } catch { if (!dead) setPhase('fail'); stream.getTracks().forEach(s => s.stop()); return }
      if (dead) { hl.close(); stream.getTracks().forEach(s => s.stop()); return }
      const v = video.current!; v.srcObject = stream; await v.play().catch(() => {})
      setPhase('on')
      const track = createTracker(), ctx = canvas.current!.getContext('2d')!
      let last = -1, shown: Pose | null = null, dw = 0
      const loop = () => {
        raf = requestAnimationFrame(loop)
        if (document.hidden || v.readyState < 2 || v.currentTime === last) return
        last = v.currentTime
        const now = performance.now()
        const h = (hl!.detectForVideo(v, now).landmarks[0] ?? null) as Pt[] | null
        const c = canvas.current!; ctx.clearRect(0, 0, c.width, c.height)
        if (h) {
          ctx.strokeStyle = 'rgba(229,207,158,.9)'; ctx.lineWidth = 2; ctx.beginPath()
          for (const [a, b] of LINKS) { ctx.moveTo((1 - h[a].x) * c.width, h[a].y * c.height); ctx.lineTo((1 - h[b].x) * c.width, h[b].y * c.height) }
          ctx.stroke(); ctx.fillStyle = '#46c4dc'
          for (const p of h) { ctx.beginPath(); ctx.arc((1 - p.x) * c.width, p.y * c.height, 2.5, 0, 7); ctx.fill() }
        }
        const p = h ? pose(h) : null
        if (p !== shown) { shown = p; setCur(p) }
        let nd = 0
        for (const e of track(h, now, modeRef.current)) {
          if (e.type === 'dwell') nd = e.value
          else emitHand(e)
        }
        if (Math.abs(nd - dw) > 0.04 || (nd === 0 && dw !== 0)) { dw = nd; setDwell(nd) }
      }
      loop()
    })()
    return () => { dead = true; cancelAnimationFrame(raf); stream?.getTracks().forEach(s => s.stop()); hl?.close() }
  }, [phase])

  const legend: [string, string][] = mode === 'rotate'
    ? [['✋', t('gRotate')], ['🤏', t('gPinch')], ['✊', t('gFist')], ['✊…', t('gFistLong')]]
    : [['✋→', t('gSwipe')], ['✋', t('gHold')], ['🤏', t('gPinch')], ['✊…', t('gFistLong')]]
  const poseLabel = cur === 'open' ? t('poseOpen') : cur === 'fist' ? t('poseFist') : cur === 'pinch' ? t('posePinch') : cur ? '…' : t('handNoHand')

  if (phase === 'ask' || phase === 'denied' || phase === 'fail') return (
    <div className="hand-ask" role="dialog" aria-modal="true" aria-labelledby="hand-h">
      <div className="hand-ask-card">
        <span className="hand-ask-ico" aria-hidden="true">✋</span>
        <h2 id="hand-h">{t('handCtl')}</h2>
        {phase === 'ask' ? <>
          <p>{t('handAsk')}</p>
          <p className="small muted">{t('handPrivacy')}</p>
          <div className="hand-ask-btns">
            <button ref={allow} className="btn btn-primary" onClick={() => setPhase('loading')}>{t('handAllow')}</button>
            <button className="btn btn-ghost" onClick={onClose}>{t('handCancel')}</button>
          </div>
        </> : <>
          <p role="alert">{t(phase === 'denied' ? 'handNoCam' : 'handFail')}</p>
          <div className="hand-ask-btns"><button className="btn btn-ghost" onClick={onClose}>{t('handCancel')}</button></div>
        </>}
      </div>
    </div>
  )

  return (
    <aside className="hand-pip" aria-label={t('handCtl')}>
      <div className="hand-cam">
        <video ref={video} muted playsInline aria-hidden="true" />
        <canvas ref={canvas} width={240} height={180} aria-hidden="true" />
        {dwell > 0 && <svg className="hand-dwell" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="16" pathLength="1" style={{ strokeDashoffset: 1 - dwell }} /></svg>}
        {phase === 'loading' && <p className="hand-status">{t('handLoading')}</p>}
      </div>
      <p className="hand-pose" aria-live="polite">{phase === 'on' ? poseLabel : ''}</p>
      <ul className="hand-legend">{legend.map(([g, l]) => <li key={l}><b aria-hidden="true">{g}</b>{l}</li>)}</ul>
      <button className="icon-btn hand-off" onClick={onClose} aria-label={t('handStop')} title={t('handStop')}><Icon name="close" /></button>
    </aside>
  )
}
