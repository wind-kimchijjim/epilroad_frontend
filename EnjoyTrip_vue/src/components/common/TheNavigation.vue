<template>
  <header class="fixed top-0 left-0 w-full z-50 bg-white border-b border-gray-200">
    <div class="container mx-auto px-6">
      <div class="flex flex-row items-center justify-between h-16 gap-4">
        <!-- 왼쪽: 로고 -->
        <div class="w-1/4">
          <RouterLink
            to="/"
            class="font-playfair text-2xl font-bold text-gray-900 tracking-normal hover:text-primary-600 transition-colors duration-200"
          >
            EpilRoad
          </RouterLink>
        </div>

        <!-- 중앙: 메인 메뉴 -->
        <div class="w-2/4 flex justify-center">
          <div class="inline-flex items-center gap-12">
            <RouterLink
              v-for="item in mainMenuItems"
              :key="item.path"
              :to="item.path"
              class="font-spoqa text-gray-700 hover:text-primary-600 text-lg font-medium whitespace-nowrap transition-colors duration-200"
              active-class="text-primary-600"
            >
              {{ item.name }}
            </RouterLink>
          </div>
        </div>

        <!-- 오른쪽: 로그인/회원가입 -->
        <div class="w-1/4 flex justify-end">
          <div class="inline-flex items-center gap-2">
            <RouterLink
              to="/login"
              class="font-spoqa text-gray-700 hover:text-primary-600 text-lg font-medium whitespace-nowrap transition-colors duration-200"
            >
              로그인
            </RouterLink>
            <span class="text-gray-300">|</span>
            <RouterLink
              to="/signup"
              class="font-spoqa text-gray-700 hover:text-primary-600 text-lg font-medium whitespace-nowrap transition-colors duration-200"
            >
              회원가입
            </RouterLink>
          </div>
        </div>
      </div>
    </div>
  </header>
  <!-- 헤더 높이만큼 여백 추가 -->
  <div class="h-16"></div>
</template>

<script setup>
import { RouterLink } from 'vue-router'

const mainMenuItems = [
  { name: '지도', path: '/map' },
  { name: '작품 검색', path: '/contents' },
  { name: '내 경로', path: '/my-route' },
  { name: '커뮤니티', path: '/community' },
]
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined');
@import url('//spoqa.github.io/spoqa-han-sans/css/SpoqaHanSansNeo.css');
@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700&display=swap');

/* 모바일 대응 */
@media (max-width: 768px) {
  .container {
    padding-left: 4px;
    padding-right: 4px;
  }

  .gap-12 {
    gap: 1.5rem;
  }

  .text-lg {
    font-size: 1rem;
  }
}
</style>
