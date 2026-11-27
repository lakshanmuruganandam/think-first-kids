import { defineConfig, type Plugin, type ResolvedConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { createHash } from 'node:crypto'
import { readFileSync, readdirSync, statSync, writeFileSync, existsSync } from 'node:fs'
import { join, relative, resolve, sep } from 'node:path'

/* Tiny precache plugin: after the build, list every file in the output folder and write that list
   plus a content hash version into dist/sw.js (replacing the placeholders in public/sw.js). */
function precacheManifest(): Plugin {
  let config: ResolvedConfig
  const skip = (p: string) => p === 'sw.js' || p.endsWith('.map') || p.startsWith('.') || p.endsWith('.DS_Store')
  return {
    name: 'think-first-precache',
    apply: 'build',
    configResolved(c) { config = c },
    closeBundle() {
      const out = resolve(config.root, config.build.outDir)
      const swPath = join(out, 'sw.js')
      if (!existsSync(swPath)) return
      const files: string[] = []
      const walk = (dir: string) => {
        for (const name of readdirSync(dir)) {
          const full = join(dir, name)
          if (statSync(full).isDirectory()) walk(full)
          else files.push(relative(out, full).split(sep).join('/'))
        }
      }
      walk(out)
      const list = files.filter(f => !skip(f)).sort()
      const hash = createHash('sha256')
      for (const f of list) hash.update(f).update(readFileSync(join(out, f)))
      const version = hash.digest('hex').slice(0, 12)
      const bytes = list.reduce((n, f) => n + statSync(join(out, f)).size, 0)
      const sw = readFileSync(swPath, 'utf8')
        .replace(/const VERSION = '[^']*'/, `const VERSION = '${version}'`)
        .replace(/const PRECACHE = \[\]/, `const PRECACHE = ${JSON.stringify(list)}`)
      writeFileSync(swPath, sw)
      config.logger.info(`\n  sw.js: precaching ${list.length} files (${(bytes / 1024).toFixed(0)} kB), version ${version}`)
    },
  }
}

export default defineConfig({ plugins: [react(), precacheManifest()] })
