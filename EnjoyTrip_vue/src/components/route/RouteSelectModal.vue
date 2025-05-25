<!-- 경로 선택 모달 -->
<script setup>
import { ref } from 'vue'

defineProps({
  isOpen: {
    type: Boolean,
    required: true,
  },
  savedRoutes: {
    type: Array,
    required: true,
  },
})

const emit = defineEmits(['close', 'select-route', 'create-new-route'])

const newRouteName = ref('')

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
          <div
            v-for="route in savedRoutes"
            :key="route.id"
            class="p-3 border rounded mb-2 hover:bg-gray-50 cursor-pointer"
            @click="emit('select-route', route)"
          >
            <h4 class="font-medium">{{ route.name }}</h4>
            <p class="text-sm text-gray-500">{{ route.places?.length || 0 }}개의 장소</p>
            <p v-if="route.memo" class="text-sm text-gray-500 truncate mt-1">{{ route.memo }}</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
