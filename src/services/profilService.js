import { supabase, unwrap } from '@/lib/supabase'
import { getLeaderboard, getPointHistory } from './peringkatService'

export const getProfile = (id) => unwrap(supabase.from('profiles').select().eq('id', id).single())
export const updateProfile = (id, row) =>
  unwrap(supabase.from('profiles').update(row).eq('id', id).select().single())

export async function getStats(userId) {
  const [history, board] = await Promise.all([getPointHistory(userId), getLeaderboard()])
  const of = (type) => history.filter((h) => h.type === type)
  const sum = (list) => list.reduce((n, h) => n + h.points, 0)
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
  }
}
