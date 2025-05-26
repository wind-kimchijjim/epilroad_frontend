<script setup>
/* global Tmapv2 */
import { ref, onMounted, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import api from '@/api/axios'
import RoutePanel from '@/components/route/RoutePanel.vue'
import RouteSelectModal from '@/components/route/RouteSelectModal.vue'
import CurrentLocationIcon from '@/components/icons/CurrentLocationIcon.vue'
import HeartButton from '@/components/icons/HeartButton.vue'
import { mediaSearchStore } from '@/stores/search'
const mediaSearch = mediaSearchStore()

const router = useRouter()

const mapContainer = ref(null)
const map = ref(null)
const routePanelOpen = ref(false)

// 검색 패널
const keyword = ref('')
const places = ref([])
const markers = ref([])
const searchType = ref('media')
const selectedPlace = ref(null)
const detailPanelOpen = ref(false)
const currentPage = ref(1)
const totalPages = ref(1)
const itemsPerPage = 30
const isLoading = ref(false)
const attractions = ref([])

// 좋아요 상태 관리
// const isFavoriteMedia = ref(false)
// const isFavoriteAttraction = ref(false)
const isLikedMedia = ref(false)

// 저장 목록 관련 상태
const favoriteListOpen = ref(false)
const favoriteListType = ref('') // 'media' 또는 'attraction'
const favoriteMedias = ref([])
const favoriteAttractions = ref([])
const isFavoriteLoading = ref(false)

const routeSelectModalOpen = ref(false)
const selectedRouteForAdd = ref(null)
const placeToAdd = ref(null)

onMounted(() => {
  if (mediaSearch.isQuery) {
    keyword.value = mediaSearch.query
    search()
  }
  initTmap()
  showCurrentLocation()
  mediaSearch.reset()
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
      category: '콘텐츠',
    }))
    markers.value = []
    totalPages.value = 1
  } catch (error) {
    console.error('콘텐츠 검색 실패:', error)
  } finally {
    isLoading.value = false
  }
}

// 장소 검색
const searchTmap = async () => {
  isLoading.value = true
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

    if (!data.searchPoiInfo?.pois?.poi) {
      console.error('검색 결과가 없습니다:', data)
      places.value = []
      markers.value.forEach((marker) => marker.setMap(null))
      markers.value = []
      totalPages.value = 0
      return
    }

    const poiList = data.searchPoiInfo.pois.poi

    // 기존 마커 제거
    markers.value.forEach((marker) => marker.setMap(null))
    markers.value = []

    places.value = poiList
      .map((poi) => {
        try {
          const id = poi.id
          const name = poi.name
          const lat = poi.frontLat
          const lon = poi.frontLon
          const roadAddress = poi.roadName
            ? `${poi.upperAddrName} ${poi.middleAddrName} ${poi.roadName}${poi.buildingNo1 && poi.buildingNo1 !== '0' ? ' ' + poi.buildingNo1 : ''}${poi.buildingNo2 && poi.buildingNo2 !== '0' ? '-' + poi.buildingNo2 : ''}`
            : null
          const address =
            roadAddress ||
            poi.address?.replace(/<[^>]*>/g, '') ||
            `${poi.upperAddrName || ''} ${poi.middleAddrName || ''} ${poi.lowerAddrName || ''}${poi.firstNo && poi.firstNo !== '0' ? ' ' + poi.firstNo : ''}`.trim()
          const category = poi.middleBizName || ''
          const desc = poi.desc || ''
          const tel = poi.telNo || poi.tel || ''

          // 유효한 위도/경도 체크
          if (!lat || !lon || isNaN(lat) || isNaN(lon)) {
            console.warn('유효하지 않은 위치 정보:', poi)
            return null
          }

          // 마커 추가
          try {
            const marker = new Tmapv2.Marker({
              position: new Tmapv2.LatLng(lat, lon),
              map: map.value,
              title: name,
            })

            // 마커 클릭 시 상세 정보 열기
            marker.addListener('click', () => {
              moveToPlace({
                id,
                name,
                lat,
                lon,
                address,
                category,
                desc,
                tel,
              })
            })

            markers.value.push(marker)
          } catch (markerError) {
            console.error('마커 생성 실패:', markerError)
          }

          return {
            id,
            name,
            lat,
            lon,
            address,
            category,
            desc,
            tel,
          }
        } catch (poiError) {
          console.error('POI 데이터 처리 실패:', poiError)
          return null
        }
      })
      .filter(Boolean)

    if (places.value.length > 0) {
      const first = places.value[0]
      if (first.lat && first.lon) {
        map.value.setCenter(new Tmapv2.LatLng(first.lat, first.lon))
      }
    }

    totalPages.value = Math.ceil((data.searchPoiInfo.totalCount || 0) / itemsPerPage)
  } catch (err) {
    console.error('검색 오류:', err)
    places.value = []
    markers.value = []
    totalPages.value = 0
  } finally {
    isLoading.value = false
  }
}

