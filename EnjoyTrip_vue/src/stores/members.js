import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { authApi } from '@/api/axios'
import { jwtDecode } from 'jwt-decode'
import { useRouter } from 'vue-router'
const router = useRouter()

export const userMemberStore = defineStore('member', () => {
  const _isLoggedIn = ref(false)
  const _loginUser = ref({})
  const isLoggedIn = computed(() => _isLoggedIn.value)
  const loginUser = computed(() => _loginUser.value)

  const _tokens = ref({})
  const tokens = computed(() => _tokens.value)

  const login = async ({ email, password }) => {
    try {
      const res = await authApi.post({
        url: '/auth/login',
        data: {
          email,
          password,
        },
        headers: {
          'Content-Type': 'application/json',
        },
      })
      _tokens.value = res.data.data
      _isLoggedIn.value = true
      const decoded = jwtDecode(res.data.data.accessToken)

      _loginUser.value = { id: decoded.id, name: decoded.name, email: decoded.email }
    } catch (e) {
      throw 'id 및 password가 일치하지 않습니다.' + e.name
    }
  }

  const logout = async () => {
    try {
      await authApi({
        url: '/auth/logout',
        method: 'POST',
        headers: {
          'Refresh-Token': _tokens.value.refreshToken,
        },
      })
    } finally {
      _tokens.value.accessToken = null
      _isLoggedIn.value = false
      _loginUser.value = {}
      router.push({ name: 'home' })
    }
  }

  // refresh 토큰 재요청
  const refresh = async () => {
    _tokens.value.accessToken = null
    const response = await authApi.post({
      url: '/auth/refresh',
      headers: {
        'Refresh-Token': _tokens.value.refreshToken,
      },
    })
    _tokens.value = response.data.data
  }

  return {
    isLoggedIn,
    loginUser,
    tokens,
    login,
    logout,
    refresh,
  }
})