<!-- 경로 패널 컴포넌트 -->
<script setup>
/* global Tmapv2 */
import { ref, watch, onMounted, onUnmounted } from 'vue'

const props = defineProps({
  isOpen: {
    type: Boolean,
    required: true,
  },
})

const emit = defineEmits([
  'update:isOpen',
  'view-place',
  'set-map-bounds',
  'route-saved',
  'route-edit-cancelled',
])

// 경로 관련 상태
const isRouteListView = ref(true)
const isEditMode = ref(false)
const routeName = ref('')
const routeMemo = ref('')
const routePlaces = ref([])
const routeNotes = ref({})
const savedRoutes = ref([])
const selectedRouteId = ref(null)
const miniMap = ref(null)
const miniMapContainer = ref(null)
const hasUnsavedChanges = ref(false)

// 미니맵 초기화 함수
const initMiniMap = () => {
  // 기존 지도 제거
  if (miniMap.value) {
    miniMap.value.destroy()
    miniMap.value = null
  }

  // 새 지도 생성
  if (miniMapContainer.value) {
    miniMap.value = new Tmapv2.Map(miniMapContainer.value, {
      center: new Tmapv2.LatLng(37.5652045, 126.98702028),
      zoom: 15,
      zoomControl: false,
      scrollwheel: true,
    })
  }
}

// 컴포넌트 마운트 시
onMounted(() => {
  loadSavedRoutes()
  initMiniMap()
})

// 컴포넌트 언마운트 시 지도 정리
onUnmounted(() => {
  if (miniMap.value) {
    miniMap.value.destroy()
    miniMap.value = null
  }
})

// 패널이 열릴 때 경로 목록 로드
watch(
  () => props.isOpen,
  (newValue) => {
    if (newValue) {
      loadSavedRoutes()
      // 패널이 열릴 때 미니맵 초기화
      setTimeout(initMiniMap, 100)
    }
  },
)

// 경로 상세/생성 뷰로 전환될 때 미니맵 초기화
watch(
  () => isRouteListView.value,
  (newValue) => {
    if (!newValue) {
      setTimeout(initMiniMap, 100)
    }
  },
)

// 경로 목록 불러오기
const loadSavedRoutes = () => {
  const routes = JSON.parse(localStorage.getItem('savedRoutes') || '[]')
  savedRoutes.value = routes.sort((a, b) => b.savedAt.localeCompare(a.savedAt))
}

// 뒤로가기 처리
const handleBack = () => {
  if (isEditMode.value) {
    // 수정 모드에서는 경고 메시지 표시 후 보기 모드로
    if (hasUnsavedChanges.value) {
      if (!confirm('저장하지 않은 변경사항이 있습니다. 정말로 취소하시겠습니까?')) {
        return
      }
    }
    // 보기 모드로 전환
    isEditMode.value = false
    // 원래 데이터로 복원
    const route = savedRoutes.value.find((r) => r.id === selectedRouteId.value)
    if (route) {
      routeName.value = route.name
      routeMemo.value = route.memo || ''
      routePlaces.value = route.places || []
      routeNotes.value = (route.places || []).reduce((acc, place) => {
        acc[place.id] = place.note || ''
        return acc
      }, {})
    }
    hasUnsavedChanges.value = false
  } else {
    // 보기 모드에서는 바로 목록으로
    backToRouteList()
  }
}

// 수정 모드 취소
const cancelEdit = () => {
  if (hasUnsavedChanges.value) {
    if (!confirm('저장하지 않은 변경사항이 있습니다. 정말로 취소하시겠습니까?')) {
      return
    }
  }

  // 보기 모드로 전환
  isEditMode.value = false

  // 원래 데이터로 복원
  const route = savedRoutes.value.find((r) => r.id === selectedRouteId.value)
  if (route) {
    routeName.value = route.name
    routeMemo.value = route.memo || ''
    routePlaces.value = route.places || []
    routeNotes.value = (route.places || []).reduce((acc, place) => {
      acc[place.id] = place.note || ''
      return acc
    }, {})
  }

  hasUnsavedChanges.value = false

  // 취소 이벤트 발생
  emit('route-edit-cancelled')

  // 목록으로 돌아가기
  backToRouteList()
}

// 경로 보기 모드 전환
const viewRoute = (route) => {
  selectedRouteId.value = route.id
  isRouteListView.value = false
  isEditMode.value = false
  routeName.value = route.name
  routeMemo.value = route.memo || ''
  routePlaces.value = route.places || []
  routeNotes.value = (route.places || []).reduce((acc, place) => {
    acc[place.id] = place.note || ''
    return acc
  }, {})
  updateMiniMap()
}

// 수정 모드로 전환
const startEdit = () => {
  isEditMode.value = true
  hasUnsavedChanges.value = false
}

