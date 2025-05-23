<script setup>
/* global Tmapv2 */
import { ref, onMounted, computed, watch } from 'vue'
import api from '@/api/axios'
import RoutePanel from '@/components/route/RoutePanel.vue'
import CurrentLocationIcon from '@/components/icons/CurrentLocationIcon.vue'

const mapContainer = ref(null)
const map = ref(null)
const routePanelOpen = ref(false)

// 검색 패널
const keyword = ref('')
const places = ref([])
const markers = ref([])
const searchType = ref('place')
const selectedPlace = ref(null)
const detailPanelOpen = ref(false)
const currentPage = ref(1)
const totalPages = ref(1)
const itemsPerPage = 30
const isLoading = ref(false)
const attractions = ref([])

onMounted(() => {
  initTmap()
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
const searchMedia = async () => {
  if (!keyword.value.trim()) {
    alert('검색어를 입력하세요.')
    return
  }

  try {
    isLoading.value = true

    const res = await api.get('/media/search', {
      params: {
        query: keyword.value,
        limit: itemsPerPage,
      },
    })

    const mediaList = res.data.data?.mediaList || []

    places.value = mediaList.map((media) => ({
      id: media.id,
      name: media.title,
      poster: media.posterUrl,
      desc: media.genre,
      category: '콘텐츠',
    }))
    markers.value = []
    totalPages.value = 1
  } catch (error) {
    console.error('콘텐츠 검색 실패:', error)
    alert('콘텐츠 검색에 실패했습니다.')
  } finally {
    isLoading.value = false
  }
}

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
      const address =
        poi?.newAddressList?.newAddress?.[0]?.fullAddressRoad ||
        poi?.upperAddrName + ' ' + poi?.middleAddrName ||
        ''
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

// 장소 상세 정보 조회
const fetchPlaceDetail = async (poiId) => {
  const appKey = import.meta.env.VITE_TMAP_API_KEY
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

// 상세 장소 이동
const moveToPlace = async (place) => {
  map.value.setCenter(new Tmapv2.LatLng(place.lat, place.lon))

  if (searchType.value === 'media') {
    selectedPlace.value = place
    detailPanelOpen.value = true

    try {
      const res = await api.get(`/attractions/media/${place.id}`)
      attractions.value = res.data.data?.attractionList || []
    } catch (err) {
      console.error('촬영지 목록 불러오기 실패:', err)
      attractions.value = []
    }

    return
  }

  if (searchType.value === 'place') {
    const detail = await fetchPlaceDetail(place.id)
    if (detail) {
      selectedPlace.value = {
        name: detail.name || place.name,
        desc: detail.desc || place.desc,
        address:
          `${detail.bldAddr} ${detail.bldNo1}${detail.bldNo2 ? '-' + detail.bldNo2 : ''}`.trim() ||
          place.address,
        tel: detail.tel,
        menus: [detail.menu1, detail.menu2, detail.menu3, detail.menu4, detail.menu5].filter(
          Boolean,
        ),
        parkFlag: detail.parkFlag,
        twFlag: detail.twFlag,
        yaFlag: detail.yaFlag,
        homepageURL: detail.homepageURL,
        routeInfo: detail.routeInfo,
        facility: detail.facility?.split(',').filter(Boolean) || [],
        participant: detail.participant,
        point: detail.point,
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
  <div class="flex relative overflow-x-hidden" :style="{ height: 'calc(100vh - 80px)' }">
    <!-- 좌측 고정 네비게이션 바 -->
    <div class="w-16 bg-gray-200 text-black flex flex-col items-center py-4 space-y-6">
      <button title="홈">홈</button>
      <button title="저장">작품저장</button>
      <button title="저장">촬영지저장</button>
    </div>

    <!-- 검색 패널 -->
    <div class="basis-[18%] min-w-[280px] flex flex-col border-r">
      <!-- 검색창 -->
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

      <!-- 검색 결과 목록 -->
      <ul class="flex-1 overflow-y-auto divide-y">
        <li
          v-for="(place, index) in displayedPlaces"
          :key="index"
          class="cursor-pointer hover:bg-gray-50"
          @click="moveToPlace(place)"
        >
          <!-- 콘텐츠 검색 -->
          <div v-if="searchType === 'media'" class="flex gap-4 p-3 items-center">
            <img
              :src="place.poster"
              alt="포스터"
              class="w-20 h-28 object-cover rounded-sm shadow"
            />
            <div>
              <strong class="text-base text-black">{{ place.name }}</strong>
              <p class="text-sm text-gray-500 mt-1">{{ place.desc }}</p>
            </div>
          </div>

          <!-- 장소 검색 -->
          <div v-else class="p-4">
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
        class="absolute top-2 right-2 text-gray-400 hover:text-black text-2xl"
        title="닫기"
      >
        ×
      </button>

      <div class="p-5 flex-1 overflow-y-auto">
        <!-- 콘텐츠 검색일 경우: 포스터 + 설명 + 촬영지 목록 -->
        <div v-if="searchType === 'media'" class="space-y-4 mb-6">
          <img :src="selectedPlace.poster" class="w-full h-auto rounded shadow" alt="포스터" />

          <h2 class="text-xl font-bold text-red-600">{{ selectedPlace.name }}</h2>
          <p class="text-sm text-gray-600">{{ selectedPlace.desc }}</p>

          <hr class="border-gray-300 my-3" />

          <div v-for="(item, idx) in attractions" :key="idx" class="flex gap-3 border-b pb-3 mb-3">
            <div class="flex-1">
              <h3 class="text-base font-semibold text-gray-800">{{ item.name }}</h3>
              <p class="text-sm text-gray-600">{{ item.address }}</p>
              <p class="text-xs text-gray-500">{{ item.description }}</p>
            </div>
          </div>
        </div>

        <!-- 장소 검색-->
        <div v-else>
          <!-- 제목 -->
          <h2 class="text-xl font-semibold mb-4">{{ selectedPlace?.name }}</h2>

          <!-- 기본 정보 -->
          <div class="space-y-4">
            <!-- 주소 -->
            <div>
              <h3 class="text-sm font-medium text-gray-500 mb-1">주소</h3>
              <p class="text-sm">{{ selectedPlace?.address }}</p>
            </div>

            <!-- 전화번호 -->
            <div v-if="selectedPlace?.tel">
              <h3 class="text-sm font-medium text-gray-500 mb-1">전화번호</h3>
              <p class="text-sm">{{ selectedPlace?.tel }}</p>
            </div>

            <!-- 설명 -->
            <div v-if="selectedPlace?.desc">
              <h3 class="text-sm font-medium text-gray-500 mb-1">설명</h3>
              <p class="text-sm">{{ selectedPlace?.desc }}</p>
            </div>

            <!-- 메뉴 -->
            <div v-if="selectedPlace?.menus?.length">
              <h3 class="text-sm font-medium text-gray-500 mb-1">메뉴</h3>
              <ul class="text-sm space-y-1">
                <li v-for="(menu, index) in selectedPlace.menus" :key="index">{{ menu }}</li>
              </ul>
            </div>

            <!-- 영업 정보 -->
            <div class="flex flex-wrap gap-2">
              <span
                v-if="selectedPlace?.twFlag === 1"
                class="px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded"
              >
                24시간
              </span>
              <span
                v-if="selectedPlace?.yaFlag === 1"
                class="px-2 py-1 text-xs bg-green-100 text-green-800 rounded"
              >
                연중무휴
              </span>
              <span
                v-if="selectedPlace?.parkFlag === 1"
                class="px-2 py-1 text-xs bg-yellow-100 text-yellow-800 rounded"
              >
                주차가능
              </span>
            </div>

            <!-- 별점 -->
            <div v-if="selectedPlace?.point" class="flex items-center gap-2">
              <div class="flex">
                <span v-for="i in 5" :key="i" class="text-lg">
                  {{ i <= selectedPlace.point ? '★' : '☆' }}
                </span>
              </div>
              <span class="text-sm text-gray-500">({{ selectedPlace.participant }}명 참여)</span>
            </div>

            <!-- 부대시설 -->
            <div v-if="selectedPlace?.facility?.length">
              <h3 class="text-sm font-medium text-gray-500 mb-1">부대시설</h3>
              <div class="flex flex-wrap gap-1">
                <span
                  v-for="(item, index) in selectedPlace.facility"
                  :key="index"
                  class="px-2 py-1 text-xs bg-gray-100 text-gray-800 rounded"
                >
                  {{ item }}
                </span>
              </div>
            </div>

            <!-- 찾아오는 길 -->
            <div v-if="selectedPlace?.routeInfo">
              <h3 class="text-sm font-medium text-gray-500 mb-1">찾아오는 길</h3>
              <p class="text-sm">{{ selectedPlace?.routeInfo }}</p>
            </div>

            <!-- 홈페이지 -->
            <div v-if="selectedPlace?.homepageURL">
              <h3 class="text-sm font-medium text-gray-500 mb-1">홈페이지</h3>
              <a
                :href="selectedPlace.homepageURL"
                target="_blank"
                class="text-sm text-blue-600 hover:underline"
              >
                {{ selectedPlace.homepageURL }}
              </a>
            </div>
          </div>

          <!-- 경로에 추가 버튼 -->
          <button
            @click="addToRoute(selectedPlace)"
            class="w-full py-2 mt-4 bg-blue-500 text-white rounded hover:bg-blue-600 transition"
          >
            경로에 추가
          </button>
        </div>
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
      <CurrentLocationIcon />
    </button>

    <!-- 경로 패널 -->
    <RoutePanel v-model:is-open="routePanelOpen" />

    <!-- 경로 토글 버튼 -->
    <button
      @click="routePanelOpen = !routePanelOpen"
      :class="[
        'absolute z-50 bottom-8 px-4 py-2 bg-white rounded-md shadow-lg flex items-center justify-center border border-gray-200 hover:bg-blue-50',
        'transition-all duration-300 ease-in-out',
        routePanelOpen ? 'right-[376px]' : 'right-4',
      ]"
    >
      {{ routePanelOpen ? '경로 닫기' : '경로 보기' }}
    </button>

    <!-- 지도 -->
    <div ref="mapContainer" id="map" class="flex-1 h-full"></div>
  </div>
</template>
