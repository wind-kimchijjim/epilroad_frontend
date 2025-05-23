<template>
  <div>
    <label class="block text-gray-700 mb-1">사진 업로드</label>
    <input type="file" accept="image/*" multiple @change="onFileChange" class="mb-2" />
    <div class="flex flex-wrap gap-2">
      <div v-for="(img, index) in previewUrls" :key="index" class="relative w-24 h-24">
        <img :src="img" class="w-full h-full object-cover rounded" />
        <button
          @click="removeImage(index)"
          class="absolute top-0 right-0 bg-black bg-opacity-50 text-white text-xs px-1"
        >
          x
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'

const props = defineProps(['modelValue'])
const emit = defineEmits(['update:modelValue'])

const previewUrls = ref([])

const onFileChange = (e) => {
  const files = Array.from(e.target.files)
  const urls = files.map((file) => URL.createObjectURL(file))
  previewUrls.value.push(...urls)
  emit('update:modelValue', [...props.modelValue, ...files])
}

const removeImage = (index) => {
  previewUrls.value.splice(index, 1)
  const newFiles = [...props.modelValue]
  newFiles.splice(index, 1)
  emit('update:modelValue', newFiles)
}
</script>
