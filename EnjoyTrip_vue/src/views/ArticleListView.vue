<template>
  <div class="max-w-5xl mx-auto py-10 px-4">
    <!-- 검색창 -->
    <div class="flex justify-center mb-6">
      <input
        v-model="searchQuery"
        @keyup.enter="search"
        type="text"
        placeholder="검색어를 입력하세요"
        class="w-full sm:w-80 md:w-96 lg:w-1/2 h-12 p-2 pl-5 border border-gray-300 rounded-l-md focus:outline-none"
      />
      <button
        @click="search"
        class="h-12 px-4 py-2 bg-gray-700 text-white rounded-r-md hover:bg-burgundy"
      >
        검색
      </button>
    </div>

    <!-- 게시글 목록 -->
    <div class="space-y-4">
      <template v-if="(isSearching ? searchResults : articles).length > 0">
        <ArticleCard
          v-for="(article, index) in isSearching ? searchResults : articles"
          :key="index"
          :article="article"
          @click="goToDetail(article.id)"
        />
      </template>
      <template v-else>
        <div class="flex justify-center items-center h-96">
          <p class="text-center text-gray-700 font-extrabold text-2xl py-10">게시글이 없어요!</p>
        </div>
      </template>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import ArticleCard from '@/components/article/ArticleCard.vue'
import api from '@/api/axios'

const router = useRouter()
const searchQuery = ref('')
const articles = ref([]) // 전체 게시글
const searchResults = ref([]) // 검색 결과
const isSearching = ref(false) // 검색 중 여부

onMounted(async () => {
  const res = await api.get('/articles')
  articles.value = res.data.data.articleList
})

const search = async () => {
  const query = searchQuery.value.trim()

  if (query === '') {
    isSearching.value = false
    return
  }

  try {
    const res = await api.get('/articles/search', {
      params: { query: query },
    })
    searchResults.value = res.data.data.articleList
    isSearching.value = true
  } catch (e) {
    console.error('검색 실패:', e)
    searchResults.value = []
    isSearching.value = true
  }
}

const goToDetail = (id) => {
  router.push({ name: 'BoardDetail', params: { id } })
}

watch(searchQuery, (newVal) => {
  if (newVal.trim() === '') {
    isSearching.value = false
  }
})
</script>

<style scoped></style>
