<script setup>
/* global Tmapv2 */
import { ref, onMounted, watch } from 'vue'

const mapContainer = ref(null)
const map = ref(null)
const keyword = ref('')
const places = ref([])
const markers = ref([])
const searchType = ref('place')
const selectedPlace = ref(null)
const detailPanelOpen = ref(false)

watch(searchType, () => {
  keyword.value = ''
})

onMounted(() => {
  initTmap()
})

const initTmap = () => {
  map.value = new Tmapv2.Map(mapContainer.value, {
    center: new Tmapv2.LatLng(37.5652045, 126.98702028),
    zoom: 18,
    zoomControl: true,
    scrollwheel: true,
  })
}

const searchPlace = async () => {
  if (!keyword.value.trim()) {
    alert('검색어를 입력하세요.')
    return
  }

  if (searchType.value === 'place') {
    await searchTmapPOI()
  } else if (searchType.value === 'media') {
    await searchMediaPOI()
  }
}

const searchMediaPOI = async () => {}

const searchTmapPOI = async () => {
  // 장소 검색
  if (!keyword.value.trim()) {
    alert('검색어를 입력하세요.')
    return
  }

  const appKey = import.meta.env.VITE_TMAP_API_KEY

  const url = `https://apis.openapi.sk.com/tmap/pois?version=1&searchKeyword=${encodeURIComponent(keyword.value)}&resCoordType=WGS84GEO&reqCoordType=WGS84GEO&count=10&appKey=${appKey}`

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

      // 현재 위치 마커 추가
      const marker = new Tmapv2.Marker({
        position: latLng,
        map: map.value,
        icon: 'https://tmapapi.tmapmobility.com/upload/tmap/marker/pin_b_mylocation.png',
        title: '현재 위치',
      })

      // 필요하다면 기존 마커 제거 등도 추가 가능
    },
    (error) => {
      console.error('위치 정보 에러:', error)
      alert('위치 정보를 가져올 수 없습니다.')
    },
  )
}
</script>

<template>
  <div class="flex relative" :style="{ height: 'calc(100vh - 64px)' }">
    <!-- 좌측 고정 네비게이션 바 -->
    <div class="w-16 bg-black text-white flex flex-col items-center py-4 space-y-6">
      <button title="홈">홈</button>
      <button title="저장">작품저장</button>
      <button title="저장">촬영지저장</button>
    </div>

    <!-- 검색 + 결과 리스트 -->
    <div class="w-1/5 p-4 overflow-y-auto border-r">
      <!-- 검색창 + 버튼 (가로 정렬) -->
      <div class="flex space-x-2 mb-2">
        <select v-model="searchType" class="p-2 border rounded">
          <option value="place" selected>장소</option>
          <option value="media">콘텐츠</option>
        </select>
        <input
          v-model="keyword"
          @keyup.enter="searchPlace"
          class="flex-1 p-2 border rounded"
          :placeholder="searchType === 'place' ? '장소 검색' : '영화/드라마 검색'"
        />
        <button @click="searchPlace" class="p-2 bg-burgundy text-white rounded">검색</button>
      </div>

      <ul class="mt-4 space-y-2">
        <li
          v-for="(place, index) in places"
          :key="index"
          class="border p-2 rounded cursor-pointer hover:bg-gray-100"
          @click="moveToPlace(place)"
        >
          <strong class="text-base">{{ place.name }}</strong>
          <span class="text-xs text-gray-500 ml-1">{{ place.category }}</span>
          <span class="text-sm text-darkBurgundy line-clamp-2">{{ place.desc }}</span>
        </li>
      </ul>
    </div>

    <!-- 상세 정보 패널 -->
    <div
      v-if="detailPanelOpen"
      :class="[
        'absolute top-4 bottom-4',
        'left-[calc(20%+4rem+1rem)]',
        'w-[400px] bg-white rounded shadow-xl',
        'transition-all duration-300',
        'z-50 flex flex-col',
      ]"
      style="box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12)"
    >
      <!-- 🔸 우측 상단 X 닫기 버튼 -->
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
        <p class="text-sm text-gray-500">{{ selectedPlace?.address }}</p>
      </div>
    </div>

    <!-- 지도 우측 하단 현재 위치 버튼 -->
    <button
      @click="showCurrentLocation"
      class="absolute z-50 right-8 bottom-8 w-12 h-12 bg-white rounded shadow-xl flex items-center justify-center border border-gray-200 hover:bg-blue-50 transition"
      style="box-shadow: 0 6px 16px rgba(0, 0, 0, 0.15)"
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

    <!-- 지도 -->
    <div ref="mapContainer" id="map" class="flex-1 h-full"></div>
  </div>
</template>
