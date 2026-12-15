<template>
  <div ref="barRef" :class="[
    'z-scrollbar__bar',
    {
      'z-scrollbar__horizontal': horizontal,
      'z-scrollbar__vertical': !horizontal
    }
  ]" :style="barStyle">
    <i :class="[{
      'z-icon-caret-left': horizontal,
      'z-icon-caret-top': !horizontal
    }]"></i>
    <div class="z-scrollbar__thumb" @mousedown="clickThumbHandler">
      <div ref="trackRef" class="z-scrollbar__track" :style="{
        transform: `translate${barCtx.axis}(${move}%)`,
        [barCtx.size]: size
      }" @mousedown="clickTrackHandler"></div>
    </div>
    <i :class="[{
      'z-icon-caret-right': horizontal,
      'z-icon-caret-bottom': !horizontal
    }]"></i>
  </div>
</template>

<script setup>
import { computed, ref, inject, onBeforeUnmount } from 'vue'
import { scrollbarContextKey, barContext } from './constants'

defineOptions({
  name: 'ZScrollbarBar'
})

const props = defineProps({
  horizontal: Boolean,
  move: Number,
  size: String
})

const barRef = ref(null)
const trackRef = ref(null)
const axisPoi = { X: 0, Y: 0 }
let cursorDown = false

const barCtx = computed(() => {
  return barContext[props.horizontal ? 'horizontal' : 'vertical']
})
const scrollbar = inject(scrollbarContextKey, null)
const barStyle = computed(() => {
  const style = {}
  const fixedAxis = scrollbar && scrollbar.fixedAxis ? scrollbar.fixedAxis.value : null
  if (!fixedAxis) return style
  if (props.horizontal && fixedAxis.y) {
    Object.assign(style, {
      right: '25px'
    })
  } else if (!props.horizontal && fixedAxis.x) {
    Object.assign(style, {
      bottom: '25px'
    })
  }
  return style
})
const getWrap = () => (scrollbar && scrollbar.wrapRef ? scrollbar.wrapRef.value : null)
const clickThumbHandler = (e) => {
  const barCtxValue = barCtx.value
  const wrap = getWrap()
  const bar = barRef.value
  if (!wrap || !bar) return
  const offset = Math.abs(e.target.getBoundingClientRect()[barCtxValue.direction] - e[barCtxValue.client])
  const trackHalf = (trackRef.value[barCtxValue.offset] / 2);
  const trackPosition = (offset - trackHalf) * 100 / bar[barCtxValue.offset]
  wrap[barCtxValue.scroll] = (trackPosition * wrap[barCtxValue.scrollSize] / 100)
}
const clickTrackHandler = (e) => {
  if (e.ctrlKey || e.button === 2) return
  const barCtxValue = barCtx.value
  const target = e.currentTarget
  if (!target) return
  startDrag(e)
  axisPoi[barCtxValue.axis] = (target[barCtxValue.offset] - (e[barCtxValue.client] - target.getBoundingClientRect()[barCtxValue.direction]))
}
const startDrag = (e) => {
  if (!e || typeof e.stopImmediatePropagation !== 'function') return
  if (typeof document === 'undefined') return
  e.stopImmediatePropagation()
  cursorDown = true
  document.addEventListener('mousemove', mouseMoveDocumentHandler)
  document.addEventListener('mouseup', mouseUpDocumentHandler)
  document.onselectstart = () => false
}
const mouseMoveDocumentHandler = (e) => {
  if (!cursorDown) return
  const barCtxValue = barCtx.value
  const prevPoi = axisPoi[barCtxValue.axis]
  if (!prevPoi) return
  const bar = barRef.value
  const track = trackRef.value
  const wrap = getWrap()
  if (!bar || !track || !wrap) return
  const offset = -(bar.getBoundingClientRect()[barCtxValue.direction] - e[barCtxValue.client])
  const trackClickPosition = track[barCtxValue.offset] - prevPoi
  const trackPosition = (offset - trackClickPosition) * 100 / bar[barCtxValue.offset]
  wrap[barCtxValue.scroll] = (trackPosition * wrap[barCtxValue.scrollSize] / 100)
}
const removeDocumentListeners = () => {
  if (typeof document === 'undefined') return
  document.removeEventListener('mousemove', mouseMoveDocumentHandler)
  document.removeEventListener('mouseup', mouseUpDocumentHandler)
  document.onselectstart = null
}
const mouseUpDocumentHandler = () => {
  cursorDown = false
  axisPoi[barCtx.value.axis] = 0
  removeDocumentListeners()
}
onBeforeUnmount(() => {
  cursorDown = false
  removeDocumentListeners()
})
</script>

<style scoped>
@import './scrollbar.scss';
</style>
