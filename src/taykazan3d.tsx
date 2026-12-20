// Тайқазанның көрнекі 3D реконструкциясы. Тек «3D» батырмасы басылғанда жүктеледі (бөлек chunk).
// Пішіні — LatheGeometry; биіктік пен ернеу диаметрінің арақатынасы музей дерегінен (158,3 / 243,3 см).
// Жазулар мен өрнек бейнеленбейді: белдеулер — тек тегіс бедер, ойдан жазу салынбайды.
import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import type { Artifact, L } from './data/museum'
import { useT } from './i18n'
import { Icon } from './components'

const H = 1.583, R = 1.2165 // метр
const t3 = (kk: string, ru: string, en: string): L => ({ kk, ru, en })

// Нүктелер: тек museum.ts-тегі расталған дерек (A05, azretsultan.kz)
const SPOTS: { id: string; pos: [number, number, number]; title: L; text: L }[] = [
  { id: 'rim', pos: [0, H + 0.02, R], title: t3('Ернеу', 'Венчик', 'Rim'), text: t3('Ернеу диаметрі — 243,3 см.', 'Диаметр венчика — 243,3 см.', 'Rim diameter: 243.3 cm.') },
  { id: 'bands', pos: [-R * 0.62, H * 0.86, R * 0.76], title: t3('Жазу белдеулері', 'Пояса надписей', 'Inscription bands'), text: t3('Бетінде үш жазу белдеуі бар: Құран үзіндісі, хадис, билеуші есімі мен күні. Модельде жазулар бейнеленбеген.', 'Три пояса надписей: Коран, хадис, имя правителя и дата. На модели надписи не воспроизведены.', 'Three inscription bands: Quran, hadith, the ruler’s name and date. Not reproduced on the model.') },
  { id: 'handles', pos: [R * 0.62, H * 0.68, R * 0.72], title: t3('Тұтқалар', 'Ручки', 'Handles'), text: t3('Екінші белдеуді он томпақ пен он үлкен тұтқа жиырма картушқа бөледі.', 'Десять выступов и десять ручек делят второй пояс на двадцать картушей.', 'Ten knobs and ten handles divide the second band into twenty cartouches.') },
  { id: 'height', pos: [R * 0.3, H * 0.16, R * 0.24], title: t3('Биіктігі', 'Высота', 'Height'), text: t3('Биіктігі — 158,3 см, салмағы шамамен 2 тонна.', 'Высота — 158,3 см, вес около 2 тонн.', 'Height 158.3 cm, weight about 2 tonnes.') },
  { id: 'cap', pos: [0, H * 0.82, 0], title: t3('Сыйымдылығы', 'Вместимость', 'Capacity'), text: t3('Ішіне 3 000 литр су сыяды. Жұма намазынан кейін одан тәтті су таратылған.', 'Вмещает 3 000 литров; после пятничной молитвы раздавали сладкую воду.', 'Holds 3,000 litres; sweetened water was shared after Friday prayer.') },
]

function profile(): THREE.Vector2[] {
  const outer = new THREE.SplineCurve([
    [0.40, 0.0], [0.42, 0.03], [0.37, 0.07], [0.28, 0.13], [0.21, 0.22], [0.20, 0.30], [0.27, 0.37],
    [0.52, 0.46], [0.76, 0.59], [0.92, 0.74], [0.99, 0.88], [1.0, 0.97],
  ].map(([r, y]) => new THREE.Vector2(r * R, y * H))).getPoints(80)
  const inner = new THREE.SplineCurve([[0.96, 1.0], [0.95, 0.9], [0.85, 0.72], [0.55, 0.53], [0.0, 0.47]]
    .map(([r, y]) => new THREE.Vector2(r * R, y * H))).getPoints(40)
  return [new THREE.Vector2(0, 0), ...outer, new THREE.Vector2(1.015 * R, H), ...inner]
}

/** Сыртқы басқару (қол қимылы): dTheta – радиан, f > 1 – жақындау */
export type Ctl = { rotate: (dTheta: number) => void; zoom: (f: number) => void; setAuto: (v: boolean) => void }

