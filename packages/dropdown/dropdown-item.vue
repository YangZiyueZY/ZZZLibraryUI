<template>
  <div
    ref="itemRef"
    :class="['z-dropdown-item', {
      'is-disabled': disabled,
      'is-bold': zenless.isBold,
      'selected': selected
    }]"
    role="menuitem"
    :aria-disabled="disabled ? 'true' : undefined"
    :aria-current="selected ? 'true' : undefined"
    :tabindex="disabled ? -1 : 0"
    @click.stop="handleClick"
    @keydown="handleKeydown"
  >
    <slot></slot>
  </div>
</template>

<script setup>
import { computed, inject, ref } from 'vue'
import { useZenless } from 'zenless-ui/index'
import { dropdownContextKey } from './constants'
import { generateId } from '@src/utils'

defineOptions({
  name: 'ZDropdownItem'
})

const zenless = useZenless()
const props = defineProps({
  command: [String, Number],
  disabled: Boolean,
  selected: Boolean
})
const command = computed(() => props.command ?? generateId())
const dropdown = inject(dropdownContextKey)
const itemRef = ref(null)

const handleClick = () => {
  if (props.disabled) return
  dropdown?.handleItemClick?.(command.value)
}
const handleKeydown = (event) => {
  if (props.disabled) return
  if (event.key !== 'Enter' && event.key !== ' ' && event.key !== 'Spacebar') return
  if (event.isComposing) return
  // 阻止 Space 滚动页面；调用原生 click() 走与鼠标点击相同的 @click.stop 路径。
  event.preventDefault()
  itemRef.value?.click()
}
</script>

<style scoped>
@import './dropdown.scss';
</style>
