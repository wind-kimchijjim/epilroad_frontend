<template>
  <div class="min-h-[calc(100vh-64px)] flex items-center justify-center p-5">
    <div class="flex bg-white rounded-xl shadow-lg overflow-hidden max-w-4xl w-full">
      <div class="flex-1 flex items-center justify-center bg-gray-50">
        <img
          src="@/assets/loginImg/login-img3.jpg"
          alt="회원가입 이미지"
          class="max-w-full h-full object-cover"
        />
      </div>
      <div class="flex-1 p-10">
        <h2 class="text-2xl font-bold text-gray-800 mb-6">회원가입</h2>
        <form @submit.prevent="handleSignUp" class="flex flex-col gap-5">
          <!-- 이메일 입력 -->
          <div class="flex flex-col gap-1">
            <label for="email" class="font-medium text-gray-600 text-sm">이메일</label>
            <div class="flex gap-2">
              <input
                type="email"
                id="email"
                v-model="email"
                required
                placeholder="이메일을 입력하세요"
                @blur="validateEmail"
                @input="resetEmailStatus"
                class="flex-1 p-3 border border-gray-300 rounded-md text-base focus:outline-none focus:border-gray-500"
              />
              <button
                type="button"
                @click="checkEmailDuplicate"
                :disabled="!isEmailValid"
                class="px-3 py-2 bg-gray-500 text-white rounded-md hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed text-sm whitespace-nowrap"
              >
                중복확인
              </button>
            </div>
            <p v-if="emailError" class="text-red-500 text-xs mt-1">{{ emailError }}</p>
            <p v-if="emailAvailable" class="text-green-500 text-xs mt-1">
              사용 가능한 이메일입니다!
            </p>
          </div>

          <!-- 이름 입력 -->
          <div class="flex flex-col gap-1">
            <label for="name" class="font-medium text-gray-600 text-sm">이름</label>
            <input
              type="text"
              id="name"
              v-model="name"
              required
              placeholder="이름을 입력하세요"
              @blur="validateName"
              class="p-3 border border-gray-300 rounded-md text-base focus:outline-none focus:border-gray-500"
            />
            <p v-if="nameError" class="text-red-500 text-xs mt-1">{{ nameError }}</p>
          </div>

          <!-- 비밀번호 입력 -->
          <div class="flex flex-col gap-1">
            <label for="password" class="font-medium text-gray-600 text-sm">비밀번호</label>
            <div class="relative">
              <input
                :type="showPassword ? 'text' : 'password'"
                id="password"
                v-model="password"
                required
                placeholder="비밀번호를 입력하세요"
                @blur="validatePassword"
                class="w-full p-3 border border-gray-300 rounded-md text-base focus:outline-none focus:border-gray-500"
              />
              <button
                type="button"
                @click="togglePassword('password')"
                class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
              >
                <i :class="showPassword ? 'fas fa-eye-slash' : 'fas fa-eye'"></i>
              </button>
            </div>
            <p v-if="passwordError" class="text-red-500 text-xs mt-1">{{ passwordError }}</p>
          </div>

          <!-- 비밀번호 확인 -->
          <div class="flex flex-col gap-1">
            <label for="passwordConfirm" class="font-medium text-gray-600 text-sm"
              >비밀번호 확인</label
            >
            <div class="relative">
              <input
                :type="showPasswordConfirm ? 'text' : 'password'"
                id="passwordConfirm"
                v-model="passwordConfirm"
                required
                placeholder="비밀번호를 다시 입력하세요"
                @blur="validatePasswordConfirm"
                class="w-full p-3 border border-gray-300 rounded-md text-base focus:outline-none focus:border-gray-500"
              />
              <button
                type="button"
                @click="togglePassword('confirm')"
                class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
              >
                <i :class="showPasswordConfirm ? 'fas fa-eye-slash' : 'fas fa-eye'"></i>
              </button>
            </div>
            <p v-if="passwordConfirmError" class="text-red-500 text-xs mt-1">
              {{ passwordConfirmError }}
            </p>
          </div>

          <button
            type="submit"
            :disabled="!isFormValid"
            class="bg-black text-white py-3 px-4 rounded-md font-semibold transition-colors mt-2 disabled:opacity-50 disabled:cursor-not-allowed"
            :class="{ 'hover:bg-burgundy': isFormValid }"
          >
            회원가입
          </button>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import api from '@/api/axios'

