import { supabase, unwrap } from '@/lib/supabase';
import type { Profile, UserStats } from '@/types/adoptmeow';
import { getLeaderboard, getPointHistory } from './peringkatService';

export async function getProfile(id: string): Promise<Profile> {
  return unwrap<Profile>(supabase.from('profiles').select().eq('id', id).single());
}

export async function updateProfile(
  id: string,
  row: Partial<Pick<Profile, 'username' | 'nama' | 'bio' | 'phone' | 'alamat' | 'foto'>>,
): Promise<Profile> {
  return unwrap<Profile>(supabase.from('profiles').update(row).eq('id', id).select().single());
}

export async function getStats(userId: string): Promise<UserStats> {
  const [history, board] = await Promise.all([getPointHistory(userId), getLeaderboard()]);
  const of = (type: 'adopsi' | 'donasi' | 'lapor') => history.filter((h) => h.type === type);
  const sum = (list: typeof history) => list.reduce((n, h) => n + h.points, 0);
  return {
    history,
    totalPoin: sum(history),
    peringkat: board.find((u) => u.id === userId)?.rank ?? '-',
    poinAdopsi: sum(of('adopsi')),
    poinDonasi: sum(of('donasi')),
    poinLapor: sum(of('lapor')),
    totalAdopsi: of('adopsi').length,
    totalDonasi: of('donasi').length,
    totalLapor: of('lapor').length,
  };
}
