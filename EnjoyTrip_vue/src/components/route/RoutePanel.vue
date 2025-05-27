<script setup>
/* global Tmapv2 */
import { ref, watch, onMounted, onUnmounted } from 'vue'
import { authApi } from '@/api/axios'

const props = defineProps({
  isOpen: {
    type: Boolean,
    required: true,
  },
})

const emit = defineEmits([
  'select-route',
  'update:isOpen',
  'view-place',
  'set-map-bounds',
  'route-saved',
  'route-edit-cancelled',
])

// 경로 관련 상태
const isRouteListView = ref(true)
const isEditMode = ref(false)
const routeTitle = ref('')
const routeDescription = ref('')
const routePlaces = ref([])
const routeNotes = ref({})
const savedRoutes = ref([])
const selectedRouteId = ref(null)
const miniMap = ref(null)
const miniMapContainer = ref(null)
const hasUnsavedChanges = ref(false)

const visitDate = ref(new Date().toISOString().slice(0, 10)) // 기본값: 오늘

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

const formatDate = (dateStr) => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  if (isNaN(date.getTime())) return ''

  const year = date.getFullYear()
  const month = date.getMonth() + 1
  const day = date.getDate()

  return `${year}. ${month}. ${day}.`
}

// 경로 목록 불러오기
const loadSavedRoutes = async () => {
  try {
    const response = await authApi.get('/routes')
    console.log('response : ', response)
    const routes = response.data.data.routeList || []
    console.log('routes : ', routes)

    // 가장 최근 순으로 정렬
    savedRoutes.value = routes.sort((a, b) => b.id - a.id)
  } catch (error) {
    console.error('경로 목록 불러오기 실패:', error)
  }
}

// 뒤로가기 처리
const handleBack = async () => {
  if (isEditMode.value) {
    // 수정 모드에서는 경고 메시지 표시 후 보기 모드로
    if (hasUnsavedChanges.value) {
      if (!confirm('저장하지 않은 변경사항이 있습니다. 정말로 취소하시겠습니까?')) {
        return
      }
    }

    // 저장된 경로인지 확인
    const existingRoute = savedRoutes.value.find((r) => r.id === selectedRouteId.value)

    if (existingRoute) {
      // 기존 경로 → API로 복원
      await viewRoute(existingRoute)
    } else {
      // 새 경로 → 목록으로 이동
      backToRouteList()
    }
  } else {
    // 보기 모드에서는 바로 목록으로
    backToRouteList()
  }
}

// 수정 모드 취소
const cancelEdit = async () => {
  if (hasUnsavedChanges.value) {
    const confirmCancel = confirm('저장하지 않은 변경사항이 있습니다. 정말로 취소하시겠습니까?')
    if (!confirmCancel) return
  }

  isEditMode.value = false
  hasUnsavedChanges.value = false

  // 저장된 경로인지 확인
  const existingRoute = savedRoutes.value.find((r) => r.id === selectedRouteId.value)

  if (existingRoute) {
    // 기존 경로 → API로 복원
    await viewRoute(existingRoute)
  } else {
    // 새 경로 → 목록으로 이동
    backToRouteList()
  }

  emit('route-edit-cancelled')
}

const viewRouteDirect = (route) => {
  selectedRouteId.value = route.id
  isRouteListView.value = false
  isEditMode.value = false
  routeTitle.value = route.title || ''
  routeDescription.value = route.description || ''
  visitDate.value = route.visitDate || new Date().toISOString().slice(0, 10)
  routePlaces.value = route.places || []
  routeNotes.value = (route.places || []).reduce((acc, place) => {
    acc[place.id] = place.note || ''
    return acc
  }, {})
  updateMiniMap()
}

// 경로 보기 모드 전환
const viewRoute = async (route) => {
  try {
    const res = await authApi.get(`/routes/${route.id}`)
    const routeData = res.data.data.route

    selectedRouteId.value = routeData.id
    isRouteListView.value = false
    isEditMode.value = false
    routeTitle.value = routeData.title || ''
    routeDescription.value = routeData.description || ''
    visitDate.value = routeData.visitDate || new Date().toISOString().slice(0, 10)
    routePlaces.value = (routeData.spots || []).map((spot) => ({
      id: spot.id,
      name: spot.name,
      address: spot.address,
      lat: spot.latitude,
      lon: spot.longitude,
      note: spot.note,
      attractionId: spot.attractionId,
      visitOrder: spot.visitOrder,
    }))
    // 장소별 메모
    routeNotes.value = (routeData.spots || []).reduce((acc, spot) => {
      acc[spot.id] = spot.note || ''
      return acc
    }, {})

    updateMiniMap()
  } catch (err) {
    console.error('경로 상세 조회 실패:', err)
    alert('경로 상세 정보를 불러오는 데 실패했습니다.')
  }
}

