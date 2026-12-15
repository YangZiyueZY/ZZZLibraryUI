<template>
  <div
    ref="rootRef"
    :class="['z-dropdown', {
      [`z-dropdown--${size}`]: size,
      'is-visible': visible,
      'is-bold': zenless.isBold
    }]"
    aria-haspopup="menu"
    :aria-expanded="visible ? 'true' : 'false'"
    @mousedown.stop
    @mouseenter="onHoverHandler"
    @mouseleave="onLeaveHandler"
    @click="onClickHandler"
    @keydown="onRootKeydown"
  >
    <slot></slot>
    <div
      ref="contentRef"
      class="z-dropdown__content"
      role="menu"
      :aria-hidden="visible ? 'false' : 'true'"
      :inert="!visible"
    >
      <slot name="dropdown"></slot>
    </div>
  </div>
</template>

<script setup>
import { nextTick, onBeforeUnmount, provide, ref } from 'vue'
import { useZenless } from 'zenless-ui/index'
import { zenlessSizes } from 'zenless-ui/constants'
import { dropdownTriggers, dropdownContextKey } from './constants'

defineOptions({
  name: 'ZDropdown'
})

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])'
].join(',')

const zenless = useZenless()
const props = defineProps({
  trigger: {
    type: String,
    default: 'hover',
    validator: (v) => dropdownTriggers.includes(v)
  },
  disabled: Boolean,
  size: {
    type: String,
    validator: (v) => zenlessSizes.includes(v)
  },
  hideOnCommand: {
    type: Boolean,
    default: true
  }
})
const visible = ref(false)
const emits = defineEmits(['command', 'trigger'])
const rootRef = ref(null)
const contentRef = ref(null)

// 打开时记录触发元素，Esc / 命令收起时把焦点还回去。
let triggerElement = null
// document 级监听只绑定一份，关闭与卸载时统一移除。
let listenersBound = false

const getFocusableElements = (container) => {
  if (!container || typeof container.querySelectorAll !== 'function') return []
  return Array.from(container.querySelectorAll(FOCUSABLE_SELECTOR))
}

const resolveTriggerElement = () => {
  const root = rootRef.value
  if (!root) return null
  const content = contentRef.value
  const inContent = (el) => !!(content && content.contains(el))
  if (typeof document !== 'undefined') {
    const active = document.activeElement
    if (active && active !== root && root.contains(active) && !inContent(active)) return active
  }
  return getFocusableElements(root).find((el) => !inContent(el)) || null
}

const restoreTriggerFocus = () => {
  const root = rootRef.value
  if (!root) return
  const target = triggerElement && triggerElement.isConnected && root.contains(triggerElement)
    ? triggerElement
    : resolveTriggerElement()
  triggerElement = null
  if (target && typeof target.focus === 'function') target.focus()
}

const getMenuItems = () => {
  const content = contentRef.value
  if (!content) return []
  return Array.from(content.querySelectorAll('[role="menuitem"]')).filter((el) => (
    !el.hasAttribute('disabled') && el.getAttribute('aria-disabled') !== 'true'
  ))
}

const focusMenuItem = (index) => {
  const items = getMenuItems()
  if (!items.length) return
  const target = items[((index % items.length) + items.length) % items.length]
  if (target && typeof target.focus === 'function') target.focus()
}

const onDocumentMousedown = (event) => {
  if (!visible.value) return
  const root = rootRef.value
  if (root && event.target instanceof Node && root.contains(event.target)) return
  closeMenu()
}

const onDocumentKeydown = (event) => {
  if (event.key !== 'Escape' && event.key !== 'Esc') return
  if (event.defaultPrevented || event.isComposing) return
  if (!visible.value) return
  event.preventDefault()
  closeMenu({ restoreFocus: true })
}

const bindDocumentListeners = () => {
  if (listenersBound || typeof document === 'undefined') return
  document.addEventListener('mousedown', onDocumentMousedown)
  document.addEventListener('keydown', onDocumentKeydown)
  listenersBound = true
}

const removeDocumentListeners = () => {
  if (typeof document === 'undefined') return
  document.removeEventListener('mousedown', onDocumentMousedown)
  document.removeEventListener('keydown', onDocumentKeydown)
  listenersBound = false
}

const openMenu = () => {
  if (props.disabled || visible.value) return
  triggerElement = resolveTriggerElement()
  visible.value = true
  bindDocumentListeners()
  emits('trigger', true)
}

const closeMenu = ({ restoreFocus = false } = {}) => {
  removeDocumentListeners()
  if (!visible.value) return
  visible.value = false
  emits('trigger', false)
  if (restoreFocus) restoreTriggerFocus()
}

const onHoverHandler = () => {
  if (props.disabled) return
  if (props.trigger !== 'hover') return
  openMenu()
}
const onLeaveHandler = () => {
  if (props.disabled) return
  if (props.trigger !== 'hover') return
  closeMenu()
}

const onRootKeydown = (event) => {
  if (event.defaultPrevented || event.isComposing) return
  if (event.key === 'Escape' || event.key === 'Esc') {
    if (!visible.value) return
    event.preventDefault()
    closeMenu({ restoreFocus: true })
    return
  }
  if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
  if (event.altKey || event.ctrlKey || event.metaKey) return
  if (props.disabled) return
  if (!visible.value) {
    // 关闭时：ArrowDown 打开并聚焦第一项；ArrowUp 不处理（保留页面默认滚动）。
    if (event.key !== 'ArrowDown') return
    event.preventDefault()
    openMenu()
    nextTick(() => focusMenuItem(0))
    return
  }
  event.preventDefault()
  const items = getMenuItems()
  if (!items.length) return
  const currentIndex = typeof document !== 'undefined' ? items.indexOf(document.activeElement) : -1
  let nextIndex
  if (currentIndex < 0) {
    nextIndex = event.key === 'ArrowDown' ? 0 : items.length - 1
  } else {
    nextIndex = currentIndex + (event.key === 'ArrowDown' ? 1 : -1)
  }
  focusMenuItem(nextIndex)
}

const onClickHandler = () => {
  if (props.disabled) return
  if (props.trigger !== 'click') return
  if (visible.value) return
  openMenu()
}

const handleItemClick = (command) => {
  if (props.disabled) return
  if (props.hideOnCommand) {
    // 选中后若焦点在面板内，收起时还给触发元素，避免焦点停在已隐藏的菜单项上。
    const active = typeof document !== 'undefined' ? document.activeElement : null
    const restoreFocus = !!(active && contentRef.value && contentRef.value.contains(active))
    closeMenu({ restoreFocus })
  }
  emits('command', command)
}

provide(dropdownContextKey, {
  handleItemClick
})

onBeforeUnmount(() => {
  removeDocumentListeners()
  triggerElement = null
})
</script>

<style scoped>
@import './dropdown.scss';
</style>
