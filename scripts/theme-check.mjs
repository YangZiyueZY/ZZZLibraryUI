#!/usr/bin/env node
// ZZZLibraryUI 主题静态检查（theme-builder 维护）
// 用法：node scripts/theme-check.mjs
// 检查项：
//  1. tokens.css 只含 :root 默认 token、无重复、默认值等于上游 zenless-ui 1.0.7；
//  2. 组件 SCSS/CSS 中引用的每个 var(--z-*) 都在 tokens.css 有默认定义；
//  3. preset-blog.css 只含 :root 下的 --z-* 覆盖，且覆盖/引用的 token 都有默认定义；
//  4. z_ani_* 关键帧名字集合未被改动（对照上游 animation.scss / 组件内 @keyframes）；
//  5. index.css 先引入 tokens.css 且不引入 preset；icon.css 图标名无重复。
// 任一项失败时 exit 1。
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { dirname, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const PACKAGES = resolve(ROOT, 'packages')
const THEME_DIR = resolve(PACKAGES, 'theme')
const TOKENS_FILE = resolve(THEME_DIR, 'tokens.css')
const PRESET_FILE = resolve(THEME_DIR, 'preset-blog.css')
const ANIMATION_FILE = resolve(THEME_DIR, 'animation.scss')
const ICON_FILE = resolve(THEME_DIR, 'icon.css')
const INDEX_CSS = resolve(PACKAGES, 'index.css')

const errors = []
const warnings = []
const infos = []
const fail = (msg) => errors.push(msg)
const warn = (msg) => warnings.push(msg)
const info = (msg) => infos.push(msg)

// 上游 zenless-ui 1.0.7 的默认值；tokens.css 中必须原样保持（改动默认视觉时需同步更新本表）。
const EXPECTED_DEFAULTS = {
  '--z-color-black': '#000',
  '--z-color-white': '#fff',
  '--z-color-primary': '#008bff',
  '--z-color-success': '#00cc0d',
  '--z-color-danger': '#c01c00',
  '--z-color-warning': '#ffc300',
  '--z-color-info': '#ccc',
  '--z-color-ether': '#fe427e',
  '--z-color-fire': '#ff5522',
  '--z-color-electric': '#2eb6ff',
  '--z-color-ice': '#98eff0',
  '--z-color-physical': '#f0d12a',
  '--z-gradient-yellow': '#ffea00',
  '--z-gradient-green': '#91bc00',
  '--z-color-border': '#333',
  '--z-color-border-soft': '#222',
  '--z-color-border-subtle': '#232323',
  '--z-color-border-strong': '#323232',
  '--z-color-surface': '#1c1c1c',
  '--z-color-surface-strong': '#323232',
  '--z-color-surface-alt': '#222',
  '--z-color-text': '#fff',
  '--z-color-text-muted': '#808080',
  '--z-color-text-soft': '#ccc',
  '--z-color-text-disabled': '#5e5e5e',
  '--z-round-border-radius': '9999px',
  '--z-animate-color-duration': '1s',
  '--z-animate-color-bezier': 'ease-in-out',
  '--z-animate-size-duration': '0.33s',
  '--z-animate-size-bezier': 'cubic-bezier(1, 0, 0.5, 1)',
  '--z-animate-flash-duration': '0.07s',
  '--z-animate-flash-bezier': 'linear',
  '--z-animate-flash-count': '3',
  '--z-focus-ring-color': '#008bff',
  '--z-focus-ring-width': '2px',
  '--z-focus-ring-offset': '3px',
  '--z-skew-angle': '-20deg',
  '--z-progress-color': '#4664ff',
  '--z-progress-rail': '#222',
  '--z-progress-content-color': '#262421',
  '--z-pattern-color': 'rgba(255, 255, 255, 0.06)',
  '--z-pattern-color-strong': 'rgba(255, 255, 255, 0.07)',
  '--z-pattern-color-inverse': 'rgba(0, 0, 0, 0.2)',
  '--z-pattern-grid-angle': '65deg',
  '--z-pattern-stripe-angle': '40deg',
  '--z-card-image-background': '#4b4b4b',
  '--z-pagination-background': '#303030',
  '--z-slider-rail': '#383838',
  '--z-slider-track': '#737373',
  '--z-tooltip-background': 'rgba(0, 0, 0, 0.6)',
  '--z-form-label-color': '#8e8e8e',
  '--z-form-required-color': '#f56c6c',
  '--z-message-success-color': '#80e686',
  '--z-message-success-background': '#006607',
  '--z-message-error-color': '#e08e80',
  '--z-message-error-background': '#600e00',
  '--z-message-warning-color': '#ffe180',
  '--z-message-warning-background': '#806200',
}

// 上游 animation.scss 的 8 个关键帧名字，不允许改名。
const EXPECTED_ANIMATION_KEYFRAMES = [
  'z_ani_background', 'z_ani_border_color', 'z_ani_color', 'z_ani_outline_color',
  'z_ani_size', 'z_ani_skew_size', 'z_ani_loading', 'z_ani_outline_size',
]
// 上游全部 packages/**/*.scss 中的 z_ani_* 关键帧（animation.scss 8 + message 7 + button 3 + modal 3）。
const EXPECTED_ALL_KEYFRAMES = [
  'z_ani_background', 'z_ani_border_color', 'z_ani_btn_inactive', 'z_ani_btn_inactive_bg',
  'z_ani_btn_inactive_color', 'z_ani_color', 'z_ani_loading', 'z_ani_modal_flash',
  'z_ani_modal_size', 'z_ani_modal_translate', 'z_ani_msg_flash', 'z_ani_msg_flash_reverse',
  'z_ani_msg_hidden', 'z_ani_msg_opacity', 'z_ani_msg_opacity_reverse', 'z_ani_msg_size',
  'z_ani_msg_size_reverse', 'z_ani_outline_color', 'z_ani_outline_size', 'z_ani_size',
  'z_ani_skew_size',
]

const EXPECTED_ICONS = [
  'arrow-bottom', 'arrow-left', 'arrow-right', 'arrow-top', 'bold', 'caret-bottom',
  'caret-left', 'caret-right', 'caret-top', 'check', 'circle-minus', 'circle-plus',
  'close', 'error', 'home', 'info', 'invisible', 'italic', 'loading', 'minus',
  'plus', 'search', 'success', 'undo', 'visible',
]

function stripCssComments(text) {
  return text.replace(/\/\*[\s\S]*?\*\//g, '')
}
function stripScssLineComments(text) {
  return text.replace(/(^|[^:])\/\/[^\n]*/g, '$1')
}
function normalizeValue(value) {
  return value.replace(/\s+/g, ' ').trim().toLowerCase()
}
function parseCustomProps(text) {
  const map = new Map()
  const re = /(--z-[a-z0-9-]+)\s*:\s*([^;]+);/g
  let m
  while ((m = re.exec(text))) map.set(m[1], normalizeValue(m[2]))
  return map
}
function walk(dir, exts) {
  const out = []
  for (const name of readdirSync(dir)) {
    const p = resolve(dir, name)
    if (statSync(p).isDirectory()) {
      if (name === 'node_modules' || name === 'dist') continue
      out.push(...walk(p, exts))
    } else if (exts.some((e) => name.endsWith(e))) {
      out.push(p)
    }
  }
  return out
}
function diffSets(expected, actual) {
  const expectedSet = new Set(expected)
  return {
    missing: expected.filter((name) => !actual.has(name)),
    extra: [...actual].filter((name) => !expectedSet.has(name)),
  }
}
// 取出源码里所有 var(--z-*, fallback) 用法（按括号配对解析，fallback 里可含 rgba()/cubic-bezier() 的逗号）。
function extractVarUsages(text) {
  const out = []
  let i = 0
  while ((i = text.indexOf('var(', i)) !== -1) {
    let depth = 0
    let j = i + 4
    for (; j < text.length; j++) {
      if (text[j] === '(') depth++
      else if (text[j] === ')') { if (depth === 0) break; depth-- }
    }
    const inner = text.slice(i + 4, j)
    let d = 0
    let comma = -1
    for (let k = 0; k < inner.length; k++) {
      if (inner[k] === '(') d++
      else if (inner[k] === ')') d--
      else if (inner[k] === ',' && d === 0) { comma = k; break }
    }
    const name = (comma === -1 ? inner : inner.slice(0, comma)).trim()
    const fallback = comma === -1 ? null : inner.slice(comma + 1).trim()
    if (name.startsWith('--z-')) out.push({ name, fallback })
    i = j + 1
  }
  return out
}

const tokenDefs = new Map()
const presetDefs = new Map()
const refs = new Map()
const allKeyframes = new Set()
let iconNames = []

// ---------- 文件存在性 ----------
for (const file of [TOKENS_FILE, PRESET_FILE, ANIMATION_FILE, ICON_FILE, INDEX_CSS]) {
  if (!existsSync(file)) fail(`缺少文件 ${relative(ROOT, file)}`)
}

if (errors.length === 0) {
  // ---------- 1. tokens.css ----------
  const tokensCss = stripCssComments(readFileSync(TOKENS_FILE, 'utf8'))
  const rootBlocks = [...tokensCss.matchAll(/:root\s*\{([^}]*)\}/g)].map((m) => m[1])
  const declared = parseCustomProps(tokensCss)
  const totalDecls = [...tokensCss.matchAll(/(--z-[a-z0-9-]+)\s*:/g)].length
  const leftover = tokensCss.replace(/:root\s*\{[^}]*\}/g, '').trim()
  if (leftover) fail('tokens.css 只能包含 :root { ... } 默认声明，不要写其他选择器（preset 同理）')
  if (totalDecls !== declared.size) fail(`tokens.css 存在重复的 token 声明（共 ${totalDecls} 条，去重后 ${declared.size} 个）`)
  for (const block of rootBlocks) for (const [k, v] of parseCustomProps(block)) tokenDefs.set(k, v)
  if (tokenDefs.size !== declared.size) fail('tokens.css 有 token 定义不在 :root 块内')
  const missingExpected = Object.keys(EXPECTED_DEFAULTS).filter((k) => !tokenDefs.has(k))
  const changedDefaults = Object.entries(EXPECTED_DEFAULTS).filter(([k, v]) => tokenDefs.has(k) && tokenDefs.get(k) !== normalizeValue(v))
  if (missingExpected.length) fail(`tokens.css 缺少上游默认 token：${missingExpected.join(', ')}`)
  for (const [k, expected] of changedDefaults) fail(`默认值被改动 ${k}：期望 ${expected}，实际 ${tokenDefs.get(k)}`)
  for (const k of tokenDefs.keys()) {
    if (!(k in EXPECTED_DEFAULTS)) warn(`tokens.css 新增 token ${k} 未登记到 EXPECTED_DEFAULTS（请同步维护 theme-check）`)
  }

  // ---------- 2. index.css 引入顺序 ----------
  const indexCss = readFileSync(INDEX_CSS, 'utf8')
  const imports = [...indexCss.matchAll(/@import\s+['"]([^'"]+)['"]/g)].map((m) => m[1])
  const tokensImport = imports.findIndex((p) => p.includes('theme/tokens.css'))
  if (tokensImport === -1) fail("packages/index.css 没有引入 zenless-ui/theme/tokens.css")
  else if (tokensImport !== 0) fail('packages/index.css 中 tokens.css 必须是第一个 @import，保证默认 token 先注入')
  if (imports.some((p) => p.includes('preset-blog'))) fail('packages/index.css 不应引入 preset-blog.css（默认构建不能带 Blog 主题）')

  // ---------- 3. 组件引用与 tokens.css 的对应 ----------
  const componentFiles = walk(PACKAGES, ['.scss', '.css']).filter((p) => p !== TOKENS_FILE && p !== PRESET_FILE)
  const varScss = readFileSync(resolve(THEME_DIR, 'var.scss'), 'utf8')
  const sassVars = new Map([...varScss.matchAll(/^\$--([a-z0-9-]+):\s*([^;]+);/gm)].map((m) => [m[1], m[2].trim()]))
  for (const file of componentFiles) {
    const raw = readFileSync(file, 'utf8')
    const text = file.endsWith('.scss') ? stripScssLineComments(stripCssComments(raw)) : stripCssComments(raw)
    for (const m of text.matchAll(/var\(\s*(--z-[a-z0-9-]+)/g)) {
      const name = m[1]
      refs.set(name, (refs.get(name) || 0) + 1)
      if (!tokenDefs.has(name)) fail(`${relative(ROOT, file)} 引用了 tokens.css 中未定义的 ${name}`)
    }
    // 回退值（var 的第二参数）必须等于 tokens.css 默认值：保证不加载 tokens.css 时默认视觉也不变。
    for (const { name, fallback } of extractVarUsages(text)) {
      if (!fallback) continue
      let fb = fallback
      if (fb.startsWith('#{$--') && fb.endsWith('}')) {
        const sassName = fb.slice(5, -1)
        const sassValue = sassVars.get(sassName)
        if (sassValue === undefined) { fail(`${relative(ROOT, file)} 中 ${name} 的回退变量 $--${sassName} 未在 var.scss 定义`); continue }
        fb = sassValue
      }
      if (fb.startsWith('$')) continue
      const tokenValue = tokenDefs.get(name)
      if (tokenValue !== undefined && normalizeValue(fb) !== tokenValue) {
        fail(`${relative(ROOT, file)} 中 ${name} 的回退值 ${fb} 与 tokens.css 默认值 ${tokenValue} 不一致（默认视觉会变）`)
      }
    }
  }
  const unusedTokens = [...tokenDefs.keys()].filter((k) => !refs.has(k))
  if (unusedTokens.length) info(`tokens.css 中未被组件 SCSS 引用的 token（供站点/消费者使用）：${unusedTokens.join(', ')}`)

  // ---------- 4. preset-blog.css ----------
  const presetCss = stripCssComments(readFileSync(PRESET_FILE, 'utf8'))
  const presetRootBlocks = [...presetCss.matchAll(/:root\s*\{([^}]*)\}/g)].map((m) => m[1])
  const presetDecls = [...presetCss.matchAll(/(--z-[a-z0-9-]+)\s*:/g)].length
  const presetLeftover = presetCss.replace(/:root\s*\{[^}]*\}/g, '').trim()
  if (presetLeftover) fail('preset-blog.css 只能包含 :root { --z-*: ...; } 覆盖，不要包含布局/组件规则')
  if (presetDecls !== parseCustomProps(presetCss).size) fail('preset-blog.css 存在重复的 token 覆盖')
  for (const block of presetRootBlocks) for (const [k, v] of parseCustomProps(block)) presetDefs.set(k, v)
  for (const [k, v] of presetDefs) {
    if (!tokenDefs.has(k)) fail(`preset-blog.css 覆盖了 tokens.css 中不存在默认定义的 ${k}`)
    if (!v) fail(`preset-blog.css 中 ${k} 的值为空`)
  }
  for (const m of presetCss.matchAll(/var\(\s*(--z-[a-z0-9-]+)/g)) {
    if (!tokenDefs.has(m[1])) fail(`preset-blog.css 引用了 tokens.css 中未定义的 ${m[1]}`)
  }
  const presetUnused = [...presetDefs.keys()].filter((k) => !refs.has(k) && !k.startsWith('--z-focus-ring-'))
  if (presetUnused.length) warn(`preset-blog.css 覆盖了组件未使用的 token：${presetUnused.join(', ')}`)

  // ---------- 5. z_ani_* 名字集合 ----------
  const scssFiles = walk(PACKAGES, ['.scss'])
  const aniNames = new Set()
  for (const file of scssFiles) {
    const text = stripScssLineComments(stripCssComments(readFileSync(file, 'utf8')))
    for (const m of text.matchAll(/@keyframes\s+(z_ani_[a-z0-9_]+)/g)) allKeyframes.add(m[1])
    for (const m of text.matchAll(/\b(z_ani_[a-z0-9_]+)\b/g)) aniNames.add(m[1])
  }
  const animText = stripScssLineComments(stripCssComments(readFileSync(ANIMATION_FILE, 'utf8')))
  const animKeyframes = new Set([...animText.matchAll(/@keyframes\s+(z_ani_[a-z0-9_]+)/g)].map((m) => m[1]))
  const animDiff = diffSets(EXPECTED_ANIMATION_KEYFRAMES, animKeyframes)
  if (animDiff.missing.length || animDiff.extra.length) {
    fail(`animation.scss 的 z_ani_* 名字集合与上游不一致：缺少 [${animDiff.missing.join(', ')}]，多出 [${animDiff.extra.join(', ')}]`)
  }
  const allDiff = diffSets(EXPECTED_ALL_KEYFRAMES, allKeyframes)
  if (allDiff.missing.length || allDiff.extra.length) {
    fail(`packages 内 z_ani_* 关键帧集合与上游不一致：缺少 [${allDiff.missing.join(', ')}]，多出 [${allDiff.extra.join(', ')}]`)
  }
  const dangling = [...aniNames].filter((name) => !allKeyframes.has(name))
  if (dangling.length) fail(`以下 z_ani_* 被引用但没有对应 @keyframes 定义：${dangling.join(', ')}`)
  const loadingBlock = animText.match(/@keyframes\s+z_ani_loading\s*\{([\s\S]*?)\n\}/)
  if (!loadingBlock) fail('animation.scss 缺少 z_ani_loading')
  else {
    const fromCount = (loadingBlock[1].match(/\bfrom\s*\{/g) || []).length
    const toCount = (loadingBlock[1].match(/\bto\s*\{/g) || []).length
    if (fromCount !== 1 || toCount !== 1) fail(`z_ani_loading 应为 from → to 各 1 个，实际 from=${fromCount}, to=${toCount}`)
  }

  // ---------- 6. icon.css ----------
  const iconCss = stripCssComments(readFileSync(ICON_FILE, 'utf8'))
  const iconSelectors = [...iconCss.matchAll(/\.z-icon-([a-z0-9-]+)::before\s*\{/g)].map((m) => m[1])
  iconNames = [...new Set(iconSelectors)]
  if (iconSelectors.length !== iconNames.length) {
    const dup = iconSelectors.filter((name, i) => iconSelectors.indexOf(name) !== i)
    fail(`icon.css 存在重复的图标声明：${[...new Set(dup)].join(', ')}`)
  }
  const iconDiff = diffSets(EXPECTED_ICONS, new Set(iconNames))
  if (iconDiff.missing.length || iconDiff.extra.length) {
    fail(`icon.css 图标名集合与上游不一致：缺少 [${iconDiff.missing.join(', ')}]，多出 [${iconDiff.extra.join(', ')}]`)
  }
  const loadingContent = (iconCss.match(/\.z-icon-loading::before\s*\{[^}]*content:\s*'([^']+)'/) || [])[1] || ''
  if (loadingContent.length !== 5 || loadingContent.charCodeAt(0) !== 92 || loadingContent.slice(1) !== 'e2e7') {
    fail(`icon.css 的 .z-icon-loading 应保留生效值 e2e7（实际 ${JSON.stringify(loadingContent)}）`)
  }
}

console.log('ZZZLibraryUI theme-check')
console.log('='.repeat(64))
for (const line of infos) console.log(`  info  ${line}`)
for (const line of warnings) console.log(`  WARN  ${line}`)
for (const line of errors) console.log(`  FAIL  ${line}`)
console.log('='.repeat(64))
if (errors.length > 0) {
  console.error(`theme-check 失败：${errors.length} 个错误，${warnings.length} 个警告`)
  process.exit(1)
}
console.log(`theme-check 通过：tokens ${tokenDefs.size} 个，预设覆盖 ${presetDefs.size} 个，组件引用 token ${refs.size} 个，z_ani 关键帧 ${allKeyframes.size} 个，图标 ${iconNames.length} 个，警告 ${warnings.length} 个`)