// 미니맵 업데이트
const updateMiniMap = async () => {
  if (!miniMapContainer.value) {
    setTimeout(updateMiniMap, 100)
    return
  }

  // 지도가 없으면 초기화
  if (!miniMap.value) {
    initMiniMap()
  }

  if (!miniMap.value || !routePlaces.value.length) return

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
  routePlaces.value.forEach((place, index) => {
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
    } else if (index === routePlaces.value.length - 1) {
      markerOptions.label.color = '#0000ff'
    }

    const marker = new Tmapv2.Marker(markerOptions)

    if (!miniMap.value.markers) {
      miniMap.value.markers = []
    }
    miniMap.value.markers.push(marker)
  })

  // 경로 API 호출을 위한 데이터 준비
  if (routePlaces.value.length >= 2) {
    const startPlace = routePlaces.value[0]
    const endPlace = routePlaces.value[routePlaces.value.length - 1]
    const waypoints = routePlaces.value.slice(1, -1)

    let passList = ''
    if (waypoints.length > 0) {
      passList = waypoints.map((place) => `${place.lon},${place.lat}`).join('_')
    }

    try {
      const response = await fetch(
        'https://apis.openapi.sk.com/tmap/routes?version=1&format=json',
        {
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
        },
      )

      const data = await response.json()

      // 경로 그리기
      if (!miniMap.value.polylines) {
        miniMap.value.polylines = []
      }

      // 받은 데이터로 경로 그리기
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

  // 지도 범위 조정
  if (!bounds.isEmpty()) {
    miniMap.value.fitBounds(bounds)
  }
}

// 경로 목록으로 돌아가기
const backToRouteList = () => {
  isRouteListView.value = true
  isEditMode.value = false
  selectedRouteId.value = null
  routeName.value = ''
  routeMemo.value = ''
  routePlaces.value = []
  routeNotes.value = {}
}

// 새 경로 생성 모드로 전환
const createNewRoute = (route) => {
  selectedRouteId.value = route.id
  isRouteListView.value = false
  isEditMode.value = true
  routeName.value = route.name
  routeMemo.value = route.memo || ''
  routePlaces.value = route.places || []
  routeNotes.value = {}
  updateMiniMap()
}

// 경로 수정 모드로 전환
const editRoute = (route) => {
  selectedRouteId.value = route.id
  isRouteListView.value = false
  isEditMode.value = true
  routeName.value = route.name
  routeMemo.value = route.memo || ''
  routePlaces.value = route.places || []
  routeNotes.value = (route.places || []).reduce((acc, place) => {
    acc[place.id] = place.note || ''
    return acc
  }, {})
  updateMiniMap()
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
    memo: routeMemo.value,
    places: routePlaces.value.map((place, index) => ({
      ...place,
      order: index + 1,
      note: routeNotes.value[place.id] || '',
    })),
    savedAt: new Date().toISOString(),
  }

  const routes = [...savedRoutes.value]
  const existingIndex = routes.findIndex((r) => r.id === routeData.id)

  if (existingIndex > -1) {
    routes[existingIndex] = routeData
  } else {
    routes.unshift(routeData)
  }

  savedRoutes.value = routes
  localStorage.setItem('savedRoutes', JSON.stringify(routes))
  hasUnsavedChanges.value = false

  // 저장 완료 이벤트 발생
  emit('route-saved')

  // 저장 후 목록으로 돌아가기
  backToRouteList()
}

// 경로 삭제
const deleteRoute = (routeId) => {
  if (!confirm('정말로 이 경로를 삭제하시겠습니까?')) return

  const routes = savedRoutes.value.filter((r) => r.id !== routeId)
  savedRoutes.value = routes
  localStorage.setItem('savedRoutes', JSON.stringify(routes))

  // 삭제 후 목록으로 돌아가기
  backToRouteList()
}

// 장소 삭제
const removePlace = (placeId) => {
  routePlaces.value = routePlaces.value.filter((p) => p.id !== placeId)
  hasUnsavedChanges.value = true
  updateMiniMap()
}

// 장소 상세 정보 보기
const viewPlaceDetail = (place) => {
  // 지도 중심 이동 및 상세 정보 표시
  emit(
    'view-place',
    {
      ...place,
      lat: place.lat,
      lon: place.lon,
      address: place.address,
      category: place.category,
      desc: place.description || place.desc,
      tel: place.tel,
      mediaName: place.mediaName,
      originalId: place.originalId,
    },
    true,
  ) // fromRoutePanel = true
}

// 메모 변경 감지
watch(
  [routeName, routeMemo, routePlaces, routeNotes],
  () => {
    hasUnsavedChanges.value = true
  },
  { deep: true },
)

// 현재 수정 모드 상태 반환
const isInEditMode = () => {
  return isEditMode.value
}

// 메서드 노출
defineExpose({
  createNewRoute,
  editRoute,
  isInEditMode,
  backToRouteList,
})
</script>

