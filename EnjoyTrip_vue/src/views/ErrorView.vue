// 에러 페이지 생성
<template>
  <div class="min-h-screen flex items-center justify-center bg-gray-100 px-4">
    <div class="max-w-lg w-full text-center">
      <!-- 에러 아이콘 -->
      <div class="mb-8">
        <span class="material-symbols-outlined text-8xl text-darkBurgundy">error</span>
      </div>

      <!-- 에러 메시지 -->
      <h1 class="text-4xl font-bold text-gray-900 mb-4">
        {{ errorTitle }}
      </h1>
      <p class="text-lg text-gray-600 mb-8">
        {{ errorMessage }}
      </p>

      <!-- 버튼 그룹 -->
      <div class="flex justify-center gap-4">
        <button
          @click="goBack"
          class="inline-flex items-center gap-2 px-6 py-3 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
        >
          <span class="material-symbols-outlined">arrow_back</span>
          이전 페이지
        </button>
        <RouterLink
          to="/"
          class="inline-flex items-center gap-2 px-6 py-3 bg-darkBurgundy text-white rounded-md hover:bg-burgundy-700"
        >
          <span class="material-symbols-outlined">home</span>
          홈으로 가기
        </RouterLink>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'

const router = useRouter()
const route = useRoute()

// 에러 타입에 따른 메시지
const errorTitle = computed(() => {
  switch (route.query.type) {
    case 'notFound':
      return '페이지를 찾을 수 없습니다'
    case 'unauthorized':
      return '접근 권한이 없습니다'
    case 'maintenance':
      return '서비스 점검 중입니다'
    default:
      return '오류가 발생했습니다'
  }
})

const errorMessage = computed(() => {
  switch (route.query.type) {
    case 'notFound':
      return '요청하신 페이지를 찾을 수 없습니다. URL을 다시 확인해주세요.'
    case 'unauthorized':
      return '이 페이지에 접근할 권한이 없습니다. 로그인 후 다시 시도해주세요.'
    case 'maintenance':
      return '현재 서비스 점검 중입니다. 잠시 후 다시 시도해주세요.'
    default:
      return '예기치 않은 오류가 발생했습니다. 잠시 후 다시 시도해주세요.'
  }
})

// 이전 페이지로 이동
const goBack = () => {
  router.back()
}
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined');

.material-symbols-outlined {
  font-variation-settings:
    'FILL' 0,
    'wght' 400,
    'GRAD' 0,
    'opsz' 24;
}
</style>