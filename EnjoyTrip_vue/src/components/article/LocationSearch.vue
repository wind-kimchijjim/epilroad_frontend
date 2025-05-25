<template>
  <div class="relative">
    <label class="block text-gray-700 mb-2">촬영지 검색</label>
    <div class="flex gap-2">
      <input
        v-model="searchQuery"
        @input="handleSearch"
        @focus="showResults = true"
        placeholder="촬영지를 검색하세요"
        class="border p-2 rounded w-full focus:outline-none focus:ring-2 focus:ring-darkBurgundy focus:border-transparent"
      />
    </div>

    <!-- 검색 결과 드롭다운 -->
    <div v-if="showResults && results.length > 0" class="relative">
      <ul class="absolute z-10 w-full mt-1 bg-white border rounded-md shadow-lg overflow-y-auto max-h-48">
        <li
          v-for="location in results.slice(0, 3)"
          :key="location.id"
          @click="selectLocation(location)"
          class="p-3 hover:bg-gray-100 cursor-pointer border-b last:border-b-0"
        >
          <div class="font-medium">{{ location.name }}</div>
          <div class="text-sm text-gray-500">{{ location.address }}</div>
        </li>
        <!-- <li v-if="results.length > 3" class="p-2 text-center text-sm text-gray-500 bg-gray-50">
          스크롤하여 더 보기
        </li> -->
      </ul>
    </div>

    <!-- 선택된 장소 표시 -->
    <div v-if="selectedLocation" class="mt-2 text-sm text-gray-600 flex items-center gap-2">
      <span>선택된 장소:</span>
      <span class="font-medium">{{ selectedLocation.name }}</span>
      <button
        @click="clearSelection"
        class="text-red-500 hover:text-red-600 ml-2"
      >
        <span class="material-symbols-outlined text-sm">close</span>
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, onMounted, onUnmounted } from 'vue'
import { debounce } from 'lodash'
import api, { authApi } from '@/api/axios'

const props = defineProps({
  modelValue: {
    type: Object,
    default: null
  },
  selectedDrama: {
    type: Object,
    default: null
  }
})

const emit = defineEmits(['update:modelValue'])

const searchQuery = ref('')
const results = ref([])
const showResults = ref(false)
const selectedLocation = ref(props.modelValue)

// TMap API 키 설정
const TMAP_API_KEY = import.meta.env.VITE_TMAP_API_KEY// 실제 API 키로 교체 필요

// 검색어 입력시 API 호출 (디바운스 적용)
const handleSearch = debounce(async () => {
  if (searchQuery.value.length < 2) {
    results.value = []
    return
  }

  try {
    const url =
      `https://apis.openapi.sk.com/tmap/pois?version=1` +
      `&searchKeyword=${encodeURIComponent(searchQuery.value)}` +
      `&resCoordType=WGS84GEO&reqCoordType=WGS84GEO` +
      `&count=10` +
      `&searchType=all` +
      `&appKey=${TMAP_API_KEY}`

    const { data } = await api.get(url)
    // console.log("장소 검색 요청:", data.searchPoiInfo?.pois?.poi)

    if (data.searchPoiInfo?.pois?.poi) {
      results.value = data.searchPoiInfo.pois.poi.map(poi => ({
        id: poi.id,
        name: poi.name,
        lat: poi.frontLat,
        lng: poi.frontLon,
        address: poi.newAddressList?.newAddress?.[0]?.fullAddressRoad ||
                poi.upperAddrName + ' ' + poi.middleAddrName,
        category: poi.middleBizName,
        phone: poi.telNo
      }))
    }
  } catch (error) {
    console.error('위치 검색 중 오류 발생:', error)
    results.value = []
  }
}, 300)

// 장소 선택 및 데이터베이스 저장
const selectLocation = async (location) => {
  try {
    // 선택된 장소 데이터베이스에 저장
    const response = await authApi.post('/attractions', {
      name: location.name,
      latitude: location.lat,
      longitude: location.lng,
      address: location.address,
      phoneNumber: location.phone,
    })
    console.log("장소 저장 요청:", response)
    if (response.data.status === "SUCCESS") {
      const savedLocation = {
        ...location,
        attractionId: response.data.data.attractionId
      }

      selectedLocation.value = savedLocation
      emit('update:modelValue', savedLocation)
      searchQuery.value = location.name
      showResults.value = false
    }
  } catch (error) {
    console.error('장소 저장 중 오류 발생:', error)
    alert('장소 저장에 실패했습니다.')
  }
}

// 선택 초기화
const clearSelection = () => {
  selectedLocation.value = null
  searchQuery.value = ''
  emit('update:modelValue', null)
}

// 외부 클릭시 결과창 닫기
const handleClickOutside = (event) => {
  if (!event.target.closest('.relative')) {
    showResults.value = false
  }
}

// 컴포넌트 마운트/언마운트시 이벤트 리스너 처리
onMounted(() => {
  document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})

// props 변경 감지
watch(() => props.modelValue, (newValue) => {
  selectedLocation.value = newValue
  if (newValue) {
    searchQuery.value = newValue.name
  }
}, { immediate: true })
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined');

.material-symbols-outlined {
  font-size: 18px;
  line-height: 1;
}
</style>