// 수정 모드로 전환
const startEdit = () => {
  console.log('startEdit : ', selectedRouteId.value)
  const route = savedRoutes.value.find((r) => r.id === selectedRouteId.value)
  if (!route) {
    console.warn('선택된 route를 찾을 수 없습니다.')
    return
  }
  emit('select-route', route)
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

  console.log(miniMap.value.markers)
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
  const miniMapMarkers = ref([]) // 마커 배열 관리용 별도 ref

  // 기존 마커 제거
  miniMapMarkers.value.forEach((m) => m.setMap(null))
  console.log('miniMapMarkers : ', miniMapMarkers.value)
  miniMapMarkers.value = []

  // 마커 생성
  routePlaces.value.forEach((place) => {
    console.log('place : ', place)
    if (!place.lat || !place.lon || isNaN(place.lat) || isNaN(place.lon)) {
      console.log('place is not valid')
      return
    }

    const position = new Tmapv2.LatLng(place.lat, place.lon)
    bounds.extend(position)

    const marker = new Tmapv2.Marker({
      position,
      map: miniMap.value,
      title: String(place.name || ''),
      zIndex: 10,
    })

    miniMapMarkers.value.push(marker)
  })

  miniMap.value.markers = miniMapMarkers.value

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
  routeTitle.value = ''
  routeDescription.value = ''
  routePlaces.value = []
  routeNotes.value = {}
}

// 새 경로 생성 모드로 전환
const createNewRoute = (route) => {
  selectedRouteId.value = route.id || Date.now()
  isRouteListView.value = false
  isEditMode.value = true

  emit('select-route', route)

  if (!routeTitle.value?.trim() && route.title) {
    routeTitle.value = route.title
  }
  if (!routeDescription.value?.trim() && route.description) {
    routeDescription.value = route.description
  }

  visitDate.value = new Date().toISOString().slice(0, 10)

  routePlaces.value = route.places || []

  // 기존 메모 유지: 이미 있는 place.id의 note는 유지
  const updatedNotes = {}
  for (const place of routePlaces.value) {
    updatedNotes[place.id] = routeNotes.value[place.id] || ''
  }
  routeNotes.value = updatedNotes

  updateMiniMap()
}

const getCurrentRoute = () => {
  return {
    id: selectedRouteId.value,
    title: routeTitle.value,
    description: routeDescription.value,
    visitDate: visitDate.value,
    places: routePlaces.value,
    notes: routeNotes.value,
  }
}

// 경로 수정 모드로 전환
const editRoute = (route) => {
  selectedRouteId.value = route.id
  isRouteListView.value = false
  isEditMode.value = true
  routeTitle.value = route.title
  routeDescription.value = route.description || ''
  visitDate.value = route.visitDate || new Date().toISOString().slice(0, 10)
  routePlaces.value = route.places || []
  routeNotes.value = (route.places || []).reduce((acc, place) => {
    acc[place.id] = place.note || ''
    return acc
  }, {})
  updateMiniMap()
}

