<template>
  <div>
    <label class="block text-gray-700 mb-1">드라마 검색</label>
    <div class="flex gap-2 mb-2">
      <input v-model="query" placeholder="드라마 제목 입력" class="border p-2 rounded w-full" />
      <button
        @click="searchDrama"
        class="w-24 bg-gray-700 text-white px-3 rounded hover:bg-burgundy"
      >
        검색
      </button>
    </div>
    <ul v-if="results.length" class="border rounded divide-y">
      <li
        v-for="drama in results"
        :key="drama.id"
        @click="selectDrama(drama)"
        class="p-2 hover:bg-gray-100 cursor-pointer"
      >
        {{ drama.title }}
      </li>
    </ul>
    <div v-if="modelValue" class="mt-2 text-sm text-gray-600">
      선택된 드라마: {{ modelValue.title }}
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
const props = defineProps(['modelValue'])
const emit = defineEmits(['update:modelValue'])

const query = ref('')
const results = ref([])

const searchDrama = async () => {
  // 예시용 로컬 필터링 (실제 프로젝트에선 API 연동)
  const dummy = [
    { id: 1, title: '더 글로리' },
    { id: 2, title: '이태원 클라쓰' },
    { id: 3, title: '미스터 션샤인' },
  ]
  results.value = dummy.filter((d) => d.title.includes(query.value))
}

const selectDrama = (drama) => {
  emit('update:modelValue', drama)
  results.value = []
  query.value = ''
}
</script>
