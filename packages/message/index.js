import { createVNode, getCurrentInstance, inject, render } from 'vue'
import { zenlessContextKey } from '../constants'
import ZMessage from './message.vue'

ZMessage.install = function(app) {
  app.component(ZMessage.name, ZMessage)
}

const DEFAULT_DURATION = 3000
const HIDE_FALLBACK_DURATION = 420
const REMOVE_FALLBACK_DELAY = 1000

const normalizePayload = (payload, type) => {
  let message = ''
  let duration = DEFAULT_DURATION
  if (typeof payload === 'string') {
    message = payload
  } else if (payload && typeof payload === 'object') {
    message = payload.message
    if (!type && payload.type) type = payload.type
    if (payload.duration !== undefined && payload.duration !== null) duration = +payload.duration
  }
  return { message, type, duration }
}

const createMessage = (payload, type, context) => {
  if (typeof document === 'undefined' || !document.body) return

  const { message, type: resolvedType, duration } = normalizePayload(payload, type)
  const vnode = createVNode(ZMessage, {
    message,
    type: resolvedType,
    isBold: !!(context && context.isBold)
  })
  const container = document.createElement('div')
  render(vnode, container)

  const msgElm = container.firstElementChild
  if (!msgElm) return

  let hideTimer = null
  let removeTimer = null
  let removed = false

  const cleanupTimers = () => {
    if (hideTimer !== null) {
      clearTimeout(hideTimer)
      hideTimer = null
    }
    if (removeTimer !== null) {
      clearTimeout(removeTimer)
      removeTimer = null
    }
  }
  const remove = () => {
    if (removed) return
    removed = true
    cleanupTimers()
    if (msgElm.parentNode) msgElm.parentNode.removeChild(msgElm)
    render(null, container)
  }

  document.body.appendChild(msgElm)

  hideTimer = setTimeout(() => {
    hideTimer = null
    if (removed) return
    msgElm.classList.add('hidden')

    let animations = []
    if (typeof msgElm.getAnimations === 'function') {
      try {
        animations = msgElm.getAnimations() || []
      } catch (err) {
        animations = []
      }
    }
    const animation = animations.length > 0 ? animations[0] : null
    if (animation && animation.finished && typeof animation.finished.then === 'function') {
      animation.finished.then(remove, remove)
      removeTimer = setTimeout(remove, REMOVE_FALLBACK_DELAY)
    } else {
      removeTimer = setTimeout(remove, HIDE_FALLBACK_DURATION)
    }
  }, duration)
}

export const useMessage = () => {
  const instance = getCurrentInstance()
  const context = instance ? inject(zenlessContextKey, null) : null
  const message = (payload, type) => createMessage(payload, type, context)
  message.success = (payload) => createMessage(payload, 'success', context)
  message.warning = (payload) => createMessage(payload, 'warning', context)
  message.error = (payload) => createMessage(payload, 'error', context)
  return message
}

export { ZMessage }
export default ZMessage
