import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { configError, supabase } from '@/lib/supabase';
import * as authService from '@/services/authService';
import { getProfile } from '@/services/profilService';
import type { Profile } from '@/types/adoptmeow';

interface AuthContextValue {
  user: User | null;
  profile: Profile | null;
  loading: boolean;
  configError: string;
  isLoggedIn: boolean;
  userRole: 'adopter' | 'shelter' | null;
  isAdopter: boolean;
  isShelter: boolean;
  displayName: string;
  login: (email: string, password: string) => Promise<void>;
  register: (
    form: { email: string; password: string; name: string; phone: string },
    shelter?: boolean,
  ) => Promise<boolean>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  const loadProfile = useCallback(async (u: User | null) => {
    if (!u) {
      setProfile(null);
      return;
    }
    try {
      const p = await getProfile(u.id);
      setProfile(p);
    } catch (err) {
      console.warn('[Auth] Gagal memuat profil:', err instanceof Error ? err.message : err);
      setProfile(null);
    }
  }, []);

  const applySession = useCallback(
    async (session: Session | null) => {
      const nextUser = session?.user ?? null;
      setUser(nextUser);
      await loadProfile(nextUser);
    },
    [loadProfile],
  );

  useEffect(() => {
    let mounted = true;
    if (configError) {
      setLoading(false);
      return;
    }

    supabase.auth
      .getSession()
      .then(async ({ data }) => {
        if (!mounted) return;
        await applySession(data.session);
      })
      .catch((err) => {
        console.warn('[Auth] Gagal memulihkan sesi:', err);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      // Hindari deadlock saat memanggil Supabase di dalam callback auth
      setTimeout(() => {
        if (mounted) void applySession(session);
      }, 0);
    });

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, [applySession]);

  const login = useCallback(
    async (email: string, password: string) => {
      const data = await authService.signIn(email, password);
      await applySession(data.session);
    },
    [applySession],
  );

  const register = useCallback(
    async (
      form: { email: string; password: string; name: string; phone: string },
      shelter = false,
    ) => {
      const data = await authService.signUp(form, shelter);
      if (data.session) await applySession(data.session);
      return Boolean(data.session);
    },
    [applySession],
  );

  const logout = useCallback(async () => {
    await authService.signOut();
    await applySession(null);
  }, [applySession]);

  const refreshProfile = useCallback(async () => {
    await loadProfile(user);
  }, [loadProfile, user]);

  const userRole = profile?.role ?? null;
  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      profile,
      loading,
      configError,
      isLoggedIn: Boolean(user),
      userRole,
      isAdopter: userRole === 'adopter',
      isShelter: userRole === 'shelter',
      displayName: profile?.nama || user?.email || '',
      login,
      register,
      logout,
      refreshProfile,
    }),
    [user, profile, loading, userRole, login, register, logout, refreshProfile],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth harus digunakan di dalam AuthProvider');
  return ctx;
}