// 촬영지 클릭 시 장소 검색
const searchLocationByAttraction = async (attraction) => {
  const appKey = import.meta.env.VITE_TMAP_API_KEY

  try {
    // 1. 어트랙션 상세 정보 먼저 가져오기
    const attractionDetail = await fetchAttractionDetail(attraction.id)

    // 2. TMAP API로 장소 검색
    let poiList = await searchTmapLocation(appKey, `${attraction.name} ${attraction.address}`)

    // 3. 이름+주소로 검색 실패시 주소로만 검색
    if (!poiList || poiList.length === 0) {
      poiList = await searchTmapLocation(appKey, attraction.address)
      if (poiList && poiList.length > 0) {
        poiList[0].searchedAddress = attraction.address // 검색에 사용된 주소 저장
      }
    }

    // 4. 주소로도 검색 실패시 도로명이나 지번 주소만으로 검색
    if (!poiList || poiList.length === 0) {
      const addressParts = attraction.address.split(' ')
      if (addressParts.length > 2) {
        // 시/군/구까지만 포함하여 검색
        const shortAddress = addressParts.slice(0, 3).join(' ')
        poiList = await searchTmapLocation(appKey, shortAddress)
        if (poiList && poiList.length > 0) {
          poiList[0].searchedAddress = attraction.address // 검색에 사용된 주소 저장
        }
      }
    }

    if (poiList && poiList.length > 0) {
      const poi = poiList[0]
      const place = {
        id: poi.id,
        name: attraction.name,
        lat: poi.frontLat,
        lon: poi.frontLon,
        address:
          poi.searchedAddress ||
          poi.newAddressList?.newAddress?.[0]?.fullAddressRoad ||
          poi.address?.replace(/<[^>]*>/g, '') ||
          `${poi.upperAddrName || ''} ${poi.middleAddrName || ''} ${poi.lowerAddrName || ''}`.trim() ||
          attraction.address,
        category: poi.middleBizName || '',
        description: attractionDetail.description,
        desc: attraction.description,
        tel: attractionDetail.phoneNumber || poi.tel,
        breakTime: attractionDetail.breakTime || poi.breakTime,
        holiday: attractionDetail.holiday || poi.holiday,
        attractionId: attraction.id,
        mediaId: attractionDetail.mediaId,
        mediaName: selectedPlace.value.name, // 콘텐츠 이름 저장
      }

      // 상세 정보 패널 열기
      placeDetail.value = place
      detailPanelOpen.value = true
      map.value.setCenter(new Tmapv2.LatLng(place.lat, place.lon))

      // 기존 마커 제거 및 새 마커 추가
      markers.value.forEach((marker) => marker.setMap(null))
      markers.value = []

      const marker = new Tmapv2.Marker({
        position: new Tmapv2.LatLng(place.lat, place.lon),
        map: map.value,
        title: place.name,
      })
      markers.value.push(marker)
    } else {
      console.error('장소를 찾을 수 없습니다:', attraction)
      places.value = []
      markers.value = []
    }
  } catch (err) {
    console.error('촬영지 장소 검색 오류:', err)
  }
}

// TMAP 장소 검색 함수
const searchTmapLocation = async (appKey, keyword) => {
  try {
    const url =
      `https://apis.openapi.sk.com/tmap/pois?version=1` +
      `&searchKeyword=${encodeURIComponent(keyword)}` +
      `&resCoordType=WGS84GEO&reqCoordType=WGS84GEO` +
      `&count=1` +
      `&appKey=${appKey}`

    console.log(url)

    const res = await fetch(url)
    if (!res.ok) {
      throw new Error(`HTTP error! status: ${res.status}`)
    }
    const data = await res.json()
    return data.searchPoiInfo?.pois?.poi || []
  } catch (err) {
    console.error('TMAP 검색 오류:', err)
    return []
  }
}

// 어트랙션 상세 정보 조회
const fetchAttractionDetail = async (attractionId) => {
  try {
    const res = await api.get(`/attractions/${attractionId}`)
    return res.data.data.attraction
  } catch (err) {
    console.error('어트랙션 상세 정보 조회 실패:', err)
    return {}
  }
}

// 장소 상세 정보를 위한 ref 추가
const placeDetail = ref(null)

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

