import { createRouter, createWebHistory } from 'vue-router'

import HomeView from '@/views/HomeView.vue'
import MapView from '@/views/MapView.vue'
import LoginView from '@/views/LoginView.vue'
import SignUpView from '@/views/SignUpView.vue'
import ArticleListView from '@/views/article/ArticleListView.vue'
import ArticleDetailView from '@/views/article/ArticleDetailView.vue'
import ArticleWriteView from '@/views/article/ArticleWriteView.vue'
import ArticleEditView from '@/views/article/ArticleEditView.vue'
import RouteView from '@/views/route/RouteView.vue'
import ErrorView from '@/views/ErrorView.vue'
import { userMemberStore } from '@/stores/members'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView,
    },
    {
      path: '/error',
      name: 'error',
      component: ErrorView,
    },
    {
      path: '/map',
      name: 'map',
      component: MapView,
    },
    {
      path: '/login',
      name: 'login',
      component: LoginView,
    },
    {
      path: '/signup',
      name: 'signup',
      component: SignUpView,
    },
    {
      path: '/route',
      name: 'route',
      component: RouteView,
    },
    {
      path: '/articles',
      name: 'ArticleList',
      component: ArticleListView,
    },
    {
      path: '/articles/:articleId',
      name: 'ArticleDetail',
      component: ArticleDetailView,
      // props: true,
    },
    {
      path: '/articles/write',
      name: 'ArticleWrite',
      component: ArticleWriteView,
    },
    // {
    //   path: '/routes',
    //   name: 'route-list',
    //   component: RouteListView,
    // },
    // {
    //   path: '/routes/:id',
    //   name: 'route-detail',
    //   component: RouteDetailView,
    // },
    {
      path: '/articles/:id/edit',
      name: 'ArticleEdit',
      component: ArticleEditView,
    },
    {
      path: '/mypage',
      name: 'MyPage',
      component: () => import('@/views/mypage/MyPageView.vue'),
      children: [
        {
          path: '',
          name: 'MyProfile',
          component: () => import('@/views/mypage/MyProfileView.vue'),
        },
        // {
        //   path: 'favorite-media',
        //   name: 'MyFavorites',
        //   component: () => import('@/views/mypage/MyFavoritesView.vue')
        // },
        // {
        //   path: 'favorite-places',
        //   name: 'MyPlaces',
        //   component: () => import('@/views/mypage/MyPlacesView.vue')
        // },
        {
          path: 'profile-edit',
          name: 'ProfileEdit',
          component: () => import('@/views/mypage/ProfileEditView.vue'),
        },
      ],
    },
    // 404 페이지
    {
      path: '/:pathMatch(.*)*',
      redirect: () => ({ path: '/error', query: { type: 'notFound' } }),
    },
  ],
})

// 네비게이션 가드
router.beforeEach((to, from, next) => {
  const member = userMemberStore()

  // 로그인이 필요한 페이지 목록
  const authRequired = [
    'MyPage',
    'MyProfile',
    'ProfileEdit',
    'ArticleWrite',
    'ArticleEdit',
    'Route',
  ]

  // 현재 로그인 상태 확인 (예시)
  const isLoggedIn = member.isLoggedIn

  // 로그인이 필요한 페이지에 접근하려 할 때
  if (authRequired.includes(to.name) && !isLoggedIn) {
    next({ path: '/login' })
  } else {
    next()
  }
})

export default router
