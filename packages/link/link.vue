<template>
  <a
    :class="[
      'z-link',
      {
        'is-bold': zenless.isBold,
        'z-link--default': !type,
        [`z-link--${type}`]: type,
        'z-link--underline': underline,
        'z-link--disabled': disabled,
        'z-link--highlight': highlight
      }
    ]"
    :href="disabled ? null : href"
    @click="clickLinkHandler"
  >
    <span v-if="icon" class="z-link__icon"><ZIcon :name="icon" /></span>
    <slot></slot>
  </a>
</template>

<script setup>
import { useZenless } from 'zenless-ui/index'
import ZIcon from 'zenless-ui/icon/index'

defineOptions({
  name: 'ZLink'
})

const zenless = useZenless()
const props = defineProps({
  type: {
    type: String,
    default: 'default'
  },
  highlight: Boolean,
  underline: Boolean,
  disabled: Boolean,
  href: String,
  icon: String
})

const emit = defineEmits(['click'])
const clickLinkHandler = (e) => {
  if (props.disabled) return
  emit('click', e)
}
</script>

<style scoped>
@import './link.scss';
</style>
