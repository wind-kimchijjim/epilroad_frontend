<template>
  <div class="relative">
    <label class="block text-gray-700 mb-2">드라마 검색</label>
    <div class="flex gap-2">
      <input
        v-model="searchQuery"
        @input="handleSearch"
        @focus="showResults = true"
        :placeholder="selectedDrama ? selectedDrama.title : '드라마/영화 제목을 입력하세요'"
        class="border p-2 rounded w-full focus:outline-none focus:ring-2 focus:ring-darkBurgundy focus:border-transparent"
      />
    </div>

    <!-- 검색 결과 드롭다운 -->
    <ul
      v-if="showResults && results.length > 0"
      class="absolute z-10 w-full mt-1 bg-white border rounded-md shadow-lg max-h-60 overflow-auto"
    >
      <li
        v-for="drama in results"
        :key="drama.id"
        @click="selectDrama(drama)"
        class="p-3 hover:bg-gray-100 cursor-pointer border-b last:border-b-0"
      >
        <div class="font-medium">{{ drama.title }}</div>
        <div class="text-sm text-gray-500">
          {{ drama.releaseDate ? new Date(drama.releaseDate).getFullYear() : '연도 정보 없음' }}
        </div>
      </li>
    </ul>

    <!-- 선택된 드라마 표시 -->
    <div v-if="selectedDrama" class="mt-2 text-sm text-gray-600 flex items-center gap-2">
      <span>선택된 드라마:</span>
      <span class="font-medium">{{ selectedDrama.title }}</span>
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
import api from '@/api/axios'

const props = defineProps({
  modelValue: {
    type: Object,
    default: null
  }
})

const emit = defineEmits(['update:modelValue'])

const searchQuery = ref('')
const results = ref([])
const showResults = ref(false)
const selectedDrama = ref(props.modelValue)

// 검색어 입력시 API 호출 (디바운스 적용)
const handleSearch = debounce(async () => {
  if (searchQuery.value.length < 2) {
    results.value = []
    return
  }

  try {
    const response = await api.get('/media/search', {
      params: {
        query: searchQuery.value,
        limit: 5
      }
    })

    if (response.data.data && response.data.data.mediaList) {
      results.value = response.data.data.mediaList
    }
  } catch (error) {
    console.error('드라마 검색 중 오류 발생:', error)
    results.value = []
  }
}, 300)

// 드라마 선택 처리
const selectDrama = (drama) => {
  selectedDrama.value = drama
  emit('update:modelValue', drama)
  searchQuery.value = drama.title
  showResults.value = false
}

// 선택 초기화
const clearSelection = () => {
  selectedDrama.value = null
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
  selectedDrama.value = newValue
  if (newValue) {
    searchQuery.value = newValue.title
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
