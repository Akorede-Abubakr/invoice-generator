import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type Connect, type Plugin } from 'vite'
import { fullTitle, PAGE_TITLES, type PagePath } from './src/routes.ts'

const paths = Object.keys(PAGE_TITLES) as PagePath[]

/** Serves index.html for the app's own routes only, so unknown addresses get a real 404. */
function knownRoutes(): Plugin {
  const rewrite: Connect.NextHandleFunction = (req, _res, next) => {
    const [pathname, query] = (req.url ?? '/').split('?')
    const path = pathname.replace(/\/$/, '') || '/'
    if ((paths as string[]).includes(path)) req.url = '/index.html' + (query ? `?${query}` : '')
    next()
  }
  return {
    name: 'known-routes',
    configureServer: (server) => void server.middlewares.use(rewrite),
    configurePreviewServer: (server) => void server.middlewares.use(rewrite),
    // Static hosts need a file per route, for example features/index.html.
    generateBundle: {
      order: 'post',
      handler(_options, bundle) {
        const index = bundle['index.html']
        if (index?.type !== 'asset') return
        for (const path of paths.filter((p) => p !== '/')) {
          const title = fullTitle(path).replace('&', '&amp;')
          this.emitFile({
            type: 'asset',
            fileName: `${path.slice(1)}/index.html`,
            source: String(index.source).replace(/<title>.*<\/title>/, `<title>${title}</title>`),
          })
        }
      },
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  appType: 'mpa', // no fallback to index.html for unknown paths
  plugins: [knownRoutes(), react(), tailwindcss()],
})
