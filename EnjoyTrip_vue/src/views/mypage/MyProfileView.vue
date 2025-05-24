<template>
  <div class="bg-white rounded-lg shadow">
    <!-- 프로필 헤더 -->
    <div class="flex justify-between items-center p-6 border-b border-gray-200">
      <h2 class="text-2xl font-bold text-gray-900">내 프로필</h2>
      <RouterLink
        to="/mypage/profile-edit"
        class="inline-flex items-center gap-2 px-4 py-2 bg-darkBurgundy text-white rounded hover:bg-burgundy-700 transition-colors"
      >
        <span class="material-symbols-outlined text-[20px]">edit</span>
        비밀번호 변경
      </RouterLink>
    </div>

    <!-- 프로필 정보 -->
    <div class="p-6 space-y-6">
      <div class="flex items-center border-b border-gray-200 pb-4">
        <div class="w-32 text-gray-600">이름</div>
        <div class="flex-1 text-gray-900 font-medium">{{ userInfo.name }}</div>
      </div>

      <div class="flex items-center border-b border-gray-200 pb-4">
        <div class="w-32 text-gray-600">이메일</div>
        <div class="flex-1 text-gray-900">{{ userInfo.email }}</div>
      </div>

      <div class="flex items-center">
        <div class="w-32 text-gray-600">가입일</div>
        <div class="flex-1 text-gray-900">{{ formatDate(userInfo.createdAt) }}</div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { authApi } from '@/api/axios'
import { userMemberStore }from '@/stores/members'
const member = userMemberStore()

const router = useRouter()
const userInfo = ref({
  name: '',
  email: '',
  createdAt: '',
})

const formatDate = (dateString) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  return date.toLocaleDateString('ko-KR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
}

const requestUserInfo = async () => {
  try {
    const response = await authApi.get(`/users/${member.loginUser.email}`)
    if (response.data.status === "SUCCESS") {
      userInfo.value = response.data.data
    }
  } catch (error) {
    console.error('사용자 정보 조회 실패:', error)
    if (error.response?.status === 401) {
      router.push('/login')
    }
  }
}

onMounted(() => {
  requestUserInfo()
})
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined');
</style>
