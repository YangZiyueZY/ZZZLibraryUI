#!/usr/bin/env node
// SSR smoke test for the ZZZLibraryUI build output.
// Usage (after building dist): node scripts/ssr-smoke.mjs

import { existsSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { createSSRApp, defineComponent, h } from 'vue'
import { renderToString } from 'vue/server-renderer'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const distPath = resolve(root, 'dist/index.js')

const results = []
const warnings = []
let failed = 0

const originalWarn = console.warn
const originalError = console.error
console.warn = (...args) => { warnings.push(`[warn] ${args.map(String).join(' ')}`) }
console.error = (...args) => { warnings.push(`[error] ${args.map(String).join(' ')}`) }

const record = (name, ok, detail = '') => {
  results.push({ name, ok, detail })
  if (!ok) failed += 1
}

const formatError = (err) => {
  if (!err) return 'unknown error'
  const message = err.message || String(err)
  return message.split('\n')[0].slice(0, 220)
}

const slotWarningPattern = /Slot "[^"]+" invoked outside of the render function/

async function runCase(name, fn, expect) {
  const warningStart = warnings.length
  try {
    const html = await fn()
    const localWarnings = warnings.slice(warningStart)
    const slotWarning = localWarnings.find((item) => slotWarningPattern.test(item))
    if (slotWarning) {
      throw new Error(`Vue slot warning: ${slotWarning}`)
    }
    if (typeof html !== 'string' || html.length === 0) {
      throw new Error('empty SSR output')
    }
    if (expect && !expect.test(html)) {
      throw new Error(`SSR output missing expected ${expect}`)
    }
    const suffix = localWarnings.length > 0 ? ` (${localWarnings.length} warning)` : ''
    record(name, true, `SSR_OK${suffix}`)
  } catch (err) {
    record(name, false, formatError(err))
  }
}

let lib = null
try {
  if (!existsSync(distPath)) {
    throw new Error(`missing build output: ${distPath} (run pnpm build first)`)
  }
  lib = await import(pathToFileURL(distPath).href)
  const requiredExports = ['default', 'ZScrollbar', 'ZSelect', 'ZModal', 'ZDrawer', 'ZMenu', 'ZTable', 'ZMessage', 'useMessage', 'useZenless']
  const missing = requiredExports.filter((key) => !(key in lib))
  if (missing.length > 0) throw new Error(`missing exports: ${missing.join(', ')}`)
  if (!lib.default || typeof lib.default.install !== 'function') throw new Error('default export has no install()')
  record('import dist/index.js (Node)', true, 'NO_REFERENCE_ERROR')
} catch (err) {
  console.warn = originalWarn
  console.error = originalError
  record('import dist/index.js (Node)', false, formatError(err))
  printReport()
  process.exit(1)
}

const importComponent = (name) => {
  const component = lib[name]
  if (!component) throw new Error(`missing component export: ${name}`)
  return component
}

function createAppWithVNode(vnode, pluginOptions) {
  const app = createSSRApp({ render: () => vnode })
  if (pluginOptions === undefined) {
    app.use(lib.default)
  } else {
    app.use(lib.default, pluginOptions)
  }
  return app
}

const renderVNode = async (vnode, pluginOptions) => renderToString(createAppWithVNode(vnode, pluginOptions))

// --- Required components -------------------------------------------------

await runCase('ZScrollbar', () => renderVNode(
  h(importComponent('ZScrollbar'), null, { default: () => [h('div', 'scroll content')] })
), /z-scrollbar/)

await runCase('ZSelect + ZOption', () => renderVNode(
  h(importComponent('ZSelect'), { modelValue: '', placeholder: 'Pick one' }, {
    default: () => [
      h(importComponent('ZOption'), { label: 'One', value: 'one' }),
      h(importComponent('ZOption'), { label: 'Two', value: 'two' })
    ]
  })
), /z-select/)

await runCase('ZModal', () => renderVNode(
  h(importComponent('ZModal'), { modelValue: true, title: 'Modal' }, { default: () => [h('div', 'modal body')] })
), /z-modal/)

await runCase('ZDrawer', () => renderVNode(
  h(importComponent('ZDrawer'), { modelValue: true, title: 'Drawer' }, { default: () => [h('div', 'drawer body')] })
), /z-modal/)

