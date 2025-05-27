<script setup>
/* global Tmapv2 */
import { ref, onMounted, onUnmounted, watch } from 'vue'

const props = defineProps({
  places: {
    type: Array,
    required: true,
  },
})

const mapContainer = ref(null)
const map = ref(null)

// 지도 초기화
const initMap = () => {
  if (!mapContainer.value) return

  // 기존 지도 제거
  if (map.value) {
    map.value.destroy()
    map.value = null
  }

  // 새 지도 생성
  map.value = new Tmapv2.Map(mapContainer.value, {
    center: new Tmapv2.LatLng(37.5652045, 126.98702028),
    zoom: 15,
    zoomControl: false,
    scrollwheel: false,
  })

  updateMap()
}

// 지도 업데이트
const updateMap = async () => {
  if (!map.value || !props.places.length) return

  // 기존 마커와 라인 제거
  if (map.value.markers) {
    map.value.markers.forEach((marker) => marker.setMap(null))
  }
  map.value.markers = []

  if (map.value.polylines) {
    map.value.polylines.forEach((polyline) => polyline.setMap(null))
  }
  map.value.polylines = []

  const bounds = new Tmapv2.LatLngBounds()

  // 마커 생성
  props.places.forEach((place, index) => {
    console.log(place)
    console.log(index)
    if (!place.lat || !place.lon || isNaN(place.lat) || isNaN(place.lon)) return

    const position = new Tmapv2.LatLng(place.lat, place.lon)
    bounds.extend(position)

    const marker = new Tmapv2.Marker({
      position,
      map: map.value,
      title: String(place.name ?? `장소 ${index + 1}`), // 툴팁 텍스트
      zIndex: 10,
    })

    map.value.markers.push(marker)
  })

  // 경로 그리기
  if (props.places.length >= 2) {
    const startPlace = props.places[0]
    const endPlace = props.places[props.places.length - 1]
    const waypoints = props.places.slice(1, -1)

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

      if (!map.value.polylines) {
        map.value.polylines = []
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
            map: map.value,
          })

          map.value.polylines.push(polyline)
        }
      })
    } catch (error) {
      console.error('경로 API 호출 실패:', error)
    }
  }

  // 지도 범위 조정
  if (!bounds.isEmpty()) {
    map.value.fitBounds(bounds)
  }
}

// props.places가 변경될 때마다 지도 업데이트
watch(
  () => props.places,
  () => {
    updateMap()
  },
  { deep: true },
)

onMounted(() => {
  initMap()
})

onUnmounted(() => {
  if (map.value) {
    map.value.destroy()
    map.value = null
  }
})
</script>

<template>
  <div ref="mapContainer" class="w-full h-full"></div>
</template>
