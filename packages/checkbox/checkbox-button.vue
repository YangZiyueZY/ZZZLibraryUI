<template>
  <component :is="Radio" mode="checkbox" shape="button">
    <template v-if="$slots.default" #default>
      <slot></slot>
    </template>
  </component>
</template>

<script setup>
import Radio from '../radio'

defineOptions({
  name: 'ZCheckboxButton'
})
</script>