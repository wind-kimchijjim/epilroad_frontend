<template>
  <div class="max-w-5xl mx-auto py-10 px-4">
    <!-- 검색창 -->
    <div class="flex justify-center mb-6">
      <div class="flex w-full sm:w-auto items-center">
        <input
          v-model="searchQuery"
          @keyup.enter="search"
          type="text"
          placeholder="검색어를 입력하세요"
          class="w-full sm:w-80 md:w-96 lg:w-[32rem] h-12 p-2 pl-5 border border-gray-300 rounded-l-md focus:outline-none"
        />
        <button
          @click="search"
          class="h-12 px-4 py-2 bg-gray-700 text-white rounded-r-md hover:bg-burgundy transition-colors duration-200"
        >
          검색
        </button>
      </div>

      <!-- 게시물 작성하기 버튼 (로그인 시에만 표시) -->
      <button
        v-if="isLoggedIn"
        @click="goToCreate"
        class="ml-4 h-12 px-4 py-2 bg-gray-700 text-white rounded-md hover:bg-burgundy transform transition duration-200 hover:scale-105"
      >
        게시물 작성하기
      </button>
    </div>

    <!-- 게시글 목록 -->
    <div class="space-y-4">
      <!-- 검색 결과 유무 -->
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
import { ref, onMounted, watch, computed } from 'vue'
import { useRouter } from 'vue-router'
import ArticleCard from '@/components/article/ArticleCard.vue'
import { userMemberStore } from '@/stores/members'
import api from '@/api/axios'
const memberStore = userMemberStore()
const router = useRouter()
const searchQuery = ref('')
const articles = ref([]) // 전체 게시글
const searchResults = ref([]) // 검색 결과
const isSearching = ref(false) // 검색 중 여부
const isLoggedIn = computed(() => memberStore.isLoggedIn)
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
  router.push({ name: 'ArticleDetail', params: { articleId: id } })
}
const goToCreate = () => {
  router.push({ name: 'ArticleWrite' }) // 라우터 이름은 프로젝트에 맞게 수정
}
watch(searchQuery, (newVal) => {
  if (newVal.trim() === '') {
    isSearching.value = false
  }
})
</script>

<style scoped></style>
