<!-- 경로 패널 컴포넌트 -->
<script setup>
/* global Tmapv2 */
import { ref, watch, onMounted } from 'vue'
import RouteList from './RouteList.vue'
import RouteDetail from './RouteDetail.vue'

const props = defineProps({
  isOpen: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['update:isOpen', 'add-place'])

// 경로 관련 상태
const isRouteListView = ref(true)
const isEditMode = ref(false)
const routeName = ref('')
const routePlaces = ref([])
const routeNotes = ref({})
const savedRoutes = ref([])
const selectedRouteId = ref(null)
const miniMap = ref(null)
const miniMapContainer = ref(null)

// 미니맵 초기화
onMounted(() => {
  if (miniMapContainer.value) {
    miniMap.value = new Tmapv2.Map(miniMapContainer.value, {
      center: new Tmapv2.LatLng(37.5652045, 126.98702028),
      zoom: 12,
      zoomControl: false,
      scrollwheel: false,
    })
  }
})

// 패널이 열릴 때 경로 목록 로드
watch(
  () => props.isOpen,
  (newValue) => {
    if (newValue) {
      loadSavedRoutes()
    }
  },
)

// 경로 목록 불러오기
const loadSavedRoutes = () => {
  const routes = JSON.parse(localStorage.getItem('savedRoutes') || '[]')
  savedRoutes.value = routes.sort((a, b) => b.savedAt.localeCompare(a.savedAt))
}

// 경로 보기 모드 전환
const viewRoute = (route) => {
  selectedRouteId.value = route.id
  isRouteListView.value = false
  isEditMode.value = false
  routeName.value = route.name
  routePlaces.value = route.places
  routeNotes.value = route.places.reduce((acc, place) => {
    acc[place.id] = place.note || ''
    return acc
  }, {})
  updateMiniMap()
}

// 경로 수정 모드 전환
const editRoute = (route) => {
  selectedRouteId.value = route.id
  isRouteListView.value = false
  isEditMode.value = true
  routeName.value = route.name
  routePlaces.value = route.places
  routeNotes.value = route.places.reduce((acc, place) => {
    acc[place.id] = place.note || ''
    return acc
  }, {})
  updateMiniMap()
}

// 미니맵 업데이트
const updateMiniMap = () => {
  if (!miniMap.value || !routePlaces.value.length) return

  // 기존 마커 제거
  miniMap.value.removeAllMarkers()

  // 새 마커 생성
  const bounds = new Tmapv2.LatLngBounds()
  routePlaces.value.forEach((place, index) => {
    const marker = new Tmapv2.Marker({
      position: new Tmapv2.LatLng(place.lat, place.lon),
      map: miniMap.value,
      title: place.name,
      label: {
        text: (index + 1).toString(),
        color: '#fff',
        fontSize: '12px',
        fontWeight: 'bold',
      },
    })
    bounds.extend(new Tmapv2.LatLng(place.lat, place.lon))
  })

  // 지도 범위 조정
  miniMap.value.fitBounds(bounds)
}

// 경로 목록으로 돌아가기
const backToRouteList = () => {
  isRouteListView.value = true
  isEditMode.value = false
  selectedRouteId.value = null
  routeName.value = ''
  routePlaces.value = []
  routeNotes.value = {}
}

// 경로 저장
const saveRoute = () => {
  if (!routeName.value.trim()) {
    alert('경로 이름을 입력해주세요.')
    return
  }

  const routeData = {
    id: selectedRouteId.value || Date.now(),
    name: routeName.value,
    places: routePlaces.value.map((place, index) => ({
      ...place,
      order: index + 1,
      note: routeNotes.value[place.id] || '',
    })),
    savedAt: new Date().toISOString(),
  }

  const routes = savedRoutes.value
  const existingIndex = routes.findIndex((r) => r.id === routeData.id)

  if (existingIndex > -1) {
    routes[existingIndex] = routeData
  } else {
    routes.unshift(routeData)
  }

  localStorage.setItem('savedRoutes', JSON.stringify(routes))
  savedRoutes.value = routes

  alert('경로가 저장되었습니다.')
  backToRouteList()
}

// 경로에서 장소 제거
const removeFromRoute = (placeId) => {
  const index = routePlaces.value.findIndex((p) => p.id === placeId)
  if (index > -1) {
    routePlaces.value.splice(index, 1)
    delete routeNotes.value[placeId]
    updateMiniMap()
  }
}

// 경로 삭제
const deleteRoute = () => {
  if (confirm('정말로 이 경로를 삭제하시겠습니까?')) {
    const routes = savedRoutes.value.filter((r) => r.id !== selectedRouteId.value)
    localStorage.setItem('savedRoutes', JSON.stringify(routes))
    savedRoutes.value = routes
    backToRouteList()
  }
}

// 새 경로 생성
const createNewRoute = () => {
  isRouteListView.value = false
  isEditMode.value = true
  routeName.value = ''
  routePlaces.value = []
  routeNotes.value = {}
}

// 장소 추가
const addPlaceToRoute = (place) => {
  routePlaces.value.push({
    ...place,
    id: Date.now(),
  })
  routeNotes.value[place.id] = ''
  updateMiniMap()
}
</script>

<template>
  <!-- 경로 선택 모달 -->
  <div
    v-if="showRouteSelectModal"
    class="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center"
    @click.self="showRouteSelectModal = false"
  >
    <div class="bg-white rounded-lg p-6 w-[400px] max-w-[90vw]">
      <h3 class="text-lg font-semibold mb-4">경로 선택</h3>
      <p class="text-gray-600 mb-4">어느 경로에 추가하시겠습니까?</p>

      <div class="space-y-2 max-h-[40vh] overflow-y-auto mb-4">
        <button
          @click="confirmRouteSelection('new')"
          class="w-full p-3 text-left border rounded hover:bg-gray-50"
        >
          + 새 경로 만들기
        </button>

        <button
          v-for="route in savedRoutes"
          :key="route.id"
          @click="confirmRouteSelection(route.id)"
          class="w-full p-3 text-left border rounded hover:bg-gray-50"
        >
          <div class="font-medium">{{ route.name }}</div>
          <div class="text-sm text-gray-500">{{ route.places.length }}개의 장소</div>
        </button>
      </div>

      <div class="flex justify-end">
        <button
          @click="showRouteSelectModal = false"
          class="px-4 py-2 text-gray-600 hover:text-gray-800"
        >
          취소
        </button>
      </div>
    </div>
  </div>
  <div
    :class="[
      'absolute top-0 bottom-0 right-0',
      'w-[360px] bg-white border-l',
      'transition-transform duration-300 ease-in-out',
      'z-40 flex flex-col',
      isOpen ? 'translate-x-0' : 'translate-x-full',
    ]"
  >
    <!-- 경로 목록 뷰 -->
    <RouteList
      v-if="isRouteListView"
      :saved-routes="savedRoutes"
      @view-route="viewRoute"
      @create-route="createNewRoute"
    />

    <!-- 경로 상세/수정 뷰 -->
    <RouteDetail
      v-else
      :route="{ id: selectedRouteId, name: routeName, places: routePlaces }"
      :is-edit-mode="isEditMode"
      @back="backToRouteList"
      @save="saveRoute"
      @edit="editRoute"
      @delete="deleteRoute"
      @remove-place="removeFromRoute"
    />
  </div>
</template>
