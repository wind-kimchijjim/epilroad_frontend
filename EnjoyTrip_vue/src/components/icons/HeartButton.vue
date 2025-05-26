<template>
  <button @click.stop="toggle">
    <component
      :is="modelValue ? HeartSolid : HeartOutline"
      class="w-6 h-6"
      :class="modelValue ? 'text-red-500' : 'text-gray-200 hover:text-red-500 transition-colors'"
    />
  </button>
</template>

<script setup>
import { HeartIcon as HeartOutline } from '@heroicons/vue/24/outline'
import { HeartIcon as HeartSolid } from '@heroicons/vue/24/solid'
import { defineProps, defineEmits } from 'vue'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['update:modelValue'])

const toggle = () => {
  emit('update:modelValue', !props.modelValue) // 반전된 값을 부모에게 전달
}
</script>
