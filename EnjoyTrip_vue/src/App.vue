<script setup>
import { RouterLink, RouterView } from 'vue-router'
</script>

<template>
  <div id="webcrumbs" class="min-h-screen font-sans bg-white">
    <!-- 상단 네비게이션 -->
    <header class="flex justify-between items-center py-7 border-b">
      <nav class="absolute left-1/4 transform -translate-x-1/2 flex items-center gap-6">
        <RouterLink to="/" class="font-bold">에필로드</RouterLink>
      </nav>
      <nav class="absolute left-1/2 transform -translate-x-1/2 flex items-center gap-6">
        <RouterLink to="/map" class="hover:underline">지도</RouterLink>
        <RouterLink to="/" class="hover:underline">내경로</RouterLink>
        <RouterLink to="/" class="hover:underline">게시판</RouterLink>
      </nav>
      <nav class="absolute right-1/4 transform flex items-center gap-6">
        <RouterLink to="/" class="hover:underline">회원가입</RouterLink>
        <RouterLink to="/" class="hover:underline">로그인</RouterLink>
      </nav>
    </header>

    <!-- 라우터 뷰 -->
    <main>
      <RouterView />
    </main>
  </div>
</template>
