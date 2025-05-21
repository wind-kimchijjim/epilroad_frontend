<script setup></script>
<template>
  <div id="webcrumbs">
    <div class="flex flex-col min-h-screen bg-white">
      <div class="relative h-96 w-full">
        <img
          src="https://images.unsplash.com/photo-1612544409025-e1f6a56c1152?crop=entropy&amp;cs=tinysrgb&amp;fit=max&amp;fm=jpg&amp;ixid=M3w3MzkyNDZ8MHwxfHNlYXJjaHwxfHxmaWxtJTIwc3R1ZGlvfGVufDB8fHx8MTc0NzcwNjkyOXww&amp;ixlib=rb-4.1.0&amp;q=80&amp;w=1080"
          alt="Film studio background"
          class="w-full h-full object-cover brightness-50"
        />

        <div
          class="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-full max-w-lg px-4"
        >
          <div class="relative">
            <div class="flex mt-8 w-full">
              <div class="flex items-center bg-white border border-gray-300 rounded-lg p-2 w-full">
                <span class="material-symbols-outlined text-gray-500 mr-2">search</span>
                <input
                  type="text"
                  placeholder="영화 / 드라마를 검색해 주세요"
                  class="w-full outline-none text-sm"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <main class="flex-grow p-12 mx-auto lg:w-3/5 md:w-4/5">
        <section class="mb-12">
          <h2 class="font-bold text-lg mb-2">추천 콘텐츠</h2>
          <div class="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-3">
            <a href="#" class="group hover:opacity-90 transition-opacity">
              <div class="rounded-md overflow-hidden">
                <img
                  src="https://images.unsplash.com/photo-1626814026160-2237a95fc5a0?crop=entropy&amp;cs=tinysrgb&amp;fit=max&amp;fm=jpg&amp;ixid=M3w3MzkyNDZ8MHwxfHNlYXJjaHwxfHxtb3ZpZSUyMHBvc3RlcnxlbnwwfHx8fDE3NDc3MDY5MzN8MA&amp;ixlib=rb-4.1.0&amp;q=80&amp;w=1080"
                  alt="Movie poster"
                  class="w-full h-64 object-cover"
                  keywords="movie poster, drama, korean film"
                />
              </div>
              <p class="mt-1 text-sm font-medium truncate">여름이 적당할 때</p>
            </a>
            <a href="#" class="group hover:opacity-90 transition-opacity">
              <div class="rounded-md overflow-hidden">
                <img
                  src="https://images.unsplash.com/photo-1518709268805-4e9042af9f23?crop=entropy&amp;cs=tinysrgb&amp;fit=max&amp;fm=jpg&amp;ixid=M3w3MzkyNDZ8MHwxfHNlYXJjaHwxfHxmYW50YXN5fGVufDB8fHx8MTc0NzcwNjkzNnww&amp;ixlib=rb-4.1.0&amp;q=80&amp;w=1080"
                  alt="Movie poster"
                  class="w-full h-64 object-cover"
                  keywords="fantasy, movie poster"
                />
              </div>
              <p class="mt-1 text-sm font-medium truncate">환생록</p>
            </a>
            <a href="#" class="group hover:opacity-90 transition-opacity">
              <div class="rounded-md overflow-hidden">
                <img
                  src="https://images.unsplash.com/photo-1597552661064-af143a5f3bee?crop=entropy&amp;cs=tinysrgb&amp;fit=max&amp;fm=jpg&amp;ixid=M3w3MzkyNDZ8MHwxfHNlYXJjaHwxfHxrb3JlYW4lMjBkcmFtYXxlbnwwfHx8fDE3NDc3MDY5NDh8MA&amp;ixlib=rb-4.1.0&amp;q=80&amp;w=1080"
                  alt="Movie poster"
                  class="w-full h-64 object-cover"
                  keywords="korean drama, romance"
                />
              </div>
              <p class="mt-1 text-sm font-medium truncate">호텔인생</p>
            </a>
            <a href="#" class="group hover:opacity-90 transition-opacity">
              <div class="rounded-md overflow-hidden">
                <img
                  src="https://images.unsplash.com/photo-1620141744646-616ce69abde7?crop=entropy&amp;cs=tinysrgb&amp;fit=max&amp;fm=jpg&amp;ixid=M3w3MzkyNDZ8MHwxfHNlYXJjaHwxfHxraWxsJTIwbWV8ZW58MHx8fHwxNzQ3NzA2OTU4fDA&amp;ixlib=rb-4.1.0&amp;q=80&amp;w=1080"
                  alt="Movie poster"
                  class="w-full h-64 object-cover"
                  keywords="kill me, korean drama"
                />
              </div>
              <p class="mt-1 text-sm font-medium truncate">Kill Me</p>
            </a>
            <a href="#" class="group hover:opacity-90 transition-opacity">
              <div class="rounded-md overflow-hidden">
                <img
                  src="https://images.unsplash.com/photo-1620141744646-616ce69abde7?crop=entropy&amp;cs=tinysrgb&amp;fit=max&amp;fm=jpg&amp;ixid=M3w3MzkyNDZ8MHwxfHNlYXJjaHwxfHxraWxsJTIwbWV8ZW58MHx8fHwxNzQ3NzA2OTU4fDA&amp;ixlib=rb-4.1.0&amp;q=80&amp;w=1080"
                  alt="Movie poster"
                  class="w-full h-64 object-cover"
                  keywords="kill me, korean drama"
                />
              </div>
              <p class="mt-1 text-sm font-medium truncate">Kill Me</p>
            </a>
          </div>
        </section>

        <section class="mb-12">
          <h2 class="font-bold text-lg mb-2">추천 명소</h2>
          <div class="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-3">
            <div
              class="border border-gray-200 rounded-md overflow-hidden group hover:shadow-md transition-shadow"
            >
              <div class="h-40 overflow-hidden">
                <img
                  src="https://images.unsplash.com/photo-1632150050176-90c896622560?crop=entropy&amp;cs=tinysrgb&amp;fit=max&amp;fm=jpg&amp;ixid=M3w3MzkyNDZ8MHwxfHNlYXJjaHwxfHxnYW5nbmV1bmd8ZW58MHx8fHwxNzQ3NzA2OTcyfDA&amp;ixlib=rb-4.1.0&amp;q=80&amp;w=1080"
                  alt="Gangneung attraction"
                  class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div class="p-3">
                <h3 class="font-medium">강릉명승여행</h3>
                <div class="flex items-center mt-2">
                  <div class="flex text-yellow-400">
                    <span class="material-symbols-outlined text-sm">star</span>
                    <span class="material-symbols-outlined text-sm">star</span>
                    <span class="material-symbols-outlined text-sm">star</span>
                    <span class="material-symbols-outlined text-sm">star</span>
                    <span class="material-symbols-outlined text-sm">star_half</span>
                  </div>
                  <span class="text-xs text-gray-500 ml-1">(589)</span>
                </div>
                <div class="flex justify-between mt-2">
                  <div class="text-xs">접근성 좋아요</div>
                </div>
              </div>
            </div>

            <div
              class="border border-gray-200 rounded-md overflow-hidden group hover:shadow-md transition-shadow"
            >
              <div class="h-40 overflow-hidden">
                <img
                  src="https://images.unsplash.com/photo-1612977512598-3b8d6a498bbb?crop=entropy&amp;cs=tinysrgb&amp;fit=max&amp;fm=jpg&amp;ixid=M3w3MzkyNDZ8MHwxfHNlYXJjaHwxfHxqZWp1JTIwaXNsYW5kfGVufDB8fHx8MTc0NzcwNjk4NXww&amp;ixlib=rb-4.1.0&amp;q=80&amp;w=1080"
                  alt="Jeju Island"
                  class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div class="p-3">
                <h3 class="font-medium">제주올레사진</h3>
                <div class="flex items-center mt-2">
                  <div class="flex text-yellow-400">
                    <span class="material-symbols-outlined text-sm">star</span>
                    <span class="material-symbols-outlined text-sm">star</span>
                    <span class="material-symbols-outlined text-sm">star</span>
                    <span class="material-symbols-outlined text-sm">star</span>
                    <span class="material-symbols-outlined text-sm">star_half</span>
                  </div>
                  <span class="text-xs text-gray-500 ml-1">(2,491)</span>
                </div>
                <div class="flex justify-between mt-2">
                  <div class="text-xs">인원수 필요해요</div>
                </div>
              </div>
            </div>

            <div
              class="border border-gray-200 rounded-md overflow-hidden group hover:shadow-md transition-shadow"
            >
              <div class="h-40 overflow-hidden">
                <img
                  src="https://images.unsplash.com/photo-1538485399081-7191377e8241?crop=entropy&amp;cs=tinysrgb&amp;fit=max&amp;fm=jpg&amp;ixid=M3w3MzkyNDZ8MHwxfHNlYXJjaHwxfHxzZW91bHxlbnwwfHx8fDE3NDc3MDY5OTV8MA&amp;ixlib=rb-4.1.0&amp;q=80&amp;w=1080"
                  alt="Seoul N Tower"
                  class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div class="p-3">
                <h3 class="font-medium">서울, 메인+이미지</h3>
                <div class="flex items-center mt-2">
                  <div class="flex text-yellow-400">
                    <span class="material-symbols-outlined text-sm">star</span>
                    <span class="material-symbols-outlined text-sm">star</span>
                    <span class="material-symbols-outlined text-sm">star</span>
                    <span class="material-symbols-outlined text-sm">star</span>
                    <span class="material-symbols-outlined text-sm">star</span>
                  </div>
                  <span class="text-xs text-gray-500 ml-1">(1,735)</span>
                </div>
                <div class="flex justify-between mt-2">
                  <div class="text-xs">WIFI 무료</div>
                </div>
              </div>
            </div>

            <div
              class="border border-gray-200 rounded-md overflow-hidden group hover:shadow-md transition-shadow"
            >
              <div class="h-40 overflow-hidden">
                <img
                  src="https://images.unsplash.com/photo-1613395877344-13d4a8e0d49e?crop=entropy&amp;cs=tinysrgb&amp;fit=max&amp;fm=jpg&amp;ixid=M3w3MzkyNDZ8MHwxfHNlYXJjaHwxfHxzYW50b3Jpbml8ZW58MHx8fHwxNzQ3NzA3MDEwfDA&amp;ixlib=rb-4.1.0&amp;q=80&amp;w=1080"
                  alt="Greek Islands"
                  class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div class="p-3">
                <h3 class="font-medium">한옥풍돌하우스</h3>
                <div class="flex items-center mt-2">
                  <div class="flex text-yellow-400">
                    <span class="material-symbols-outlined text-sm">star</span>
                    <span class="material-symbols-outlined text-sm">star</span>
                    <span class="material-symbols-outlined text-sm">star</span>
                    <span class="material-symbols-outlined text-sm">star</span>
                    <span class="material-symbols-outlined text-sm">star</span>
                  </div>
                  <span class="text-xs text-gray-500 ml-1">(802)</span>
                </div>
                <div class="flex justify-between mt-2">
                  <div class="text-xs">해변 접근성</div>
                </div>
              </div>
            </div>

            <div
              class="border border-gray-200 rounded-md overflow-hidden group hover:shadow-md transition-shadow"
            >
              <div class="h-40 overflow-hidden">
                <img
                  src="https://images.unsplash.com/photo-1613395877344-13d4a8e0d49e?crop=entropy&amp;cs=tinysrgb&amp;fit=max&amp;fm=jpg&amp;ixid=M3w3MzkyNDZ8MHwxfHNlYXJjaHwxfHxzYW50b3Jpbml8ZW58MHx8fHwxNzQ3NzA3MDEwfDA&amp;ixlib=rb-4.1.0&amp;q=80&amp;w=1080"
                  alt="Greek Islands"
                  class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div class="p-3">
                <h3 class="font-medium">한옥풍돌하우스</h3>
                <div class="flex items-center mt-2">
                  <div class="flex text-yellow-400">
                    <span class="material-symbols-outlined text-sm">star</span>
                    <span class="material-symbols-outlined text-sm">star</span>
                    <span class="material-symbols-outlined text-sm">star</span>
                    <span class="material-symbols-outlined text-sm">star</span>
                    <span class="material-symbols-outlined text-sm">star</span>
                  </div>
                  <span class="text-xs text-gray-500 ml-1">(802)</span>
                </div>
                <div class="flex justify-between mt-2">
                  <div class="text-xs">해변 접근성</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section>
          <h2 class="font-bold text-lg mb-2">추천 게시글</h2>
          <div class="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-3">
            <div class="group relative overflow-hidden rounded-lg">
              <img
                src="https://images.unsplash.com/photo-1473177104440-ffee2f376098?crop=entropy&amp;cs=tinysrgb&amp;fit=max&amp;fm=jpg&amp;ixid=M3w3MzkyNDZ8MHwxfHNlYXJjaHwxfHxjYXRoZWRyYWx8ZW58MHx8fHwxNzQ3NzA3MDk5fDA&amp;ixlib=rb-4.1.0&amp;q=80&amp;w=1080"
                alt="Cathedral"
                class="w-full h-64 object-cover group-hover:scale-105 transition-transform duration-300"
                keywords="cathedral, tourism, architecture"
              />
              <div
                class="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-3 h-48"
              >
                <div class="text-white">
                  <h3 class="font-medium">국내외 성당 명소</h3>
                  <div class="flex items-center mt-2">
                    <div class="flex text-yellow-400">
                      <span class="material-symbols-outlined text-sm">star</span>
                      <span class="material-symbols-outlined text-sm">star</span>
                      <span class="material-symbols-outlined text-sm">star</span>
                      <span class="material-symbols-outlined text-sm">star</span>
                      <span class="material-symbols-outlined text-sm">star_half</span>
                    </div>
                  </div>
                  <div class="flex justify-between mt-2">
                    <div class="text-xs">접근성 좋아요</div>
                  </div>
                </div>
              </div>
            </div>
            <div class="group relative overflow-hidden rounded-lg">
              <img
                src="https://images.unsplash.com/photo-1473177104440-ffee2f376098?crop=entropy&amp;cs=tinysrgb&amp;fit=max&amp;fm=jpg&amp;ixid=M3w3MzkyNDZ8MHwxfHNlYXJjaHwxfHxjYXRoZWRyYWx8ZW58MHx8fHwxNzQ3NzA3MDk5fDA&amp;ixlib=rb-4.1.0&amp;q=80&amp;w=1080"
                alt="Cathedral"
                class="w-full h-64 object-cover group-hover:scale-105 transition-transform duration-300"
                keywords="cathedral, tourism, architecture"
              />
              <div
                class="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-3 h-48"
              >
                <div class="text-white">
                  <h3 class="font-medium">국내외 성당 명소</h3>
                  <div class="flex items-center mt-2">
                    <div class="flex text-yellow-400">
                      <span class="material-symbols-outlined text-sm">star</span>
                      <span class="material-symbols-outlined text-sm">star</span>
                      <span class="material-symbols-outlined text-sm">star</span>
                      <span class="material-symbols-outlined text-sm">star</span>
                      <span class="material-symbols-outlined text-sm">star_half</span>
                    </div>
                  </div>
                  <div class="flex justify-between mt-2">
                    <div class="text-xs">접근성 좋아요</div>
                  </div>
                </div>
              </div>
            </div>
            <div class="group relative overflow-hidden rounded-lg">
              <img
                src="https://images.unsplash.com/photo-1473177104440-ffee2f376098?crop=entropy&amp;cs=tinysrgb&amp;fit=max&amp;fm=jpg&amp;ixid=M3w3MzkyNDZ8MHwxfHNlYXJjaHwxfHxjYXRoZWRyYWx8ZW58MHx8fHwxNzQ3NzA3MDk5fDA&amp;ixlib=rb-4.1.0&amp;q=80&amp;w=1080"
                alt="Cathedral"
                class="w-full h-64 object-cover group-hover:scale-105 transition-transform duration-300"
                keywords="cathedral, tourism, architecture"
              />
              <div
                class="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-3 h-48"
              >
                <div class="text-white">
                  <h3 class="font-medium">국내외 성당 명소</h3>
                  <div class="flex items-center mt-2">
                    <div class="flex text-yellow-400">
                      <span class="material-symbols-outlined text-sm">star</span>
                      <span class="material-symbols-outlined text-sm">star</span>
                      <span class="material-symbols-outlined text-sm">star</span>
                      <span class="material-symbols-outlined text-sm">star</span>
                      <span class="material-symbols-outlined text-sm">star_half</span>
                    </div>
                  </div>
                  <div class="flex justify-between mt-2">
                    <div class="text-xs">접근성 좋아요</div>
                  </div>
                </div>
              </div>
            </div>
            <div class="group relative overflow-hidden rounded-lg">
              <img
                src="https://images.unsplash.com/photo-1473177104440-ffee2f376098?crop=entropy&amp;cs=tinysrgb&amp;fit=max&amp;fm=jpg&amp;ixid=M3w3MzkyNDZ8MHwxfHNlYXJjaHwxfHxjYXRoZWRyYWx8ZW58MHx8fHwxNzQ3NzA3MDk5fDA&amp;ixlib=rb-4.1.0&amp;q=80&amp;w=1080"
                alt="Cathedral"
                class="w-full h-64 object-cover group-hover:scale-105 transition-transform duration-300"
                keywords="cathedral, tourism, architecture"
              />
              <div
                class="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-3 h-48"
              >
                <div class="text-white">
                  <h3 class="font-medium">국내외 성당 명소</h3>
                  <div class="flex items-center mt-2">
                    <div class="flex text-yellow-400">
                      <span class="material-symbols-outlined text-sm">star</span>
                      <span class="material-symbols-outlined text-sm">star</span>
                      <span class="material-symbols-outlined text-sm">star</span>
                      <span class="material-symbols-outlined text-sm">star</span>
                      <span class="material-symbols-outlined text-sm">star_half</span>
                    </div>
                  </div>
                  <div class="flex justify-between mt-2">
                    <div class="text-xs">접근성 좋아요</div>
                  </div>
                </div>
              </div>
            </div>
            <div class="group relative overflow-hidden rounded-lg">
              <img
                src="https://images.unsplash.com/photo-1473177104440-ffee2f376098?crop=entropy&amp;cs=tinysrgb&amp;fit=max&amp;fm=jpg&amp;ixid=M3w3MzkyNDZ8MHwxfHNlYXJjaHwxfHxjYXRoZWRyYWx8ZW58MHx8fHwxNzQ3NzA3MDk5fDA&amp;ixlib=rb-4.1.0&amp;q=80&amp;w=1080"
                alt="Cathedral"
                class="w-full h-64 object-cover group-hover:scale-105 transition-transform duration-300"
                keywords="cathedral, tourism, architecture"
              />
              <div
                class="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-3 h-48"
              >
                <div class="text-white">
                  <h3 class="font-medium">국내외 성당 명소</h3>
                  <div class="flex items-center mt-2">
                    <div class="flex text-yellow-400">
                      <span class="material-symbols-outlined text-sm">star</span>
                      <span class="material-symbols-outlined text-sm">star</span>
                      <span class="material-symbols-outlined text-sm">star</span>
                      <span class="material-symbols-outlined text-sm">star</span>
                      <span class="material-symbols-outlined text-sm">star_half</span>
                    </div>
                  </div>
                  <div class="flex justify-between mt-2">
                    <div class="text-xs">접근성 좋아요</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer class="bg-gray-50 text-sm py-8 mt-12">
        <div class="max-w-screen-xl mx-auto px-4 grid grid-cols-1 md:grid-cols-4 gap-6">
          <div>
            <h4 class="font-semibold mb-2">에필로드</h4>
            <p class="text-gray-400">영화·드라마 촬영지를 여행하다.</p>
          </div>
          <div>
            <h4 class="font-semibold mb-2">고객센터</h4>
            <ul class="space-y-1 text-gray-400">
              <li><a href="#">자주 묻는 질문</a></li>
              <li><a href="#">문의하기</a></li>
              <li><a href="#">이용 약관</a></li>
              <li><a href="#">개인정보 처리방침</a></li>
            </ul>
          </div>
          <div>
            <h4 class="font-semibold mb-2">팔로우</h4>
            <ul class="space-y-1 text-gray-400">
              <li><a href="#">Instagram</a></li>
              <li><a href="#">YouTube</a></li>
              <li><a href="#">GitHub</a></li>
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
