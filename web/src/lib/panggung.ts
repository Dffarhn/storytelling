// Studio gelap tempat tali dan semua bendanya berada.
import {
  BoxGeometry,
  CanvasTexture,
  CircleGeometry,
  CylinderGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Object3D,
  PCFShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  SpotLight,
  SRGBColorSpace,
  TextureLoader,
  TorusGeometry,
  VSMShadowMap,
  WebGLRenderer,
  DirectionalLight,
  ACESFilmicToneMapping,
  type Texture,
} from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import {
  buatJalur,
  campur,
  letakBentuk,
  MEJA,
  miringMeja,
  taliKedua,
  type Jalur,
  type NamaBentuk,
} from "./bentuk";
import { buatTali } from "./tali";

const JARAK = 14;
const BIRU = "#2b55ff";
type T3 = [number, number, number];

type Benda = {
  bentuk: NamaBentuk;
  buat: () => Promise<Object3D>;
  /** Letak dan putaran dihitung dari pusat gambar bab itu. */
  di: T3;
  putar?: T3;
  /** Dari mana masuk dan ke mana keluar. */
  masuk?: T3;
  keluar?: T3;
  /** Tidak ikut berputar saat scroll. */
  diam?: boolean;
};

export type Keadaan = {
  posisi: number;
  tarik: number;
  kedua: number;
  terbang: number;
  cahaya: number;
  dekat: number;
  /** Tiap bab: 0 belum masuk, 1 tampil, 2 sudah keluar. */
  bab: Record<string, number>;
  /** Tiap bab: 0 sampai 1 selama dibaca. */
  baca: Record<string, number>;
};

