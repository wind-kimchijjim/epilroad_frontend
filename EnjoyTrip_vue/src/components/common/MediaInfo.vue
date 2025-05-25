<template>
  <a
    :href="`/media/${mediaId}`"
    class="group hover:opacity-90 transition-opacity mb-6"
  >
    <div class="relative w-full mb-3" style="aspect-ratio: 17/24;">
      <img
        :src="posterUrl ? posterUrl : basicImage"
        :alt="title"
        class="absolute inset-0 w-full h-full object-cover rounded-lg shadow-md"
      />
    </div>
    <p class="mt-2 text-lg font-medium truncate text-center text-gray-700 ">{{ title }}</p>
  </a>
</template>

<script setup>
import { defineProps } from 'vue'

const basicImage = '@/assets/mediaImg/mediaBasicImg.jpg'

defineProps({
  mediaId: {
    type: [String, Number],
    required: true
  },
  title: {
    type: String,
    required: true
  },
  posterUrl: {
    type: String,
    default: ''
  }
})
</script>
