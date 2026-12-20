import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base './' — сайт кез келген ішкі жолда (GitHub Pages, offline папка) жұмыс істейді
export default defineConfig({ base: './', plugins: [react()] })
