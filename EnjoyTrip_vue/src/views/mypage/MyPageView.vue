<template>
  <div class="max-w-7xl mx-auto px-4 py-8">
    <h1 class="text-3xl font-bold mb-8">마이페이지</h1>

    <div class="flex gap-8">
      <!-- 왼쪽 탭 네비게이션 -->
      <nav class="w-64 space-y-2">
        <RouterLink
          v-for="tab in tabs"
          :key="tab.path"
          :to="tab.path"
          class="flex items-center gap-3 px-4 py-3 rounded-lg transition-colors"
          :class="[
            route.name === tab.name
              ? 'bg-darkBurgundy text-white'
              : 'text-gray-600 hover:bg-gray-100'
          ]"
        >
          <span class="material-symbols-outlined">{{ tab.icon }}</span>
          {{ tab.label }}
        </RouterLink>
      </nav>

      <!-- 컨텐츠 영역 -->
      <div class="flex-1">
        <RouterView />
      </div>
    </div>
  </div>
</template>

<script setup>
import { useRoute } from 'vue-router'

const route = useRoute()

const tabs = [
  {
    name: 'MyProfile',
    path: '/mypage',
    label: '내 프로필',
    icon: 'person'
  },
  {
    name: 'MyFavorites',
    path: '/mypage/favorites',
    label: '관심 콘텐츠',
    icon: 'movie'
  },
  {
    name: 'MyPlaces',
    path: '/mypage/places',
    label: '관심 여행지',
    icon: 'location_on'
  },
]
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200');

.material-symbols-outlined {
  font-variation-settings:
    'FILL' 0,
    'wght' 400,
    'GRAD' 0,
    'opsz' 24;
}
</style>
