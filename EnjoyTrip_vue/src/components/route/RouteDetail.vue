<!-- 경로 상세 컴포넌트 -->
<script setup>
import { ref, onMounted, watch } from 'vue'

const props = defineProps({
  route: {
    type: Object,
    required: true,
  },
  isEditMode: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['back', 'save', 'edit', 'delete', 'remove-place'])

const routeName = ref(props.route.name)
const routeNotes = ref(
  props.route.places.reduce((acc, place) => {
    acc[place.id] = place.note || ''
    return acc
  }, {}),
)

// props가 변경될 때 로컬 상태 업데이트
watch(
  () => props.route,
  (newRoute) => {
    routeName.value = newRoute.name
    routeNotes.value = newRoute.places.reduce((acc, place) => {
      acc[place.id] = place.note || ''
      return acc
    }, {})
  },
  { deep: true },
)

// 경로 저장
const handleSave = () => {
  emit('save', {
    ...props.route,
    name: routeName.value,
    places: props.route.places.map((place) => ({
      ...place,
      note: routeNotes.value[place.id] || '',
    })),
  })
}

// 장소 제거
const handleRemovePlace = (placeId) => {
  emit('remove-place', placeId)
}
</script>

<template>
  <div class="flex flex-col h-full">
    <!-- 상단 버튼 라인 -->
    <div class="p-4 border-b flex items-center justify-between">
      <div class="flex items-center gap-2">
        <button @click="emit('back')" class="text-gray-500 hover:text-gray-700">← 뒤로</button>
        <template v-if="!isEditMode">
          <button
            @click="emit('edit')"
            class="px-3 py-1 text-sm bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            수정
          </button>
          <button
            @click="emit('delete')"
            class="px-3 py-1 text-sm bg-red-500 text-white rounded hover:bg-red-600"
          >
            삭제
          </button>
        </template>
        <button
          v-else
          @click="handleSave"
          class="px-3 py-1 text-sm bg-blue-500 text-white rounded hover:bg-blue-600"
        >
          저장
        </button>
      </div>
    </div>

    <!-- 제목 라인 -->
    <div class="p-4 border-b">
      <input
        v-if="isEditMode"
        v-model="routeName"
        type="text"
        class="w-full text-lg font-semibold px-2 py-1 border rounded"
        placeholder="여행 이름을 입력하세요"
      />
      <h2 v-else class="text-lg font-semibold">{{ routeName }}</h2>
    </div>

    <!-- 미니맵 -->
    <div class="h-[200px] border-b">
      <div ref="miniMapContainer" class="w-full h-full"></div>
    </div>

    <!-- 장소 목록 -->
    <div class="flex-1 overflow-y-auto">
      <div
        v-for="(place, index) in route.places"
        :key="place.id"
        class="relative bg-white rounded shadow border p-4 m-3"
      >
        <div class="flex justify-between items-start mb-2">
          <div class="flex gap-2">
            <span
              class="w-5 h-5 bg-blue-500 text-white rounded-full flex items-center justify-center text"
            >
              {{ index + 1 }}
            </span>
            <div>
              <h3 class="font-medium mt-[-2px]">{{ place.name }}</h3>
              <p class="text-sm text-gray-500">{{ place.address }}</p>
            </div>
          </div>
        </div>
        <button
          v-if="isEditMode"
          @click="handleRemovePlace(place.id)"
          class="absolute top-0 right-3 text-red-500 hover:text-red-700"
          title="삭제"
        >
          x
        </button>
        <input
          v-if="isEditMode"
          v-model="routeNotes[place.id]"
          type="text"
          class="w-full text-sm px-2 py-1 border rounded"
          placeholder="메모를 입력하세요"
        />
        <div v-else-if="routeNotes[place.id]" class="text-sm text-gray-600 mt-2">
          {{ routeNotes[place.id] }}
        </div>
      </div>
    </div>
  </div>
</template>
