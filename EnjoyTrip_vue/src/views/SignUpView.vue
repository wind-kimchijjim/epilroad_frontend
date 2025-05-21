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
                class="flex-1 p-3 border border-gray-300 rounded-md text-base focus:outline-none focus:border-gray-500"
              />
              <button
                type="button"
                @click="checkEmailDuplicate"
                class="px-3 py-2 bg-gray-500 text-white rounded-md hover:bg-gray-600 text-sm whitespace-nowrap"
              >
                중복확인
              </button>
            </div>
            <p v-if="emailError" class="text-red-500 text-xs mt-1">{{ emailError }}</p>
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
            class="bg-black text-white py-3 px-4 rounded-md font-semibold hover:bg-burgundy transition-colors mt-2"
          >
            회원가입
          </button>
        </form>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'SignUpView',
  data() {
    return {
      email: '',
      name: '',
      password: '',
      passwordConfirm: '',
      emailError: '',
      nameError: '',
      passwordError: '',
      passwordConfirmError: '',
      showPassword: false,
      showPasswordConfirm: false,
    }
  },
  methods: {
    validateEmail() {
      if (!this.email.trim()) {
        this.emailError = '이메일을 입력해주세요.'
        return false
      }
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      if (!emailRegex.test(this.email)) {
        this.emailError = '이메일 형식이 아닙니다.'
        return false
      }
      this.emailError = ''
      return true
    },

    async checkEmailDuplicate() {
      if (!this.validateEmail()) return

      // TODO: 서버에 이메일 중복 확인 요청
      try {
        // const response = await axios.post('/api/check-email', { email: this.email })
        // if (response.data.isDuplicate) {
        //   this.emailError = '중복된 이메일입니다.'
        //   return false
        // }
        // this.emailError = ''
        // return true

        // 임시로 중복 체크 시뮬레이션
        this.emailError = '중복된 이메일입니다.'
        return false
      } catch (error) {
        this.emailError = '이메일 중복 확인 중 오류가 발생했습니다.'
        return false
      }
    },

    validateName() {
      if (!this.name.trim()) {
        this.nameError = '이름을 입력해주세요.'
        return false
      }
      this.nameError = ''
      return true
    },

    validatePassword() {
      if (!this.password.trim()) {
        this.passwordError = '비밀번호를 입력해주세요.'
        return false
      }
      const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{6,}$/
      if (!passwordRegex.test(this.password)) {
        this.passwordError = '영어 대소문자, 숫자 포함 6글자 이상이어야 합니다.'
        return false
      }
      this.passwordError = ''
      return true
    },

    validatePasswordConfirm() {
      if (!this.passwordConfirm.trim()) {
        this.passwordConfirmError = '비밀번호 확인을 입력해주세요.'
        return false
      }
      if (this.password !== this.passwordConfirm) {
        this.passwordConfirmError = '비밀번호 확인이 일치하지 않습니다.'
        return false
      }
      this.passwordConfirmError = ''
      return true
    },

    togglePassword(field) {
      if (field === 'password') {
        this.showPassword = !this.showPassword
      } else {
        this.showPasswordConfirm = !this.showPasswordConfirm
      }
    },

    handleSignUp() {
      // 모든 필드 유효성 검사
      const isEmailValid = this.validateEmail()
      const isNameValid = this.validateName()
      const isPasswordValid = this.validatePassword()
      const isPasswordConfirmValid = this.validatePasswordConfirm()

      if (!isEmailValid || !isNameValid || !isPasswordValid || !isPasswordConfirmValid) {
        return
      }

      // TODO: 회원가입 API 호출
      console.log('회원가입 시도', {
        email: this.email,
        name: this.name,
        password: this.password,
      })
    },
  },
}
</script>
