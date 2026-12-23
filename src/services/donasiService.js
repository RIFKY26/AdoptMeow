import { supabase, unwrap } from '@/lib/supabase'
import { imageUrl } from './storageService'

export const formatRupiah = (n) => 'Rp ' + new Intl.NumberFormat('id-ID').format(n || 0)

function toCampaign(d) {
  return {
    id: d.id_donasi,
    title: d.headline,
    description: d.deskripsi,
    image: imageUrl(d.foto_donasi, '/image/donasi/Rectangle 23853.png'),
    shelter: {
      name: d.shelter?.nama_shelter ?? 'Shelter',
      location: d.shelter?.lokasi ?? '-',
      avatar: imageUrl(d.shelter?.foto, '/image/donasi/image.png'),
    },
    progress: Math.min(100, (d.terkumpul / d.target_donasi) * 100),
    terkumpulFormatted: formatRupiah(d.terkumpul),
    targetFormatted: formatRupiah(d.target_donasi),
  }
}

const query = () => supabase.from('donasi').select('*, shelter(nama_shelter, lokasi, foto)')

export const getCampaigns = async () => (await unwrap(query().order('id_donasi'))).map(toCampaign)
export async function getCampaign(id) {
  const row = await unwrap(query().eq('id_donasi', id).maybeSingle())
  return row && toCampaign(row)
}
export const getDonors = (id) => unwrap(supabase.rpc('get_donatur', { d: id }))

// Simulasi: tidak ada gateway pembayaran; status di database selalu 'simulasi'
export const METHOD_IDS = { 'bank-transfer': 1, 'e-wallet': 2, qris: 3 }
export const simulatePayment = ({ campaignId, method, name, amount }) =>
  unwrap(
    supabase.from('pembayaran_donasi').insert({
      id_donasi: campaignId,
      id_metode: METHOD_IDS[method],
      nama_donatur: name?.trim() || null,
      nominal: amount,
    }),
  )
