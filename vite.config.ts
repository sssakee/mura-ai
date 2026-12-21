/// <reference types="node" />
import { readFileSync } from 'node:fs'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

// MediaPipe WASM (13 МБ) репозиторийге салынбайды: node_modules-тен dev-те беріледі, жинақта dist/mediapipe/ ішіне көшеді
const MP = 'node_modules/@mediapipe/tasks-vision'
const MP_VER = JSON.parse(readFileSync(`${MP}/package.json`, 'utf8')).version as string
const MP_FILES = ['vision_wasm_internal.js', 'vision_wasm_internal.wasm']
function mediapipeWasm(): Plugin {
  return {
    name: 'mura-mediapipe-wasm',
    configureServer(s) {
      s.middlewares.use((req, res, next) => {
        const f = MP_FILES.find(f => req.url?.endsWith(`/mediapipe/${MP_VER}/${f}`))
        if (!f) return next()
        res.setHeader('Content-Type', f.endsWith('.wasm') ? 'application/wasm' : 'text/javascript')
        res.end(readFileSync(`${MP}/wasm/${f}`))
      })
    },
    generateBundle() {
      for (const f of MP_FILES) this.emitFile({ type: 'asset', fileName: `mediapipe/${MP_VER}/${f}`, source: readFileSync(`${MP}/wasm/${f}`) })
    },
  }
}

// base './' — сайт кез келген ішкі жолда (GitHub Pages, offline папка) жұмыс істейді
// Модель (Apache 2.0) Google-дың ресми URL-інен сайттың өз доменімен проксиленеді (Vercel rewrite): блокаторлар мен желі сүзгілері googleapis-ті жапса да жүктеледі
const modelProxy = { '/mediapipe/hand_landmarker.task': { target: 'https://storage.googleapis.com', changeOrigin: true, rewrite: () => '/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task' } }
export default defineConfig({ base: './', server: { proxy: modelProxy }, preview: { proxy: modelProxy }, plugins: [react(), mediapipeWasm()], define: { __MP_VER__: JSON.stringify(MP_VER) } })
