import type { NamaBentuk } from "../lib/bentuk";

export type Bab = {
  id: string;
  /** Nama pendek untuk navigasi */
  nama: string;
  label?: string;
  utama: string;
  /** Kalimat yang muncul belakangan */
  susulan?: string;
  pendukung: string[];
  /** Daftar pendek: nama di kiri, keterangan di kanan */
  daftar?: { nama: string; isi: string; tautan?: string }[];
  bentuk: NamaBentuk;
  /** Terang lampu studio. 1 = biasa */
  cahaya?: number;
  /** Lama bab diam untuk dibaca. 1 satuan = 110% tinggi layar */
  tahan: number;
};


export const PORTOFOLIO = "https://www.daffaraihan.my.id";

export const bab: Bab[] = [
  {
    id: "matematika",
    nama: "Suka matematika",
    label: "SD sampai SMA",
    utama: "Dari kecil, saya suka matematika.",
    pendukung: ["Itu alasan saya memilih Informatika."],
    bentuk: "gelombang",
    tahan: 0.5,
  },
  {
    id: "bunga",
    nama: "Bunga",
    label: "Program pertama",
    utama: "Lalu saya membuat bunga dari kode.",
    pendukung: ["Python. Bunganya bermunculan di layar."],
    bentuk: "bunga",
    tahan: 0.6,
  },
  {
    id: "kasir",
    nama: "Kasir",
    label: "Masih Python",
    utama: "Setelah bunga, kasir.",
    pendukung: ["Tanpa tombol, tanpa gambar. Hanya teks di terminal."],
    bentuk: "struk",
    tahan: 0.6,
  },
  {
    id: "kusut",
    nama: "Kusut",
    utama: "Lalu saya bertemu frontend.",
    susulan: "Dan menyerah.",
    pendukung: [],
    bentuk: "kusut",
    cahaya: 0.45,
    tahan: 1.4,
  },
  {
    id: "diajak",
    nama: "Diajak",
    label: "KeepUp",
    utama: "Seorang dosen mengajak saya bekerja sama.",
    pendukung: ["Project pertama saya: sistem untuk riset kesehatan mental di UII."],
    bentuk: "diajak",
    cahaya: 0.75,
    tahan: 0.8,
  },
  {
    id: "luar-negeri",
    nama: "Ke luar negeri",
    label: "HalalMate, 2025",
    utama: "Project berikutnya membawa saya ke luar negeri.",
    pendukung: ["Aplikasi pengecek makanan halal.", "Silver Medal, INDES 2025, Malaysia."],
    bentuk: "terbang",
    tahan: 0.8,
  },
  {
    id: "kembali",
    nama: "Kembali",
    utama: "Yang dulu membuat saya menyerah, sekarang paling saya sukai.",
    pendukung: [
      "Kasir di terminal itu? Sekarang ada Mibebi, aplikasi kasir untuk kafe dan usaha kecil.",
    ],
    bentuk: "bingkai",
    tahan: 1,
  },
  {
    id: "project",
    nama: "Project",
    utama: "Sejak itu saya tidak berhenti membuat.",
    pendukung: [],
    daftar: [
      {
        nama: "IMUII",
        isi: "Platform automasi buatan saya, 45+ project aktif",
        tautan: `${PORTOFOLIO}/projects/imuii`,
      },
      {
        nama: "Mibebi",
        isi: "Aplikasi kasir untuk usaha kecil",
        tautan: `${PORTOFOLIO}/projects/mibebi`,
      },
      {
        nama: "HalalMate",
        isi: "Cek makanan halal dari foto kemasan",
        tautan: `${PORTOFOLIO}/projects/halalmate`,
      },
      {
        nama: "AHLAN",
        isi: "Chatbot pendaftaran pesantren",
        tautan: `${PORTOFOLIO}/projects/ahlan`,
      },
    ],
    bentuk: "project",
    tahan: 1.2,
  },
  {
    id: "pencapaian",
    nama: "Pencapaian",
    utama: "Medali itu bukan yang terakhir.",
    pendukung: [],
    daftar: [
      { nama: "Silver Medal", isi: "INDES 2025, Malaysia" },
      { nama: "Best Paper", isi: "Automata 2025, tentang deteksi halal" },
      { nama: "Cum Laude", isi: "S1 Informatika, IPK 3,97, Gold Pin" },
      { nama: "Beasiswa S2", isi: "Informatika UII, dibiayai penuh" },
    ],
    bentuk: "medali",
    cahaya: 1.15,
    tahan: 1.2,
  },
  {
    id: "kerja",
    nama: "Pekerjaan",
    utama: "Sekarang website jadi pekerjaan saya.",
    pendukung: [],
    daftar: [
      { nama: "QBIT", isi: "Full stack developer, magang, sejak Januari 2026" },
      { nama: "Emica", isi: "Full stack developer, sejak Juni 2025" },
      { nama: "UII", isi: "Kuliah S2 Informatika" },
    ],
    bentuk: "laptop",
    tahan: 1,
  },
  {
    id: "penutup",
    nama: "Penutup",
    utama: "Untangle it. Then ship it.",
    pendukung: ["Termasuk halaman ini."],
    bentuk: "gulungan",
    tahan: 0.5,
  },
];

export type Jadwal = { mulai: number; pindah: number; lamaPindah: number };

/** Kapan tiap bab mulai dan berpindah. Dipakai halaman (tinggi) dan animasi. */
export function susunJadwal(): { jadwal: Jadwal[]; total: number } {
  let waktu = 0;
  const jadwal = bab.map((b, i) => {
    const mulai = waktu;
    const pindah = mulai + b.tahan;
    // Menuju bingkai lebih lama karena benangnya kusut dulu sebelum terurai.
    const lamaPindah = i === bab.length - 1 ? 0 : bab[i + 1].bentuk === "bingkai" ? 1.3 : 0.75;
    waktu = pindah + lamaPindah;
    return { mulai, pindah, lamaPindah };
  });
  return { jadwal, total: waktu };
}
