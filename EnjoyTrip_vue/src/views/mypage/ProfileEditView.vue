<template>
  <div class="bg-white rounded-lg shadow">
    <div class="flex justify-between items-center p-6 border-b border-gray-200">
      <h2 class="text-2xl font-bold text-gray-900">비밀번호 변경</h2>
    </div>

    <form @submit.prevent="handleSubmit" class="p-6">
      <div class="space-y-6">
        <!-- 현재 비밀번호 -->
        <div>
          <label for="currentPassword" class="block text-sm font-medium text-gray-700 mb-2">
            현재 비밀번호
          </label>
          <input
            id="currentPassword"
            v-model="form.currentPassword"
            type="password"
            required
            class="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-darkBurgundy focus:border-darkBurgundy"
            :class="{'border-red-500': currentPasswordError}"
          />
        </div>

        <!-- 새 비밀번호 -->
        <div>
          <label for="newPassword" class="block text-sm font-medium text-gray-700 mb-2">
            새 비밀번호
          </label>
          <input
            id="newPassword"
            v-model="form.newPassword"
            type="password"
            required
            @input="validatePassword"
            class="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-darkBurgundy focus:border-darkBurgundy"
            :class="{'border-red-500': passwordError}"
          />
          <p v-if="passwordError" class="mt-1 text-sm text-red-500">
            {{ passwordError }}
          </p>
          <p class="mt-1 text-sm text-gray-500">
            비밀번호는 대문자, 소문자, 숫자를 포함하여 6자 이상이어야 합니다.
          </p>
        </div>

        <!-- 새 비밀번호 확인 -->
        <div>
          <label for="confirmPassword" class="block text-sm font-medium text-gray-700 mb-2">
            새 비밀번호 확인
          </label>
          <input
            id="confirmPassword"
            v-model="form.confirmPassword"
            type="password"
            required
            @input="validateConfirmPassword"
            class="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-darkBurgundy focus:border-darkBurgundy"
            :class="{'border-red-500': confirmPasswordError}"
          />
          <p v-if="confirmPasswordError" class="mt-1 text-sm text-red-500">
            {{ confirmPasswordError }}
          </p>
        </div>

        <!-- 에러 메시지 -->
        <div v-if="submitError" class="rounded-md bg-red-50 p-4">
          <div class="flex">
            <div class="flex-shrink-0">
              <span class="material-symbols-outlined text-red-400">error</span>
            </div>
            <div class="ml-3">
              <p class="text-sm text-red-700">{{ submitError }}</p>
            </div>
          </div>
        </div>

        <!-- 버튼 그룹 -->
        <div class="flex justify-end gap-3 pt-6">
          <button
            type="button"
            @click="router.back()"
            class="inline-flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
          >
            <span class="material-symbols-outlined text-[20px]">arrow_back</span>
            취소
          </button>
          <button
            type="submit"
            :disabled="!isFormValid || isSubmitting"
            class="inline-flex items-center gap-2 px-4 py-2 bg-darkBurgundy text-white rounded-md hover:bg-burgundy-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span class="material-symbols-outlined text-[20px]">save</span>
            변경하기
          </button>
        </div>
      </div>
    </form>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { authApi } from '@/api/axios'
import { userMemberStore } from '@/stores/members'

const member = userMemberStore()
const router = useRouter()

const form = ref({
  currentPassword: '',
  newPassword: '',
  confirmPassword: ''
})

const passwordError = ref('')
const confirmPasswordError = ref('')
const currentPasswordError = ref(false)
const submitError = ref('')
const isSubmitting = ref(false)

// 비밀번호 유효성 검사
const validatePassword = () => {
  const password = form.value.newPassword
  if (password.length < 6) {
    passwordError.value = '비밀번호는 6자 이상이어야 합니다.'
    return false
  }
  if (!/[A-Z]/.test(password)) {
    passwordError.value = '대문자를 포함해야 합니다.'
    return false
  }
  if (!/[a-z]/.test(password)) {
    passwordError.value = '소문자를 포함해야 합니다.'
    return false
  }
  if (!/[0-9]/.test(password)) {
    passwordError.value = '숫자를 포함해야 합니다.'
    return false
  }
  passwordError.value = ''
  validateConfirmPassword()
  return true
}

// 비밀번호 확인 검사
const validateConfirmPassword = () => {
  if (form.value.newPassword !== form.value.confirmPassword) {
    confirmPasswordError.value = '비밀번호가 일치하지 않습니다.'
    return false
  }
  confirmPasswordError.value = ''
  return true
}

// 폼 유효성 검사
const isFormValid = computed(() => {
  return form.value.currentPassword &&
         form.value.newPassword &&
         form.value.confirmPassword &&
         !passwordError.value &&
         !confirmPasswordError.value
})

const handleSubmit = async () => {
  if (!isFormValid.value) return

  submitError.value = ''
  currentPasswordError.value = false
  isSubmitting.value = true

  try {
    const response = await authApi.patch('/users', {
      email: member.loginUser.email,
      currentPassword: form.value.currentPassword,
      newPassword: form.value.newPassword
    });

    // 성공 시 처리
    if (response.data?.status === "SUCCESS") {
      router.push('/mypage');
    }
  } catch (error) {
    if (error.response?.status === 400) {
      submitError.value = '현재 비밀번호가 일치하지 않습니다.';
      currentPasswordError.value = true;
    } else {
      submitError.value = '비밀번호 변경에 실패했습니다. 다시 시도해주세요.';
    }
  } finally {
    isSubmitting.value = false;
  }
}
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined');
</style>
