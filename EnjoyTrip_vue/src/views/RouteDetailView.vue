<script setup>
/* global Tmapv2 */
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'

const router = useRouter()
const route = useRoute()

// 상태 관리
const routeData = ref(null)
const miniMap = ref(null)
const miniMapContainer = ref(null)

// 경로 데이터 로드
const loadRouteData = () => {
  const routes = JSON.parse(localStorage.getItem('savedRoutes') || '[]')
  const routeId = parseInt(route.params.id)
  routeData.value = routes.find((r) => r.id === routeId)

  if (!routeData.value) {
    alert('존재하지 않는 경로입니다.')
    router.push('/map')
    return
  }
}

// 미니맵 초기화
const initMiniMap = () => {
  if (miniMap.value) {
    miniMap.value.destroy()
  }

  if (miniMapContainer.value) {
    miniMap.value = new Tmapv2.Map(miniMapContainer.value, {
      center: new Tmapv2.LatLng(37.5652045, 126.98702028),
      zoom: 15,
      zoomControl: false,
      scrollwheel: true,
    })

    updateMiniMap()
  }
}

// 미니맵 업데이트
const updateMiniMap = () => {
  if (!miniMap.value || !routeData.value?.places?.length) return

  // 기존 마커와 라인 제거
  if (miniMap.value.markers) {
    miniMap.value.markers.forEach((marker) => marker.setMap(null))
  }
  miniMap.value.markers = []

  if (miniMap.value.polylines) {
    miniMap.value.polylines.forEach((polyline) => polyline.setMap(null))
  }
  miniMap.value.polylines = []

  const bounds = new Tmapv2.LatLngBounds()

  // 마커 생성
  routeData.value.places.forEach((place, index) => {
    if (!place.lat || !place.lon) return

    const position = new Tmapv2.LatLng(place.lat, place.lon)
    bounds.extend(position)

    // 마커 옵션 설정
    const markerOptions = {
      position: position,
      map: miniMap.value,
      title: place.name,
      label: {
        text: (index + 1).toString(),
        color: '#fff',
        fontWeight: 'bold',
        fontSize: '12px',
      },
    }

    // 시작, 경유, 종료 지점에 따른 마커 스타일 설정
    if (index === 0) {
      markerOptions.label.color = '#ff0000'
    } else if (index === routeData.value.places.length - 1) {
      markerOptions.label.color = '#0000ff'
    }

    const marker = new Tmapv2.Marker(markerOptions)

    if (!miniMap.value.markers) {
      miniMap.value.markers = []
    }
    miniMap.value.markers.push(marker)
  })

  // 경로 API 호출
  if (routeData.value.places.length >= 2) {
    drawRoute()
  }

  // 지도 범위 조정
  if (!bounds.isEmpty()) {
    miniMap.value.fitBounds(bounds)
  }
}

// 경로 그리기
const drawRoute = async () => {
  const places = routeData.value.places
  const startPlace = places[0]
  const endPlace = places[places.length - 1]
  const waypoints = places.slice(1, -1)

  let passList = ''
  if (waypoints.length > 0) {
    passList = waypoints.map((place) => `${place.lon},${place.lat}`).join('_')
  }

  try {
    const response = await fetch('https://apis.openapi.sk.com/tmap/routes?version=1&format=json', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        appKey: import.meta.env.VITE_TMAP_API_KEY,
      },
      body: new URLSearchParams({
        startX: startPlace.lon,
        startY: startPlace.lat,
        endX: endPlace.lon,
        endY: endPlace.lat,
        passList: passList,
        reqCoordType: 'WGS84GEO',
        resCoordType: 'WGS84GEO',
        angle: '172',
        searchOption: '0',
        trafficInfo: 'Y',
      }),
    })

    const data = await response.json()

    // 경로 그리기
    if (!miniMap.value.polylines) {
      miniMap.value.polylines = []
    }

    data.features.forEach((feature) => {
      if (feature.geometry.type === 'LineString') {
        const path = feature.geometry.coordinates.map(
          (coord) => new Tmapv2.LatLng(coord[1], coord[0]),
        )

        const polyline = new Tmapv2.Polyline({
          path: path,
          strokeColor: '#FF0000',
          strokeWeight: 4,
          map: miniMap.value,
        })

        miniMap.value.polylines.push(polyline)
      }
    })
  } catch (error) {
    console.error('경로 API 호출 실패:', error)
  }
}

// 경로 삭제
const deleteRoute = () => {
  if (!confirm('정말로 이 경로를 삭제하시겠습니까?')) return

  const routes = JSON.parse(localStorage.getItem('savedRoutes') || '[]')
  const updatedRoutes = routes.filter((r) => r.id !== routeData.value.id)
  localStorage.setItem('savedRoutes', JSON.stringify(updatedRoutes))

  router.push('/map')
}

// 경로 수정 페이지로 이동
const editRoute = () => {
  router.push(`/map?edit=${routeData.value.id}`)
}

onMounted(() => {
  loadRouteData()
  setTimeout(initMiniMap, 100)
})

onUnmounted(() => {
  if (miniMap.value) {
    miniMap.value.destroy()
  }
})
</script>

<template>
  <div class="min-h-screen bg-gray-50">
    <!-- 헤더 -->
    <header class="bg-white shadow">
      <div class="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8 flex justify-between items-center">
        <div class="flex items-center gap-4">
          <button @click="router.push('/map')" class="text-xl text-gray-700 hover:text-black">
            &lt;
          </button>
          <h1 class="text-xl font-bold text-gray-900">경로 상세</h1>
        </div>
        <div class="flex gap-2">
          <button @click="editRoute" class="px-3 py-1 text-gray-600 hover:bg-gray-100 rounded">
            수정
          </button>
          <button @click="deleteRoute" class="px-3 py-1 text-red-500 hover:bg-red-50 rounded">
            삭제
          </button>
        </div>
      </div>
    </header>

    <!-- 메인 컨텐츠 -->
    <main class="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
      <div v-if="routeData" class="bg-white rounded-lg shadow">
        <!-- 경로 정보 -->
        <div class="p-6">
          <h2 class="text-2xl font-bold text-gray-900">{{ routeData.name }}</h2>
          <p v-if="routeData.memo" class="mt-2 text-gray-600">{{ routeData.memo }}</p>
          <p class="mt-1 text-sm text-gray-500">
            {{ new Date(routeData.savedAt).toLocaleDateString() }}
          </p>
        </div>

        <!-- 미니맵 -->
        <div ref="miniMapContainer" class="w-full h-[300px] border-t border-b"></div>

        <!-- 장소 목록 -->
        <div class="p-6">
          <h3 class="text-lg font-semibold mb-4">장소 목록</h3>
          <div class="space-y-4">
            <div
              v-for="(place, index) in routeData.places"
              :key="place.id"
              class="flex items-start gap-4 p-4 border rounded-lg"
            >
              <div
                class="w-8 h-8 rounded-full flex items-center justify-center text-white font-bold"
                :class="{
                  'bg-red-500': index === 0,
                  'bg-blue-500': index === routeData.places.length - 1,
                  'bg-gray-500': index > 0 && index < routeData.places.length - 1,
                }"
              >
                {{ index + 1 }}
              </div>
              <div class="flex-1">
                <h4 class="font-medium">{{ place.name }}</h4>
                <p class="text-sm text-gray-500">{{ place.address }}</p>
                <p v-if="place.note" class="mt-2 text-sm text-gray-600">{{ place.note }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>
