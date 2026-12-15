let scrollbarWidth

export default () => {
  if (scrollbarWidth !== undefined) return scrollbarWidth

  const doc = typeof document !== 'undefined' ? document : null
  if (!doc || !doc.body || typeof doc.createElement !== 'function') {
    scrollbarWidth = 0
    return scrollbarWidth
  }

  const outer = doc.createElement('div')
  outer.style.visibility = 'hidden'
  outer.style.width = '100px'
  outer.style.overflow = 'scroll'
  doc.body.appendChild(outer)

  try {
    const inner = doc.createElement('div')
    inner.style.width = '100%'
    outer.appendChild(inner)

    const outerWidth = outer.offsetWidth
    const innerWidth = inner.offsetWidth
    scrollbarWidth = outerWidth - innerWidth
  } catch (err) {
    scrollbarWidth = 0
  } finally {
    if (outer.parentNode) outer.parentNode.removeChild(outer)
  }

  return scrollbarWidth
}
