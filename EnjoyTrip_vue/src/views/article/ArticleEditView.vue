<template>
  <div class="max-w-4xl mx-auto p-6">
    <h1 class="text-3xl font-bold mb-8">게시글 수정</h1>

    <form @submit.prevent="submitEdit" class="space-y-6">
      <!-- 제목 입력 -->
      <TitleInput v-model="form.title" />
      <!-- 내용 에디터 -->
      <ContentEditor v-model="form.content" />

      <!-- 드라마 검색 -->
      <div>
        <label class="block text-gray-700 mb-1">드라마/영화 검색</label>
        <DramaSearch v-model="form.selectedDrama" />
      </div>

      <!-- 장소 검색 -->
      <div>
        <label class="block text-gray-700 mb-1">여행지 검색</label>
        <LocationSearch v-model="form.location" :selectedDrama="form.selectedDrama" />
      </div>

      <!-- 이미지 업로더 -->
      <ImageUploader v-model:initialImage="form.imageUrl" v-model:image="form.image" />

      <!-- 별점 -->
      <div class="mb-4">
        <label class="block text-gray-700 mb-2">평점</label>
        <div class="flex items-center gap-2">
          <input
            type="number"
            v-model="form.rating"
            min="0"
            max="5"
            step="1"
            class="border rounded px-3 py-2 w-24"
          />
          <span class="text-gray-600">/ 5</span>
        </div>
      </div>

      <!-- 제출 버튼 -->
      <div class="flex justify-end gap-3">
        <button
          type="button"
          @click="$router.back()"
          class="px-6 py-2 border border-gray-300 text-gray-700 rounded hover:bg-gray-50 transition-colors"
        >
          취소
        </button>
        <button
          type="submit"
          :disabled="!isFormValid"
          class="bg-darkBurgundy text-white px-6 py-2 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          :class="{ 'hover:bg-burgundy-700': isFormValid }"
        >
          수정 완료
        </button>
      </div>
    </form>
  </div>
</template>

<script setup>
import { reactive, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import TitleInput from '@/components/article/TitleInput.vue'
import ContentEditor from '@/components/article/ContentEditor.vue'
import ImageUploader from '@/components/article/ImageUploader.vue'
import DramaSearch from '@/components/article/DramaSearch.vue'
import LocationSearch from '@/components/article/LocationSearch.vue'
import api, { authApi } from '@/api/axios'

const route = useRoute()
const router = useRouter()
const articleId = route.params.id

const form = reactive({
  title: '',
  content: '',
  image: null,
  imageUrl: '',
  selectedDrama: null, // { id: number, title: string }
  location: null, // { id, name, lat, lng, address, attractionId }
  rating: 0,
})

// 폼 유효성 검사
const isFormValid = computed(() => {
  return form.title.trim() !== '' && form.content.trim() !== ''
})

// 기존 게시글 데이터 불러오기
const requestArticle = async () => {
  try {
    const response = await api.get(`/articles/${articleId}`)
    console.log('기존 게시글 데이터: ', response)
    if (response.data.status === 'SUCCESS') {
      const article = response.data.data.article
      form.title = article.title
      form.content = article.content
      form.imageUrl = article.imageUrl
      form.rating = article.rating

      // 드라마 정보 설정
      if (article.mediaId) {
        form.selectedDrama = {
          id: article.mediaId,
          title: article.mediaTitle,
          posterUrl: article.posterUrl,
        }
      }

      // 장소 정보 설정
      if (article.attractionId) {
        form.location = {
          attractionId: article.attractionId,
          name: article.attraction,
          address: article.attraction.address,
          lat: article.attraction.latitude,
          lng: article.attraction.longitude,
        }
      }
    }
  } catch (error) {
    console.error('게시글 로드 실패:', error)
    alert('게시글을 불러오는데 실패했습니다.')
    router.back()
  }
}

const articleInfo = () => {
  const formData = new FormData()
  const article = {
    title: form.title.trim(),
    content: form.content.trim(),
    mediaId: form.selectedDrama?.id,
    attractionId: form.location?.attractionId || null,
    rating: form.rating,
    imageUrl: form.imageUrl,
  }
  formData.append('article', new Blob([JSON.stringify(article)], { type: 'application/json' }))
  if (form.image) {
    formData.append('image', form.image)
  }
  return formData
}

const submitEdit = async () => {
  if (!isFormValid.value) {
    alert('제목과 내용을 입력해주세요.')
    return
  }

  try {
    const formData = articleInfo()
    // console.log('formData', formData)
    // console.log('form.image', form.image)
    // console.log('form.imageUrl', form.imageUrl)
    const res = await authApi.patch(`/articles/${articleId}`, formData)
    console.log('게시물 수정 응답:', res)

    if (res.status === 201) {
      console.log('게시물 수정 성공:', res)
      router.push(`/articles/${articleId}`)
    }
  } catch (error) {
    console.error('게시물 수정 실패:', error)
    alert('게시물 수정에 실패했습니다. 다시 시도해주세요.')
  }
}

onMounted(() => {
  requestArticle()
})
</script>
