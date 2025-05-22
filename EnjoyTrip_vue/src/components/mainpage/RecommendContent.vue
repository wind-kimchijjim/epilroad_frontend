<template>
  <!--  추천 콘텐츠 -->
  <section class="mb-16">
    <h2 class="font-bold text-2xl mb-4 text-gray-800">추천 콘텐츠</h2>
    <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
      <a
        v-for="(content, index) in contents"
        :key="index"
        href="#"
        class="group hover:opacity-90 transition-opacity mb-6"
      >
        <div class="relative w-full mb-3" style="aspect-ratio: 17/24;">
          <img
            :src="content.posterUrl ? content.posterUrl : basicImage"
            :alt="content.title"
            class="absolute inset-0 w-full h-full object-cover rounded-lg shadow-md"
          />
        </div>
        <p class="mt-2   text-lg font-bold truncate text-center text-gray-700">{{ content.title }}</p>
      </a>
    </div>

    <!--  더보기 버튼 -->
    <div class="flex justify-center mt-8" v-if="!isLoading && hasMore">
      <button
        @click="loadMore"
        class="flex items-center gap-2 px-6 py-3 bg-gray-100 hover:bg-gray-200 rounded-full transition-colors text-gray-700 font-medium"
      >
        <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
        </svg>
      </button>
    </div>
    <div v-if="isLoading" class="flex justify-center mt-8">
      <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-700"></div>
    </div>
  </section>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import api from '@/api/axios'

const basicImage = '@/assets/mediaImg/mediaBasicImg.jpg'
const contents = ref([])
const currentPage = ref(1)
const isLoading = ref(false)
const hasMore = ref(true)
const ITEMS_PER_PAGE = 15

const loadContents = async (page) => {
  try {
    isLoading.value = true
    const res = await api.get('/media', {
      params: {
        limit: ITEMS_PER_PAGE,
        offset: (page - 1) * ITEMS_PER_PAGE,
      },
    })

    const newItems = res.data.data.mediaList
    if (newItems.length < ITEMS_PER_PAGE) {
      hasMore.value = false
    }

    if (page === 1) {
      contents.value = newItems
    } else {
      contents.value = [...contents.value, ...newItems]
    }
  } catch (error) {
    console.error('콘텐츠를 불러오는 중 오류 발생:', error)
  } finally {
    isLoading.value = false
  }
}

const loadMore = async () => {
  if (isLoading.value) return
  currentPage.value++
  await loadContents(currentPage.value)
}

onMounted(async () => {
  await loadContents(1)
})
</script>
