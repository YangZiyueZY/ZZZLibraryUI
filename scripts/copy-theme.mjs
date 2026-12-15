import { copyFileSync, existsSync, mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const src = resolve(root, 'packages/theme/preset-blog.css')
const dest = resolve(root, 'dist/theme-blog.css')

if (!existsSync(src)) {
  console.error('[copy-theme] missing', src)
  process.exit(1)
}
mkdirSync(dirname(dest), { recursive: true })
copyFileSync(src, dest)
console.log('[copy-theme] copied dist/theme-blog.css')