// 검색 타입 변경 시 초기화 로직
watch(searchType, (newType, oldType) => {
  // 기존 마커 모두 제거
  markers.value.forEach((marker) => marker.setMap(null))
  markers.value = []

  if (oldType === 'media' && newType === 'place') {
    // keyword는 유지
    currentPage.value = 1
    places.value = []
    detailPanelOpen.value = false
    selectedPlace.value = null
    totalPages.value = 1
  } else {
    // 다른 경우에는 모두 초기화
    keyword.value = ''
    currentPage.value = 1
    places.value = []
    detailPanelOpen.value = false
    selectedPlace.value = null
    totalPages.value = 1
  }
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
const moveToPlace = async (place, fromRoutePanel = false) => {
  map.value.setCenter(new Tmapv2.LatLng(place.lat, place.lon))

  // 경로 패널에서 온 경우는 항상 장소 상세 정보를 보여줌
  if (fromRoutePanel) {
    const detail = await fetchPlaceDetail(place.originalId || place.id)
    if (detail) {
      selectedPlace.value = {
        ...place,
        name: place.name,
        desc: place.desc || detail.desc,
        address:
          place.address ||
          detail.newAddressList?.newAddress?.[0]?.fullAddressRoad ||
          detail.address?.replace(/<[^>]*>/g, '') ||
          `${detail.upperAddrName || ''} ${detail.middleAddrName || ''} ${detail.lowerAddrName || ''}`.trim(),
        tel: detail.tel || place.tel,
        parkFlag: detail.parkFlag,
        twFlag: detail.twFlag,
        yaFlag: detail.yaFlag,
        homepageURL: detail.homepageURL,
        routeInfo: detail.routeInfo,
        mediaName: place.mediaName,
      }
      detailPanelOpen.value = true
      searchType.value = 'place'

      // 기존 마커 제거
      markers.value.forEach((marker) => marker.setMap(null))
      markers.value = []

      // 새 마커 추가
      const marker = new Tmapv2.Marker({
        position: new Tmapv2.LatLng(place.lat, place.lon),
        map: map.value,
        title: place.name,
      })
      markers.value.push(marker)

      // 장소의 좋아요 상태 조회
      if (place.attractionId) {
        await checkFavoriteAttractionStatus(place.attractionId)
      }
    }
    return
  }

  if (searchType.value === 'media') {
    selectedPlace.value = place
    detailPanelOpen.value = false
    placeDetail.value = null

    // 콘텐츠의 좋아요 상태 조회
    await checkFavoriteMediaStatus(place.id)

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
        ...place,
        name: detail.name || place.name,
        desc: place.desc || detail.desc,
        address:
          place.address ||
          detail.newAddressList?.newAddress?.[0]?.fullAddressRoad ||
          detail.address?.replace(/<[^>]*>/g, '') ||
          `${detail.upperAddrName || ''} ${detail.middleAddrName || ''} ${detail.lowerAddrName || ''}`.trim(),
        tel: detail.tel || place.tel,
        parkFlag: detail.parkFlag,
        twFlag: detail.twFlag,
        yaFlag: detail.yaFlag,
        homepageURL: detail.homepageURL,
        routeInfo: detail.routeInfo,
      }
      detailPanelOpen.value = true
    }
  }
}

// 상세 패널 닫기
const closeDetailPanel = () => {
  detailPanelOpen.value = false
  placeDetail.value = null // 장소 상세 정보도 초기화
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
    },
  )
}

// 카테고리별 검색
const searchByCategory = async (category) => {
  // 콘텐츠 검색 상태 초기화
  selectedPlace.value = null
  attractions.value = []

  // 검색 타입을 place로 변경하기 전에 카테고리명 설정
  keyword.value = category
  searchType.value = 'place'

  isLoading.value = true
  const appKey = import.meta.env.VITE_TMAP_API_KEY
  const center = map.value.getCenter()
  const centerLat = center._lat
  const centerLon = center._lng

  const radius = 1 // 반경 1km로 복원

  try {
    const url =
      `https://apis.openapi.sk.com/tmap/pois/search/around?version=1` +
      `&categories=${category}` +
      `&centerLat=${centerLat}` +
      `&centerLon=${centerLon}` +
      `&radius=${radius}` +
      `&count=${itemsPerPage}` +
      `&page=${currentPage.value}` +
      `&appKey=${appKey}`

    const res = await fetch(url)
    const data = await res.json()

    if (!data.searchPoiInfo?.pois?.poi) {
      console.error('검색 결과가 없습니다:', data)
      places.value = []
      markers.value.forEach((marker) => marker.setMap(null))
      markers.value = []
      totalPages.value = 0
      return
    }

    const poiList = data.searchPoiInfo.pois.poi

    // 기존 마커 제거
    markers.value.forEach((marker) => marker.setMap(null))
    markers.value = []

    // 마커들의 경계를 계산하기 위한 bounds 객체
    const bounds = new Tmapv2.LatLngBounds()

    places.value = poiList
      .map((poi) => {
        try {
          const id = poi.id
          const name = poi.name
          const lat = poi.frontLat
          const lon = poi.frontLon
          // 도로명 주소 구성
          const roadAddress = poi.roadName
            ? `${poi.upperAddrName} ${poi.middleAddrName} ${poi.roadName}${poi.buildingNo1 && poi.buildingNo1 !== '0' ? ' ' + poi.buildingNo1 : ''}${poi.buildingNo2 && poi.buildingNo2 !== '0' ? '-' + poi.buildingNo2 : ''}`
            : null
          const address =
            roadAddress ||
            poi.address?.replace(/<[^>]*>/g, '') ||
            `${poi.upperAddrName || ''} ${poi.middleAddrName || ''} ${poi.lowerAddrName || ''}${poi.firstNo && poi.firstNo !== '0' ? ' ' + poi.firstNo : ''}`.trim()
          const category = poi.middleBizName || ''
          const desc = poi.desc || ''
          const tel = poi.telNo || poi.tel || ''

          // 유효한 위도/경도 체크
          if (!lat || !lon || isNaN(lat) || isNaN(lon)) {
            console.warn('유효하지 않은 위치 정보:', poi)
            return null
          }

          // bounds에 위치 추가
          bounds.extend(new Tmapv2.LatLng(lat, lon))

          // 마커 추가
          try {
            const marker = new Tmapv2.Marker({
              position: new Tmapv2.LatLng(lat, lon),
              map: map.value,
              title: name,
            })

            // 마커 클릭 시 상세 정보 열기
            marker.addListener('click', () => {
              moveToPlace({
                id,
                name,
                lat,
                lon,
                address,
                category,
                desc,
                tel,
              })
            })

            markers.value.push(marker)
          } catch (markerError) {
            console.error('마커 생성 실패:', markerError)
          }

          return {
            id,
            name,
            lat,
            lon,
            address,
            category,
            desc,
            tel,
          }
        } catch (poiError) {
          console.error('POI 데이터 처리 실패:', poiError)
          return null
        }
      })
      .filter(Boolean)

    // 모든 마커가 보이도록 지도 영역 조정
    if (markers.value.length > 0) {
      map.value.fitBounds(bounds, {
        padding: 50,
      })
    }

    totalPages.value = Math.ceil((data.searchPoiInfo.totalCount || 0) / itemsPerPage)
  } catch (err) {
    console.error('카테고리 검색 오류:', err)
    places.value = []
    markers.value = []
    totalPages.value = 0
  } finally {
    isLoading.value = false
  }
}

