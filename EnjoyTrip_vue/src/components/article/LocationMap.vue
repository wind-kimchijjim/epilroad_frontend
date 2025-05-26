<template>
  <div class="border rounded-lg overflow-hidden">
    <div id="map_div" class="w-full h-[400px]">
      <!-- <script src= "https://apis.openapi.sk.com/tmap/vectorjs?version=1&appKey=%VITE_TMAP_API_KEY%" ></script> -->
    </div>
  </div>
</template>

<script setup>
/* global Tmapv2 */
import { ref, onMounted, watch, onUnmounted } from 'vue'

const props = defineProps({
  location: {
    type: Object,
    required: true
  }
})

const map = ref(null)
let marker = null


const createMap = () => {
  try {
    if (!Tmapv2) return
    if (!props.location.latitude || !props.location.longitude) return

    // 기존 맵과 마커 제거
    if (map.value) {
      if (marker) marker.setMap(null)
      map.value.destroy()
    }

    // 맵 생성

    map.value = new Tmapv2.Map("map_div", {
      center: new Tmapv2.LatLng(props.location.latitude, props.location.longitude),
      width: "100%",
      height: "400px",
      zoom: 18,
    zoomControl: true,
    scrollwheel: true,
    })

    // 마커 생성
    marker = new Tmapv2.Marker({
      position: new Tmapv2.LatLng(props.location.latitude, props.location.longitude),
      map: map.value,
      title: props.location.name
    })

    // 맵 중심 재설정
    map.value.setCenter(new Tmapv2.LatLng(props.location.latitude, props.location.longitude))
    map.value.setZoom(17)
  } catch (error) {
    console.error('TMap 초기화 중 오류:', error)
  }
}

// 위치 정보가 변경될 때마다 맵 업데이트
watch(() => props.location, (newLocation) => {
  if (newLocation?.latitude && newLocation?.longitude) {
    const waitForTmap = setInterval(() => {
      if (Tmapv2?.Map) {
        clearInterval(waitForTmap)
        createMap()
      }
    }, 100)
  }
}, { deep: true })

onMounted(() => {
  // console.log("onMounted props.location", props.location)
  // 이미 스크립트가 로드되어 있는지 확인
  const existingScript = document.querySelector('script[src*="tmap/vectorjs"]')

  if (existingScript) {
    // 이미 로드된 경우 Tmapv3가 준비될 때까지 대기
    const waitForTmap = setInterval(() => {
      if (Tmapv2?.Map) {
        clearInterval(waitForTmap)
        createMap()
      }
    }, 100)
  } else {
    // 새로 스크립트 로드
    const script = document.createElement('script')
    script.src = `https://apis.openapi.sk.com/tmap/vectorjs?version=1&appKey=${import.meta.env.VITE_TMAP_API_KEY}`
    script.onload = () => {
      const waitForTmap = setInterval(() => {
        if (Tmapv2?.Map) {
          clearInterval(waitForTmap)
          createMap()
        }
      }, 100)
    }
    document.head.appendChild(script)
  }
})

// 컴포넌트가 제거될 때 맵과 마커 정리
onUnmounted(() => {
  if (marker) marker.setMap(null)
  if (map.value) map.value.destroy()
})
</script>