await runCase('ZMenu + ZMenuItem + ZSubMenu', () => renderVNode(
  h(importComponent('ZMenu'), null, {
    default: () => [
      h(importComponent('ZMenuItem'), { name: 'a', title: 'A' }),
      h(importComponent('ZSubMenu'), { name: 'sub', title: 'Sub' }, {
        default: () => [h(importComponent('ZMenuItem'), { name: 'b', title: 'B' })]
      })
    ]
  })
), /z-menu/)

await runCase('ZTable (:data="[]", no slot)', () => renderVNode(
  h(importComponent('ZTable'), { data: [] })
), /z-table/)

await runCase('ZTable + ZTableColumn', () => renderVNode(
  h(importComponent('ZTable'), { data: [{ a: 1, b: 2 }] }, {
    default: () => [
      h(importComponent('ZTableColumn'), { prop: 'a', label: 'A' }),
      h(importComponent('ZTableColumn'), { prop: 'b', label: 'B' })
    ]
  })
), /z-table/)

// --- Remaining components ------------------------------------------------

const componentCases = [
  ['ZIcon', () => h(importComponent('ZIcon'), { name: 'star', color: 'primary' }), /z-icon/],
  ['ZButton', () => h(importComponent('ZButton'), { type: 'primary' }, { default: () => 'Button' }), /z-button/],
  ['ZLink', () => h(importComponent('ZLink'), { href: '#link' }, { default: () => 'Link' }), /z-link/],
  ['ZCollapse + ZCollapseItem', () => h(importComponent('ZCollapse'), { modelValue: ['a'] }, {
    default: () => [h(importComponent('ZCollapseItem'), { name: 'a', title: 'One' }, { default: () => 'content' })]
  }), /z-collapse/],
  ['ZBacktop', () => h(importComponent('ZBacktop')), /z-button/],
  ['ZTag', () => h(importComponent('ZTag'), { closable: true }, { default: () => 'Tag' }), /z-tag/],
  ['ZBadge', () => h(importComponent('ZBadge'), { value: 3 }, { default: () => 'Badge' }), /z-badge/],
  ['ZTabs + ZTabPanel', () => h(importComponent('ZTabs'), { modelValue: 't1' }, {
    default: () => [
      h(importComponent('ZTabPanel'), { name: 't1', label: 'Tab 1' }, { default: () => 'panel 1' }),
      h(importComponent('ZTabPanel'), { name: 't2', label: 'Tab 2' }, { default: () => 'panel 2' })
    ]
  }), /z-tabs/],
  ['ZTooltip', () => h(importComponent('ZTooltip'), { content: 'tip' }, { default: () => 'hover' }), /z-tooltip/],
  ['ZRadio', () => h(importComponent('ZRadio'), { value: 'r1', label: 'Radio 1' }), /Radio 1/],
  ['ZRadioGroup + ZRadio + ZRadioButton', () => h(importComponent('ZRadioGroup'), { modelValue: 'r1' }, {
    default: () => [
      h(importComponent('ZRadio'), { value: 'r1', label: 'Radio 1' }),
      h(importComponent('ZRadioButton'), { value: 'r2', label: 'Radio 2' })
    ]
  }), /z-radio-group/],
  ['ZCheckbox', () => h(importComponent('ZCheckbox'), { label: 'Check Label' }), /Check Label/],
  ['ZCheckboxGroup + ZCheckbox + ZCheckboxButton', () => h(importComponent('ZCheckboxGroup'), { modelValue: ['c1'] }, {
    default: () => [
      h(importComponent('ZCheckbox'), { value: 'c1', label: 'Check 1' }),
      h(importComponent('ZCheckboxButton'), { value: 'c2', label: 'Check 2' })
    ]
  }), /z-radio-group/],
  ['ZSlider', () => h(importComponent('ZSlider'), { modelValue: 30 }), /z-slider/],
  ['ZSwitch', () => h(importComponent('ZSwitch'), { modelValue: true }), /z-switch/],
  ['ZInput', () => h(importComponent('ZInput'), { modelValue: 'hello', placeholder: 'type' }), /z-input/],
  ['ZTextarea', () => h(importComponent('ZTextarea'), { modelValue: 'hello', autoSize: true }), /z-input/],
  ['ZDropdown + ZDropdownItem', () => h(importComponent('ZDropdown'), null, {
    default: () => 'trigger',
    dropdown: () => [h(importComponent('ZDropdownItem'), { command: 'x' }, { default: () => 'Item' })]
  }), /z-dropdown/],
  ['ZPagination', () => h(importComponent('ZPagination'), { total: 50, modelValue: 1 }), /z-pagination/],
  ['ZCard', () => h(importComponent('ZCard'), { title: 'Card', content: 'Content' }), /z-card/],
  ['ZMessage component', () => h(importComponent('ZMessage'), { message: 'hello', type: 'success' }), /z-message/],
  ['ZProgress', () => h(importComponent('ZProgress'), { percent: 50 }), /z-progress/],
  ['ZForm + ZFormItem', () => h(importComponent('ZForm'), { labelWidth: 80 }, {
    default: () => [h(importComponent('ZFormItem'), { label: 'Name' }, { default: () => 'field' })]
  }), /z-form/],
  ['ZPattern', () => h(importComponent('ZPattern'), { type: 'stripes' }), /z-pattern/]
]

