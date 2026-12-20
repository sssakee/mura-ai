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
export default defineConfig({ base: './', plugins: [react(), mediapipeWasm()], define: { __MP_VER__: JSON.stringify(MP_VER) } })
