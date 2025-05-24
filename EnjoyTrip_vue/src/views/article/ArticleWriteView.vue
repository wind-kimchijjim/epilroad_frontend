<template>
  <div class="max-w-4xl mx-auto p-6">
    <h1 class="text-3xl font-bold mb-8">게시글 작성</h1>

    <form @submit.prevent="submitPost" class="space-y-6">
      <!-- 제목 입력 -->
      <TitleInput v-model="form.title" />

      <!-- 이미지 업로더 -->
      <ImageUploader v-model:image="form.image" />

      <!-- 드라마 검색 -->
      <DramaSearch v-model="form.selectedDrama" />

      <!-- 장소 검색 -->
      <LocationSearch
        v-model:locations="form.locations"
        :selectedDrama="form.selectedDrama"
      />

      <!-- 내용 에디터 -->
      <ContentEditor v-model="form.content" />

      <!-- 별점 -->
      <div class="mb-4">
        <label class="block text-gray-700 mb-2">평점</label>
        <div class="flex items-center gap-2">
          <div class="flex items-center">
            <button
              v-for="star in 5"
              :key="star"
              @click="form.rating = star"
              @mouseover="hoverRating = star"
              @mouseleave="hoverRating = 0"
              class="text-2xl focus:outline-none"
            >
              <i
                class="fas fa-star"
                :class="(hoverRating || form.rating) >= star ? 'text-yellow-400' : 'text-gray-300'"
              ></i>
            </button>
          </div>
          <span class="text-gray-600 ml-2">{{ form.rating || 0 }} / 5</span>
        </div>
      </div>

      <!-- 제출 버튼 -->
      <div class="flex justify-end">
        <button
          type="submit"
          class="bg-darkBurgundy text-white px-6 py-2 rounded hover:bg-burgundy-700 transition-colors"
        >
          작성 완료
        </button>
      </div>
    </form>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue'
import TitleInput from '@/components/article/TitleInput.vue'
import ContentEditor from '@/components/article/ContentEditor.vue'
import ImageUploader from '@/components/article/ImageUploader.vue'
import DramaSearch from '@/components/article/DramaSearch.vue'
import LocationSearch from '@/components/article/LocationSearch.vue'

import { useRouter } from 'vue-router'
import { authApi } from '@/api/axios'
const router = useRouter()

const form = reactive({
  title: '',
  content: '',
  image: null,
  selectedDrama: null,  // { id: number, title: string }
  locations: '',
  rating: 0,
})

const hoverRating = ref(0)

const articleInfo = () => {
  const formData = new FormData()
  const article = {
    title: form.title,
    content: form.content,
    mediaId: form.selectedDrama?.id,
    attractionId: form.locations?.id || null,
    rating: form.rating,
    imageUrl: '',
  }
  formData.append('article', new Blob(
    [JSON.stringify(article)], { type: 'application/json' }
  ))
  if (form.image) {
    formData.append('image', form.image)
  }
  return formData
}

const submitPost = async () => {
  try {
    const formData = articleInfo()
    const res = await authApi.post('/articles', formData, {
      // headers: {
      //   'Content-Type': 'multipart/form-data',
      // },
    })
    if (res.status === 200) {
      router.push({ name: 'ArticleDetail', params: { articleId: res.data.data.article.id } })
      console.log('게시물 생성 성공:', res)
    }
  } catch (error) {
    console.error('게시물 생성 실패:', error)
    alert('게시물 작성에 실패했습니다. 다시 시도해주세요.')
  }
}

</script>
