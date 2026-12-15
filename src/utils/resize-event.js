const resizeHandler = (entries) => {
  for (const entry of entries) {
    const listeners = entry.target.__resizeListeners__ || []
    if (listeners.length > 0) {
      listeners.forEach((callback) => { callback() })
    }
  }
}

const debounce = (delay, callback) => {
  let timer = null
  return (...args) => {
    if (timer !== null) clearTimeout(timer)
    timer = setTimeout(() => {
      timer = null
      callback(...args)
    }, delay)
  }
}

const getResizeObserver = () => {
  if (typeof ResizeObserver !== 'undefined') return ResizeObserver
  if (typeof window !== 'undefined' && typeof window.ResizeObserver !== 'undefined') {
    return window.ResizeObserver
  }
  return null
}

export const addResizeListener = (element, callback) => {
  if (!element || typeof callback !== 'function') return
  const ResizeObserverImpl = getResizeObserver()
  if (!ResizeObserverImpl) return

  if (!Array.isArray(element.__resizeListeners__)) {
    element.__resizeListeners__ = []
  }
  if (!element.__resizeObserver__) {
    element.__resizeObserver__ = new ResizeObserverImpl(debounce(16, resizeHandler))
    element.__resizeObserver__.observe(element)
  }
  element.__resizeListeners__.push(callback)
}

export const removeResizeListener = (element, callback) => {
  if (!element || !Array.isArray(element.__resizeListeners__)) return
  const index = element.__resizeListeners__.indexOf(callback)
  if (index > -1) element.__resizeListeners__.splice(index, 1)
  if (element.__resizeListeners__.length === 0) {
    const observer = element.__resizeObserver__
    if (observer && typeof observer.disconnect === 'function') observer.disconnect()
    element.__resizeObserver__ = null
  }
}
