<template>
  <component :is="Radio" mode="checkbox">
    <template v-if="$slots.default" #default>
      <slot></slot>
    </template>
  </component>
</template>

<script setup>
import Radio from '../radio'

defineOptions({
  name: 'ZCheckbox'
})
</script>