const router = useRouter()

const email = ref('')
const name = ref('')
const password = ref('')
const passwordConfirm = ref('')
const emailError = ref('')
const nameError = ref('')
const passwordError = ref('')
const passwordConfirmError = ref('')
const showPassword = ref(false)
const showPasswordConfirm = ref(false)
const emailAvailable = ref(false)

// 이메일 유효성 검사 computed 속성
const isEmailValid = computed(() => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email.value)
})

// 폼 전체 유효성 검사
const isFormValid = computed(() => {
  return (
    isEmailValid.value &&
    emailAvailable.value &&
    name.value.trim() !== '' &&
    password.value.trim() !== '' &&
    passwordConfirm.value.trim() !== '' &&
    !emailError.value &&
    !nameError.value &&
    !passwordError.value &&
    !passwordConfirmError.value
  )
})

const resetEmailStatus = () => {
  emailError.value = ''
  emailAvailable.value = false
}

const validateEmail = () => {
  if (!email.value) {
    emailError.value = '이메일을 입력해주세요.'
    return false
  }
  if (!isEmailValid.value) {
    emailError.value = '올바른 이메일 형식이 아닙니다.'
    return false
  }
  emailError.value = ''
  return true
}

const checkEmailDuplicate = async () => {
  if (!validateEmail()) return

  try {
    console.log('email', email.value)
    const response = await api.get(`/auth/signup/${email.value}`)
    console.log('이메일 중복 확인 응답', response)
    if (!response.data.data) {
      emailAvailable.value = true
      emailError.value = ''
    } else {
      emailError.value = '이미 사용 중인 이메일입니다.'
      emailAvailable.value = false
    }
  } catch (error) {
    emailError.value = '이메일 중복 확인 중 오류가 발생했습니다.'
    emailAvailable.value = false
  }
}

const validateName = () => {
  if (!name.value.trim()) {
    nameError.value = '이름을 입력해주세요.'
    return false
  }
  nameError.value = ''
  return true
}

const validatePassword = () => {
  if (!password.value.trim()) {
    passwordError.value = '비밀번호를 입력해주세요.'
    return false
  }
  const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{6,}$/
  if (!passwordRegex.test(password.value)) {
    passwordError.value = '영어 대소문자, 숫자 포함 6글자 이상이어야 합니다.'
    return false
  }
  passwordError.value = ''
  return true
}

const validatePasswordConfirm = () => {
  if (!passwordConfirm.value.trim()) {
    passwordConfirmError.value = '비밀번호 확인을 입력해주세요.'
    return false
  }
  if (password.value !== passwordConfirm.value) {
    passwordConfirmError.value = '비밀번호 확인이 일치하지 않습니다.'
    return false
  }
  passwordConfirmError.value = ''
  return true
}

const togglePassword = (field) => {
  if (field === 'password') {
    showPassword.value = !showPassword.value
  } else {
    showPasswordConfirm.value = !showPasswordConfirm.value
  }
}

const handleSignUp = async () => {
  // 모든 필드 유효성 검사
  const isEmailValid = validateEmail()
  const isNameValid = validateName()
  const isPasswordValid = validatePassword()
  const isPasswordConfirmValid = validatePasswordConfirm()

  if (!isEmailValid || !isNameValid || !isPasswordValid || !isPasswordConfirmValid) {
    return
  }

  try {
    const response = await api.post('/auth/signup', {
      email: email.value,
      name: name.value,
      password: password.value,
      status: true,
      role: 'USER',
    })

    if (response.status === 201) {
      console.log('회원가입 응답', response)
      alert('회원가입 성공')
      router.push('/login')
    } else {
      console.log('회원가입 실패', response)
      alert('회원가입 실패')
    }
  } catch (error) {
    // TODO: 회원가입 API 호출
    console.log('회원가입 시도', {
      email: email.value,
      name: name.value,
      rawPassword: password.value,
    })
    console.log('회원가입 실패', error)
    alert('회원가입 실패')
  }
}
</script>
