<template>
  <div class="w-full p-4 bg-gray-50 rounded-lg">
    <div class="mb-4">
      <h3 class="text-lg font-medium text-gray-900 mb-2">이미지 업로드</h3>
      <p class="text-sm text-gray-500">JPG, PNG 파일 (최대 5MB)</p>
    </div>

    <!-- 기존 이미지 표시 -->
    <div v-if="initialImage && !isUploaderActive" class="relative">
      <img :src="initialImageUrl" alt="Current Image" class="max-h-64 mx-auto rounded-lg" />
      <button
        @click="activateUploader"
        class="absolute top-2 right-2 bg-red-500 text-white w-8 h-8 rounded-full flex items-center justify-center hover:bg-red-600 transition-colors"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          class="h-4 w-4"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M6 18L18 6M6 6l12 12"
          />
        </svg>
      </button>
    </div>

    <!-- 이미지 업로드 영역 -->
    <div
      v-if="!initialImage || isUploaderActive"
      class="relative border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-darkBurgundy transition-colors"
      @drop.prevent="handleDrop"
      @dragover.prevent
      @dragenter.prevent
    >
      <input type="file" ref="fileInput" class="hidden" @change="onFileChange" accept="image/*" />

      <!-- 이미지 미리보기 또는 업로드 안내 -->
      <div v-if="!preview" class="cursor-pointer" @click="$refs.fileInput.click()">
        <span class="material-symbols-outlined text-4xl text-gray-400 mb-2">upload_file</span>
        <p class="text-gray-600">
          클릭하여 이미지를 선택하거나<br />
          이미지를 여기에 드래그하세요
        </p>
      </div>

      <!-- 이미지 미리보기 -->
      <div v-else class="relative">
        <img :src="preview" alt="Preview" class="max-h-64 mx-auto rounded-lg" />
        <button
          @click="removeImage"
          class="absolute top-2 right-2 bg-red-500 text-white w-8 h-8 rounded-full flex items-center justify-center hover:bg-red-600 transition-colors"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            class="h-4 w-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, computed } from 'vue'
import { imageStore } from '@/stores/images'
const image = imageStore()

const props = defineProps({
  initialImage: {
    type: String,
    default: '',
  },
})

const initialImageUrl = computed(() => image.imageUrl(props.initialImage))

const emit = defineEmits(['update:image', 'update:initialImage'])
const preview = ref(null)
const fileInput = ref(null)
const isUploaderActive = ref(!props.initialImage)

const onFileChange = (event) => {
  const file = event.target.files[0]
  if (file) {
    validateAndProcessImage(file)
  }
}

const handleDrop = (event) => {
  const file = event.dataTransfer.files[0]
  if (file) {
    validateAndProcessImage(file)
  }
}

const validateAndProcessImage = (file) => {
  // 파일 타입 검증
  if (!file.type.startsWith('image/')) {
    alert('이미지 파일만 업로드 가능합니다.')
    return
  }

  // 파일 크기 검증 (5MB)
  if (file.size > 5 * 1024 * 1024) {
    alert('파일 크기는 5MB를 초과할 수 없습니다.')
    return
  }

  // 이미지 미리보기 생성
  const reader = new FileReader()
  reader.onload = (e) => {
    preview.value = e.target.result
  }
  reader.readAsDataURL(file)

  // 부모 컴포넌트로 파일 전달
  emit('update:image', file)
}

const removeImage = () => {
  preview.value = null
  fileInput.value.value = ''
  isUploaderActive.value = false
  emit('update:image', null)
}

const activateUploader = () => {
  isUploaderActive.value = true
  emit('update:image', null)
  emit('update:initialImage', '')
}

// initialImage가 변경될 때마다 업로더 상태 초기화
watch(
  () => props.initialImage,
  (newValue) => {
    if (newValue) {
      isUploaderActive.value = false
      preview.value = null
    }
  },
)
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined');
</style>
