import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { supabase, configError } from '@/lib/supabase'
import * as authService from '@/services/authService'
import { getProfile } from '@/services/profilService'

export const useAuthStore = defineStore('auth', () => {
  const user = ref(null)
  const profile = ref(null)
  let initPromise = null

  const isLoggedIn = computed(() => !!user.value)
  const userRole = computed(() => profile.value?.role ?? null)
  const isAdopter = computed(() => userRole.value === 'adopter')
  const isShelter = computed(() => userRole.value === 'shelter')
  const displayName = computed(() => profile.value?.nama || user.value?.email || '')

  async function refreshProfile() {
    if (!user.value) return (profile.value = null)
    try {
      profile.value = await getProfile(user.value.id)
    } catch (err) {
      console.error('Gagal memuat profil:', err.message)
      profile.value = null
    }
  }

  async function setSession(session) {
    user.value = session?.user ?? null
    await refreshProfile()
  }

  function init() {
    initPromise ??= (async () => {
      if (configError) return
      const { data } = await supabase.auth.getSession()
      await setSession(data.session)
      supabase.auth.onAuthStateChange((_event, session) => {
        // setTimeout: hindari deadlock bila memanggil Supabase di dalam callback ini
        setTimeout(() => setSession(session), 0)
      })
    })().catch((err) => console.error('Gagal memulihkan sesi:', err.message))
    return initPromise
  }

  async function login(email, password) {
    const data = await authService.signIn(email, password)
    await setSession(data.session)
  }

  async function register(form, shelter) {
    const data = await authService.signUp(form, shelter)
    if (data.session) await setSession(data.session)
    return !!data.session
  }

  async function logout() {
    await authService.signOut()
    await setSession(null)
  }

  return { user, profile, userRole, isLoggedIn, isAdopter, isShelter, displayName, init, login, register, logout, refreshProfile }
})
