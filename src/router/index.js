import { createRouter, createWebHistory } from 'vue-router'
import LandingPageView from '../views/LandingPageView.vue'
import { useAuthStore } from '@/stores/auth'


const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    // Landing Page (Homepage) - Public
    { 
      path: '/', 
      name: 'landing', 
      component: LandingPageView,
      meta: { requiresAuth: false, layout: 'landing' }
    },

    // Halaman autentikasi - Public
    {
      path: '/auth',
      name: 'pilih-login',
      component: () => import('../views/auth/PilihLoginView.vue'),
      meta: { layout: 'auth', requiresAuth: false }
    },
    {
      path: '/pilih-login',
      redirect: '/auth'
    },
    {
      path: '/login',
      redirect: '/auth'
    },
    {
      path: '/pilih-daftar',
      name: 'pilih-daftar',
      component: () => import('../views/auth/PilihDaftarView.vue'),
      meta: { layout: 'auth', requiresAuth: false }
    },
    {
      path: '/shelter-menunggu',
      name: 'shelter-menunggu',
      component: () => import('../views/shelter/ShelterMenungguView.vue'),
      meta: { layout: 'standalone', requiresAuth: true }
    },
    {
      path: '/shelter-pending',
      redirect: '/shelter-menunggu'
    },
    {
      path: '/admin',
      name: 'admin-dashboard',
      component: () => import('../views/admin/AdminDashboardView.vue'),
      meta: { requiresAuth: true, adminOnly: true }
    },
    {
      path: '/login-user',
      name: 'login-user',
      component: () => import('../views/LoginUserView.vue'),
      meta: { layout: 'auth' }
    },
    {
      path: '/login-shelter',
      name: 'login-shelter',
      component: () => import('../views/auth/LoginShelterView.vue'),
      meta: { layout: 'auth' }
    },
    {
      path: '/login-admin',
      name: 'login-admin',
      component: () => import('../views/auth/LoginAdminView.vue'),
      meta: { layout: 'auth', requiresAuth: false }
    },
    {
      path: '/register-user',
      name: 'register-user',
      component: () => import('../views/RegistrasiUserView.vue'),
      meta: { layout: 'auth' }
    },
    {
      path: '/register-shelter',
      name: 'register-shelter',
      component: () => import('../views/auth/RegistrasiShelterView.vue'),
      meta: { layout: 'auth' }
    },
    {
      path: '/forgot-password-user',
      name: 'forgot-password-user',
      component: () => import('../views/auth/LupaPasswordUserView.vue'),
      meta: { layout: 'auth' }
    },
    {
      path: '/forgot-password-shelter',
      name: 'forgot-password-shelter',
      component: () => import('../views/auth/LupaPasswordShelterView.vue'),
      meta: { layout: 'auth' }
    },

    { 
      path: '/adopsi', 
      name: 'adopsi', 
      component: () => import('../views/AdopsiView.vue'),
      meta: { requiresAuth: true }
    },
    
    {
      path: '/adopsi/:id',
      name: 'adopsi-detail',
      component: () => import('../views/FormAdopsiView.vue'),
      meta: { requiresAuth: true }
    },

    { 
      path: '/donasi', 
      name: 'donasi', 
      component: () => import('../views/DonasiView.vue'),
      meta: { requiresAuth: true }
    },
    { 
      path: '/donasi/:id', 
      name: 'donasi-detail',
      component: () => import('../views/DonasiDetailView.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/pembayaran/:id',
      name: 'pembayaran-donasi',
      component: () => import('../views/PembayaranDonasiView.vue'),
      meta: { requiresAuth: true }
    },
    { 
      path: '/lapor', 
      name: 'lapor', 
      component: () => import('../views/LaporView.vue'),
      meta: { requiresAuth: true }
    },
    { 
      path: '/form-lapor', 
      name: 'form-lapor', 
      component: () => import('../views/FormLaporView.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/beranda',
      redirect: '/app/home'
    },
    { 
      path: '/peringkat', 
      name: 'peringkat', 
      component: () => import('../views/PeringkatView.vue'),
      meta: { requiresAuth: true, adopterOnly: true }
    },
    { 
      path: '/rawat-kucing', 
      name: 'rawat-kucing', 
      component: () => import('../views/RawatKucingView.vue'),
      meta: { requiresAuth: true, adopterOnly: true }
    },
    { 
      path: '/profil', 
      name: 'profil', 
      component: () => import('../views/ProfilView.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/reset-password',
      name: 'reset-password',
      component: () => import('../views/auth/ResetPasswordView.vue'),
      meta: { layout: 'auth' }
    },
    { path: '/:pathMatch(.*)*', redirect: '/' },
    // Dashboard/Home setelah login
    { 
      path: '/app/home', 
      name: 'app-home', 
      component: () => import('../views/HomeView.vue'),
      meta: { requiresAuth: true }
    }
  ]
})

// Route guard. Keamanan data tetap ditegakkan oleh RLS di Supabase.
// Rute khusus shelter cukup diberi meta: { requiresAuth: true, role: 'shelter' }
const guestOnly = ['pilih-login', 'pilih-daftar', 'login-user', 'login-shelter', 'login-admin', 'register-user', 'register-shelter']

router.beforeEach(async (to) => {
  const auth = useAuthStore()
  await auth.init()

  if (to.meta.requiresAuth && !auth.isLoggedIn) {
    return { path: '/auth', query: { redirect: to.fullPath } }
  }

  if (auth.isLoggedIn) {
    if (auth.isAdmin) {
      if (guestOnly.includes(to.name) || to.name === 'shelter-menunggu') return '/admin'
      return
    }

    if (to.meta.adminOnly) {
      if (auth.isPendingShelter || auth.isRejectedShelter) return '/shelter-menunggu'
      return '/app/home'
    }

    if (auth.isPendingShelter || auth.isRejectedShelter) {
      if (to.name !== 'shelter-menunggu') return '/shelter-menunggu'
      return
    }

    if (to.name === 'shelter-menunggu' && auth.isVerifiedShelter) return '/app/home'
    if (to.name === 'shelter-menunggu' && !auth.isPendingShelter && !auth.isRejectedShelter) return '/app/home'
    if (to.meta.role && auth.userRole !== to.meta.role) return '/app/home'
    if (to.meta.adopterOnly && auth.isVerifiedShelter) return '/app/home'
    if (guestOnly.includes(to.name)) return '/app/home'
  }
})

export default router
