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
    <!-- 📌 좌측 고정 네비게이션 바 -->
    <div class="w-16 bg-black text-white flex flex-col items-center py-4 space-y-6">
      <button title="홈">🏠홈</button>
      <button title="저장">💾작품저장</button>
      <button title="저장">💾촬영지저장</button>
    </div>
    <!-- 🔍 검색 + 결과 리스트 -->
    <div class="w-1/5 p-4 overflow-y-auto border-r">
      <!-- 🔍 검색창 + 버튼 (가로 정렬) -->
      <div class="flex space-x-2 mb-2">
        <input
          v-model="keyword"
          @keyup.enter="searchPlace"
          class="flex-1 p-2 border rounded"
          placeholder="장소를 입력하세요"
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
          <strong>{{ place.name }}</strong
          ><br />
          {{ place.address }}
        </li>
      </ul>
    </div>

    <!-- 🗺️ 지도 -->
    <div ref="mapContainer" id="map" class="flex-1"></div>
  </div>
</template>