// 경로 저장
const saveRoute = async () => {
  if (!routeTitle.value || !routeTitle.value.trim()) {
    alert('경로 이름을 입력해주세요.')
    return
  }

  if (!confirm('해당 경로를 저장하시겠습니까?')) return

  try {
    let routeId

    if (selectedRouteId.value && savedRoutes.value.find((r) => r.id === selectedRouteId.value)) {
      // 기존 경로 수정
      await authApi.patch(`/routes/${selectedRouteId.value}`, {
        title: routeTitle.value,
        description: routeDescription.value,
        visitDate: visitDate.value,
      })
      routeId = selectedRouteId.value

      // 기존 장소들 모두 삭제
      const existingRoute = await authApi.get(`/routes/${routeId}`)
      const existingSpots = existingRoute.data.data.route.spots || []
      for (const spot of existingSpots) {
        await authApi.delete(`/routes/spots/${spot.id}`)
      }
    } else {
      // 새 경로 생성
      const response = await authApi.post('/routes', {
        title: routeTitle.value,
        description: routeDescription.value,
        visitDate: visitDate.value,
      })
      routeId = response.data.data?.routeId
    }

    // 장소들 추가
    for (const [index, place] of routePlaces.value.entries()) {
      if (place.attractionId) {
        // 촬영지
        await authApi.post(`/routes/${routeId}/spots/${place.attractionId}`, {
          note: place.note || '',
          visitOrder: index + 1,
        })
      } else {
        await authApi.post(`/routes/${routeId}/spots`, {
          spot: {
            note: routeNotes.value[place.id] || '',
            visitOrder: index + 1,
          },
          attraction: {
            name: place.name,
            address: place.address,
            latitude: place.lat,
            longitude: place.lon,
            description: place.description || '',
            phoneNumber: place.tel || '',
            mediaId: null,
            breakTime: place.breakTime || '',
            holiday: place.holiday || '',
          },
        })
      }
    }

    alert(selectedRouteId.value ? '경로가 수정되었습니다.' : '경로가 등록되었습니다.')

    // 저장 후 수정 모드 종료 → 보기 모드 유지
    isEditMode.value = false
    hasUnsavedChanges.value = false

    // 목록 갱신
    await loadSavedRoutes()

    // 저장된 경로 보기 상태로 진입
    const saved = savedRoutes.value.find((r) => r.id === routeId)
    if (saved) {
      viewRoute(saved)
    }

    emit('route-saved')
  } catch (err) {
    console.error('경로 저장 실패:', err)
    alert(selectedRouteId.value ? '수정에 실패했습니다.' : '등록에 실패했습니다.')
  }
}

// 경로 삭제
const deleteRoute = async (routeId) => {
  if (!confirm('정말로 이 경로를 삭제하시겠습니까?')) return

  try {
    await authApi.delete(`/routes/${routeId}`) // ✅ API 호출

    // 프론트엔드에서 목록 갱신
    savedRoutes.value = savedRoutes.value.filter((r) => r.id !== routeId)

    alert('경로가 삭제되었습니다.')
    backToRouteList()
  } catch (error) {
    console.error('경로 삭제 실패:', error)
    alert('경로 삭제에 실패했습니다.')
  }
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
  [routeTitle, routeDescription, routePlaces, routeNotes],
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
  getCurrentRoute,
  viewRouteDirect,
})
</script>

<template>
  <div
    :class="[
      'fixed right-0 top-[80px] bottom-0',
      'w-[380px] bg-white shadow-lg z-50 flex flex-col',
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
          <h3 class="font-medium truncate w-full whitespace-nowrap overflow-hidden text-ellipsis">
            {{ route.title }}
          </h3>
          <p v-if="route.description" class="text-sm text-gray-500 truncate mt-1">
            {{ route.description }}
          </p>
          <div class="flex justify-between text-sm text-gray-500 mt-1">
            <span>{{ formatDate(route.visitDate) }}</span>
          </div>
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
              <button
                @click="startEdit()"
                class="px-3 py-1 text-gray-600 hover:bg-gray-100 rounded"
              >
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
            v-model="routeTitle"
            type="text"
            placeholder="경로 이름을 입력하세요"
            class="w-full p-2 border rounded font-bold"
          />
          <h3 v-else class="font-bold mb-2">{{ routeTitle }}</h3>

          <!-- 메모 입력 -->
          <textarea
            v-if="isEditMode"
            v-model="routeDescription"
            placeholder="경로에 대한 메모를 입력하세요"
            class="w-full mt-2 p-2 border rounded text-sm resize-none"
            rows="2"
          ></textarea>
          <p v-else-if="routeDescription" class="text-sm mt-1">
            {{ routeDescription }}
          </p>
        </div>

        <!-- 방문일 입력 -->
        <div class="mt-2 flex items-center gap-2 text-gray-500">
          <span class="text-sm whitespace-nowrap">방문일</span>

          <template v-if="isEditMode">
            <input
              id="visit-date"
              type="date"
              v-model="visitDate"
              class="flex-1 p-2 border rounded text-sm text-black"
            />
          </template>
          <template v-else>
            <span class="text-sm">{{ formatDate(visitDate) }}</span>
          </template>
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
