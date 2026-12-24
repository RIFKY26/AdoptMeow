import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { supabase, configError } from '@/lib/supabase'
import * as authService from '@/services/authService'
import { getProfile } from '@/services/profilService'
import { avatarUrl } from '@/services/storageService'

export const useAuthStore = defineStore('auth', () => {
  const user = ref(null)
  const profile = ref(null)
  const shelterInfo = ref(null)
  let initPromise = null

  const isLoggedIn = computed(() => !!user.value)
  const userRole = computed(() => profile.value?.role ?? null)
  const isAdmin = computed(() => userRole.value === 'admin')
  const isVerifiedShelter = computed(
    () => userRole.value === 'shelter' && shelterInfo.value?.terverifikasi === true,
  )
  const isPendingShelter = computed(
    () =>
      !isAdmin.value &&
      !!shelterInfo.value &&
      shelterInfo.value.terverifikasi === false &&
      shelterInfo.value.status_verifikasi !== 'ditolak',
  )
  const isRejectedShelter = computed(
    () =>
      !isAdmin.value &&
      !!shelterInfo.value &&
      shelterInfo.value.terverifikasi === false &&
      shelterInfo.value.status_verifikasi === 'ditolak',
  )
  const hasSubmittedShelterProof = computed(() =>
    Boolean(
      shelterInfo.value?.submitted_at ||
        (shelterInfo.value?.foto_bukti && shelterInfo.value?.link_sosmed),
    ),
  )
  const isAdopter = computed(
    () =>
      userRole.value === 'adopter' &&
      !isPendingShelter.value &&
      !isRejectedShelter.value,
  )
  const isShelter = computed(() => isVerifiedShelter.value)
  const displayName = computed(
    () => shelterInfo.value?.nama_shelter || profile.value?.nama || user.value?.email || '',
  )
  const userAvatar = computed(() =>
    avatarUrl(isVerifiedShelter.value ? shelterInfo.value?.foto : profile.value?.foto),
  )

  async function refreshProfile() {
    if (!user.value) {
      profile.value = null
      shelterInfo.value = null
      return
    }
    try {
      const [prof, shRes] = await Promise.all([
        getProfile(user.value.id),
        supabase.from('shelter').select('*').eq('id_user', user.value.id).maybeSingle(),
      ])
      profile.value = prof
      shelterInfo.value = shRes.error ? null : shRes.data
    } catch (err) {
      console.error('Gagal memuat profil:', err.message)
      profile.value = null
      shelterInfo.value = null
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

  return {
    user,
    profile,
    shelterInfo,
    userRole,
    isLoggedIn,
    isAdmin,
    isAdopter,
    isShelter,
    isVerifiedShelter,
    isPendingShelter,
    isRejectedShelter,
    hasSubmittedShelterProof,
    displayName,
    userAvatar,
    init,
    login,
    register,
    logout,
    refreshProfile,
  }
})