// 저장된 경로 목록 가져오기
const getSavedRoutes = () => {
  return JSON.parse(localStorage.getItem('savedRoutes') || '[]')
}

// 경로에 장소 추가
const addToRoute = (place) => {
  placeToAdd.value = place
  // 선택된 경로가 있고 RoutePanel이 수정 모드인 경우
  if (selectedRouteForAdd.value && routePanelRef.value?.isInEditMode()) {
    // 바로 추가
    handleAddPlaceToRoute(selectedRouteForAdd.value, place)
    routePanelOpen.value = true
  } else {
    // 없으면 모달 열기
    routeSelectModalOpen.value = true
    routePanelOpen.value = true
  }
}

// 새 경로 생성 시
const handleCreateNewRoute = () => {
  const newRoute = {
    id: Date.now(),
    name: '', // 이름을 비워둠
    memo: '',
    places: [],
    savedAt: new Date().toISOString(),
  }
  selectedRouteForAdd.value = newRoute
  routeSelectModalOpen.value = false

  // 경로 패널 열고 새 경로 생성 모드로 전환
  routePanelOpen.value = true
  routePanelRef.value?.createNewRoute(newRoute)

  // 장소가 있으면 추가 (setTimeout으로 지연 실행)
  if (placeToAdd.value) {
    setTimeout(() => {
      handleAddPlaceToRoute(newRoute, placeToAdd.value)
    }, 100)
  }
}

// 실제로 경로에 장소 추가하는 함수
const handleAddPlaceToRoute = (route, place) => {
  // 새 장소 객체 생성 - 고유한 ID 생성
  const newPlace = {
    id: `${place.id}_${Date.now()}`, // 타임스탬프를 추가하여 고유한 ID 생성
    originalId: place.id, // 원본 장소 ID 보존
    name: place.name,
    lat: place.lat,
    lon: place.lon,
    address: place.address,
    category: place.category,
    description: place.description || place.desc,
    tel: place.tel,
    note: '',
    mediaName: place.mediaName, // 콘텐츠 이름 추가
  }

  // 현재 route 객체의 places 배열에 추가
  if (!route.places) {
    route.places = []
  }
  route.places.push(newPlace)

  // RoutePanel 컴포넌트에 전달
  routePanelRef.value?.editRoute({
    ...route,
    places: [...route.places],
  })
}

// 경로 선택 시
const handleRouteSelect = (route) => {
  selectedRouteForAdd.value = route
  routeSelectModalOpen.value = false
  if (placeToAdd.value) {
    handleAddPlaceToRoute(route, placeToAdd.value)
  }
}

// 경로 저장 완료 시 선택된 경로 초기화
const handleRouteSaved = () => {
  selectedRouteForAdd.value = null
  placeToAdd.value = null
}

// 경로 수정 취소 시 처리
const handleRouteEditCancelled = () => {
  // 선택된 경로가 있고 해당 경로가 localStorage에 없다면 새로 생성된 경로임
  if (selectedRouteForAdd.value) {
    const routes = getSavedRoutes()
    const routeExists = routes.some((r) => r.id === selectedRouteForAdd.value.id)
    if (!routeExists) {
      // localStorage에서 제거
      localStorage.setItem('savedRoutes', JSON.stringify(routes))
    }
  }

  selectedRouteForAdd.value = null
  placeToAdd.value = null
}

// RoutePanel 컴포넌트 ref
const routePanelRef = ref(null)

// 지도 영역 설정
const setMapBounds = (bounds) => {
  if (!map.value) return
  map.value.fitBounds(bounds)
}

