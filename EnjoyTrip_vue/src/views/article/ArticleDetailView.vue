<template>
  <div class="max-w-4xl mt-12 mx-auto">
    <div class="bg-white rounded-xl shadow-sm overflow-hidden">
      <!-- 헤더 섹션 -->
      <div class="p-8 border-b">
        <h1 class="text-3xl font-bold text-gray-900 mb-4">{{ article.title }}</h1>
        <div class="flex items-center justify-between">
          <div class="flex items-center space-x-6">
            <span class="text-gray-700 font-medium">{{ article.userName }}</span>
            <span class="text-gray-500">{{ formatDate(article.createdAt) }}</span>
            <span class="text-gray-500">조회수 {{ article.viewCount }}</span>
          </div>
          <!-- 작성자인 경우에만 수정/삭제 버튼 표시 -->
          <div v-if="isAuthor" class="flex space-x-3">
            <button
              @click="handleEdit"
              class="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
            >
              수정
            </button>
            <button
              @click="handleDelete"
              class="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors"
            >
              삭제
            </button>
          </div>
        </div>
      </div>

      <!-- 본문 섹션 -->
      <div class="p-8">
        <div class="prose max-w-none">
          <!-- 이미지가 있는 경우에만 표시 -->
          <div v-if="article.imageUrl" class="mb-8 flex justify-center">
            <img
              :src="articleImgUrl"
              :alt="article.title"
              class="max-w-2xl w-full h-auto "
            />
          </div>
          <div class="text-gray-800 leading-relaxed whitespace-pre-wrap">
            {{ article.content }}
          </div>
        </div>

        <!-- 관련 정보 섹션 -->
        <div class="mt-12">
          <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <!-- 관련 드라마/영화 -->
            <div
              v-if="article.mediaId"
              :class="[
                'bg-gray-50 rounded-xl p-6',
                {'lg:col-start-2': !article.attractionId} // 위치 정보가 없을 때 중앙 정렬
              ]"
            >
              <h3 class="text-lg font-semibold text-gray-800 mb-4">관련 드라마/영화</h3>
              <div class="max-w-[200px] mx-auto">
                <MediaInfo
                  :mediaId="article.mediaId"
                  :title="article.mediaTitle"
                  :posterUrl="article.posterUrl"
                />
              </div>
            </div>

            <!-- 방문 위치 정보 -->
            <div
              v-if="article.attractionId"
              :class="[
                'bg-gray-50 rounded-xl p-6',
                {'lg:col-span-2': article.mediaId}, // 미디어 정보가 있을 때 2칸 차지
                {'lg:col-start-2': !article.mediaId} // 미디어 정보가 없을 때 중앙 정렬
              ]"
            >
              <h3 class="text-lg font-semibold text-gray-800 mb-4">방문 위치</h3>
              <LocationMap :location="location" />
              <div class="mt-4">
                <p class="text-gray-700 font-medium">{{ article.attraction }}</p>
                <p class="text-gray-500 text-sm mt-1">{{ article.address }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { userMemberStore } from '@/stores/members'
import { imageStore } from '@/stores/images'
import MediaInfo from '@/components/common/MediaInfo.vue'
import LocationMap from '@/components/article/LocationMap.vue'
import api, { authApi } from '@/api/axios'

const image = imageStore();

const route = useRoute()
const router = useRouter()
const member = userMemberStore()
const articleId = route.params.articleId
const article = ref({})
const articleImgUrl = ref('');

// 현재 사용자가 글 작성자인지 확인
const isAuthor = computed(() => {
  return member.loginUser?.id === parseInt(article.value?.userId)
})

const location = computed(() => {
  return {
    latitude: article.value.latitude,
    longitude: article.value.longitude,
    name: article.value.attraction,
  }
})

onMounted(async () => {
  try {
    const res = await api.get(`/articles/${articleId}`)
    article.value = res.data.data.article
    if(article.value.imageUrl) {
      articleImgUrl.value = image.imageUrl(article.value.imageUrl);
    }
  } catch (error) {
    console.error('게시글 로딩 실패:', error)
    alert('게시글을 불러오는데 실패했습니다.')
  }
})

const formatDate = (dateString) => {
  const date = new Date(dateString)
  return date.toLocaleDateString('ko-KR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

const handleEdit = () => {
  router.push({
    name: 'ArticleEdit',
    params: { id: articleId }
  })
}

const handleDelete = async () => {
  if (!confirm('정말로 이 게시글을 삭제하시겠습니까?')) return

  try {
    await authApi.delete(`/articles/${articleId}`)
    alert('게시글이 삭제되었습니다.')
    router.push('/articles')
  } catch (error) {
    console.error('게시글 삭제 실패:', error)
    alert('게시글 삭제에 실패했습니다.')
  }
}
</script>

<style scoped>
.prose {
  max-width: 100%;
  line-height: 1.75;
}

/* 이미지 반응형 처리 */
.prose img {
  max-height: 600px;
  object-fit: contain;
}
</style>
