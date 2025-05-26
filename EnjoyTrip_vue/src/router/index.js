import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import MapView from '../views/MapView.vue'
import LoginView from '../views/LoginView.vue'
import SignUpView from '../views/SignUpView.vue'
import ArticleListView from '../views/ArticleListView.vue'
import ArticleDetailView from '../views/ArticleDetailView.vue'
import ArticleWriteView from '../views/ArticleWriteView.vue'
import RouteDetailView from '../views/RouteDetailView.vue'
import RouteListView from '../views/RouteListView.vue'
const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView,
    },
    // {
    //   path: '/about',
    //   name: 'about',
    //   // route level code-splitting
    //   // this generates a separate chunk (About.[hash].js) for this route
    //   // which is lazy-loaded when the route is visited.
    //   component: () => import('../views/AboutView.vue'),
    // },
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
    {
      path: '/routes',
      name: 'route-list',
      component: RouteListView,
    },
    {
      path: '/routes/:id',
      name: 'route-detail',
      component: RouteDetailView,
    },
  ],
})

export default router