// 인증 상태 확인
const checkAuth = () => {
  const token = localStorage.getItem('accessToken')
  return !!token
}

// 저장 목록 패널 열기 (인증 체크 추가)
const openFavoriteList = async (type) => {
  if (!checkAuth()) {
    if (confirm('로그인이 필요한 서비스입니다. 로그인 페이지로 이동하시겠습니까?')) {
      router.push('/login')
    }
    return
  }

  favoriteListType.value = type
  favoriteListOpen.value = true

  if (type === 'media') {
    await getFavoriteMedias()
  } else if (type === 'attraction') {
    await getFavoriteAttractions()
  }
}

// 저장된 콘텐츠 목록 조회
const getFavoriteMedias = async () => {
  try {
    isFavoriteLoading.value = true
    const response = await api.get('/media/favorite')
    favoriteMedias.value = response.data.data.mediaList || []
  } catch (error) {
    console.error('저장된 콘텐츠 목록 조회 실패:', error)
    favoriteMedias.value = []
  } finally {
    isFavoriteLoading.value = false
  }
}

// 저장된 촬영지 목록 조회
const getFavoriteAttractions = async () => {
  try {
    isFavoriteLoading.value = true
    const response = await api.get('/attractions/favorite')
    favoriteAttractions.value = response.data.data.attractionList || []
  } catch (error) {
    console.error('저장된 촬영지 목록 조회 실패:', error)
    favoriteAttractions.value = []
  } finally {
    isFavoriteLoading.value = false
  }
}

// 저장 목록에서 항목 선택
const selectFavoriteItem = async (item) => {
  if (favoriteListType.value === 'media') {
    searchType.value = 'media'
    await moveToPlace(item)
  } else {
    searchType.value = 'place'
    await moveToPlace({
      ...item,
      lat: item.latitude,
      lon: item.longitude,
    })
  }
  favoriteListOpen.value = false
}

// 홈으로 돌아가기
const backToHome = () => {
  searchType.value = 'media'
  keyword.value = ''
  selectedPlace.value = null
  detailPanelOpen.value = false
  placeDetail.value = null
  attractions.value = []
  places.value = []
  markers.value.forEach((marker) => marker.setMap(null))
  markers.value = []
}

// 콘텐츠 좋아요 토글 (인증 체크 추가)
const toggleFavoriteMedia = async (mediaId) => {
  if (!checkAuth()) {
    if (confirm('로그인이 필요한 서비스입니다. 로그인 페이지로 이동하시겠습니까?')) {
      router.push('/login')
    }
    return
  }

  try {
    if (isFavoriteMedia.value) {
      await api.delete(`/media/${mediaId}`)
      isFavoriteMedia.value = false
    } else {
      await api.post(`/media/${mediaId}/favorite`)
      isFavoriteMedia.value = true
    }
  } catch (error) {
    console.error('콘텐츠 좋아요 처리 실패:', error)
  }
}

// 장소 좋아요 토글 (인증 체크 추가)
const toggleFavoriteAttraction = async (attractionId) => {
  if (!checkAuth()) {
    if (confirm('로그인이 필요한 서비스입니다. 로그인 페이지로 이동하시겠습니까?')) {
      router.push('/login')
    }
    return
  }

  try {
    if (isFavoriteAttraction.value) {
      await api.delete(`/attractions/${attractionId}/favorite`)
      isFavoriteAttraction.value = false
    } else {
      await api.post(`/attractions/${attractionId}/favorite`)
      isFavoriteAttraction.value = true
    }
  } catch (error) {
    console.error('장소 좋아요 처리 실패:', error)
  }
}

// 콘텐츠 좋아요 상태 조회 (인증 체크 추가)
const checkFavoriteMediaStatus = async (mediaId) => {
  if (!checkAuth()) {
    isFavoriteMedia.value = false
    return
  }

  try {
    const response = await api.get(`/media/${mediaId}/favorite`)
    isFavoriteMedia.value = response.data.data.isFavorite
  } catch (error) {
    console.error('콘텐츠 좋아요 상태 조회 실패:', error)
    isFavoriteMedia.value = false
  }
}

// 장소 좋아요 상태 조회 (인증 체크 추가)
const checkFavoriteAttractionStatus = async (attractionId) => {
  if (!checkAuth()) {
    isFavoriteAttraction.value = false
    return
  }

  try {
    const response = await api.get(`/attractions/${attractionId}/favorite`)
    isFavoriteAttraction.value = response.data.data.isFavorite
  } catch (error) {
    console.error('장소 좋아요 상태 조회 실패:', error)
    isFavoriteAttraction.value = false
  }
}
</script>

