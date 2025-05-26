<template>
  <div class="group hover:opacity-90 transition-opacity mb-6">
    <div class="relative w-full mb-3" style="aspect-ratio: 17/24">
      <!-- <HeartButton
        v-model="isLiked"
        @update:modelValue="handleLikeUpdate"
        class="absolute top-3 right-3 z-10"
      /> -->
      <img
        :src="posterUrl ? posterUrl : basicImage"
        :alt="title"
        class="absolute inset-0 w-full h-full object-cover rounded-lg shadow-md"
      />
    </div>
    <p class="mt-2 text-lg font-medium truncate text-center text-gray-700">{{ title }}</p>
  </div>
</template>

<script setup>
import { defineProps, ref } from 'vue'
// import HeartButton from '@/components/icons/HeartButton.vue'
const basicImage = '@/assets/mediaImg/mediaBasicImg.jpg'
// const isLiked = ref(false)

defineProps({
  mediaId: {
    type: [String, Number],
    required: true,
  },
  title: {
    type: String,
    required: true,
  },
  posterUrl: {
    type: String,
    default: '',
  },
})

// const handleLikeUpdate = (value) => {
//   isLiked.value = value
//   console.log('isLiked', isLiked.value)
// }
</script>
