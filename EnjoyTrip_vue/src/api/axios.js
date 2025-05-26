import axios from 'axios'
import { userMemberStore } from '@/stores/members'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 5000,
  headers: {
    'Content-Type': 'application/json',
  },
})

const authApi = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 5000,
  // headers: {
  //   'Content-Type': 'application/json',
  // },
})

api.interceptors.request.use((config) => {
  console.log('[요청 발신]: ', config.method, config.url)
  return config
})

api.interceptors.response.use(
  (response) => {
    console.log('[응답 수신]: ', response.status)
    return response
  },
  async (error) => {
    console.log('[오류 수신 1]: ', error)
  },
)

authApi.interceptors.request.use((config) => {
  console.log('[요청 발신]: ', config.method, config.url, config.data)
  const memberStore = userMemberStore()
  if (memberStore.tokens?.accessToken) {
    config.headers.Authorization = `Bearer ${memberStore.tokens.accessToken}`
  }
  return config
})

authApi.interceptors.response.use(
  (response) => {
    console.log('[응답 수신 1]: ', response.status, response.data)
    return response
  },
  async (error) => {
    console.log('[오류 수신 1]: ', error)
    // 401 상태 코드 처리
    if (error.response?.status === 401 && error.response.data.message === 'TOKEN_ERROR') {
      console.log('accessToken 만료')
      const originalRequest = error.config
      const memberStore = userMemberStore()
      try {
        await memberStore.refresh() // 리프레시 토큰으로 엑세스 토큰 재발급
        return authApi(originalRequest) // 다시 요청
      } catch (e) {
        console.log('리프레시 토큰 만료' + e.message)
        memberStore.logout() // 로그아웃 처리
      }
    }
    return Promise.reject(error)
  },
)

export { authApi }
export default api
