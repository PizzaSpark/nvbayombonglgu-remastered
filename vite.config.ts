import fs from 'node:fs'
import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type Connect, type Plugin } from 'vite'

/** Serve public/classic/<page>/index.html for /classic/<page>/ in dev and preview
 *  (Vercel does this natively), so the 1:1 mirror works locally too. */
function classicMirror(): Plugin {
  const serve = (root: string): Connect.NextHandleFunction => (req, res, next) => {
    const url = (req.url ?? '').split('?')[0]
    if (!url.startsWith('/classic') || path.extname(url)) return next()
    const file = path.join(root, decodeURIComponent(url), 'index.html')
    if (!fs.existsSync(file)) return next()
    if (!url.endsWith('/')) { res.statusCode = 301; res.setHeader('Location', url + '/'); return res.end() }
    res.setHeader('Content-Type', 'text/html; charset=utf-8')
    fs.createReadStream(file).pipe(res)
  }
  return {
    name: 'classic-mirror',
    configureServer: (s) => { s.middlewares.use(serve(path.resolve(__dirname, 'public'))) },
    configurePreviewServer: (s) => { s.middlewares.use(serve(path.resolve(__dirname, 'dist'))) },
  }
}

export default defineConfig({
  plugins: [classicMirror(), react(), tailwindcss()],
  build: { chunkSizeWarningLimit: 600 },
  resolve: { alias: { '@': path.resolve(__dirname, './src') } },
})
