import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const mediaSearchStore = defineStore('mediaSearch', () => {
  const _query = ref('')
  const _mediaId = ref(0)

  const query = computed(() => _query.value)
  const mediaId = computed(() => _mediaId.value)

  const insertQuery = (value) => {
    _query.value = value
  }

  const insertMediaId = (value) => {
    _mediaId.value = value
  }

  const isQuery = computed(() => _query.value !== '')

  const reset = () => {
    _query.value = ''
    _mediaId.value = 0
  }

  return {
    query,
    mediaId,
    insertQuery,
    insertMediaId,
    isQuery,
    reset,
  }
})
