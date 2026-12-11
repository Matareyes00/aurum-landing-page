import { readFile, writeFile, rm } from 'node:fs/promises'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { build } from 'vite'
import react from '@vitejs/plugin-react'

/**
 * Prerender of the public pages. After the client build, each page component is
 * built once more for Node, rendered to a string and written into its HTML, so
 * the heading, the lead and the buttons are in the first response and do not
 * wait for the script. The client then hydrates that HTML (see `src/main.jsx`).
 *
 * `pages` maps a built HTML file to the module whose default export is the page.
 */
export default function prerender({ pages }) {
  let config
  return {
    name: 'aurum-prerender',
    apply: 'build',
    configResolved(resolved) {
      config = resolved
    },
    async closeBundle() {
      if (config.build.ssr) return
      const outDir = resolve(config.root, 'node_modules/.aurum-prerender')
      const entries = Object.values(pages)
      await build({
        configFile: false,
        root: config.root,
        mode: config.mode,
        logLevel: 'warn',
        plugins: [react()],
        build: {
          ssr: true,
          outDir,
          emptyOutDir: true,
          rollupOptions: {
            input: Object.fromEntries(entries.map((file, index) => [`page${index}`, resolve(config.root, file)])),
            output: { entryFileNames: '[name].mjs' },
          },
        },
      })
      const { createElement } = await import('react')
      const { renderToString } = await import('react-dom/server')
      let index = 0
      for (const html of Object.keys(pages)) {
        const file = resolve(config.root, config.build.outDir, html)
        const module = await import(`${pathToFileURL(resolve(outDir, `page${index++}.mjs`)).href}?t=${Date.now()}`)
        const markup = renderToString(createElement(module.default))
        const source = await readFile(file, 'utf8')
        const marker = '<div id="root"></div>'
        if (!source.includes(marker)) throw new Error(`prerender: no empty #root in ${html}`)
        await writeFile(file, source.replace(marker, () => `<div id="root">${markup}</div>`))
      }
      await rm(outDir, { recursive: true, force: true })
    },
  }
}
