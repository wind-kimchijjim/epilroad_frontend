<template>
  <div class="relative w-full">
    <div class="flex gap-2">
      <div class="relative flex-1">
        <input
          v-model="searchQuery"
          @input="handleSearch"
          @focus="showResults = true"
          :placeholder="props.placeholder"
          :class="props.inputClass"
          :disabled="!!selectedDrama"
        />
        <!-- 선택된 드라마가 있을 때 X 버튼 -->
        <button
          v-if="selectedDrama"
          @click="clearSelection"
          class="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
          type="button"
        >
          <span class="material-symbols-outlined text-sm">close</span>
        </button>
      </div>
    </div>

    <!-- 검색 결과 드롭다운 -->
    <div v-if="showResults && !selectedDrama" class="relative w-full">
      <ul v-if="results.length > 0" class="absolute z-10 w-full mt-1 bg-white border rounded-lg shadow-lg overflow-y-auto max-h-48 scrollbar-hide">
        <li
          v-for="drama in results"
          :key="drama.id"
          @click="selectDrama(drama)"
          class="p-3 hover:bg-gray-100 w-full cursor-pointer border-b last:border-b-0 flex items-center gap-3"
        >
          <img
            :src="drama.posterUrl"
            :alt="drama.title"
            class="w-10 h-14 object-cover rounded"
          />
          <div>
            <div class="font-medium">{{ drama.title }}</div>
            <div class="text-sm text-gray-500">{{ drama.genre }}</div>
          </div>
        </li>
      </ul>
      <!-- 검색 결과가 없을 때 메시지 -->
      <div v-else-if="searchQuery && !isLoading" class="absolute z-10 w-full mt-1 p-4 bg-white border rounded-lg shadow-lg text-center text-gray-500">
        검색 결과가 없습니다.
      </div>
      <!-- 로딩 중 표시 -->
      <div v-if="isLoading" class="absolute z-10 w-full mt-1 p-4 bg-white border rounded-lg shadow-lg">
        <div class="flex justify-center">
          <div class="animate-spin rounded-full h-6 w-6 border-b-2 border-gray-900"></div>
        </div>
      </div>
    </div>

    <!-- 선택된 드라마 표시 -->
    <div v-if="selectedDrama" class="mt-2 p-3 bg-gray-50 rounded-md flex items-center gap-3">
      <img
        :src="selectedDrama.posterUrl"
        :alt="selectedDrama.title"
        class="w-12 h-16 object-cover rounded"
      />
      <div>
        <div class="font-medium">{{ selectedDrama.title }}</div>
        <div class="text-sm text-gray-500">{{ selectedDrama.genre }}</div>
      </div>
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
  },
  placeholder: {
    type: String,
    default: '드라마나 영화를 검색하세요'
  },
  inputClass: {
    type: String,
    default: 'w-full border p-2 rounded focus:outline-none focus:ring-2 focus:ring-darkBurgundy focus:border-transparent'
  }
})

const emit = defineEmits(['update:modelValue'])

const searchQuery = ref('')
const results = ref([])
const showResults = ref(false)
const selectedDrama = ref(props.modelValue)
const isLoading = ref(false)

// 검색어 입력시 API 호출 (디바운스 적용)
const handleSearch = debounce(async () => {
  if (searchQuery.value.length < 2) {
    results.value = []
    return
  }

  try {
    isLoading.value = true
    const res = await api.get('/media/search', {
      params: {
        query: searchQuery.value
      }
    })
    results.value = res.data.data?.mediaList || []
  } catch (error) {
    console.error('드라마 검색 실패:', error)
    results.value = []
  } finally {
    isLoading.value = false
  }
}, 300)

// 드라마 선택
const selectDrama = (drama) => {
  selectedDrama.value = drama
  emit('update:modelValue', drama)
  showResults.value = false
  searchQuery.value = drama.title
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

/* Hide scrollbar for Chrome, Safari and Opera */
.scrollbar-hide::-webkit-scrollbar {
  display: none;
}

/* Hide scrollbar for IE, Edge and Firefox */
.scrollbar-hide {
  -ms-overflow-style: none;  /* IE and Edge */
  scrollbar-width: none;  /* Firefox */
}
</style>
