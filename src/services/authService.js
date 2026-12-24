import { supabase, unwrap } from '@/lib/supabase'

const redirect = (path) => `${window.location.origin}${path}`

export const signIn = (email, password) => unwrap(supabase.auth.signInWithPassword({ email, password }))
export const signOut = () => supabase.auth.signOut()
export const signUp = ({ email, password, name, phone, lokasi, bio, link_sosmed }, shelter = false) =>
  unwrap(
    supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: redirect(shelter ? '/shelter-menunggu' : '/app/home'),
        data: {
          nama: name,
          phone,
          ajukan_shelter: shelter ? 'true' : 'false',
          ...(shelter
            ? {
                lokasi: lokasi?.trim() || '',
                bio: bio?.trim() || '',
                link_sosmed: link_sosmed?.trim() || '',
              }
            : {}),
        },
      },
    }),
  )
export const resetPassword = (email) =>
  unwrap(supabase.auth.resetPasswordForEmail(email, { redirectTo: redirect('/reset-password') }))
export const updateUser = (attrs) => unwrap(supabase.auth.updateUser(attrs))
