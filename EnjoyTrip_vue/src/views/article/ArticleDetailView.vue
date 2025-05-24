<template>
  <div
    class="flex items-start border border-gray-200 rounded-xl p-4 cursor-pointer hover:shadow-md transition-shadow bg-white"
    @click="$emit('click')"
  >
    <!-- 이미지 -->
    <img :src="article.imageUrl" alt="썸네일" class="w-32 h-24 object-cover rounded-lg mr-4" />

    <!-- 텍스트 정보 -->
    <div class="flex-1">
      <div class="text-xl font-semibold text-black mb-1">{{ article.title }}</div>
      <div class="text-sm text-gray-500 mb-2">
        {{ article.author }} · {{ formatDate(article.createdAt) }}
      </div>
      <div class="text-gray-700 text-sm line-clamp-2 mb-2">
        {{ article.summary }}
      </div>
      <div class="text-sm text-darkBurgundy font-medium">조회수 {{ article.views }}</div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import api from '@/api/axios'
const route = useRoute()
const articleId = route.params.articleId
const article = ref({})

onMounted(async () => {
  const res = await api.get(`/articles/${articleId}`)
  console.log('res', res.data.data.article)
  article.value = res.data.data.article
})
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
