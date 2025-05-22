import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { authApi } from '@/api/axios'
import { jwtDecode } from 'jwt-decode'

// const userMemberStore = defineStore('member', () => {
//   const _isLoggedIn = ref(false)
//   const _loginUser = ref({})
//   const isLoggedIn = computed(() => _isLoggedIn.value)
//   const loginUser = computed(() => _loginUser.value)

//   const _tokens = ref({})
//   const tokens = computed(() => _tokens.value)

//   const login = async ({ email, password }) => {
//     try {
//       const res = await authApi.post({
//         url: '/auth/login',
//         data: {
//           email,
//           password,
//         },
//         headers: {
//           'Content-Type': 'application/json',
//         },
//       })
//       _tokens.value = res.data.data
//       _isLoggedIn.value = true
//       const decoded = jwtDecode(accessToken)

//       _loginUser.value = { id: decoded.id, name: decoded.name, email: decoded.email }
//     } catch (e) {
//       throw 'id 및 password가 일치하지 않습니다.' + e.name
//     }
//   }

//   const logout = async () => {
//     try {
//       await authApi({
//         url: '/auth/logout',
//         method: 'POST',
//         headers: {
//           'Refresh-Token': _tokens.value.refreshToken,
//         },
//       })
//     } finally {
//       _tokens.value.accessToken = null
//       _isLoggedIn.value = false
//       _loginUser.value = {}
//       router.push({ name: 'home' })
//     }
//   }

//   // refresh 토큰 재요청?
//   const tokenTime = ref(0)
//   let intervalId
//   const refresh = async () => {}

//   // 토큰 상태 확인
//   const tokenStatus = computed(() => {
//     if (!_tokens.value.refreshToken) {
//       window.clearInterval(intervalId)
//       tokenTime.value = 0
//       return '로그아웃 상태'
//     }
//     if (tokenTime.value > 120) {
//       return 'refresh token 만료'
//     } else if (tokenTime.value > 60) {
//       return 'access token 만료'
//     } else {
//       return 'token 유효'
//     }
//   })

//   return {
//     isLoggedIn,
//     loginUser,
//     tokens,
//     login,
//   }
// })
