const COLOR_ANIMATION_NAMES = [
  'z_ani_background',
  'z_ani_border_color',
  'z_ani_color',
  'z_ani_outline_color'
]

const SIZE_ANIMATION_NAMES = [
  'z_ani_size',
  'z_ani_skew_size',
  'z_ani_outline_size'
]

const getDocument = () => (typeof document !== 'undefined' ? document : null)

const getRequestAnimationFrame = () => {
  if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
    return window.requestAnimationFrame.bind(window)
  }
  if (typeof requestAnimationFrame === 'function') return requestAnimationFrame
  return null
}

const getCancelAnimationFrame = () => {
  if (typeof window !== 'undefined' && typeof window.cancelAnimationFrame === 'function') {
    return window.cancelAnimationFrame.bind(window)
  }
  if (typeof cancelAnimationFrame === 'function') return cancelAnimationFrame
  return null
}

let rafId = null
let started = false
let visibilityListening = false

const isHidden = () => {
  const doc = getDocument()
  return !!doc && doc.visibilityState === 'hidden'
}

const cancelLoop = () => {
  if (rafId === null) return
  const cancel = getCancelAnimationFrame()
  cancel && cancel(rafId)
  rafId = null
}

const syncAnimations = () => {
  const doc = getDocument()
  if (!doc || typeof doc.getAnimations !== 'function') return

  const animations = doc.getAnimations()
  if (!animations || animations.length === 0) return

  let colorCurTime
  let sizeCurTime

  animations
    .slice()
    .sort((p, n) => (p.startTime ?? Infinity) - (n.startTime ?? Infinity))
    .forEach((item) => {
      if (COLOR_ANIMATION_NAMES.includes(item.animationName)) {
        colorCurTime ? (item.currentTime = colorCurTime) : (colorCurTime = item.currentTime)
      } else if (SIZE_ANIMATION_NAMES.includes(item.animationName)) {
        sizeCurTime ? (item.currentTime = sizeCurTime) : (sizeCurTime = item.currentTime)
      }
    })
}

const scheduleLoop = () => {
  if (!started || rafId !== null || isHidden()) return
  const raf = getRequestAnimationFrame()
  if (!raf) return
  rafId = raf(loop)
}

const loop = () => {
  rafId = null
  if (!started || isHidden()) return
  syncAnimations()
  scheduleLoop()
}

const handleVisibilityChange = () => {
  if (!started) return
  if (isHidden()) {
    cancelLoop()
  } else {
    scheduleLoop()
  }
}

export const startAnimationSync = () => {
  if (started) return
  const doc = getDocument()
  if (!doc || typeof doc.getAnimations !== 'function') return
  if (!getRequestAnimationFrame()) return

  started = true
  if (!visibilityListening && typeof doc.addEventListener === 'function') {
    visibilityListening = true
    doc.addEventListener('visibilitychange', handleVisibilityChange)
  }
  scheduleLoop()
}

export const stopAnimationSync = () => {
  if (!started) return
  started = false
  cancelLoop()
  if (visibilityListening) {
    const doc = getDocument()
    if (doc && typeof doc.removeEventListener === 'function') {
      doc.removeEventListener('visibilitychange', handleVisibilityChange)
    }
    visibilityListening = false
  }
}
