import { supabase, unwrap } from '@/lib/supabase';
import type { DonationCampaign, DonorItem, PaymentMethodKey } from '@/types/adoptmeow';
import { resolveImageUrl } from './storageService';

export function formatRupiah(n?: number | null): string {
  return 'Rp ' + new Intl.NumberFormat('id-ID').format(n || 0);
}

interface DonasiRow {
  id_donasi: number;
  headline: string;
  deskripsi: string;
  target_donasi: number;
  terkumpul: number;
  foto_donasi: string;
  shelter?: { nama_shelter: string; lokasi: string | null; foto: string | null } | null;
}

function toCampaign(d: DonasiRow): DonationCampaign {
  const terkumpul = Number(d.terkumpul || 0);
  const target = Number(d.target_donasi || 1);
  return {
    id: d.id_donasi,
    title: d.headline,
    description: d.deskripsi,
    image: resolveImageUrl(d.foto_donasi),
    shelter: {
      name: d.shelter?.nama_shelter ?? 'Shelter',
      location: d.shelter?.lokasi ?? '-',
      avatar: resolveImageUrl(d.shelter?.foto),
    },
    progress: Math.min(100, (terkumpul / target) * 100),
    terkumpul,
    target,
    terkumpulFormatted: formatRupiah(terkumpul),
    targetFormatted: formatRupiah(target),
  };
}

const query = () => supabase.from('donasi').select('*, shelter(nama_shelter, lokasi, foto)');

export async function getCampaigns(): Promise<DonationCampaign[]> {
  const rows = await unwrap<DonasiRow[]>(query().order('id_donasi'));
  return (rows ?? []).map(toCampaign);
}

export async function getCampaign(id: number): Promise<DonationCampaign | null> {
  const row = await unwrap<DonasiRow | null>(query().eq('id_donasi', id).maybeSingle());
  return row ? toCampaign(row) : null;
}

export async function getDonors(id: number): Promise<DonorItem[]> {
  const rows = await unwrap<DonorItem[]>(supabase.rpc('get_donatur', { d: id }));
  return rows ?? [];
}

// Simulasi: tidak ada gateway pembayaran; status di database selalu 'simulasi'
export const METHOD_IDS: Record<PaymentMethodKey, number> = {
  'bank-transfer': 1,
  'e-wallet': 2,
  qris: 3,
};

export async function simulatePayment(params: {
  campaignId: number;
  method: PaymentMethodKey;
  name?: string;
  amount: number;
}) {
  return unwrap(
    supabase.from('pembayaran_donasi').insert({
      id_donasi: params.campaignId,
      id_metode: METHOD_IDS[params.method],
      nama_donatur: params.name?.trim() || null,
      nominal: params.amount,
    }),
  );
}
