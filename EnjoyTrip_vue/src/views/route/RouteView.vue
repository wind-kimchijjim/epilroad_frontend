<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { authApi } from '@/api/axios'
import RouteMiniMap from '@/components/route/RouteMiniMap.vue'

const router = useRouter()
const routes = ref([])
const selectedRoute = ref(null)

// 경로 목록 불러오기
const loadRoutes = async () => {
  try {
    const response = await authApi.get('/routes')
    const routeList = response.data.data.routeList.sort((a, b) => b.id - a.id)

    // 각 경로의 장소 정보 불러오기
    const routesWithPlaces = await Promise.all(
      routeList.map(async (route) => {
        try {
          const res = await authApi.get(`/routes/${route.id}`)
          const routeData = res.data.data.route

          return {
            ...route,
            places: (routeData.spots || []).map((spot) => ({
              id: spot.id,
              name: spot.name,
              address: spot.address,
              lat: spot.latitude,
              lon: spot.longitude,
              note: spot.note,
              attractionId: spot.attractionId,
              visitOrder: spot.visitOrder,
            })),
          }
        } catch (error) {
          console.error(`경로 ${route.id}의 상세 정보 로딩 실패:`, error)
          return { ...route, places: [] }
        }
      }),
    )

    routes.value = routesWithPlaces
  } catch (error) {
    console.error('경로 목록 불러오기 실패:', error)
  }
}

// 날짜 포맷팅
const formatDate = (dateStr) => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  if (isNaN(date.getTime())) return ''

  const year = date.getFullYear()
  const month = date.getMonth() + 1
  const day = date.getDate()

  return `${year}. ${month}. ${day}.`
}

// 경로 상세 보기
const viewRouteDetail = (route) => {
  selectedRoute.value = route
}

// 지도에서 보기
const viewOnMap = (route) => {
  router.push({
    name: 'map',
    query: { routeId: route.id, mode: 'view' },
  })
}

// 수정하기
const editRoute = (route) => {
  router.push({
    name: 'map',
    query: { routeId: route.id, mode: 'edit' },
  })
}

// 삭제하기
const deleteRoute = async (routeId) => {
  if (!confirm('정말로 이 경로를 삭제하시겠습니까?')) return

  try {
    await authApi.delete(`/routes/${routeId}`)
    routes.value = routes.value.filter((r) => r.id !== routeId)
    selectedRoute.value = null
    alert('경로가 삭제되었습니다.')
  } catch (error) {
    console.error('경로 삭제 실패:', error)
    alert('경로 삭제에 실패했습니다.')
  }
}

// 뒤로가기
const goBack = () => {
  selectedRoute.value = null
}

onMounted(() => {
  loadRoutes()
})
</script>

<template>
  <div class="max-w-5xl mx-auto p-6 mb-12">
    <!-- 경로 목록 뷰 -->
    <div v-if="!selectedRoute" class="space-y-4 mt-6">
      <div class="text-2xl font-bold text-gray-900 mb-8 text-center">내 경로</div>
      <div
        v-for="route in routes"
        :key="route.id"
        class="flex border border-gray-200 rounded-xl p-4 cursor-pointer hover:shadow-md transition-shadow bg-white"
        @click="viewRouteDetail(route)"
      >
        <!-- 왼쪽: 미니맵 -->
        <div class="w-64 h-40 bg-gray-100 flex-shrink-0">
          <RouteMiniMap :places="route.places || []" />
        </div>

        <!-- 오른쪽: 정보 -->
        <div class="flex-1 p-4 flex flex-col justify-between">
          <h3 class="text-lg font-semibold text-gray-900 mb-2">{{ route.title }}</h3>
          <p class="text-gray-600 text-sm mb-4 line-clamp-2">{{ route.description }}</p>
          <div class="text-gray-500 text-sm">
            {{ formatDate(route.visitDate) }}
          </div>
        </div>
      </div>
    </div>

    <!-- 경로 상세 뷰 -->
    <div v-else class="bg-white rounded-xl shadow-sm overflow-hidden">
      <!-- 헤더 -->
      <div class="p-8 border-b">
        <div class="flex items-center justify-between mb-4">
          <button @click="goBack" class="text-gray-600 hover:text-gray-900">&lt; 뒤로가기</button>
          <div class="flex space-x-3">
            <button
              @click="viewOnMap(selectedRoute)"
              class="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700"
            >
              지도에서 보기
            </button>
            <button
              @click="editRoute(selectedRoute)"
              class="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
            >
              수정
            </button>
            <button
              @click="deleteRoute(selectedRoute.id)"
              class="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700"
            >
              삭제
            </button>
          </div>
        </div>
        <h1 class="text-3xl font-bold text-gray-900 mb-4">{{ selectedRoute.title }}</h1>
        <p class="text-gray-600">{{ selectedRoute.description }}</p>
      </div>

      <!-- 미니맵 -->
      <div class="h-80 bg-gray-100">
        <RouteMiniMap :places="selectedRoute.places || []" />
      </div>

      <!-- 경로 상세 정보 -->
      <div class="p-8">
        <h2 class="text-xl font-semibold mb-4">방문 장소</h2>
        <div class="space-y-4">
          <div
            v-for="(place, index) in selectedRoute.places"
            :key="place.id"
            class="flex items-start space-x-4 p-4 bg-gray-50 rounded-lg"
          >
            <span
              class="w-8 h-8 bg-blue-500 text-white rounded-full flex items-center justify-center flex-shrink-0"
            >
              {{ index + 1 }}
            </span>
            <div>
              <h3 class="font-medium">{{ place.name }}</h3>
              <p class="text-sm text-gray-600">{{ place.address }}</p>
              <p v-if="place.note" class="text-sm text-gray-500 mt-2">{{ place.note }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>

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
    <div class="text-center text-gray-500 mt-8 text-base">ⓒ 2025 Epiload. All rights reserved.</div>
  </footer>
</template>
