export interface RefOption {
  id: number;
  label: string;
}

export interface CatOptions {
  breeds: RefOption[];
  genders: RefOption[];
  conditions: RefOption[];
  traits?: RefOption[];
}

export interface Profile {
  id: string;
  role: 'adopter' | 'shelter';
  username: string | null;
  nama: string | null;
  bio: string | null;
  phone: string | null;
  alamat: string | null;
  foto: string | null;
  created_at: string;
}

export interface ShelterInfo {
  name: string;
  location: string;
  avatar: string | null;
}

export interface AdoptCat {
  id: number;
  name: string;
  description: string;
  image: string | null;
  adopted: boolean;
  statusVerifikasi: string;
  age: string;
  ageNum: number;
  gender: string;
  breed: string;
  health: string;
  shelter: ShelterInfo;
}

export interface AdoptionApplicationForm {
  pernahRawat: 'pernah' | 'belum';
  cukupUang: 'cukup' | 'tidak';
  adaWaktu: 'ada' | 'tidak';
  alasan: string;
}

export interface DonationCampaign {
  id: number;
  title: string;
  description: string;
  image: string | null;
  shelter: ShelterInfo;
  progress: number;
  terkumpul: number;
  target: number;
  terkumpulFormatted: string;
  targetFormatted: string;
}

export interface DonorItem {
  id: number;
  nama: string;
  nominal: number;
  waktu: string;
}

export type PaymentMethodKey = 'bank-transfer' | 'e-wallet' | 'qris';

export interface ReportItem {
  id: number;
  headline: string;
  lokasi: string;
  image: string | null;
  gender: string;
  ras: string;
  kondisi: string;
  genderId: number;
  rasId: number;
  kondisiId: number;
  usia: number | null;
  deskripsi: string;
  status: string;
  shelter: string;
  date: string;
  isOwner: boolean;
}

export interface CatReminder {
  id: number;
  title: string;
  time: string;
  frequency: 'harian' | 'mingguan';
  checked: boolean;
}

export interface CatActivity {
  id: number;
  title: string;
  details: string;
  date: string;
  day: string;
  month: string;
  time: string;
  timeInput: string;
  alarm: boolean;
}

export interface MyCat {
  id: number;
  name: string;
  tag: string;
  gender: string;
  breed: string;
  age: string;
  image: string | null;
  reminders: CatReminder[];
  activities: CatActivity[];
}

export interface CareGuide {
  id: number;
  judul: string;
  isi: string;
}

export interface LeaderboardEntry {
  id: string;
  rank: number;
  nama: string;
  avatar: string | null;
  totalPoin: number;
  poinAdopsi: number;
  poinDonasi: number;
  poinLapor: number;
}

export interface PointHistoryItem {
  id: number;
  type: 'donasi' | 'adopsi' | 'lapor';
  title: string;
  description: string;
  points: number;
  date: string;
}

export interface UserStats {
  history: PointHistoryItem[];
  totalPoin: number;
  peringkat: number | string;
  poinAdopsi: number;
  poinDonasi: number;
  poinLapor: number;
  totalAdopsi: number;
  totalDonasi: number;
  totalLapor: number;
}