for (const [name, factory, expect] of componentCases) {
  await runCase(name, () => renderVNode(factory()), expect)
}

// --- Non-render assertions -----------------------------------------------

await runCase('ZMessage is-bold (injected context)', () => renderVNode(
  h(importComponent('ZMessage'), { message: 'bold', type: 'warning' }),
  { isBold: true }
), /is-bold/)

await runCase('useMessage() safe without DOM', async () => {
  const message = lib.useMessage()
  if (typeof message !== 'function') throw new Error('useMessage() did not return a function')
  for (const method of ['success', 'warning', 'error']) {
    if (typeof message[method] !== 'function') throw new Error(`useMessage().${method} is not a function`)
  }
  message('hello')
  message.success('ok')
  message.warning({ message: 'warn', duration: 10 })
  message.error('err')
  const msgExport = lib.ZMessage
  if (!msgExport || typeof msgExport.install !== 'function') throw new Error('ZMessage named export missing install()')
  return 'safe-noop'
}, /safe-noop/)

await runCase('context: defaults + per-install isolation', async () => {
  const Probe = defineComponent({
    name: 'ContextProbe',
    setup() {
      const ctx = lib.useZenless()
      return () => h('span', `${ctx.isBold}|${ctx.isItalic}|${ctx.locale.name}`)
    }
  })
  const appA = createSSRApp({ render: () => h(Probe) })
  const appB = createSSRApp({ render: () => h(Probe) })
  appA.use(lib.default, { isBold: true, isItalic: false, locale: lib.locale.en })
  appB.use(lib.default)
  const htmlA = await renderToString(appA)
  const htmlB = await renderToString(appB)
  if (!htmlA.includes('true|false|en')) throw new Error(`custom options not applied: ${htmlA}`)
  if (!htmlB.includes('false|true|zh-cn')) throw new Error(`defaults not applied: ${htmlB}`)
  return 'context-isolated'
}, /context-isolated/)

// --- Report --------------------------------------------------------------

function printReport() {
  console.warn = originalWarn
  console.error = originalError
  const width = Math.max(...results.map((item) => item.name.length), 10)
  console.log('SSR smoke test (dist/index.js + vue/server-renderer)')
  for (const item of results) {
    const status = item.ok ? 'PASS' : 'FAIL'
    console.log(`  ${item.name.padEnd(width)}  ${status}${item.detail ? `  ${item.detail}` : ''}`)
  }
  if (warnings.length > 0) {
    console.log(`  warnings captured: ${warnings.length}`)
    for (const warning of warnings.slice(0, 10)) {
      console.log(`    ${warning.split('\n')[0].slice(0, 220)}`)
    }
  }
  const passed = results.filter((item) => item.ok).length
  console.log(`  ${passed}/${results.length} checks passed`)
  if (failed > 0) {
    console.log(`  RESULT: FAIL (${failed} failing)`)
  } else {
    console.log('  RESULT: PASS')
  }
}

printReport()
process.exit(failed > 0 ? 1 : 0)
