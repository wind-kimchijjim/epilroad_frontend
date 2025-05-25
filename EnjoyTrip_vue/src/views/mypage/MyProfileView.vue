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

    <!-- 회원 탈퇴 버튼 -->
    <div class="p-6 text-right">
      <button
        @click="handleDeleteAccount"
        class="text-sm text-gray-500 hover:text-gray-700 transition-colors"
      >
        회원 탈퇴
      </button>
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

const handleDeleteAccount = async () => {
  if (window.confirm('정말 탈퇴할까요?')) {
    try {
      // 회원 탈퇴 요청
      const response = await authApi.delete(`/users/${member.loginUser.email}`)
      if (response.data.status === 'SUCCESS') {
        alert('회원 탈퇴가 성공적으로 처리되었습니다.')
        // 로그아웃 처리
        member.initLoginUser() // 이 부분은 스토어의 로그아웃 액션에 맞게 수정 필요
        // 메인 페이지로 리디렉션
        router.push('/')
      } else {
        alert('회원 탈퇴에 실패했습니다: ' + (response.data.message || '알 수 없는 오류'))
      }
    } catch (error) {
      console.error('회원 탈퇴 실패:', error)
      alert('회원 탈퇴 중 오류가 발생했습니다.')
      if (error.response?.status === 401) {
        // 이미 로그아웃되었거나 세션이 만료된 경우 로그인 페이지로
        router.push('/login')
      }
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
