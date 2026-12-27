// Bentuk tali di tiap bab, dalam satuan ruang 3D. Tinggi layar selalu TINGGI satuan.
// Semua bentuk punya jumlah titik yang sama, jadi bisa berubah dari satu ke yang lain.
import { CatmullRomCurve3, Vector3 } from "three";

export type NamaBentuk =
  | "gelombang"
  | "bunga"
  | "struk"
  | "kusut"
  | "diajak"
  | "terbang"
  | "kusutKecil"
  | "bingkai"
  | "project"
  | "medali"
  | "laptop"
  | "gulungan";

export const TINGGI = 6.98;
const TAU = Math.PI * 2;
type T3 = [x: number, y: number, z: number];

/** Titik pusat gambar (x, y) dan skalanya (s). Layar lebar: kanan. HP: atas. */
export type Letak = { lebar: boolean; vw: number; x: number; y: number; s: number };

export function letak(aspek: number, ringkas = false): Letak {
  const vw = TINGGI * aspek;
  if (aspek >= 1.2) {
    return { lebar: true, vw, x: vw * 0.24, y: 0, s: Math.min(1.08, vw / 12.4) };
  }
  // Bab dengan daftar butuh ruang teks lebih banyak, jadi gambarnya lebih kecil.
  const s = Math.min(vw / 6, ringkas ? 0.44 : 0.56);
  return { lebar: false, vw, x: 0, y: ringkas ? 1.75 : 1.2, s };
}

/** Tinggi meja laptop. Di HP mejanya dimiringkan supaya terlihat dari atas. */
export const MEJA = -1.3;
export const miringMeja = (l: Letak) => (l.lebar ? 0.06 : 0.42);

/** Bab yang memakai daftar. */
const RINGKAS: NamaBentuk[] = ["project", "medali", "laptop", "bingkai"];
export const letakBentuk = (nama: NamaBentuk, aspek: number) =>
  letak(aspek, RINGKAS.includes(nama));

const kurva = (n: number, f: (t: number) => T3): T3[] =>
  Array.from({ length: n + 1 }, (_, i) => f(i / n));

function gumpalan(cx: number, cy: number, r: number, dalam: number, putaran: number): T3[] {
  return kurva(Math.round(putaran * 170), (t) => {
    // Angkanya sengaja tidak bulat, supaya talinya tidak mengulang jalur yang sama.
    const u = TAU * putaran * t;
    return [
      cx + r * (0.6 * Math.sin(u * 3 + 0.3) + 0.4 * Math.sin(u * 7.3 + 1.2)),
      cy + r * (0.6 * Math.cos(u * 4.1 + 0.8) + 0.4 * Math.sin(u * 8.7 + 2)),
      0.25 + dalam * Math.sin(u * 6),
    ];
  });
}

/** Titik lokal di sekitar pusat gambar menjadi titik ruang. */
const tempel = ({ x, y, s }: Letak, titik: T3[]): T3[] =>
  titik.map(([a, b, c]) => [x + a * s, y + b * s, c * s]);

