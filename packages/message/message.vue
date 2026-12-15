<template>
  <div :class="['z-message', {
    [`z-message--${type}`]: type,
    'is-bold': boldClass
  }]">
    <div class="z-message__content">
      <slot v-if="$slots.default"></slot>
      <span v-else>{{ message }}</span>
    </div>
  </div>
</template>

<script setup>
import { computed, inject } from 'vue'
import { zenlessContextKey } from '../constants'
import { messageTypes } from './constants'

defineOptions({
  name: 'ZMessage'
})

const props = defineProps({
  message: [String, Object],
  type: {
    type: String,
    validator: (v) => messageTypes.includes(v)
  },
  isBold: {
    type: Boolean,
    default: undefined
  }
})

const zenless = inject(zenlessContextKey, null)
const boldClass = computed(() => (
  props.isBold !== undefined ? props.isBold : !!(zenless && zenless.isBold)
))
</script>

<style scoped>
@import './message.scss';
</style>
