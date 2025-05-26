<template>
  <div
    class="flex items-start border border-gray-200 rounded-xl p-4 cursor-pointer hover:shadow-md transition-shadow bg-white"
    @click="$emit('click')"
  >
    <!-- 텍스트 정보 -->
    <div class="flex-1 p-3">
      <div class="text-xl font-semibold text-black mb-1">{{ article.title }}</div>
      <div class="text-sm text-gray-500 mb-2">
        {{ article.userName }} · {{ formatDate(article.createdAt) }}
      </div>
      <div class="text-gray-700 text-sm line-clamp-2 break-all mb-2">
        {{ article.preview }}
      </div>
      <div class="text-sm text-darkBurgundy font-medium">조회수 {{ article.viewCount }}</div>
    </div>

    <!-- 이미지 -->

    <img v-if="article.imageUrl" :src="imageUrlS3" alt="썸네일" class="w-32 h-32 object-cover rounded-lg ml-4 mr-4" />
  </div>
</template>

<script setup>
import { defineProps } from 'vue'
import { imageStore } from '@/stores/images'
const image = imageStore();
const props = defineProps({
  article: {
    type: Object,
    required: true,
  },
})
const imageUrlS3 = image.imageUrl(props.article.imageUrl)
const formatDate = (dateString) => {
  const date = new Date(dateString)
  return date.toLocaleDateString('ko-KR', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}
</script>

<style scoped>
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
