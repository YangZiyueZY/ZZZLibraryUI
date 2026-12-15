<template>
  <svg
    v-if="hasBuiltinIcon"
    :class="iconClass"
    :style="iconStyle"
    viewBox="0 0 16 16"
    aria-hidden="true"
    focusable="false"
  >
    <path v-if="name === 'menu'" d="M2.5 4h11M2.5 8h11M2.5 12h11" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
    <g v-else-if="name === 'grid'" fill="currentColor">
      <circle cx="3" cy="3" r="1.25" />
      <circle cx="8" cy="3" r="1.25" />
      <circle cx="13" cy="3" r="1.25" />
      <circle cx="3" cy="8" r="1.25" />
      <circle cx="8" cy="8" r="1.25" />
      <circle cx="13" cy="8" r="1.25" />
      <circle cx="3" cy="13" r="1.25" />
      <circle cx="8" cy="13" r="1.25" />
      <circle cx="13" cy="13" r="1.25" />
    </g>
    <g v-else-if="name === 'monitor'" fill="none" stroke="currentColor" stroke-width="1.4">
      <rect x="2" y="3" width="12" height="8" rx="1.3" />
      <path d="M6 13h4M8 11v2" stroke-linecap="round" />
    </g>
    <g v-else-if="name === 'users'" fill="none" stroke="currentColor" stroke-width="1.4">
      <circle cx="6" cy="6" r="2.2" />
      <path d="M2.4 13.2c0-2 1.6-3.4 3.6-3.4s3.6 1.4 3.6 3.4" stroke-linecap="round" />
      <path d="M10.7 4.3a2.2 2.2 0 0 1 0 3.4M12.3 13.2c0-1.6-.6-2.7-1.6-3.2" stroke-linecap="round" />
    </g>
    <path v-else-if="name === 'play'" d="M5.2 3.4 12.2 8l-7 4.6z" fill="currentColor" />
    <path v-else-if="name === 'code'" d="m5.8 4.8-3 3.2 3 3.2M10.2 4.8l3 3.2-3 3.2" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
    <path v-else-if="name === 'chevron'" d="m6.5 3.8 4.2 4.2-4.2 4.2" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
  </svg>
  <i v-else :class="iconClass" :style="iconStyle" aria-hidden="true"></i>
</template>

<script setup>
import { computed } from 'vue'
import { zenlessColors } from '../constants'

defineOptions({
  name: 'ZIcon'
})

// 字体子集（theme/icon.css）缺失、改由内置 SVG 绘制的字形名。
// 未列出的 name（空值/未知值/字体已有字形）保持原有字体图标行为，不抛错。
// 图标为纯装饰：字体 <i> 与回退 <svg> 都带 aria-hidden="true"；需要语义时由使用方在组件上提供 aria-label / 可见文字。
const builtinIconNames = ['menu', 'grid', 'monitor', 'users', 'play', 'code', 'chevron']

const props = defineProps({
  name: String,
  size: [Number, String],
  color: String
})

const iconType = computed(() => {
  if (zenlessColors.includes(props.color)) {
    return props.color
  }
})
const hasBuiltinIcon = computed(() => builtinIconNames.includes(props.name))
const iconClass = computed(() => ([
  'z-icon',
  {
    [`z-icon-${props.name}`]: props.name,
    [`z-icon--${iconType.value}`]: iconType.value,
    'z-icon--svg': hasBuiltinIcon.value
  }
]))
const iconStyle = computed(() => {
  const style = {}
  props.size && Object.assign(style, {
    fontSize: `${props.size}${typeof props.size === 'number' ? 'px' : ''}`,
  })
  props.color && !zenlessColors.includes(props.color) && Object.assign(style, {
    color: props.color
  })
  return style
})
</script>

<style scoped>
@import './icon.scss';
</style>
