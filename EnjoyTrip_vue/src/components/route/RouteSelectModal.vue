<!-- 경로 선택 모달 -->
<script setup>
import { ref, watch } from 'vue'
import { authApi } from '@/api/axios'

const props = defineProps({
  isOpen: {
    type: Boolean,
    required: true,
  },
})

const emit = defineEmits(['close', 'select-route', 'create-new-route'])

const savedRoutes = ref([])
const newRouteName = ref('')

// API에서 경로 목록 불러오기
const fetchRoutes = async () => {
  try {
    const res = await authApi.get('/routes')
    const routes = res.data.data.routeList || []

    // 가장 최근 순으로 정렬
    savedRoutes.value = routes.sort((a, b) => b.id - a.id)
  } catch (err) {
    console.error('경로 목록 불러오기 실패:', err)
  }
}

// 모달 열릴 때마다 fetch
watch(
  () => props.isOpen,
  (newVal) => {
    if (newVal) {
      fetchRoutes()
    }
  },
)

const handleCreateRoute = () => {
  emit('create-new-route', newRouteName.value)
  newRouteName.value = ''
}
</script>

<template>
  <div
    v-if="isOpen"
    class="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-[100]"
    @click.self="emit('close')"
  >
    <div class="bg-white w-[400px] shadow-lg rounded-lg overflow-hidden">
      <div class="p-4">
        <!-- 새 경로 만들기 -->
        <div
          class="p-3 border rounded mb-3 hover:bg-gray-50 cursor-pointer"
          @click="handleCreateRoute"
        >
          <span class="w-full px-2 py-1 bg-transparent"> + 새 경로 추가 </span>
        </div>

        <!-- 기존 경로 목록 -->
        <div v-if="savedRoutes.length > 0">
          <h3 class="text-sm font-medium text-gray-500 mb-3">기존 경로</h3>
          <div class="max-h-[360px] overflow-y-auto space-y-2 pr-1">
            <div
              v-for="route in savedRoutes"
              :key="route.id"
              class="p-3 border rounded mb-2 hover:bg-gray-50 cursor-pointer"
              @click="emit('select-route', route)"
            >
              <h4 class="font-medium">{{ route.title }}</h4>
              <div class="flex justify-between text-sm text-gray-500 mt-1">
                <span>{{ route.visitDate }}</span>
                <span>{{ route.places?.length || 0 }}개의 장소</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
