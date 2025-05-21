<script setup>
/* global kakao */
import { onMounted, ref } from 'vue'
const mapContainer = ref(null)
const map = ref(null)

onMounted(() => {
  if (kakao && kakao.maps) {
    kakao.maps.load(() => {
      const options = {
        center: new kakao.maps.LatLng(33.450701, 126.570667),
        level: 3,
      }
      map.value = new kakao.maps.Map(mapContainer.value, options)

      // 일반 지도와 스카이뷰로 지도 타입을 전환할 수 있는 지도타입 컨트롤을 생성합니다
      var mapTypeControl = new kakao.maps.MapTypeControl()

      // 지도에 컨트롤을 추가해야 지도위에 표시됩니다
      // kakao.maps.ControlPosition은 컨트롤이 표시될 위치를 정의하는데 TOPRIGHT는 오른쪽 위를 의미합니다
      map.value.addControl(mapTypeControl, kakao.maps.ControlPosition.TOPRIGHT)

      // 지도 확대 축소를 제어할 수 있는  줌 컨트롤을 생성합니다
      var zoomControl = new kakao.maps.ZoomControl()
      map.value.addControl(zoomControl, kakao.maps.ControlPosition.RIGHT)
    })
  } else {
    console.error('Kakao 객체가 로드되지 않았습니다')
  }
})
</script>
<template>
  <div ref="mapContainer" class="w-full h-[calc(100vh-57px)]"></div>
</template>
