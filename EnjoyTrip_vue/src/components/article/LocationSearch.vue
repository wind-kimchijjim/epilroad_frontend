<template>
  <div>
    <label class="block text-gray-700 mb-1">장소 검색</label>
    <div class="flex gap-2 mb-2">
      <input v-model="query" placeholder="장소를 입력하세요" class="border p-2 rounded w-full" />
      <button
        @click="searchLocation"
        class="w-24 bg-gray-700 text-white px-3 rounded hover:bg-burgundy"
      >
        검색
      </button>
    </div>
    <ul v-if="results.length" class="border rounded divide-y">
      <li
        v-for="(place, index) in results"
        :key="index"
        @click="selectPlace(place)"
        class="p-2 hover:bg-gray-100 cursor-pointer"
      >
        {{ place.name }} - {{ place.address }}
      </li>
    </ul>
    <div class="flex flex-wrap gap-2 mt-2">
      <span
        v-for="(place, index) in modelValue"
        :key="index"
        class="bg-gray-200 rounded-full px-3 py-1 text-sm flex items-center"
      >
        {{ place.name }}
        <button @click="removePlace(index)" class="ml-1 text-red-500">×</button>
      </span>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
const props = defineProps(['modelValue'])
const emit = defineEmits(['update:modelValue'])

const query = ref('')
const results = ref([])

const searchLocation = async () => {
  // 실제 프로젝트에선 T-map API 연동 필요
  const dummy = [
    { name: '롯데월드', address: '서울 송파구' },
    { name: '경복궁', address: '서울 종로구' },
  ]
  results.value = dummy.filter((p) => p.name.includes(query.value))
}

const selectPlace = (place) => {
  emit('update:modelValue', [...props.modelValue, place])
  results.value = []
  query.value = ''
}

const removePlace = (index) => {
  const updated = [...props.modelValue]
  updated.splice(index, 1)
  emit('update:modelValue', updated)
}
</script>