export async function buatPanggung(kanvas: HTMLCanvasElement, urutan: NamaBentuk[], ringan: boolean) {
  const jumlah = ringan ? 640 : 1100;
  const perender = new WebGLRenderer({ canvas: kanvas, antialias: true, powerPreference: "high-performance" });
  perender.debug.checkShaderErrors = import.meta.env.DEV;
  perender.toneMapping = ACESFilmicToneMapping;
  perender.shadowMap.enabled = true;
  perender.shadowMap.type = ringan ? PCFShadowMap : VSMShadowMap;

  const adegan = new Scene();
  const pmrem = new PMREMGenerator(perender);
  adegan.environment = pmrem.fromScene(new RoomEnvironment(), 0.04, 0.1, 100, { size: ringan ? 64 : 256 }).texture;
  adegan.environmentIntensity = 0.28;
  pmrem.dispose();

  const kamera = new PerspectiveCamera(28, 1, 0.5, 40);
  const sorot = new SpotLight("#ffe3bf", 520, 40, 0.5, 0.9, 2);
  sorot.castShadow = true;
  sorot.shadow.mapSize.setScalar(ringan ? 1024 : 2048);
  sorot.shadow.radius = ringan ? 4 : 9;
  sorot.shadow.blurSamples = 16;
  sorot.shadow.bias = -0.002;
  sorot.shadow.normalBias = 0.02;
  sorot.shadow.camera.near = 3;
  sorot.shadow.camera.far = 22;
  const tepi = new DirectionalLight("#7f9bff", 0.7);
  tepi.position.set(6, -1, 3);
  const dinding = new Mesh(
    new PlaneGeometry(60, 30),
    new MeshStandardMaterial({ color: "#24211d", roughness: 0.95 })
  );
  dinding.position.z = -1.1;
  dinding.receiveShadow = true;
  adegan.add(sorot, sorot.target, tepi, dinding);

  const tali = buatTali({ warna: BIRU, jumlah, ruas: ringan ? 1100 : 2600, detail: !ringan });
  const kedua = buatTali({ warna: "#e9dfcb", jumlah: 160, ruas: 360, detail: !ringan });
  kedua.mesh.visible = false;
  adegan.add(tali.mesh, kedua.mesh);

  // Bahan
  const bahan = {
    gelap: new MeshStandardMaterial({ color: "#1b1a1d", roughness: 0.42, metalness: 0.6 }),
    kertas: new MeshStandardMaterial({ color: "#f1ece1", roughness: 0.8 }),
    logam: new MeshStandardMaterial({ color: "#d5d7da", roughness: 0.24, metalness: 1 }),
    aluminium: new MeshStandardMaterial({ color: "#a9abb0", roughness: 0.38, metalness: 0.9 }),
    tombol: new MeshStandardMaterial({ color: "#222225", roughness: 0.7 }),
    putih: new MeshStandardMaterial({ color: "#ece7dc", roughness: 0.4 }),
    biru: new MeshStandardMaterial({ color: BIRU, roughness: 0.5 }),
    kayu: new MeshStandardMaterial({ color: "#a57a4c", roughness: 0.6 }),
  };
  type NamaBahan = keyof typeof bahan;

  const pemuatGambar = new TextureLoader();
  const pemuatModel = new GLTFLoader();
  const bayangi = (o: Object3D) => {
    o.traverse((m) => {
      m.castShadow = m.receiveShadow = true;
    });
    return o;
  };

  /** Memotong gambar supaya pas di bidangnya, dihitung dari atas. */
  const paskan = (t: Texture, rasio: number, atas: boolean) => {
    const g = t.image as { width: number; height: number };
    const asli = g.width / g.height;
    t.colorSpace = SRGBColorSpace;
    t.anisotropy = 8;
    if (asli > rasio) {
      t.repeat.set(rasio / asli, 1);
      t.offset.x = (1 - rasio / asli) / 2;
    } else {
      t.repeat.set(1, asli / rasio);
      t.offset.y = (1 - asli / rasio) * (atas ? 1 : 0.5);
    }
    return t;
  };

  const bidang = (t: Texture, w: number, h: number, bingkai: NamaBahan, lebarTepi: number) => {
    const g = new Group();
    const badan = new Mesh(new RoundedBoxGeometry(w + lebarTepi * 2, h + lebarTepi * 2, 0.09, 3, 0.035), bahan[bingkai]);
    badan.castShadow = badan.receiveShadow = true;
    const layar = new Mesh(
      new PlaneGeometry(w, h),
      new MeshBasicMaterial({ map: t, toneMapped: false, color: bingkai === "kertas" ? "#d2cdc6" : "#dedede" })
    );
    layar.position.z = 0.047;
    g.add(badan, layar);
    return g;
  };
  const layar =
    (berkas: string, w: number, h: number, bingkai: NamaBahan = "gelap", lebarTepi = 0.035) =>
    async () =>
      bidang(paskan(await pemuatGambar.loadAsync(`/layar/${berkas}.webp`), w / h, true), w, h, bingkai, lebarTepi);

  const tulis = (w: number, h: number, gambar: (c: CanvasRenderingContext2D) => void) => {
    const k = document.createElement("canvas");
    k.width = w;
    k.height = h;
    gambar(k.getContext("2d")!);
    const t = new CanvasTexture(k);
    t.anisotropy = 8;
    return t;
  };

  const terminal = async () => {
    await document.fonts.load('400 40px "DM Mono"');
    const t = tulis(1100, 660, (c) => {
      c.fillStyle = "#161817";
      c.fillRect(0, 0, 1100, 660);
      c.font = '400 40px "DM Mono", monospace';
      c.fillStyle = "#8f968c";
      c.fillText("$", 56, 96);
      c.fillStyle = "#dfe6da";
      c.fillText("python kasir.py", 100, 96);
      c.fillRect(56, 136, 22, 42);
    });
    t.colorSpace = SRGBColorSpace;
    return bidang(t, 4.3, 2.58, "aluminium", 0.05);
  };

  const model = (berkas: string, peta: Record<string, NamaBahan>, lain: NamaBahan) => async () => {
    const { scene } = await pemuatModel.loadAsync(`/model/${berkas}.glb`);
    scene.traverse((o) => {
      if (!(o instanceof Mesh)) return;
      const nama = [o.name, o.parent?.name].find((n) => n && peta[n]);
      o.material = bahan[nama ? peta[nama] : lain];
    });
    return bayangi(scene);
  };

  const medali = async () => {
    await document.fonts.load('600 150px "Bricolage Grotesque"');
    const u = ringan ? 512 : 1024;
    const cetak = (dasar: string, tulisan: string) => (c: CanvasRenderingContext2D) => {
      c.scale(u / 1024, u / 1024);
      c.fillStyle = dasar;
      c.fillRect(0, 0, 1024, 1024);
      c.fillStyle = c.strokeStyle = tulisan;
      c.textAlign = "center";
      c.font = '600 156px "Bricolage Grotesque"';
      c.fillText("INDES", 512, 450);
      c.font = '600 132px "Bricolage Grotesque"';
      c.fillText("2025", 512, 592);
      c.font = '600 92px "Bricolage Grotesque"';
      c.fillText("Silver Medal", 512, 736);
      c.lineWidth = 9;
      c.beginPath();
      c.arc(512, 512, 430, 0, 7);
      c.stroke();
    };
    // Tulisannya timbul dan sedikit lebih gelap, supaya terbaca.
    const relief = tulis(u, u, cetak("#808080", "#ffffff"));
    const warna = tulis(u, u, cetak("#ffffff", "#4a4b50"));
    warna.colorSpace = SRGBColorSpace;
    const g = new Group();
    const keping = new Mesh(new CylinderGeometry(1.55, 1.55, 0.16, 96), bahan.logam);
    keping.rotation.x = Math.PI / 2;
    const muka = new Mesh(
      new CircleGeometry(1.45, 96),
      new MeshStandardMaterial({ color: "#c9ccd0", metalness: 1, roughness: 0.36, map: warna, bumpMap: relief, bumpScale: ringan ? 2 : 4 })
    );
    muka.position.z = 0.082;
    const bibir = new Mesh(new TorusGeometry(1.53, 0.105, 20, 120), bahan.logam);
    const kait = new Mesh(new TorusGeometry(0.2, 0.045, 16, 48), bahan.logam);
    kait.position.y = 1.83;
    kait.rotation.y = 0.5;
    g.add(keping, muka, bibir, kait);
    return bayangi(g);
  };

  // Layarnya menampilkan potongan kode halaman ini sendiri.
  const kode = [
    ["export const ", "bab", " = ["],
    ["  {"],
    ["    id: ", '"kerja"', ","],
    ["    utama: ", '"Sekarang website', ""],
    ["      ", 'jadi pekerjaan saya."', ","],
    ["    bentuk: ", '"laptop"', ","],
    ["  },"],
    ["];"],
  ];
  const laptop = async () => {
    await document.fonts.load('400 40px "DM Mono"');
    const isiLayar = tulis(1200, 780, (c) => {
      c.fillStyle = "#101216";
      c.fillRect(0, 0, 1200, 780);
      c.font = '400 44px "DM Mono", monospace';
      kode.forEach((baris, i) => {
        const y = 110 + i * 82;
        c.fillStyle = "#565c68";
        c.fillText(String(i + 1), 48, y);
        let x = 120;
        baris.forEach((s, j) => {
          c.fillStyle = j === 1 ? "#86a1ff" : "#d9dce3";
          c.fillText(s, x, y);
          x += c.measureText(s).width;
        });
      });
    });
    isiLayar.colorSpace = SRGBColorSpace;
    const g = new Group();
    const badan = new Group();
    const alas = new Mesh(new RoundedBoxGeometry(3.3, 0.12, 2.2, 3, 0.05), bahan.aluminium);
    alas.position.set(0, 0.07, 0.5);
    const papan = new Mesh(new BoxGeometry(2.8, 0.02, 0.95), bahan.tombol);
    papan.position.set(0, 0.13, 0.25);
    const usap = new Mesh(new BoxGeometry(1.05, 0.012, 0.62), bahan.logam);
    usap.position.set(0, 0.13, 1.16);
    const tutup = new Group();
    const layarLaptop = bidang(isiLayar, 3.12, 2.03, "gelap", 0.09);
    layarLaptop.position.y = 1.1;
    tutup.add(layarLaptop);
    tutup.position.set(0, 0.12, -0.6);
    tutup.rotation.x = -0.2;
    badan.add(alas, papan, usap, tutup);
    badan.rotation.y = -0.3;
    badan.position.z = 0.75;
    const meja = new Mesh(
      new BoxGeometry(60, 0.2, 18),
      new MeshStandardMaterial({ color: "#352c24", roughness: 0.62 })
    );
    meja.position.set(0, -0.1, 8);
    g.add(badan, meja);
    return bayangi(g);
  };

  const kuntum = async () => {
    const g = new Group();
    const asli = await model("bunga", { putik: "biru" }, "putih")();
    for (const [x, y, s, r] of [
      [-2.35, 1.75, 0.5, 0.3],
      [2.3, 1.95, 0.38, 0.9],
      [2.55, -0.55, 0.46, 0.1],
      [-2.45, -1.15, 0.36, 0.6],
      [-0.95, -2.2, 0.42, 0.4],
    ]) {
      const b = asli.clone();
      b.position.set(x, y, -0.45);
      b.scale.setScalar(s);
      b.rotation.set(-0.15, 0.25, r);
      g.add(b);
    }
    return g;
  };

  const benda: Benda[] = [
    { bentuk: "gelombang", buat: layar("foto", 3.1, 3.87, "kertas", 0.13), di: [0.35, 0.1, -0.45], putar: [0, -0.1, 0.035], masuk: [0, -8, 0], keluar: [0, 8, 0] },
    { bentuk: "bunga", buat: kuntum, di: [0, 0, 0], masuk: [0, 0, -3], keluar: [0, 0, -3] },
    { bentuk: "struk", buat: terminal, di: [-0.35, 0.65, -0.45], putar: [0, 0.1, 0] },
    { bentuk: "diajak", buat: layar("keepup", 3, 1.9), di: [1.0, 1.05, -0.4], putar: [0, -0.18, 0.02] },
    { bentuk: "terbang", buat: layar("halalmate", 3.1, 1.74), di: [0.25, -1.45, -0.4], putar: [0, -0.14, -0.015] },
    { bentuk: "bingkai", buat: layar("mibebi", 4.8, 3.05), di: [0, 0, -0.12] },
    { bentuk: "project", buat: layar("imuii", 4.5, 2.4, "aluminium", 0.045), di: [-0.25, 1, -0.2], putar: [0, -0.2, 0.015] },
    { bentuk: "project", buat: layar("mibebi", 2.5, 1.45), di: [-1.85, -1.4, 0.35], putar: [0, 0.16, -0.02] },
    { bentuk: "project", buat: layar("ahlan", 2.3, 1.6), di: [1.55, -1.3, 0.55], putar: [0, -0.24, 0.02] },
    { bentuk: "project", buat: layar("halalmate", 1.9, 1.07), di: [0.05, -2.02, 1], putar: [0, -0.04, -0.015] },
    { bentuk: "medali", buat: medali, di: [0.02, -0.85, 0.05], putar: [0.05, -0.3, 0.03], masuk: [0, 9, 0], keluar: [0, 9, 0] },
    { bentuk: "laptop", buat: laptop, di: [0, MEJA, 0], masuk: [0, -7, 0], keluar: [0, -7, 0], diam: true },
    { bentuk: "gulungan", buat: async () => {
      const g = await model("gulungan", { atas: "kayu", bawah: "kayu", inti: "kayu" }, "biru")();
      g.scale.setScalar(1.15);
      return g;
    }, di: [0.1, 0.1, 0], putar: [0.3, 0, -0.08] },
  ];
  const pesawat = new Group();
  pesawat.visible = false;
  adegan.add(pesawat);

  const terpasang: { data: Benda; o: Object3D }[] = [];
  const muat = async (b: Benda) => {
    const isi = await b.buat();
    const o = new Group();
    o.add(isi);
    // Bahannya disiapkan di latar belakang supaya scroll tidak tersendat.
    await perender.compileAsync(o, kamera, adegan);
    o.visible = false;
    adegan.add(o);
    terpasang.push({ data: b, o });
  };

  let aspek = 1;
  let jalur: Jalur[] = [];
  let terakhir = "";
  const titik = new Float32Array(jumlah * 3);

  const ukur = (w: number, h: number) => {
    aspek = w / h;
    kamera.aspect = aspek;
    kamera.updateProjectionMatrix();
    perender.setPixelRatio(Math.min(devicePixelRatio, ringan ? 1.5 : 2));
    perender.setSize(w, h, false);
    jalur = urutan.map((n) => buatJalur(n, aspek, jumlah));
    kedua.isi(taliKedua(aspek, 160).titik);
    const tebal = 0.07 * Math.max(0.62, letakBentuk("kusut", aspek).s);
    tali.uniforms.uR.value = tebal;
    kedua.uniforms.uR.value = tebal;
    terakhir = "";
  };

  const gambar = (k: Keadaan) => {
    // Hanya menggambar kalau ada yang berubah.
    const sidik = [
      k.posisi,
      k.tarik,
      k.kedua,
      k.terbang,
      k.cahaya,
      k.dekat,
      ...urutan.map((n) => `${k.bab[n]}:${k.baca[n]}`),
    ].join();
    if (sidik === terakhir) return;
    terakhir = sidik;

    const i = Math.min(Math.floor(k.posisi), jalur.length - 2);
    const p = k.posisi - i;
    campur(jalur[i], jalur[i + 1], p, titik);
    tali.isi(titik);
    tali.uniforms.uTarik.value = Math.max(0.002, k.tarik);
    kedua.mesh.visible = k.kedua > 0.001;
    kedua.uniforms.uTarik.value = Math.max(0.002, k.kedua);

    // Lampu dan kamera mengikuti bab.
    const a = letakBentuk(urutan[i], aspek);
    const b = letakBentuk(urutan[i + 1], aspek);
    const cx = a.x + (b.x - a.x) * p;
    const cy = a.y + (b.y - a.y) * p;
    sorot.target.position.set(cx, cy, 0);
    sorot.position.set(cx - 3.6, cy + 7, 9);
    sorot.intensity = 520 * k.cahaya;
    tepi.intensity = 0.7 * k.cahaya;
    kamera.position.set(k.dekat * (a.lebar ? 0.25 : 0), 0, JARAK - k.dekat * 0.5);

    for (const { data, o } of terpasang) {
      const m = k.bab[data.bentuk] ?? 0;
      const baca = k.baca[data.bentuk] ?? 0;
      o.visible = m > 0.001 && m < 1.999;
      if (!o.visible) continue;
      const l = letakBentuk(data.bentuk, aspek);
      const [dx, dy, dz] = m < 1 ? (data.masuk ?? [9, 0, 0]) : (data.keluar ?? [0, 8, 0]);
      const jauh = Math.abs(1 - m);
      const [px, py, pz] = data.di;
      const [rx, ry, rz] = data.putar ?? [0, 0, 0];
      o.position.set(l.x + px * l.s + dx * jauh, l.y + py * l.s + dy * jauh, pz * l.s + dz * jauh);
      o.scale.setScalar(l.s);
      o.rotation.set(data.bentuk === "laptop" ? miringMeja(l) : rx, ry + (data.diam ? 0 : (baca - 0.5) * 0.16), rz);
    }

    const mt = k.bab.terbang ?? 0;
    pesawat.visible = mt > 0.5 && mt < 1.5 && pesawat.children.length > 0;
    if (pesawat.visible) {
      // Pesawat mengikuti tali dan menghadap ke arah terbangnya.
      const n = 6 + k.terbang * (jumlah - 13);
      const di = (x: number, s: number) => {
        const f = Math.floor(x);
        return titik[f * 3 + s] + (titik[f * 3 + 3 + s] - titik[f * 3 + s]) * (x - f);
      };
      const sudut = Math.atan2(di(n + 5, 1) - di(n - 5, 1), di(n + 5, 0) - di(n - 5, 0));
      pesawat.position.set(di(n, 0) - Math.sin(sudut) * 0.2, di(n, 1) + Math.cos(sudut) * 0.2, di(n, 2) + 0.12);
      pesawat.rotation.z = sudut;
      pesawat.scale.setScalar((a.lebar ? 0.78 : 1.05) * letakBentuk("terbang", aspek).s);
    }
    perender.render(adegan, kamera);
  };

  // Yang pertama terlihat dimuat dulu, sisanya menyusul sesuai urutan cerita.
  await perender.compileAsync(adegan, kamera);
  await muat(benda[0]);
  const muatSisa = async (sudah: () => void) => {
    for (const b of benda.slice(1)) {
      await muat(b);
      if (b.bentuk === "terbang") {
        const isi = await model("pesawat", { sayap: "putih", ekor: "biru", sirip: "biru", jendela: "gelap" }, "putih")();
        isi.rotation.set(0.6, -0.15, 0);
        pesawat.add(isi);
      }
      terakhir = "";
      sudah();
      await new Promise((r) => setTimeout(r, 20));
    }
  };

  return { gambar, ukur, muatSisa, hapus: () => perender.dispose() };
}
