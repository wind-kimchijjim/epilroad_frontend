<template>
  <form @submit.prevent="submitPost" class="max-w-4xl mx-auto space-y-6 p-4">
    <TitleInput v-model="form.title" />
    <RatingStars v-model="form.rating" />
    <ContentEditor v-model="form.content" />
    <ImageUploader v-model="form.images" />
    <DramaSearch v-model="form.selectedDrama" />
    <LocationSearch v-model="form.locations" />

    <div class="flex justify-end">
      <button type="submit" class="bg-darkBurgundy text-white px-6 py-2 rounded hover:bg-burgundy">
        등록
      </button>
    </div>
  </form>
</template>

<script setup>
import { reactive } from 'vue'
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
  image: '',
  selectedDrama: null,
  locations: '',
  rating: 0,
})

const articleInfo = () => {
  const formData = new FormData()
  const article = {
    title: form.title,
    content: form.content,
    mediaId: form.selectedDrama.id,
    attractionId: 1,
    rating: form.rating,
    imageUrl: '',
  }
  formData.append('article', JSON.stringify(article))
  formData.append('image', form.image)
  return formData
}

const submitPost = async () => {
  const formData = articleInfo()
  for (const [key, value] of formData.entries()) {
    console.log(`폼 데이터:        ${key}:`, value)
  }
  const res = await authApi.post('/articles', formData, {
    headers: {
      'Content-Type': 'multipart/form-data', // axios가 자동 설정하게 둠
    },
  })
  if (res.status === 200) {
    router.push({ name: 'ArticleDetail', params: { articleId: res.data.data.article.id } })
    console.log('게시물 생성 성공: res', res)
  } else {
    console.log('게시물 생성 실패: res', res)
  }
}
</script>