<template>
  <div
    :class="[
      'fixed right-0 top-[80px] bottom-0',
      'w-96 bg-white shadow-lg z-50 flex flex-col',
      'transform transition-transform duration-300',
      isOpen ? 'translate-x-0' : 'translate-x-full',
    ]"
  >
    <!-- 경로 목록 뷰 -->
    <template v-if="isRouteListView">
      <!-- 헤더 -->
      <div class="p-4 border-b flex justify-between items-center bg-white">
        <h2 class="text-lg font-bold">내 여행 경로</h2>
        <button
          @click="createNewRoute"
          class="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors"
        >
          + 새 경로
        </button>
      </div>

      <!-- 경로 목록 -->
      <div v-if="isRouteListView" class="flex-1 overflow-y-auto p-4">
        <div v-if="savedRoutes.length === 0" class="text-center text-gray-500 mt-8">
          <p>저장된 경로가 없습니다</p>
          <p class="text-sm mt-2">새 경로를 만들어보세요!</p>
        </div>
        <div
          v-else
          v-for="route in savedRoutes"
          :key="route.id"
          class="p-4 border rounded-lg mb-3 hover:bg-gray-50 cursor-pointer"
          @click="viewRoute(route)"
        >
          <h3 class="font-medium">{{ route.name }}</h3>
          <p class="text-sm text-gray-500 mt-1">
            {{ new Date(route.savedAt).toLocaleDateString() }}
          </p>
          <p class="text-sm text-gray-500">{{ route.places?.length || 0 }}개의 장소</p>
          <p v-if="route.memo" class="text-sm text-gray-500 truncate mt-1">{{ route.memo }}</p>
        </div>
      </div>
    </template>

    <!-- 경로 상세/생성 뷰 -->
    <template v-else>
      <!-- 상세 헤더 -->
      <div class="p-4 border-b bg-white">
        <!-- 첫 줄: 뒤로가기 + 버튼 -->
        <div class="flex justify-between items-center mb-4 border-b pb-2">
          <!-- 왼쪽: 뒤로가기 -->
          <div>
            <button @click="handleBack" class="text-xl text-gray-700 hover:text-black">&lt;</button>
          </div>

          <!-- 오른쪽: 수정/삭제/저장/취소 버튼 -->
          <div class="flex gap-2">
            <template v-if="isEditMode">
              <button
                @click="saveRoute"
                class="px-3 py-1 bg-blue-500 text-white rounded hover:bg-blue-600"
              >
                저장
              </button>
              <button @click="cancelEdit" class="px-3 py-1 text-gray-600 hover:bg-gray-100 rounded">
                취소
              </button>
            </template>
            <template v-else>
              <button @click="startEdit" class="px-3 py-1 text-gray-600 hover:bg-gray-100 rounded">
                수정
              </button>
              <button
                @click="deleteRoute(selectedRouteId)"
                class="px-3 py-1 text-red-500 hover:bg-red-50 rounded"
              >
                삭제
              </button>
            </template>
          </div>
        </div>

        <!-- 둘째 줄: 제목 + 메모 -->
        <div>
          <input
            v-if="isEditMode"
            v-model="routeName"
            type="text"
            placeholder="경로 이름을 입력하세요"
            class="w-full p-2 border rounded font-bold"
          />
          <h3 v-else class="font-bold">{{ routeName }}</h3>

          <!-- 메모 입력 -->
          <textarea
            v-if="isEditMode"
            v-model="routeMemo"
            placeholder="경로에 대한 메모를 입력하세요"
            class="w-full mt-2 p-2 border rounded text-sm resize-none"
            rows="2"
          ></textarea>
          <p v-else-if="routeMemo" class="text-sm text-gray-500 mt-1">{{ routeMemo }}</p>
        </div>
      </div>

      <!-- 미니맵 -->
      <div ref="miniMapContainer" class="w-full h-48 border-y"></div>

      <!-- 장소 목록 -->
      <div class="flex-1 overflow-y-auto p-4">
        <div v-if="routePlaces.length === 0" class="text-center text-gray-500 mt-4">
          <p>아직 추가된 장소가 없습니다</p>
          <p class="text-sm mt-2">지도에서 장소를 검색하여 추가해보세요!</p>
        </div>
        <div
          v-else
          v-for="(place, index) in routePlaces"
          :key="place.id"
          class="p-3 border rounded mb-2 relative"
        >
          <div
            class="flex items-start gap-2"
            @click="viewPlaceDetail(place)"
            :class="{ 'cursor-pointer': true }"
          >
            <span
              class="w-6 h-6 bg-blue-500 text-white rounded-full flex items-center justify-center text-sm flex-shrink-0"
            >
              {{ index + 1 }}
            </span>
            <div class="flex-1 min-w-0">
              <h4 class="font-medium truncate">{{ place.name }}</h4>
              <p class="text-sm text-gray-500 truncate">{{ place.address }}</p>
              <!-- 장소별 메모 -->
              <textarea
                v-if="isEditMode"
                v-model="routeNotes[place.id]"
                placeholder="이 장소에 대한 메모를 입력하세요"
                class="w-full mt-2 p-2 border rounded text-sm resize-none"
                rows="2"
                @click.stop
              ></textarea>
              <p v-else-if="routeNotes[place.id]" class="text-sm text-gray-600 mt-2">
                {{ routeNotes[place.id] }}
              </p>
            </div>
          </div>
          <button
            v-if="isEditMode"
            @click="removePlace(place.id)"
            class="absolute top-1 right-3 text-red-400 hover:text-red-500 text-xl"
            title="삭제"
          >
            x
          </button>
        </div>
      </div>
    </template>
  </div>
</template>
