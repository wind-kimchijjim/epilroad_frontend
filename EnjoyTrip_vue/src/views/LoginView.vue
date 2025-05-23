<template>
  <div class="min-h-[calc(100vh-64px)] flex items-center justify-center p-5">
    <div
      class="flex bg-white rounded-xl shadow-lg overflow-hidden max-w-4xl w-full min-h-[500px] max-h-[500px]"
    >
      <div class="login_wrapper flex-1 flex items-center justify-center bg-gray-50">
        <img
          src="@/assets/loginImg/login-img3.jpg"
          alt="로그인 이미지"
          class="max-w-full h-full object-cover"
        />
      </div>
      <div class="flex-1 p-10">
        <h2 class="text-2xl font-bold text-gray-800 mb-6">로그인</h2>
        <form @submit.prevent="handleLogin" class="flex flex-col gap-5">
          <div class="flex flex-col gap-1">
            <label for="email" class="font-medium text-gray-600 text-sm">이메일</label>
            <input
              type="email"
              id="email"
              v-model="email"
              required
              placeholder="이메일을 입력하세요"
              @blur="validateEmail"
              class="p-3 border border-gray-300 rounded-md text-base focus:outline-none focus:border-burgundy"
            />
            <p v-if="emailError" class="text-red-500 text-xs mt-1">이메일을 입력하세요.</p>
          </div>
          <div class="flex flex-col gap-1">
            <label for="password" class="font-medium text-gray-600 text-sm">비밀번호</label>
            <input
              type="password"
              id="password"
              v-model="password"
              required
              placeholder="비밀번호를 입력하세요"
              @blur="validatePassword"
              class="p-3 border border-gray-300 rounded-md text-base focus:outline-none focus:border-burgundy"
            />
            <p v-if="passwordError" class="text-red-500 text-xs mt-1">비밀번호를 입력하세요.</p>
          </div>
          <p v-if="loginError" class="text-red-500 text-sm">
            이메일 혹은 비밀번호가 일치하지 않습니다.
          </p>
          <button
            type="submit"
            class="bg-black/80 text-white py-3 px-4 rounded-md font-semibold hover:bg-burgundy transition-colors mt-2"
          >
            로그인
          </button>
        </form>

        <!-- 추가 링크 섹션 -->
        <div class="mt-6 flex flex-col items-center gap-3">
          <div class="flex items-center gap-3 text-sm text-gray-600">
            <router-link to="/find-id" class="hover:text-burgundy transition-colors"
              >아이디 찾기</router-link
            >
            <div class="w-px h-4 bg-gray-300"></div>
            <router-link to="/find-password" class="hover:text-burgundy transition-colors"
              >비밀번호 찾기</router-link
            >
            <div class="w-px h-4 bg-gray-300"></div>
            <router-link
              to="/signup"
              class="text-sm text-gray-800 hover:text-burgundy transition-colors"
            >
              회원가입
            </router-link>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { userMemberStore } from '@/stores/members'
import { useRouter } from 'vue-router'

const memberStore = userMemberStore()
const router = useRouter()

const email = ref('')
const password = ref('')
const loginError = ref(false)
const emailError = ref(false)
const passwordError = ref(false)

const validateEmail = () => {
  emailError.value = !email.value
}
const validatePassword = () => {
  passwordError.value = !password.value
}
const validateForm = () => {
  validateEmail()
  validatePassword()
}

const handleLogin = async () => {
  validateForm()
  if (!email.value || !password.value) {
    return
  }
  try {
    const isLoggedInSuccess = await memberStore.login({
      email: email.value,
      password: password.value,
    })

    if (isLoggedInSuccess) {
      console.log('로그인 성공')
      loginError.value = false
      password.value = ''
      router.push('/')
    } else {
      console.log('로그인 실패')
      loginError.value = true
    }
  } catch (e) {
    console.log(e)
    handleLogin()
  }
}
</script>
