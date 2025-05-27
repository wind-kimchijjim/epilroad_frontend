<template>
  <div id="webcrumbs" class="relative -mt-20 z-0">
    <div class="flex flex-col min-h-screen font-pretendard">
      <!-- <TheNavigation /> -->
      <div class="relative h-screen w-full overflow-hidden">
        <img
          src="@/assets/mainpageImg1.jpg"
          alt="Film studio background"
          class="absolute top-0 left-0 w-full h-full object-cover brightness-[0.4] z-0"
        />

        <div
          class="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-full px-4"
        >
          <div class="max-w-4xl mx-auto text-center">
            <h1 class="text-white text-2xl md:text-5xl font-medium mb-4 tracking-tight">
              작품 속 장면 그대로 경험하세요
            </h1>
            <p class="text-gray-200 text-xl md:text-2xl mb-10">
              당신이 사랑하는 영화와 드라마의 촬영지를 찾아보세요
            </p>
            <div class="relative max-w-2xl mx-auto">
              <div
                class="flex items-center bg-white border border-gray-300 rounded p-2 pl-4 pr-4 w-full shadow-lg"
              >
                <span class="material-symbols-outlined text-gray-500 mr-3 text-3xl">search</span>
                <DramaSearch
                  v-model="selectedMedia"
                  placeholder="영화 / 드라마를 검색해 주세요"
                  inputClass="w-full outline-none text-xl "
                />
                <button
                  @click="handleSearch"
                  class="ml-4 px-5 py-2.5 min-w-[70px] text-center bg-white border border-gray-400 text-gray-800 text-base rounded hover:bg-gray-100 transition-colors"
                >
                  검색
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <main class="flex-grow p-12 mx-auto lg:w-3/5 md:w-4/5">
        <RecommendContent />
      </main>

      <footer class="footer bg-black text-white py-8 mt-12">
        <div class="max-w-screen-xl mx-auto px-4 grid grid-cols-1 md:grid-cols-4 gap-6">
          <div>
            <h4 class="font-semibold mb-3 text-xl">에필로드</h4>
            <p class="text-gray-400 text-lg">영화·드라마 촬영지를 여행하다.</p>
          </div>
          <div>
            <h4 class="font-semibold mb-3 text-xl">고객센터</h4>
            <ul class="space-y-2 text-gray-400 text-lg">
              <li><a href="#" class="hover:text-white">자주 묻는 질문</a></li>
              <li><a href="#" class="hover:text-white">문의하기</a></li>
              <li><a href="#" class="hover:text-white">이용 약관</a></li>
              <li><a href="#" class="hover:text-white">개인정보 처리방침</a></li>
            </ul>
          </div>
          <div>
            <h4 class="font-semibold mb-3 text-xl">팔로우</h4>
            <ul class="space-y-2 text-gray-400 text-lg">
              <li><a href="#" class="hover:text-white">Instagram</a></li>
              <li><a href="#" class="hover:text-white">YouTube</a></li>
              <li><a href="#" class="hover:text-white">GitHub</a></li>
            </ul>
          </div>
          <div>
            <h4 class="font-semibold mb-3 text-xl">문의</h4>
            <p class="text-gray-400 text-lg">contact@epiload.com<br />서울시 강남구 역삼동 123</p>
          </div>
        </div>
        <div class="text-center text-gray-500 mt-8 text-base">
          ⓒ 2025 Epiload. All rights reserved.
        </div>
      </footer>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import RecommendContent from '@/components/mainpage/RecommendContent.vue'
import DramaSearch from '@/components/article/DramaSearch.vue'
import { mediaSearchStore } from '@/stores/search'
const mediaSearch = mediaSearchStore()
// import TheNavigation from '@/components/common/TheNavigation.vue'

const router = useRouter()
const selectedMedia = ref(null)

const handleSearch = () => {
  if (selectedMedia.value) {
    // 선택된 드라마/영화가 있을 경우 해당 드라마 검색하는 지도 페이지로 이동
    mediaSearch.insertQuery(selectedMedia.value.title)
    // mediaSearch.mediaId(selectedMedia.value.id)
    router.push({
      name: 'map',
    })
  }
}

// 선택된 미디어가 변경될 때 처리할 로직 (예: 콘솔 출력 또는 다른 작업)
// watch(selectedMedia, (newValue) => {
//   if (newValue) {
//     console.log('Selected Media in HomeView:', newValue)
//     // 예: 검색 결과 페이지로 이동하거나, 선택된 아이템으로 다른 UI를 업데이트
//   }
// })
</script>

<style>
@import url('https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined');
@import url('https://cdn.jsdelivr.net/gh/orioncactus/pretendard/dist/web/static/pretendard.css');

.font-pretendard {
  font-family:
    Pretendard,
    -apple-system,
    BlinkMacSystemFont,
    system-ui,
    Roboto,
    'Helvetica Neue',
    'Segoe UI',
    'Apple SD Gothic Neo',
    'Noto Sans KR',
    'Malgun Gothic',
    'Apple Color Emoji',
    'Segoe UI Emoji',
    'Segoe UI Symbol',
    sans-serif;
}
</style>
