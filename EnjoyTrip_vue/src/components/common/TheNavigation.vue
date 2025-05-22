<template>
  <header class="fixed top-0 left-0 w-full z-50 bg-white border-b border-gray-200">
    <div class="container mx-auto px-8">
      <div class="flex flex-row items-center justify-between h-20 gap-4">
        <!-- 왼쪽: 로고 -->
        <div class="w-1/4">
          <RouterLink
            to="/"
            class="font-playfair text-4xl font-bold text-gray-900 tracking-normal hover:text-darkBurgundy transition-colors duration-200"
          >
            EpilRoad
          </RouterLink>
        </div>

        <!-- 중앙: 메인 메뉴 -->
        <div class="w-2/4 flex justify-center">
          <div class="inline-flex items-center gap-16">
            <RouterLink
              v-for="item in mainMenuItems"
              :key="item.path"
              :to="item.path"
              class="font-notosans text-gray-700 hover:text-darkBurgundy text-2xl font-normal whitespace-nowrap transition-colors duration-200"
              active-class="text-darkBurgundy"
            >
              {{ item.name }}
            </RouterLink>
          </div>
        </div>

        <!-- 오른쪽: 로그인/회원가입 -->
        <div class="w-1/4 flex justify-end">
          <div class="inline-flex items-center gap-3">
            <RouterLink
              to="/login"
              class="font-notosans text-gray-700 hover:text-darkBurgundy text-xl font-medium whitespace-nowrap transition-colors duration-200"
            >
              로그인
            </RouterLink>
            <span class="text-gray-300 text-xl">|</span>
            <RouterLink
              to="/signup"
              class="font-notosans text-gray-700 hover:text-darkBurgundy text-xl font-medium whitespace-nowrap transition-colors duration-200"
            >
              회원가입
            </RouterLink>
          </div>
        </div>
      </div>
    </div>
  </header>
  <!-- 헤더 높이만큼 여백 추가 -->
  <div class="h-20"></div>
</template>

<script setup>
import { RouterLink } from 'vue-router'

const mainMenuItems = [
  { name: '작품 검색', path: '/contents' },
  { name: '촬영지', path: '/places' },
  {name: '경로', path: '/'},  // 로그인한 사용자만
  { name: '커뮤니티', path: '/articles' },
]
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined');
@import url('https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;500;700&display=swap');
@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700&display=swap');

.font-notosans {
  font-family: 'Noto Sans KR', sans-serif;
}

/* 모바일 대응 */
@media (max-width: 768px) {
  .container {
    padding-left: 4px;
    padding-right: 4px;
  }

  .gap-16 {
    gap: 1.5rem;
  }

  .text-xl {
    font-size: 1.125rem;
  }
}
</style>
