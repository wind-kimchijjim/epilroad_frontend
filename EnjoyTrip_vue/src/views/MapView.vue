<script setup>
/* global Tmapv2 */
import { ref, onMounted, watch, computed } from 'vue'

const mapContainer = ref(null)
const miniMapContainer = ref(null)
const map = ref(null)
const miniMap = ref(null)
const keyword = ref('')
const places = ref([])
const markers = ref([])
const searchType = ref('place')
const selectedPlace = ref(null)
const detailPanelOpen = ref(false)
const currentPage = ref(1)
const totalPages = ref(1)
const itemsPerPage = 30

// 경로 관련 상태
const routePanelOpen = ref(false)
const routeName = ref('')
const routePlaces = ref([])
const routeNotes = ref({})
const isRouteListView = ref(true) // 경로 목록 보기 모드
const savedRoutes = ref([]) // 저장된 경로들
const selectedRouteId = ref(null) // 선택된 경로 ID
const isEditMode = ref(false) // 경로 수정 모드

// 경로 마커들
const routeMarkers = ref([])

// 경로 목록 불러오기
const loadSavedRoutes = () => {
  const routes = JSON.parse(localStorage.getItem('savedRoutes') || '[]')
  savedRoutes.value = routes.sort((a, b) => b.savedAt.localeCompare(a.savedAt))
}

// 경로 패널 토글
const toggleRoutePanel = () => {
  routePanelOpen.value = !routePanelOpen.value
  if (routePanelOpen.value) {
    loadSavedRoutes()
  }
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
  displayRouteOnMap(route.places)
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
  displayRouteOnMap(route.places)
}

// 경로 목록으로 돌아가기
const backToRouteList = () => {
  isRouteListView.value = true
  isEditMode.value = false
  selectedRouteId.value = null
  routeName.value = ''
  routePlaces.value = []
  routeNotes.value = {}
  clearRouteFromMap()
}

// 경로를 지도에 표시
const displayRouteOnMap = (places) => {
  // 기존 마커 제거
  routeMarkers.value.forEach((marker) => marker.setMap(null))
  routeMarkers.value = []

  // 새 마커 생성
  places.forEach((place, index) => {
    const marker = new Tmapv2.Marker({
      position: new Tmapv2.LatLng(place.lat, place.lon),
      map: map.value,
      title: place.name,
      label: {
        text: (index + 1).toString(),
        color: '#fff',
        fontSize: '12px',
        fontWeight: 'bold',
      },
    })
    routeMarkers.value.push(marker)
  })

  // 지도 범위 조정
  if (places.length > 0) {
    const bounds = new Tmapv2.LatLngBounds()
    places.forEach((place) => {
      bounds.extend(new Tmapv2.LatLng(place.lat, place.lon))
    })
    map.value.fitBounds(bounds)
  }
}

// 지도에서 경로 제거
const clearRouteFromMap = () => {
  routeMarkers.value.forEach((marker) => marker.setMap(null))
  routeMarkers.value = []
}

// 경로에 장소 추가
const addToRoute = async (place) => {
  if (!isEditMode.value && savedRoutes.value.length > 0) {
    // 수정 모드가 아니고 저장된 경로가 있는 경우
    const result = await new Promise((resolve) => {
      const routes = savedRoutes.value
      const options = routes.map((r) => `<option value="${r.id}">${r.name}</option>`).join('')
      const html = `
        <div>어느 경로에 추가하시겠습니까?</div>
        <select id="routeSelect" class="w-full mt-2 p-2 border rounded">
          <option value="new">새 경로</option>
          ${options}
        </select>
      `
      const handleConfirm = () => {
        const select = document.getElementById('routeSelect')
        resolve(select.value)
      }

      // 여기서는 alert 대신 실제로는 모달을 사용해야 합니다
      const selectedValue = prompt('어느 경로에 추가하시겠습니까? (new 또는 경로 ID 입력)', 'new')
      resolve(selectedValue)
    })

    if (result === 'new') {
      isRouteListView.value = false
      isEditMode.value = true
      selectedRouteId.value = null
      routeName.value = ''
      routePlaces.value = []
      routeNotes.value = {}
    } else if (result) {
      const selectedRoute = savedRoutes.value.find((r) => r.id.toString() === result)
      if (selectedRoute) {
        editRoute(selectedRoute)
      }
    } else {
      return
    }
  }

  routePlaces.value.push({
    ...place,
    id: Date.now(),
  })
  routeNotes.value[place.id] = ''
  routePanelOpen.value = true
  displayRouteOnMap(routePlaces.value)
}

