import { createRouter, createWebHistory } from 'vue-router'
import HomeBizmatch from '../pages/HomeBizmatch.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  mode: 'history',
  routes: [
    {
      path: '/',
      redirect: { name: 'splash' }
    },
    {
      path: '/splash',
      name: 'splash',
      component: () => import('../pages/SplashScreen.vue'),
      meta: { title: 'Undangin Visitor' }
    },
    {
      path: '/home',
      name: 'home',
      component: () => import('../pages/HomeDashboard.vue'),
      meta: { title: 'Home - Bizmatch Visitor' }
    },
    {
      path: '/login',
      name: 'login-home',
      component: HomeBizmatch,
      meta: { title: 'Login - Bizmatch Visitor' }
    },    
    {
      path: '/login/:gueststoken',
      name: 'login',
      component: () => import('../pages/LoginBM.vue')
    },
    {
      path: '/visitordetail',
      name: 'visitordetail',
      component: () => import('../pages/VisitorDetail.vue')
    },    
    {
      path: '/products',
      name: 'products',
      component: () => import('../pages/ProductBrands.vue')
    }, 
    {
      path: '/favorites',
      name: 'favorites',
      component: () => import('../pages/Favorites.vue'),
      meta: { title: 'Favorites - Bizmatch Visitor' }
    },
    {
      path: '/ask-ai',
      name: 'ask-ai',
      component: () => import('../pages/FeatureUnavailable.vue'),
      meta: { title: 'Ask AI - Bizmatch Visitor' }
    },
    {
      path: '/facility',
      name: 'facility',
      component: () => import('../pages/FeatureUnavailable.vue'),
      meta: { title: 'Facility - Bizmatch Visitor' }
    },
    {
      path: '/companydetail/:companyid-:productid',
      name: 'companydetail',
      component: () => import('../pages/CompanyDetail.vue')
    },
    {
      path: '/productdetail/:companyid-:productid',
      name: 'productdetail',
      component: () => import('../pages/ProductDetail.vue')
    },    
    {
      path: '/queuenumber/:companyid-:productid',
      name: 'queuenumber',
      component: () => import('../pages/QueueNumber.vue')
    },
    {
      path: '/chats/',
      name: 'chats',
      component: () => import('../pages/Chats.vue')
    },
    {
      path: '/chatdetail/:id',
      name: 'chatdetail',
      component: () => import('../pages/ChatDetail.vue')
    },
    {
      path: '/meetups/',
      name: 'meetups',
      component: () => import('../pages/MeetupList.vue')
    },    
    {
      path: '/meetupdetail/:meetupid',
      name: 'meetupdetail',
      component: () => import('../pages/MeetupDetail.vue')
    },
    {
      path: '/rundown/',
      name: 'rundown',
      component: () => import('../pages/Rundown.vue')
    },
    {
      path: '/others/',
      name: 'others',
      component: () => import('../pages/Others.vue')
    },    
    {
      path: '/editprofile',
      name: 'editprofile',
      component: () => import('../pages/EditProfile.vue')
    },        
    {
      path: '/bcdetail/:bcid',
      name: 'bcdetail',
      component: () => import('../pages/BcDetail.vue')
    },
  ]
})

router.beforeEach((to, from, next) => {
  document.title = to.meta.title ? to.meta.title : "Welcome To Bizmatch Visitor - Undangin"
  next()
})

export default router