const bentuk: Record<NamaBentuk, (l: Letak) => T3[]> = {
  // Gelombang yang lewat di depan foto, di bawah dagu.
  gelombang(l) {
    const kiri = -l.vw / 2 - 0.8;
    const kanan = -kiri;
    if (!l.lebar) {
      const dasar = l.y - 1.4 * l.s;
      return kurva(60, (t) => [
        kiri + (kanan - kiri) * t,
        dasar + 0.2 * Math.sin(TAU * 1.6 * t + 0.6) + 0.5 * (1 - t) * (1 - t),
        0.14,
      ]);
    }
    const k = l.vw / 12.4;
    return [
      [kiri, 0.9, 0.1],
      [-5.6 * k, 2.1, 0.2],
      [-4.2 * k, 2.35, 0.25],
      [-2.6 * k, 1.5, 0.2],
      [-1 * k, 0, 0.1],
      [l.x - 2.5 * l.s, -0.75, 0.1],
      [l.x - 1 * l.s, -0.85, 0.2],
      [l.x + 0.4 * l.s, -1.25, 0.22],
      [l.x + 1.8 * l.s, -0.95, 0.2],
      [l.x + 3 * l.s, 0.1, 0.1],
      [Math.max(kanan, l.x + 4 * l.s), 0.9, 0],
    ];
  },

  // Kurva mawar r = cos(5 * sudut): lima kelopak dari satu tali.
  bunga(l) {
    const kanan = (l.vw / 2 + 0.8 - l.x) / l.s;
    return tempel(l, [
      [kanan, -2.1, -0.3],
      [kanan * 0.55, -2.75, -0.2],
      [0.45, -2.5, 0],
      [0.1, -1.2, 0],
      ...kurva(220, (t): T3 => {
        const a = Math.PI / 10 + Math.PI * t;
        const j = Math.cos(5 * a);
        return [2.15 * j * Math.sin(a), 0.45 + 2.15 * j * Math.cos(a), 0.12 + 0.75 * j * j];
      }),
    ]);
  },

  // Struk di depan layar terminal.
  struk(l) {
    const x0 = 1.15;
    const y0 = -0.5;
    const sx = 1.3;
    const sy = 1.95;
    const titik: T3[] = [
      [-0.4, (TINGGI / 2 + 0.6 - l.y) / l.s, -0.1],
      [x0 - sx, y0 + sy + 0.5, 0.2],
      [x0 - sx + 0.25, y0 + sy, 0.35],
      [x0 + sx - 0.12, y0 + sy, 0.35],
      [x0 + sx, y0 + sy - 0.12, 0.35],
      [x0 + sx, y0 - sy + 0.3, 0.35],
    ];
    const gigi = 6;
    for (let i = 0; i < gigi; i++) {
      const x = x0 + sx - (2 * sx * (i + 0.5)) / gigi;
      titik.push([x, y0 - sy, 0.35], [x - sx / gigi, y0 - sy + 0.26, 0.35]);
    }
    titik.push([x0 - sx, y0 - sy + 0.5, 0.35], [x0 - sx, y0 + 0.9, 0.35]);
    const kiri = x0 - sx + 0.36;
    [0.62, 0.2, 0.5].forEach((k, i) => {
      const y = y0 + 1.2 - i * 0.84;
      const u = x0 + sx * k;
      titik.push([kiri, y, 0.35], [u, y, 0.35], [u + 0.17, y - 0.21, 0.35], [u, y - 0.42, 0.35]);
      titik.push([kiri, y - 0.42, 0.35], [kiri - 0.13, y - 0.63, 0.35]);
    });
    return tempel(l, titik);
  },

  kusut(l) {
    const kiri = -l.vw / 2 - 0.8;
    return [
      [kiri, l.y + 1.9 * l.s, -0.4],
      [(kiri + l.x) * 0.5 - 0.4, l.y + 2 * l.s, -0.3],
      ...tempel(l, [[-3.1, 1.3, 0], ...gumpalan(0, 0, 2.7, 1.05, 1.9)]),
      [l.x + 3.2 * l.s, l.y - 1.9 * l.s, 0.1],
      [l.x + 5 * l.s, l.y - 2.3 * l.s, 0],
    ];
  },

  diajak(l) {
    const inti = gumpalan(-1.35, -0.45, 1.35, 0.6, 0.85);
    return tempel(l, [
      ...inti,
      [-0.2, -1.75, 0.35],
      [0.9, -2.15, 0.35],
      [2.2, -1.6, 0.3],
      [(l.vw / 2 + 0.8 - l.x) / l.s, 0.2, 0],
    ]);
  },

  // Jalur terbang dengan satu putaran.
  terbang(l) {
    const kiri = -l.vw / 2 - 0.8;
    const lebar = l.vw + 1.6;
    const pusat = (l.x - kiri) / lebar;
    const r = 0.85 * l.s;
    return kurva(200, (t) => {
      const u = Math.min(1, Math.max(0, (t - pusat + 0.12) / 0.24));
      const s = u * u * (3 - 2 * u);
      return [
        kiri + lebar * t + r * 1.35 * Math.sin(TAU * s),
        l.y + l.s * (-0.1 + 1.0 * Math.sin(Math.PI * Math.min(1, t * 1.05))) + r * (1 - Math.cos(TAU * s)),
        0.2 + 0.35 * Math.sin(Math.PI * s),
      ];
    });
  },

  kusutKecil: (l) => tempel(l, gumpalan(0, 0, 1.9, 0.9, 1.5)),

  // Bingkai sebuah website.
  bingkai(l) {
    const kiri = (-l.vw / 2 - 0.8 - l.x) / l.s;
    const sx = 2.62;
    const sy = 1.72;
    const b = 0.22;
    const z = 0.12;
    return tempel(l, [
      [kiri, 2.9, -0.4],
      [-sx - 0.7, 2.5, -0.1],
      [-sx, sy - 0.2, z],
      [-sx, 0, z],
      [-sx, -sy + b, z],
      [-sx + b, -sy, z],
      [0, -sy, z],
      [sx - b, -sy, z],
      [sx, -sy + b, z],
      [sx, 0, z],
      [sx, sy - b, z],
      [sx - b, sy, z],
      [0, sy, z],
      [-sx + b, sy, z + 0.1],
      [-sx - 0.35, sy - 0.05, z + 0.12],
    ]);
  },

  // Melingkari layar terbesar.
  project(l) {
    const kiri = (-l.vw / 2 - 0.8 - l.x) / l.s;
    const kanan = (l.vw / 2 + 0.8 - l.x) / l.s;
    return tempel(l, [
      [kiri, 2.9, -0.5],
      [Math.max(kiri * 0.7, -6), 2.8, -0.5],
      [-3.2, 2.45, -0.5],
      [-2.72, 1.2, 0.3],
      [-2.9, 0.1, 0.5],
      [-1.4, -0.45, 0.6],
      [0.4, -0.38, 0.35],
      [2.1, -0.1, 0.4],
      [2.5, 1.3, 0.1],
      [1.9, 2.65, -0.5],
      [Math.max(kanan, 3.4), 3.1, -0.5],
    ]);
  },

  // Tali medali.
  medali(l) {
    const atas = (TINGGI / 2 + 0.7 - l.y) / l.s;
    return tempel(l, [
      [-0.7, atas, 0.05],
      [-0.48, 1.1 + (atas - 1.1) * 0.55, 0.1],
      [-0.2, 1.42, 0.15],
      [-0.05, 1.02, 0.2],
      [0.07, 1.0, -0.05],
      [0.24, 1.42, -0.1],
      [0.5, 1.1 + (atas - 1.1) * 0.55, -0.1],
      [0.72, atas, -0.1],
    ]);
  },

  // Kabel laptop.
  laptop(l) {
    const kanan = (l.vw / 2 + 0.8 - l.x) / l.s;
    const c = Math.cos(miringMeja(l));
    const d = Math.sin(miringMeja(l));
    const titik: T3[] = [
      [1.45, -1.18, 0.5],
      [1.75, -1.18, 0.55],
      [2.1, -1.22, 1.1],
      [2.45, -1.22, 1.9],
      [2.75, -1.22, 1.5],
      [Math.max(kanan * 0.8, 3.1), -1.22, 0.9],
      [Math.max(kanan, 3.8), -1.22, 1.3],
    ];
    // Ikut miring bersama mejanya.
    return tempel(
      l,
      titik.map(([x, y, z]) => [x, MEJA + (y - MEJA) * c - z * d, (y - MEJA) * d + z * c])
    );
  },

  // Kembali ke gulungannya.
  gulungan(l) {
    const kiri = (-l.vw / 2 - 0.8 - l.x) / l.s;
    return tempel(l, [
      [kiri, 1.5, 0],
      [kiri * 0.6, 1.1, 0.2],
      [kiri * 0.3, 0.55, 0.4],
      [-0.6, 0.3, 0.66],
      [0.15, 0.24, 0.68],
      [0.62, 0.2, 0.3],
      [0.6, 0.16, -0.3],
    ]);
  },
};

