import axios from 'axios'
// import { useMemberStore } from '@/stores/members'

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
  headers: {
    'Content-Type': 'application/json',
  },
})

authApi.interceptors.request.use((config) => {
  console.log('[요청 발신]: ', config.method, config.url, config.data)
  // const memberStore = useMemberStore()
  // if (memberStore.tokens?.accessToken) {
  //   config.headers.Authorization = `Bearer ${memberStore.tokens.accessToken}`
  // }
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
    if (error.response.status === 401) {
      // const memberStore = useMemberStore()
      // 로그아웃 처리
    }
    return Promise.reject(error)
  },
)

export { authApi }
export default api
