import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import api, { authApi } from '@/api/axios'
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
      const res = await api.post('/auth/login', {
        email,
        password,
      })
      _tokens.value = res.data
      _isLoggedIn.value = true
      const decoded = jwtDecode(res.data.accessToken)
      console.log("login decoded", decoded)
      _loginUser.value = { id: decoded.id, name: decoded.name, email: decoded.email }
      localStorage.setItem('accessToken', res.data.accessToken)
      localStorage.setItem('refreshToken', res.data.refreshToken)

      return true
    } catch (e) {
      // throw 'id 및 password가 일치하지 않습니다.' + e.name
      console.log('로그인 실패', e)
      return false
    }
  }
  const initLoginUser = () => {
    _tokens.value.accessToken = null
      _isLoggedIn.value = false
      _loginUser.value = {}
      localStorage.removeItem('accessToken')
      localStorage.removeItem('refreshToken')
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
      initLoginUser();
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

  const isTokenExpired = (token) => {
    const { exp } = jwtDecode(token)
    return Date.now() >= exp * 1000
  }

  const init = async () => {
    const accessToken = localStorage.getItem('accessToken')
    const refreshToken = localStorage.getItem('refreshToken')
    if (accessToken && refreshToken) {
      if (isTokenExpired(accessToken)) {
        try {
          await refresh()
        } catch (e) {
          console.log('토큰 갱신 실패', e)
          logout()
          return
        }
      } else {
        const decoded = jwtDecode(accessToken)
        _tokens.value = { accessToken, refreshToken }
        _loginUser.value = { id: decoded.id, name: decoded.name, email: decoded.email }
        _isLoggedIn.value = true
      }
    }
  }

  return {
    isLoggedIn,
    loginUser,
    tokens,
    login,
    logout,
    refresh,
    init,
    initLoginUser
  }
})
