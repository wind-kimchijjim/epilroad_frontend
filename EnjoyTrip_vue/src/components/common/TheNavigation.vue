<template>
  <header
    :class="[
      'fixed top-0 left-0 w-full z-50  border-b transition-all duration-300 ',
      isMainPage && !isScrolled
        ? 'bg-transparent text-white border-transparent border-gray-100'
        : 'bg-white text-gray-700 border-gray-200 ',
    ]"
  >
    <div class="container mx-auto px-8">
      <div class="logo nav_left flex flex-row items-center justify-between h-20 gap-4">
        <!-- 왼쪽: 로고 -->
        <div class="w-1/4">
          <RouterLink
            to="/"
            class="font-playfair text-2xl font-bold tracking-normal hover:text-darkBurgundy transition-colors duration-200"
          >
            EpilRoad
          </RouterLink>
        </div>

        <!-- 중앙: 메인 메뉴 -->
        <div class="nav_center w-2/4 flex justify-center">
          <div class="inline-flex items-center gap-16">
            <RouterLink
              v-for="item in mainMenuItems"
              :key="item.path"
              :to="item.path"
              class="font-notosans hover:text-darkBurgundy text font-normal whitespace-nowrap transition-colors duration-200"
              active-class="text-darkBurgundy"
            >
              {{ item.name }}
            </RouterLink>
          </div>
        </div>

        <!-- 오른쪽: 로그인/회원가입 -->
        <div class="nav_right w-1/4 flex justify-end">
          <div class="inline-flex items-center gap-3">
            <template v-if="!isLoggedIn">
              <RouterLink
                to="/login"
                class="font-notosans hover:text-darkBurgundy text-xl font-normal whitespace-nowrap transition-colors duration-200"
              >
                로그인
              </RouterLink>
              <span class="text-gray-300 text-xl">|</span>
              <RouterLink
                to="/signup"
                class="font-notosans hover:text-darkBurgundy text-xl font-normal whitespace-nowrap transition-colors duration-200"
              >
                회원가입
              </RouterLink>
            </template>
            <template v-else>
              <div class="flex items-center gap-4">
                <!-- 사용자 아이콘 -->
                <UserCircleIcon class="w-8 h-8 text-darkBurgundy" />

                <!-- 사용자 이름 -->
                <RouterLink
                  to="/mypage"
                  class="font-notosans hover:text-darkBurgundy text-lg font-normal"
                >
                  {{ loginUser.name }} 님
                </RouterLink>

                <!-- 로그아웃 버튼 -->
                <button
                  @click="logout"
                  class="hover:text-darkBurgundy text-sm font-normal transition-colors duration-200"
                >
                  로그아웃
                </button>
              </div>
            </template>
          </div>
        </div>

        <!-- 로그인 / 회원가입  -->
      </div>
    </div>
  </header>
  <!-- 헤더 높이만큼 여백 추가 -->
  <div class="h-20"></div>
</template>

<script setup>
import { onMounted, onUnmounted, ref, watch } from 'vue'
import { useRoute, RouterLink, useRouter } from 'vue-router'
import { userMemberStore } from '@/stores/members'
import { storeToRefs } from 'pinia'

const memberStore = userMemberStore()
const { isLoggedIn, loginUser } = storeToRefs(memberStore)
// const isLoggedIn = computed(() => memberStore.isLoggedIn)
// const loginUser = computed(() => memberStore.loginUser)

const route = useRoute()
const isScrolled = ref(false)
const isMainPage = ref(route.path === '/')
const router = useRouter()

// 스크롤 이벤트 핸들러
const handleScroll = () => {
  isScrolled.value = window.scrollY > 300
}

const logout = async () => {
  await memberStore.logout()
  await router.push({ name: 'home' })
}

// 라우터 감지: 메인 페이지인지 확인 + 스크롤 여부 갱신
watch(
  () => route.path,
  (newPath) => {
    isMainPage.value = newPath === '/'
    isScrolled.value = window.scrollY > 10
  },
  { immediate: true },
)

onMounted(() => {
  window.addEventListener('scroll', handleScroll)
})
onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
})

const mainMenuItems = [
  { name: '지도', path: '/map' },
  { name: '경로', path: '/routes' }, // 로그인한 사용자만
  // { name: '작품 검색', path: '/contents' },
  // { name: '촬영지', path: '/places' },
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