<template>
  <div class="flex relative overflow-x-hidden" :style="{ height: 'calc(100vh - 80px)' }">
    <!-- 좌측 고정 네비게이션 바 -->
    <div class="w-16 bg-gray-200 text-black flex flex-col items-center py-4 space-y-6">
      <button title="홈" @click="backToHome" class="p-2 hover:bg-gray-300 rounded-full">
        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
          />
        </svg>
      </button>
      <button
        title="작품저장"
        @click="openFavoriteList('media')"
        class="p-2 hover:bg-gray-300 rounded-full"
      >
        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M7 4v16M17 4v16M3 8h4m10 0h4M3 12h18M3 16h4m10 0h4M4 20h16a1 1 0 001-1V5a1 1 0 00-1-1H4a1 1 0 00-1 1v14a1 1 0 001 1z"
          />
        </svg>
      </button>
      <button
        title="촬영지저장"
        @click="openFavoriteList('attraction')"
        class="p-2 hover:bg-gray-300 rounded-full"
      >
        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
          />
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
          />
        </svg>
      </button>
    </div>

    <!-- 검색 패널 -->
    <div class="basis-[18%] min-w-[280px] flex flex-col border-r relative overflow-hidden z-50">
      <!-- 검색창 -->
      <div class="p-4 pb-2 shadow-sm bg-white font-bold">
        <div v-if="!selectedPlace || searchType !== 'media'" class="flex items-center space-x-2">
          <select v-model="searchType" class="w-22 p-2 border rounded-sm shrink-0">
            <option value="media" selected>콘텐츠</option>
            <option value="place">장소</option>
          </select>

          <input
            v-model="keyword"
            @keyup.enter="search"
            class="flex-1 min-w-0 p-2 border rounded-sm"
            :placeholder="searchType === 'place' ? '장소 검색' : '영화/드라마 검색'"
          />

          <button @click="search" class="w-16 p-2 bg-gray-200 text-black rounded-sm shrink-0">
            검색
          </button>
        </div>

        <!-- 콘텐츠 상세 헤더 -->
        <div v-if="selectedPlace && searchType === 'media'" class="flex items-center gap-4">
          <button
            @click="
              () => {
                selectedPlace = null
                detailPanelOpen = false
                placeDetail = null
              }
            "
            class="text-xl text-gray-700 hover:text-black"
            title="뒤로가기"
          >
            &lt;
          </button>
          <h2 class="text-base font-semibold text-gray-900 truncate flex-1">
            {{ selectedPlace?.name }}
          </h2>
          <!-- 콘텐츠 좋아요 버튼 -->
          <HeartButton
            v-model="isLiked"
            @update:modelValue="handleLikeUpdate"
            class="absolute top-3 right-3 z-10"
          />
          <!-- <button
            @click="toggleFavoriteMedia(selectedPlace.id)"
            class="p-2 rounded-full hover:bg-gray-100"
            :class="{ 'text-red-500': isFavoriteMedia }"
          >
            <span v-if="isFavoriteMedia">❤️</span>
            <span v-else>🤍</span>
          </button> -->
        </div>
      </div>

      <!-- 콘텐츠 상세 정보 -->
      <div
        v-if="selectedPlace && searchType === 'media'"
        class="flex-1 overflow-y-auto"
        style="scrollbar-gutter: stable"
      >
        <div class="p-6 pr-2 space-y-4">
          <div v-if="selectedPlace.poster" class="rounded-sm shadow overflow-hidden">
            <img
              :src="selectedPlace.poster"
              class="w-full h-auto"
              alt="포스터"
              @error="selectedPlace.poster = null"
            />
          </div>
          <div
            v-else
            class="w-full aspect-[2/3] bg-gray-200 rounded-sm shadow flex items-center justify-center"
          >
            <svg
              class="w-12 h-12 text-gray-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
          </div>

          <div class="space-y-2">
            <div v-if="attractions.length === 0" class="py-16 text-center text-gray-500">
              <svg
                class="mx-auto h-12 w-12 text-gray-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                aria-hidden="true"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"
                />
              </svg>
              <h3 class="mt-2 text-sm font-medium text-gray-900">등록된 촬영지가 없습니다</h3>
              <p class="mt-1 text-sm text-gray-500">아직 등록된 촬영지 정보가 없습니다.</p>
            </div>
            <div
              v-else
              v-for="(item, idx) in attractions"
              :key="idx"
              class="cursor-pointer hover:bg-gray-50 py-3"
              @click="searchLocationByAttraction(item)"
            >
              <div class="flex-1">
                <h3 class="text-base font-semibold text-gray-800">{{ item.name }}</h3>
                <p class="text-sm text-gray-600">{{ item.address }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 검색 결과 목록 -->
      <ul
        v-if="!selectedPlace || searchType !== 'media'"
        class="flex-1 overflow-y-auto divide-y bg-white"
      >
        <!-- 로딩 스켈레톤 -->
        <template v-if="isLoading">
          <li v-for="n in 5" :key="n" class="p-4 animate-pulse">
            <div class="flex flex-wrap items-baseline gap-x-1">
              <div class="h-4 bg-gray-200 rounded w-32"></div>
              <div class="h-3 bg-gray-200 rounded w-16 mt-1"></div>
            </div>
            <div class="h-3 bg-gray-200 rounded w-48 mt-2"></div>
          </li>
        </template>

        <!-- 검색 결과 없음 -->
        <li v-else-if="places.length === 0" class="py-16">
          <div class="text-center text-gray-500">
            <svg
              class="mx-auto h-12 w-12 text-gray-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              aria-hidden="true"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
            <h3 class="mt-2 text-sm font-medium text-gray-900">검색 결과가 없습니다</h3>
            <p class="mt-1 text-sm text-gray-500">다른 검색어로 다시 시도해보세요.</p>
          </div>
        </li>

        <!-- 검색 결과 -->
        <li
          v-else
          v-for="(place, index) in displayedPlaces"
          :key="index"
          class="cursor-pointer hover:bg-gray-50"
          @click="moveToPlace(place)"
        >
          <!-- 콘텐츠 검색 -->
          <div v-if="searchType === 'media'" class="flex gap-4 p-3 items-center">
            <div v-if="place.poster" class="w-20 h-28 rounded-sm shadow overflow-hidden">
              <img
                :src="place.poster"
                alt="포스터"
                class="w-full h-full object-cover"
                @error="$set(place, 'poster', null)"
              />
            </div>
            <div
              v-else
              class="w-20 h-28 bg-gray-200 rounded-sm shadow flex items-center justify-center"
            >
              <svg
                class="w-8 h-8 text-gray-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
            </div>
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
      <div
        v-if="!selectedPlace || searchType !== 'media'"
        class="p-1 border-t flex justify-center items-center gap-2"
      >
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

    <!-- 상세 정보 패널 (장소 검색일 때만) -->
    <Transition
      enter-active-class="transition ease-out duration-300"
      enter-from-class="transform translate-x-[-100%] opacity-0"
      enter-to-class="transform translate-x-0 opacity-100"
      leave-active-class="transition ease-in duration-300"
      leave-from-class="transform translate-x-0 opacity-100"
      leave-to-class="transform translate-x-[-100%] opacity-0"
    >
      <div
        v-if="(detailPanelOpen && searchType === 'place') || (placeDetail && detailPanelOpen)"
        :class="[
          'absolute top-2 bottom-2',
          'left-[calc(18%+4.5rem)]',
          'w-[340px] bg-white/95 backdrop-blur-sm rounded',
          'z-30 flex flex-col',
        ]"
        style="box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08)"
      >
        <!-- 상단 바 -->
        <div class="flex items-center justify-between px-4 py-3 border-b">
          <!-- 뒤로 가기 버튼 -->
          <button
            @click="closeDetailPanel"
            class="text-xl text-gray-700 hover:text-black"
            title="뒤로가기"
          >
            &lt;
          </button>

          <!-- 제목 (긴 경우 말줄임 처리) -->
          <h2
            class="text-base font-semibold text-gray-900 truncate flex-1 ml-4"
            :title="(searchType === 'place' ? selectedPlace : placeDetail)?.name"
          >
            {{ (searchType === 'place' ? selectedPlace : placeDetail)?.name }}
          </h2>

          <!-- 좋아요 버튼 (장소일 때) -->
          <button
            v-if="(searchType === 'place' ? selectedPlace : placeDetail)?.attractionId"
            @click="
              toggleFavoriteAttraction(
                (searchType === 'place' ? selectedPlace : placeDetail).attractionId,
              )
            "
            class="ml-2 p-2 rounded-full hover:bg-gray-100"
            :class="{ 'text-red-500': isFavoriteAttraction }"
          >
            <span v-if="isFavoriteAttraction">❤️</span>
            <span v-else>🤍</span>
          </button>
        </div>

        <div class="p-6 pr-2 flex-1 overflow-y-auto" style="scrollbar-gutter: stable">
          <!-- 기본 정보 -->
          <div class="space-y-4">
            <!-- 콘텐츠 이름 (있는 경우에만 표시) -->
            <div
              v-if="(searchType === 'place' ? selectedPlace : placeDetail)?.mediaName"
              class="text-sm text-blue-600"
            >
              {{ (searchType === 'place' ? selectedPlace : placeDetail)?.mediaName }}
            </div>

            <!-- 주소 -->
            <div>
              <h3 class="text-sm font-medium text-gray-500 mb-1">주소</h3>
              <p class="text-sm">
                {{ (searchType === 'place' ? selectedPlace : placeDetail)?.address }}
              </p>
            </div>

            <!-- 전화번호 -->
            <div v-if="(searchType === 'place' ? selectedPlace : placeDetail)?.tel">
              <h3 class="text-sm font-medium text-gray-500 mb-1">전화번호</h3>
              <p class="text-sm">
                {{ (searchType === 'place' ? selectedPlace : placeDetail)?.tel }}
              </p>
            </div>

            <!-- 설명 -->
            <div v-if="searchType === 'place' ? selectedPlace?.desc : placeDetail?.description">
              <h3 class="text-sm font-medium text-gray-500 mb-1">설명</h3>
              <p class="text-sm whitespace-pre-wrap">
                {{ searchType === 'place' ? selectedPlace?.desc : placeDetail?.description }}
              </p>
            </div>

            <!-- 브레이크타임 -->
            <div v-if="(searchType === 'place' ? selectedPlace : placeDetail)?.breakTime">
              <h3 class="text-sm font-medium text-gray-500 mb-1">브레이크타임</h3>
              <p class="text-sm">
                {{ (searchType === 'place' ? selectedPlace : placeDetail)?.breakTime }}
              </p>
            </div>

            <!-- 휴무일 -->
            <div v-if="(searchType === 'place' ? selectedPlace : placeDetail)?.holiday">
              <h3 class="text-sm font-medium text-gray-500 mb-1">휴무일</h3>
              <p class="text-sm">
                {{ (searchType === 'place' ? selectedPlace : placeDetail)?.holiday }}
              </p>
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

            <!-- 경로에 추가 버튼 -->
            <button
              @click="addToRoute(searchType === 'place' ? selectedPlace : placeDetail)"
              class="w-full py-2 mt-4 bg-blue-500 text-white rounded hover:bg-blue-600 transition"
            >
              경로에 추가
            </button>
          </div>
        </div>
      </div>
    </Transition>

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
    <RoutePanel
      ref="routePanelRef"
      v-model:is-open="routePanelOpen"
      @set-map-bounds="setMapBounds"
      @view-place="moveToPlace"
      @route-saved="handleRouteSaved"
      @route-edit-cancelled="handleRouteEditCancelled"
    />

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

    <!-- 지도 위 카테고리 버튼 -->
    <div>
      <div class="absolute z-20 top-4 left-[calc(18%+4rem+1rem)] flex gap-2">
        <button
          v-for="category in ['음식점', '카페', '펜션', '편의점']"
          :key="category"
          @click="searchByCategory(category)"
          class="px-4 py-2 rounded-full border bg-white text-gray-700 hover:bg-gray-100 shadow-md font-bold"
        >
          {{ category }}
        </button>
      </div>
    </div>

    <!-- 지도 -->
    <div ref="mapContainer" id="map" class="flex-1 h-full"></div>

    <!-- 경로 선택 모달 -->
    <RouteSelectModal
      :is-open="routeSelectModalOpen"
      :saved-routes="getSavedRoutes()"
      @close="routeSelectModalOpen = false"
      @select-route="handleRouteSelect"
      @create-new-route="handleCreateNewRoute"
    />

    <!-- 저장 목록 패널 -->
    <div
      v-if="favoriteListOpen"
      class="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center"
    >
      <div class="bg-white rounded-lg shadow-xl w-96 max-h-[80vh] flex flex-col">
        <!-- 헤더 -->
        <div class="p-4 border-b flex items-center justify-between">
          <h2 class="text-lg font-bold">
            {{ favoriteListType === 'media' ? '저장한 작품' : '저장한 촬영지' }}
          </h2>
          <button @click="favoriteListOpen = false" class="text-gray-500 hover:text-gray-700">
            ✕
          </button>
        </div>

        <!-- 콘텐츠 영역 -->
        <div class="flex-1 overflow-y-auto p-4">
          <!-- 로딩 중 -->
          <div v-if="isFavoriteLoading" class="py-8 text-center">
            <div
              class="inline-block animate-spin rounded-full h-8 w-8 border-4 border-gray-300 border-t-blue-500"
            ></div>
            <p class="mt-2 text-gray-600">불러오는 중...</p>
          </div>

          <!-- 목록이 비어있을 때 -->
          <div
            v-else-if="
              (favoriteListType === 'media' ? favoriteMedias : favoriteAttractions).length === 0
            "
            class="py-8 text-center text-gray-500"
          >
            <svg
              class="mx-auto h-12 w-12 text-gray-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
              />
            </svg>
            <h3 class="mt-2 text-sm font-medium text-gray-900">저장된 항목이 없습니다</h3>
            <p class="mt-1 text-sm text-gray-500">
              {{ favoriteListType === 'media' ? '마음에 드는 작품을' : '마음에 드는 촬영지를' }}
              저장해보세요
            </p>
          </div>

          <!-- 목록 -->
          <ul v-else class="divide-y">
            <li
              v-for="item in favoriteListType === 'media' ? favoriteMedias : favoriteAttractions"
              :key="item.id"
              class="py-3 hover:bg-gray-50 cursor-pointer"
              @click="selectFavoriteItem(item)"
            >
              <div class="flex items-start gap-3">
                <!-- 미디어일 경우 포스터 -->
                <div
                  v-if="favoriteListType === 'media' && item.posterUrl"
                  class="w-12 h-16 rounded overflow-hidden flex-shrink-0"
                >
                  <img
                    :src="item.posterUrl"
                    :alt="item.name"
                    class="w-full h-full object-cover"
                    @error="item.posterUrl = null"
                  />
                </div>
                <div class="flex-1 min-w-0">
                  <h3 class="font-medium text-gray-900 truncate">{{ item.name }}</h3>
                  <p v-if="item.address" class="text-sm text-gray-500 truncate mt-1">
                    {{ item.address }}
                  </p>
                </div>
              </div>
            </li>
          </ul>
        </div>
      </div>
    </div>
  </div>
</template>

<style>
.animate-pulse {
  animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}

@keyframes pulse {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0.5;
  }
}
</style>
