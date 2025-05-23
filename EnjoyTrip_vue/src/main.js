// import './assets/main.css'
import './assets/mainpage.css'

import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { userMemberStore } from '@/stores/members'

import App from './App.vue'
import router from './router'

const app = createApp(App)

app.use(createPinia())
app.use(router)
const memberStore = userMemberStore()
memberStore.init()

app.mount('#app')