/** Tali kedua di bab "Diajak": datang dari kanan, lalu mengait gumpalan. */
export function taliKedua(aspek: number, jumlah: number) {
  const l = letak(aspek);
  const kanan = (l.vw / 2 + 0.8 - l.x) / l.s;
  return titikRata(
    tempel(l, [
      [kanan, -0.35, 0.1],
      [2.2, -2.0, 0.45],
      [0.9, -2.5, 0.5],
      [-0.35, -2.0, 0.6],
      [-1.0, -1.0, 1.0],
      [-0.9, 0.1, 0.9],
      [-1.5, 0.35, 0.5],
      [-1.85, -0.3, -0.1],
      [-1.3, -0.85, -0.35],
    ]),
    jumlah
  );
}

export type Jalur = { titik: Float32Array; panjang: number };

/** Membagi tali jadi sejumlah titik dengan jarak yang sama. */
function titikRata(kontrol: T3[], jumlah: number): Jalur {
  const c = new CatmullRomCurve3(
    kontrol.map((p) => new Vector3(...p)),
    false,
    "centripetal"
  );
  const rapat = c.getPoints(Math.max(1200, kontrol.length * 8));
  const jarak = [0];
  for (let i = 1; i < rapat.length; i++) jarak.push(jarak[i - 1] + rapat[i].distanceTo(rapat[i - 1]));
  const panjang = jarak[jarak.length - 1];
  const titik = new Float32Array(jumlah * 3);
  const v = new Vector3();
  let j = 1;
  for (let i = 0; i < jumlah; i++) {
    const target = (panjang * i) / (jumlah - 1);
    while (j < rapat.length - 1 && jarak[j] < target) j++;
    v.lerpVectors(rapat[j - 1], rapat[j], (target - jarak[j - 1]) / (jarak[j] - jarak[j - 1] || 1));
    v.toArray(titik, i * 3);
  }
  return { titik, panjang };
}

export const buatJalur = (nama: NamaBentuk, aspek: number, jumlah: number) =>
  titikRata(bentuk[nama](letakBentuk(nama, aspek)), jumlah);

/** Mencampur dua bentuk. Awal tali bergerak dulu, ujungnya menyusul. */
export function campur(a: Jalur, b: Jalur, p: number, hasil: Float32Array) {
  const TUNDA = 0.6;
  const n = hasil.length / 3;
  for (let i = 0; i < n; i++) {
    const s = Math.min(1, Math.max(0, p * (1 + TUNDA) - (TUNDA * i) / (n - 1)));
    const e = s < 0.5 ? 4 * s * s * s : 1 - Math.pow(-2 * s + 2, 3) / 2;
    for (let k = i * 3; k < i * 3 + 3; k++) hasil[k] = a.titik[k] + (b.titik[k] - a.titik[k]) * e;
  }
}
