import type { Session, User } from '@supabase/supabase-js';
import { supabase, unwrap } from '@/lib/supabase';

interface AuthData {
  user: User | null;
  session: Session | null;
}

export async function signIn(email: string, password: string): Promise<AuthData> {
  return unwrap<AuthData>(supabase.auth.signInWithPassword({ email: email.trim(), password }));
}

export async function signOut() {
  return supabase.auth.signOut();
}

export async function signUp(
  params: { email: string; password: string; name: string; phone: string },
  shelter = false,
): Promise<AuthData> {
  const { email, password, name, phone } = params;
  return unwrap<AuthData>(
    supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: { nama: name.trim(), phone: phone.trim(), ajukan_shelter: shelter },
      },
    }),
  );
}

export async function resetPassword(email: string) {
  return unwrap(supabase.auth.resetPasswordForEmail(email.trim()));
}

export async function updateUser(attrs: { password?: string; email?: string }) {
  return unwrap(supabase.auth.updateUser(attrs));
}
