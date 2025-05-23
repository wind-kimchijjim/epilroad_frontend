<!-- 경로 목록 컴포넌트 -->
<script setup>
defineProps({
  savedRoutes: {
    type: Array,
    required: true,
  },
})

const emit = defineEmits(['view-route', 'create-route'])

// 경로 보기
const handleViewRoute = (route) => {
  emit('view-route', route)
}

// 새 경로 생성
const handleCreateRoute = () => {
  emit('create-route')
}
</script>

<template>
  <div class="flex flex-col h-full">
    <!-- 헤더 -->
    <div class="p-4 border-b">
      <div class="flex justify-between items-center">
        <h2 class="text-lg font-semibold">저장된 경로</h2>
        <button
          @click="handleCreateRoute"
          class="px-3 py-1 text-sm bg-blue-500 text-white rounded hover:bg-blue-600"
        >
          + 새 경로
        </button>
      </div>
    </div>

    <!-- 경로 목록 -->
    <div class="flex-1 overflow-y-auto p-4">
      <div v-if="savedRoutes.length === 0" class="text-center text-gray-500 py-8">
        저장된 경로가 없습니다.
      </div>
      <div
        v-else
        v-for="route in savedRoutes"
        :key="route.id"
        @click="handleViewRoute(route)"
        class="p-4 border rounded-lg mb-3 hover:bg-gray-50 cursor-pointer transition-colors"
      >
        <div class="flex justify-between items-start">
          <div>
            <h3 class="font-medium">{{ route.name }}</h3>
            <p class="text-sm text-gray-500">{{ route.places.length }}개의 장소</p>
          </div>
          <div class="text-sm text-gray-400">
            {{ new Date(route.savedAt).toLocaleDateString() }}
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
