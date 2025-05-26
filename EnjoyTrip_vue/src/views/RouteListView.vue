<template>
  <div class="min-h-screen bg-gray-50">
    <!-- 헤더 -->
    <header class="bg-white shadow mb-4">
      <div class="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8 flex justify-center items-center">
        <h1 class="text-xl font-medium text-gray-900 text-center">저장된 경로</h1>
      </div>
    </header>

    <!-- 경로 목록 -->
    <main class="max-w-4xl mx-auto px-4 py-4 space-y-8">
      <div v-if="routes.length === 0" class="text-center text-gray-500 py-12">
        <p class="text-lg">저장된 경로가 없습니다.</p>
        <button @click="router.push('/map')" class="mt-4 px-4 py-2 bg-blue-600 text-white rounded">
          경로 만들기
        </button>
      </div>

      <!-- 카드 1개 구성 -->
      <div
        v-else
        v-for="route in routes"
        :key="route.id"
        class="bg-white rounded-lg shadow flex p-4 gap-4 items-start"
      >
        <!-- 지도 크기 축소 -->
        <div
          class="w-40 h-28 border rounded overflow-hidden flex-shrink-0"
          :id="'map-' + route.id"
        ></div>

        <!-- 우측 내용 -->
        <div class="flex-1 flex flex-col justify-between min-h-[7rem]">
          <!-- 제목 + 버튼 -->
          <div>
            <div class="flex justify-between items-start">
              <h2 class="text-base font-semibold text-gray-800">
                {{ route.name || '제목 없는 경로' }}
              </h2>
              <div class="flex gap-2">
                <button
                  @click="router.push(`/map?edit=${route.id}`)"
                  class="text-gray-400 hover:text-gray-600"
                  title="수정"
                >
                  ✎
                </button>
                <button
                  @click="deleteRoute(route.id)"
                  class="text-gray-400 hover:text-red-600"
                  title="삭제"
                >
                  ×
                </button>
              </div>
            </div>

            <!-- 메모 말줄임 + 줄 수 제한 -->
            <p
              v-if="route.memo"
              class="text-sm text-gray-700 mt-2 line-clamp-2 break-all min-h-[3rem]"
            >
              {{ route.memo }}
            </p>
          </div>

          <!-- 하단 정보 -->
          <div class="pt-2 text-xs text-gray-400 flex justify-between mt-auto">
            <span>{{ new Date(route.savedAt).toLocaleString() }}</span>
            <span>{{ route.places.length }}개 장소</span>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
/* global Tmapv2 */
import { ref, onMounted, nextTick } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const routes = ref([])

// 경로 불러오기
const loadRoutes = async () => {
  const raw = localStorage.getItem('savedRoutes') || '[]'
  routes.value = JSON.parse(raw).sort((a, b) => new Date(b.savedAt) - new Date(a.savedAt))
  await nextTick()
  initMiniMaps()
}

// 경로 삭제
const deleteRoute = (routeId) => {
  if (!confirm('정말로 이 경로를 삭제하시겠습니까?')) return
  const updated = routes.value.filter((r) => r.id !== routeId)
  localStorage.setItem('savedRoutes', JSON.stringify(updated))
  loadRoutes()
}

// 미니맵 초기화
const initMiniMaps = () => {
  routes.value.forEach((route) => {
    const container = document.getElementById('map-' + route.id)
    if (!container || !window.Tmapv2) return

    const map = new Tmapv2.Map(container, {
      width: '100%',
      height: '100%',
      center: new Tmapv2.LatLng(37.5665, 126.978),
      zoom: 12,
      scrollwheel: false,
      draggable: false,
      zoomControl: false,
    })

    const bounds = new Tmapv2.LatLngBounds()

    route.places.forEach((place, i) => {
      if (!place.lat || !place.lon) return

      const latLng = new Tmapv2.LatLng(place.lat, place.lon)
      bounds.extend(latLng)

      new Tmapv2.Marker({
        position: latLng,
        map,
        title: place.name,
        label: {
          text: String(i + 1),
          color: '#fff',
          fontSize: '10px',
          fontWeight: 'bold',
        },
      })
    })

    if (!bounds.isEmpty()) map.fitBounds(bounds)
  })
}

onMounted(loadRoutes)
</script>
