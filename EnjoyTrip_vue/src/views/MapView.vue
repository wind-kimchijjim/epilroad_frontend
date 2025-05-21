<script setup>
/* global Tmapv2 */
import { onMounted, ref } from 'vue'

const mapContainer = ref(null)

onMounted(() => {
  initTmap()
})

const initTmap = () => {
  const map = new Tmapv2.Map(mapContainer.value, {
    center: new Tmapv2.LatLng(37.5652045, 126.98702028),
    zoom: 18,
  })
}
</script>
<template>
  <div class="flex h-screen">
    <!-- 왼쪽: 검색 + 결과 -->
    <div class="w-1/3 p-4 overflow-y-auto border-r">
      <input
        v-model="keyword"
        @keyup.enter="searchPlace"
        class="w-full p-2 border rounded mb-2"
        placeholder="장소를 입력하세요"
      />
      <button @click="searchPlace" class="w-full p-2 bg-green-500 text-white rounded">검색</button>
      <ul class="mt-4 space-y-2">
        <li v-for="(place, index) in places" :key="index" class="border p-2 rounded">
          <strong>{{ place.name }}</strong
          ><br />
          {{ place.address }}
        </li>
      </ul>
    </div>

    <!-- 오른쪽: 지도 -->
    <div ref="mapContainer" id="map" class="w-2/3"></div>
  </div>
</template>
