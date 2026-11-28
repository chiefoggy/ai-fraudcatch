import { defineConfig, loadEnv } from 'vite'
import { realtimeRelay } from './server/realtime.js'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'OPENAI_')
  return {
    plugins: [realtimeRelay(env)],
    server: { host: 'localhost' },
    preview: { host: 'localhost' },
    esbuild: { jsx: 'automatic' },
  }
})