// 경로에서 장소 제거
const removeFromRoute = (placeId) => {
  const index = routePlaces.value.findIndex((p) => p.id === placeId)
  if (index > -1) {
    routePlaces.value.splice(index, 1)
    delete routeNotes.value[placeId]
    displayRouteOnMap(routePlaces.value)
  }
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

// 현재 페이지에 표시될 장소들
const displayedPlaces = computed(() => {
  return places.value
})

// 페이지 변경 시 검색 다시 실행
watch(currentPage, () => {
  if (keyword.value) {
    search()
  }
})

// 카테고리 변경시 키워드와 페이지 초기화
watch(searchType, () => {
  keyword.value = ''
  currentPage.value = 1
  places.value = []
  markers.value = []
  detailPanelOpen.value = false
})

onMounted(() => {
  initTmap()
  initMiniMap()
  showCurrentLocation()
})

// tmap 연결
const initTmap = () => {
  map.value = new Tmapv2.Map(mapContainer.value, {
    center: new Tmapv2.LatLng(37.5652045, 126.98702028),
    zoom: 18,
    zoomControl: true,
    scrollwheel: true,
  })
}

// 미니맵 초기화
const initMiniMap = () => {
  if (!miniMapContainer.value) return

  miniMap.value = new Tmapv2.Map(miniMapContainer.value, {
    center: new Tmapv2.LatLng(37.5652045, 126.98702028),
    zoom: 12,
    zoomControl: false,
    scrollwheel: false,
  })
}

// 검색
const search = async () => {
  if (!keyword.value.trim()) {
    alert('검색어를 입력하세요.')
    return
  }

  if (searchType.value === 'place') {
    await searchTmap()
  } else if (searchType.value === 'media') {
    await searchMedia()
  }
}

// 콘텐츠 검색
const searchMedia = async () => {}

// 장소 검색
const searchTmap = async () => {
  const appKey = import.meta.env.VITE_TMAP_API_KEY
  const center = map.value.getCenter()
  const centerLat = center._lat
  const centerLon = center._lng

  const url =
    `https://apis.openapi.sk.com/tmap/pois?version=1` +
    `&searchKeyword=${encodeURIComponent(keyword.value)}` +
    `&centerLat=${centerLat}&centerLon=${centerLon}` +
    `&resCoordType=WGS84GEO&reqCoordType=WGS84GEO` +
    `&radius=0` +
    `&searchtypCd=R` +
    `&page=${currentPage.value}` +
    `&count=${itemsPerPage}` +
    `&appKey=${appKey}`
  console.log(url)

  try {
    const res = await fetch(url)
    const data = await res.json()
    const poiList = data.searchPoiInfo.pois.poi

    // 기존 마커 제거
    markers.value.forEach((marker) => marker.setMap(null))
    markers.value = []

    places.value = poiList.map((poi) => {
      const id = poi.id
      const name = poi.name
      const lat = poi.frontLat
      const lon = poi.frontLon
      const address = `${poi.upperAddrName} ${poi.middleAddrName} ${poi.lowerAddrName} ${poi.detailAddrName}`
      const category = poi.middleBizName
      const desc = poi.desc

      // 마커 추가
      const marker = new Tmapv2.Marker({
        position: new Tmapv2.LatLng(lat, lon),
        map: map.value,
        title: name,
      })

      // 마커 클릭 시 상세 정보 열기
      marker.addListener('click', () => {
        moveToPlace({ id, name, lat, lon, address, category, desc })
      })

      markers.value.push(marker)

      return { id, name, lat, lon, address, category, desc }
    })

    if (places.value.length > 0) {
      const first = places.value[0]
      map.value.setCenter(new Tmapv2.LatLng(first.lat, first.lon))
    }

    totalPages.value = Math.ceil(data.searchPoiInfo.totalCount / itemsPerPage)
  } catch (err) {
    console.error('검색 오류:', err)
    alert('장소 검색 실패')
  }
}

const fetchPlaceDetail = async (poiId) => {
  // 장소 상세 정보 조회
  const appKey = import.meta.env.VITE_TMAP_API_KEY
  console.log(poiId)
  // const url = `https://apis.openapi.sk.com/tmap/pois/detail?version=1&appKey=${appKey}&poiId=${poiId}`
  const url = `https://apis.openapi.sk.com/tmap/pois/${poiId}?version=1&resCoordType=WGS84GEO&appKey=${appKey}`
  try {
    const res = await fetch(url)
    const data = await res.json()
    return data.poiDetailInfo
  } catch (err) {
    console.error('상세 정보 요청 실패:', err)
    return null
  }
}

const moveToPlace = async (place) => {
  map.value.setCenter(new Tmapv2.LatLng(place.lat, place.lon))

  if (searchType.value === 'place') {
    const detail = await fetchPlaceDetail(place.id)
    if (detail) {
      selectedPlace.value = {
        name: detail.name || place.name,
        desc: detail.desc || place.desc,
        address: detail.address || place.address,
      }
      detailPanelOpen.value = true
    }
  }
}

const closeDetailPanel = () => {
  detailPanelOpen.value = false
}

navigator.geolocation.getCurrentPosition(
  (position) => {
    const lat = position.coords.latitude
    const lon = position.coords.longitude
    console.log('현재 위치:', lat, lon)
  },
  (error) => {
    console.error('위치 정보를 가져올 수 없습니다:', error)
  },
)

const showCurrentLocation = () => {
  if (!navigator.geolocation) {
    alert('이 브라우저는 위치 정보를 지원하지 않습니다.')
    return
  }

  navigator.geolocation.getCurrentPosition(
    (position) => {
      const lat = position.coords.latitude
      const lon = position.coords.longitude

      // 지도 중심 이동
      const latLng = new Tmapv2.LatLng(lat, lon)
      map.value.setCenter(latLng)
    },
    (error) => {
      console.error('위치 정보 에러:', error)
      alert('위치 정보를 가져올 수 없습니다.')
    },
  )
}
</script>

<template>
  <div class="flex relative overflow-x-hidden" :style="{ height: 'calc(100vh - 64px)' }">
    <!-- 좌측 고정 네비게이션 바 -->
    <div class="w-16 bg-gray-200 text-black flex flex-col items-center py-4 space-y-6">
      <button title="홈">홈</button>
      <button title="저장">작품저장</button>
      <button title="저장">촬영지저장</button>
    </div>
    <!-- 검색 + 결과 리스트 전체 -->
    <div class="basis-[18%] min-w-[280px] flex flex-col border-r">
      <!-- 검색창 (스크롤 안 생기게 고정) -->
      <div class="p-4 pb-3 shadow-sm z-10 bg-white">
        <div class="flex items-center space-x-2">
          <select v-model="searchType" class="w-22 p-2 border rounded shrink-0">
            <option value="place" selected>장소</option>
            <option value="media">콘텐츠</option>
          </select>
          <input
            v-model="keyword"
            @keyup.enter="search"
            class="flex-1 p-2 min-w-0 border rounded"
            :placeholder="searchType === 'place' ? '장소 검색' : '영화/드라마 검색'"
          />
          <button @click="search" class="w-16 p-2 bg-gray-200 text-black rounded shrink-0">
            검색
          </button>
        </div>
      </div>

      <!-- 검색 결과 목록 (여기에만 스크롤 적용) -->
      <ul class="flex-1 overflow-y-auto divide-y">
        <li
          v-for="(place, index) in displayedPlaces"
          :key="index"
          class="cursor-pointer hover:bg-gray-50"
          @click="moveToPlace(place)"
        >
          <div class="p-4">
            <div class="flex flex-wrap items-baseline gap-x-1">
              <strong class="text-base">{{ place.name }}</strong>
              <span class="text-xs text-gray-500">{{ place.category }}</span>
            </div>
            <span class="text-sm text-gray-500">{{ place.address }}</span>
          </div>
        </li>
      </ul>

      <!-- 페이지네이션 -->
      <div class="p-1 border-t flex justify-center items-center gap-2">
        <button @click="currentPage--" :disabled="currentPage === 1" class="px-2 py-1 rounded">
          &lt;
        </button>
        <span class="text-sm">{{ currentPage }} / {{ totalPages }}</span>
        <button
          @click="currentPage++"
          :disabled="currentPage >= totalPages"
          class="px-2 py-1 rounded"
        >
          &gt;
        </button>
      </div>
    </div>

    <!-- 현재 위치 버튼 -->
    <button
      @click="showCurrentLocation"
      :class="[
        'absolute z-50 bottom-20 w-12 h-12 bg-white rounded-md shadow-lg flex items-center justify-center border border-gray-200 hover:bg-blue-50',
        'transition-all duration-300 ease-in-out',
        routePanelOpen ? 'right-[376px]' : 'right-4',
      ]"
      title="현재 위치로 이동"
    >
      <!-- SVG 조준점 아이콘 -->
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="12" r="8" stroke="#666" stroke-width="2" fill="none" />
        <circle cx="12" cy="12" r="2" fill="#666" />
        <line x1="12" y1="2" x2="12" y2="5" stroke="#666" stroke-width="2" />
        <line x1="12" y1="19" x2="12" y2="22" stroke="#666" stroke-width="2" />
        <line x1="2" y1="12" x2="5" y2="12" stroke="#666" stroke-width="2" />
        <line x1="19" y1="12" x2="22" y2="12" stroke="#666" stroke-width="2" />
      </svg>
    </button>

    <!-- 경로 토글 버튼 -->
    <button
      @click="toggleRoutePanel"
      :class="[
        'absolute z-50 bottom-8 px-4 py-2 bg-white rounded-md shadow-lg flex items-center justify-center border border-gray-200 hover:bg-blue-50',
        'transition-all duration-300 ease-in-out',
        routePanelOpen ? 'right-[376px]' : 'right-4',
      ]"
    >
      경로 보기
    </button>

    <!-- 경로 패널 -->
    <div
      :class="[
        'absolute top-0 bottom-0 right-0',
        'w-[360px] bg-white border-l',
        'transition-transform duration-300 ease-in-out',
        'z-40 flex flex-col',
        routePanelOpen ? 'translate-x-0' : 'translate-x-full',
      ]"
    >
      <!-- 경로 제목 및 버튼들 -->
      <div class="p-4 border-b">
        <input
          v-model="routeName"
          type="text"
          class="w-full text-lg font-semibold px-2 py-1 border rounded mb-3"
          placeholder="여행 이름을 입력하세요"
        />
        <div class="flex gap-2">
          <button
            @click="resetRoute"
            class="flex-1 py-2 bg-gray-500 text-white rounded hover:bg-gray-600 transition"
          >
            초기화
          </button>
          <button
            @click="saveRoute"
            class="flex-1 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition"
          >
            저장
          </button>
        </div>
      </div>

      <!-- 미니맵 -->
      <div class="h-[200px] bg-gray-100 relative">
        <div ref="miniMapContainer" class="w-full h-full"></div>
      </div>

      <!-- 장소 목록 -->
      <div class="flex-1 overflow-y-auto">
        <div
          v-for="(place, index) in routePlaces"
          :key="place.id"
          class="relative bg-white rounded shadow border p-4 m-3"
        >
          <div class="flex justify-between items-start mb-2">
            <div class="flex gap-2">
              <span
                class="w-5 h-5 bg-blue-500 text-white rounded-full flex items-center justify-center text"
              >
                {{ index + 1 }}
              </span>
              <div>
                <h3 class="font-medium mt-[-2px]">{{ place.name }}</h3>
                <p class="text-sm text-gray-500">{{ place.address }}</p>
              </div>
            </div>
          </div>
          <button
            @click="removeFromRoute(place.id)"
            class="absolute top-0 right-3 text-red-500 hover:text-red-700"
            title="삭제"
          >
            x
          </button>
          <input
            v-model="routeNotes[place.id]"
            type="text"
            class="w-full text-sm px-2 py-1 border rounded"
            placeholder="메모를 입력하세요"
            @input="updateNote(place.id, $event.target.value)"
          />
        </div>
      </div>
    </div>

    <!-- 상세 정보 패널 -->
    <div
      v-if="detailPanelOpen"
      :class="[
        'absolute top-2 bottom-2',
        'left-[calc(18%+4rem+0.5rem)]',
        'w-[300px] bg-white rounded shadow-xl',
        'transition-all duration-300',
        'z-50 flex flex-col',
      ]"
      style="box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12)"
    >
      <!-- 우측 상단 X 닫기 버튼 -->
      <button
        @click="closeDetailPanel"
        class="absolute top-1 right-3 text-gray-400 hover:text-black text-4xl"
        title="닫기"
      >
        ×
      </button>

      <div class="p-5 flex-1 overflow-y-auto">
        <h2 class="text-xl font-semibold mb-2">{{ selectedPlace?.name }}</h2>
        <p class="text-gray-700 mb-4">{{ selectedPlace?.desc }}</p>
        <p class="text-sm text-gray-500 mb-4">{{ selectedPlace?.address }}</p>

        <!-- 경로에 추가 버튼 -->
        <button
          @click="addToRoute(selectedPlace)"
          class="w-full py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition"
        >
          경로에 추가
        </button>
      </div>
    </div>

    <!-- 지도 -->
    <div ref="mapContainer" id="map" class="flex-1 h-full"></div>
  </div>
</template>
