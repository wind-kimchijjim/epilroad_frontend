<template>
  <div id="webcrumbs">
    <div class="flex flex-col min-h-screen bg-white font-pretendard">
      <!-- <TheNavigation /> -->
      <div class="mainrelative h-screen w-full">
        <img
          src="@/assets/mainpageImg1.jpg"
          alt="Film studio background"
          class="absolute top-0 left-0 w-full h-full object-cover brightness-50"
        />

        <div
          class="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-full px-4"
        >
          <div class="max-w-4xl mx-auto text-center">
            <h1 class="text-white text-3xl md:text-4xl font-bold mb-4 tracking-tight">
              작품 속 장면 그대로 경험하세요
            </h1>
            <p class="text-gray-200 text-base md:text-lg mb-8">
              당신이 사랑하는 영화와 드라마의 촬영지를 찾아보세요
            </p>
            <div class="relative max-w-2xl mx-auto">
              <div class="flex w-full">
                <div
                  class="flex items-center bg-white border border-gray-300 rounded-lg p-3 w-full shadow-lg"
                >
                  <span class="material-symbols-outlined text-gray-500 mr-3">search</span>
                  <input
                    type="text"
                    placeholder="영화 / 드라마를 검색해 주세요"
                    class="w-full outline-none text-base"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <main class="flex-grow p-12 mx-auto lg:w-3/5 md:w-4/5">
        <RecommendContent />
        <RecommendPlace />
        <RecommendPost />
      </main>

      <footer class="footer bg-black text-white text-sm py-8 mt-12">
        <div class="max-w-screen-xl mx-auto px-4 grid grid-cols-1 md:grid-cols-4 gap-6">
          <div>
            <h4 class="font-semibold mb-2">에필로드</h4>
            <p class="text-gray-400">영화·드라마 촬영지를 여행하다.</p>
          </div>
          <div>
            <h4 class="font-semibold mb-2">고객센터</h4>
            <ul class="space-y-1 text-gray-400">
              <li><a href="#" class="hover:text-white">자주 묻는 질문</a></li>
              <li><a href="#" class="hover:text-white">문의하기</a></li>
              <li><a href="#" class="hover:text-white">이용 약관</a></li>
              <li><a href="#" class="hover:text-white">개인정보 처리방침</a></li>
            </ul>
          </div>
          <div>
            <h4 class="font-semibold mb-2">팔로우</h4>
            <ul class="space-y-1 text-gray-400">
              <li><a href="#" class="hover:text-white">Instagram</a></li>
              <li><a href="#" class="hover:text-white">YouTube</a></li>
              <li><a href="#" class="hover:text-white">GitHub</a></li>
            </ul>
          </div>
          <div>
            <h4 class="font-semibold mb-2">문의</h4>
            <p class="text-gray-400">contact@epiload.com<br />서울시 강남구 역삼동 123</p>
          </div>
        </div>
        <div class="text-center text-gray-500 mt-8 text-xs">
          ⓒ 2025 Epiload. All rights reserved.
        </div>
      </footer>
    </div>
  </div>
</template>

<script setup>
import RecommendContent from '@/components/mainpage/RecommendContent.vue'
import RecommendPlace from '@/components/mainpage/RecommendPlace.vue'
import RecommendPost from '@/components/mainpage/RecommendPost.vue'
// import TheNavigation from '@/components/common/TheNavigation.vue'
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