export default function Taykazan3D({ a, ctl }: { a: Artifact; ctl?: (c: Ctl | null) => void }) {
  const { lang, t } = useT()
  const host = useRef<HTMLDivElement>(null)
  const spotEls = useRef<(HTMLButtonElement | null)[]>([])
  const api = useRef<{ reset: () => void; setAuto: (v: boolean) => void } | null>(null)
  const [failed, setFailed] = useState(false)
  const [auto, setAuto] = useState(() => !matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [spot, setSpot] = useState<string | null>(null)

  useEffect(() => {
    const el = host.current!
    let renderer: THREE.WebGLRenderer
    try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }) } catch { setFailed(true); return }
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 0.8
    renderer.outputColorSpace = THREE.SRGBColorSpace
    el.prepend(renderer.domElement)

    const scene = new THREE.Scene()
    const pmrem = new THREE.PMREMGenerator(renderer)
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
    scene.environment = env
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50)
    const home = new THREE.Vector3(0.4, 1.9, 5.6), target = new THREE.Vector3(0, H * 0.52, 0)
    camera.position.copy(home)

    const bronze = new THREE.MeshStandardMaterial({ color: 0x6f5a44, metalness: 0.82, roughness: 0.55, side: THREE.DoubleSide, envMapIntensity: 0.5 })
    const dark = new THREE.MeshStandardMaterial({ color: 0x4a3a2b, metalness: 0.85, roughness: 0.6 })
    const geos: THREE.BufferGeometry[] = []
    const add = (g: THREE.BufferGeometry, m: THREE.Material) => { geos.push(g); const mesh = new THREE.Mesh(g, m); scene.add(mesh); return mesh }
    add(new THREE.LatheGeometry(profile(), 160), bronze)
    // Үш жазу белдеуі — тегіс бедер ретінде
    for (const [y, r] of [[0.86, 0.99], [0.7, 0.885], [0.56, 0.72]] as const) {
      const band = add(new THREE.TorusGeometry(r * R + 0.006, 0.012, 8, 160), dark)
      band.rotation.x = Math.PI / 2; band.position.y = y * H
    }
    // 10 тұтқа және 10 томпақ (екінші белдеу)
    for (let i = 0; i < 10; i++) {
      const th = (i / 10) * Math.PI * 2, r = 0.89 * R
      const ring = add(new THREE.TorusGeometry(0.085, 0.014, 8, 32), dark)
      ring.position.set(Math.cos(th) * (r + 0.03), H * 0.66, Math.sin(th) * (r + 0.03))
      ring.rotation.y = Math.PI / 2 - th
      const th2 = th + Math.PI / 10
      const knob = add(new THREE.SphereGeometry(0.035, 16, 12), dark)
      knob.position.set(Math.cos(th2) * (r + 0.012), H * 0.7, Math.sin(th2) * (r + 0.012))
    }
    // Еденге түсетін көлеңке
    const shadow = add(new THREE.CircleGeometry(R * 1.1, 64), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.32 }))
    shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.001; shadow.scale.set(0.8, 0.8, 1)

    scene.add(new THREE.HemisphereLight(0xf3e6cf, 0x0b0906, 0.5))
    const key = new THREE.DirectionalLight(0xffd8a0, 2.4); key.position.set(-3, 5, 3); scene.add(key)
    const rim = new THREE.DirectionalLight(0x9fb8ff, 0.9); rim.position.set(4, 2, -3); scene.add(rim)

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.target.copy(target); controls.enableDamping = true; controls.enablePan = false
    controls.minDistance = 2.8; controls.maxDistance = 8; controls.maxPolarAngle = 1.58
    controls.autoRotate = auto; controls.autoRotateSpeed = 0.9
    api.current = {
      reset: () => { camera.position.copy(home); controls.target.copy(target); controls.update() },
      setAuto: v => { controls.autoRotate = v },
    }
    const sph = new THREE.Spherical(), off = new THREE.Vector3()
    const move = (dTheta: number, f: number) => {
      off.copy(camera.position).sub(controls.target); sph.setFromVector3(off)
      sph.theta -= dTheta; sph.radius = Math.min(controls.maxDistance, Math.max(controls.minDistance, sph.radius / f))
      camera.position.copy(controls.target).add(off.setFromSpherical(sph)); controls.update()
    }
    ctl?.({ rotate: d => move(d, 1), zoom: f => move(0, f), setAuto: v => { controls.autoRotate = v; setAuto(v) } })

    const size = () => { const w = el.clientWidth, h = el.clientHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix() }
    const ro = new ResizeObserver(size); ro.observe(el); size()
    const v = new THREE.Vector3(), n = new THREE.Vector3(), toCam = new THREE.Vector3()
    let raf = 0, visible = true
    const loop = () => {
      raf = requestAnimationFrame(loop)
      if (!visible) return
      controls.update()
      renderer.render(scene, camera)
      SPOTS.forEach((s, i) => {
        const b = spotEls.current[i]; if (!b) return
        v.set(...s.pos); n.set(s.pos[0], 0, s.pos[2]).normalize()
        toCam.copy(camera.position).sub(v).setY(0).normalize()
        const front = s.id === 'cap' || n.lengthSq() === 0 || n.dot(toCam) > -0.15
        v.project(camera)
        b.style.transform = `translate(${(v.x * 0.5 + 0.5) * el.clientWidth}px, ${(-v.y * 0.5 + 0.5) * el.clientHeight}px)`
        b.dataset.hidden = front ? '' : '1'
      })
    }
    loop()
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting }); io.observe(el)

    return () => {
      ctl?.(null); cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); controls.dispose()
      geos.forEach(g => g.dispose()); bronze.dispose(); dark.dispose(); env.dispose(); pmrem.dispose()
      renderer.dispose(); renderer.domElement.remove()
    }
  }, [])

  useEffect(() => { api.current?.setAuto(auto) }, [auto])
  const cur = SPOTS.find(s => s.id === spot)

  if (failed) return <p className="viewer-loading">{t('no3d')}</p>
  return (
    <div className="three" ref={host} aria-label={`${a.title[lang]} — ${t('recon')}`} role="group">
      <p className="three-badge">{t('recon')}</p>
      {SPOTS.map((s, i) => (
        <button key={s.id} ref={el => { spotEls.current[i] = el }} className={`spot ${spot === s.id ? 'on' : ''}`} aria-pressed={spot === s.id}
          onClick={() => setSpot(p => p === s.id ? null : s.id)} aria-label={s.title[lang]}><span>{i + 1}</span></button>
      ))}
      {cur && <div className="spot-card" role="status"><strong>{cur.title[lang]}</strong><p>{cur.text[lang]}</p></div>}
      <div className="three-tools">
        <button className="icon-btn" onClick={() => api.current?.reset()} aria-label={t('reset')} title={t('reset')}><Icon name="back" /></button>
        <button className="icon-btn" onClick={() => setAuto(x => !x)} aria-pressed={auto} aria-label={t('autoRotate')} title={t('autoRotate')}><Icon name="rotate" /></button>
      </div>
      <p className="three-note">{t('reconNote')}</p>
    </div>
  )
}
