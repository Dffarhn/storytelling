# Panduan Membuat

## Website yang sudah jadi

Versi lengkapnya ada di folder `web`. Tahap 1 sampai 9 di bawah adalah latihan membuat versi kecilnya dari nol, jadi kodenya tidak sama persis.

| Mau mengubah | Buka |
|---|---|
| Teks, terang lampu, urutan bab | `web/src/data/bab.ts` |
| Bentuk tali tiap bab | `web/src/lib/bentuk.ts` |
| Benda, lampu, dan letaknya | `web/src/lib/panggung.ts` |
| Rupa tali (tebal, pilinan) | `web/src/lib/tali.ts` |
| Warna teks dan tata letak | `web/src/styles/global.css` |
| Foto dan tangkapan layar | `web/public/layar` |
| Gerakan saat scroll | `web/src/scripts/cerita.ts` |
| Bunga, pesawat, gulungan | `web/model/*.sculta`, lalu `npm run model` |

Setelah mengubah gambar, jalankan `npm run gambar-diam` supaya versi tanpa animasi ikut baru. Perintah lain ada di `web/README.md`.

Video untuk Instagram dan TikTok dibuat dari website ini juga. Jalankan `npm run build` dan `npx astro preview --port 4331` di folder `web`, lalu `node video/rekam.mjs` dari folder utama. Suaranya dibuat lebih dulu dengan `python suara.py` lalu `python musik.py` di folder `video`. Keduanya perlu `ffmpeg` dan paket Python `edge-tts`, `numpy`, `scipy`, `soundfile`.

Baca `PRD.md` dulu. Kerjakan berurutan, dan lanjut hanya kalau bagian "Selesai bila" sudah terpenuhi.

## Cara kerjanya

Halamannya dibuat sangat tinggi, tapi yang terlihat hanya satu "panggung" yang menempel di layar. Saat di-scroll, panggungnya diam dan isinya yang berganti.

```
#cerita   tinggi = jumlah adegan x 150% layar  -> memberi ruang untuk scroll
  #panggung   menempel di layar (sticky)       -> yang dilihat pengunjung
    #benang     satu garis SVG yang berubah bentuk
    .adegan     teks, muncul bergantian
```

GSAP menyusun semua perubahan jadi satu timeline. ScrollTrigger menghubungkan timeline itu ke scroll: scroll 40% berarti timeline ada di 40%. Karena itu scroll ke atas otomatis memundurkan cerita.

## Tahap 1: Amati

Buka 3 website scrollytelling yang kamu suka. Untuk masing-masing, catat:

- Kapan gambarnya bergerak, dan kapan diam supaya teksnya terbaca?
- Berapa jauh scroll untuk satu adegan?
- Bagian mana yang membuat kamu bosan atau bingung?

Yang ditiru adalah ritme dan tekniknya. Kode, video, gambar, dan teksnya harus buatan sendiri.

**Selesai bila:** ada catatan pendek untuk 3 website.

## Tahap 2: Pastikan naskahnya

Drafnya sudah ada di `NASKAH.md`. Ganti kalimat yang tidak terdengar seperti kamu, lalu bacakan ke satu teman dan tanya: "Ini cerita tentang apa?"

**Selesai bila:** teman itu menangkap bahwa hal yang dulu membuatmu menyerah sekarang paling kamu sukai.

## Tahap 3: Buat proyek

```powershell
cd C:\main\work\porto\storytellingdaffa
```

```powershell
npm create astro@latest web -- --template minimal --install --no-git
```

```powershell
cd web
```

```powershell
npm install gsap lenis
```

```powershell
npm run dev
```

**Selesai bila:** halaman kosong Astro terbuka di alamat yang ditampilkan terminal.

## Tahap 4: Halaman biasa tanpa animasi

Isi disimpan di satu file supaya gampang diubah.

`src/data/adegan.ts`

```ts
export type Adegan = {
  id: string;
  judul: string;
  isi: string[];
  /** Atribut "d" dari path SVG, viewBox 0 0 1000 600 */
  benang: string;
};

// Tiga bab dulu. Tambah sampai delapan (lihat NASKAH.md) setelah animasinya jalan.
export const adegan: Adegan[] = [
  {
    id: "matematika",
    judul: "Dari kecil, saya suka matematika.",
    isi: ["Itu alasan saya memilih Informatika."],
    benang: "M100 300 C250 150 350 450 500 300 S750 150 900 300",
  },
  {
    id: "kusut",
    judul: "Lalu saya bertemu frontend. Dan menyerah.",
    isi: [],
    benang:
      "M100 300 C300 50 200 550 400 300 S600 50 500 300 S300 500 600 350 S800 100 900 300",
  },
  {
    id: "penutup",
    judul: "Untangle it. Then ship it.",
    isi: ["Termasuk halaman ini."],
    benang: "M100 300 C350 300 650 300 900 300",
  },
];
```

`src/pages/index.astro`

```astro
---
import { adegan } from "../data/adegan";
---

<!doctype html>
<html lang="id">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Daffa Raihan | Benang</title>
    <meta
      name="description"
      content="Perjalanan Daffa Raihan: hal yang dulu membuatnya menyerah, sekarang paling ia sukai."
    />
  </head>
  <body>
    <a class="lewati" href="https://www.daffaraihan.my.id">Langsung ke portofolio</a>

    <main id="cerita">
      <div id="panggung">
        <svg id="gambar" viewBox="0 0 1000 600" aria-hidden="true">
          <path id="benang" d={adegan[0].benang}></path>
        </svg>

        {
          adegan.map((a, i) => (
            <section class="adegan" id={a.id} data-benang={a.benang}>
              {i === 0 ? <h1>{a.judul}</h1> : <h2>{a.judul}</h2>}
              {a.isi.map((baris) => (
                <p>{baris}</p>
              ))}
            </section>
          ))
        }
      </div>
    </main>

    <script>
      import "../scripts/cerita";
    </script>
  </body>
</html>

<style is:global>
  body {
    margin: 0;
    background: #f2f0e8;
    color: #161713;
    font-family: "Bricolage Grotesque", system-ui, sans-serif;
  }

  .lewati {
    position: fixed;
    top: 16px;
    right: 16px;
    z-index: 2;
    color: inherit;
  }

  /* Bawaan: adegan tersusun ke bawah, terbaca tanpa JavaScript */
  .adegan {
    box-sizing: border-box;
    min-height: 100svh;
    display: grid;
    align-content: end;
    padding: 24px 24px 15svh;
  }

  .adegan h1,
  .adegan h2 {
    max-width: 14ch;
    margin: 0 0 16px;
    font-size: clamp(2.5rem, 9vw, 6rem);
    line-height: 1;
  }

  .adegan p {
    margin: 0;
    font-size: 1.125rem;
  }

  #gambar {
    display: none;
  }

  #benang {
    fill: none;
    stroke: #3157ff;
    stroke-width: 6;
    stroke-linecap: round;
  }

  /* Aktif hanya kalau animasi berjalan */
  html.animasi #cerita {
    height: calc(var(--jumlah) * 150svh);
  }

  html.animasi #panggung {
    position: sticky;
    top: 0;
    height: 100svh;
    overflow: hidden;
  }

  html.animasi .adegan {
    position: absolute;
    inset: 0;
  }

  html.animasi #gambar {
    display: block;
    position: absolute;
    inset: 0 0 auto;
    width: 100%;
    height: 60%;
  }
</style>
```

Buat juga file kosong `src/scripts/cerita.ts` supaya halamannya tidak error.

**Selesai bila:** semua teks terbaca enak di lebar 360px dan 1280px, walau belum ada animasi.

## Tahap 5: Hidupkan

`src/scripts/cerita.ts`

```ts
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MorphSVGPlugin } from "gsap/MorphSVGPlugin";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger, MorphSVGPlugin);

// Hanya berjalan kalau pengunjung tidak mematikan animasi di perangkatnya.
gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
  const root = document.documentElement;
  const adegan = gsap.utils.toArray<HTMLElement>(".adegan");

  root.style.setProperty("--jumlah", String(adegan.length));
  root.classList.add("animasi");

  // Scroll halus, disamakan dengan detak GSAP.
  const lenis = new Lenis();
  lenis.on("scroll", ScrollTrigger.update);
  const detak = (detik: number) => lenis.raf(detik * 1000);
  gsap.ticker.add(detak);
  gsap.ticker.lagSmoothing(0);

  const tl = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: {
      trigger: "#cerita",
      start: "top top",
      end: "bottom bottom",
      scrub: 1,
    },
  });

  // Tiap adegan = 1 satuan: 0,6 diam untuk dibaca, 0,4 untuk berpindah.
  adegan.forEach((el, i) => {
    const berikut = adegan[i + 1];
    if (!berikut) return;

    const t = i + 0.6;
    tl.to(el, { autoAlpha: 0, y: -40, duration: 0.2 }, t)
      .to(
        "#benang",
        { morphSVG: berikut.dataset.benang, duration: 0.4, ease: "power1.inOut" },
        t
      )
      .fromTo(
        berikut,
        { autoAlpha: 0, y: 40 },
        { autoAlpha: 1, y: 0, duration: 0.2 },
        t + 0.2
      );
  });

  // Beri waktu diam di adegan terakhir.
  tl.to({}, { duration: 0.6 });

  return () => {
    lenis.destroy();
    gsap.ticker.remove(detak);
    root.classList.remove("animasi");
  };
});
```

Yang paling sering diubah:

| Ingin | Ubah |
|---|---|
| Cerita lebih lambat atau cepat | `150svh` di CSS |
| Teks lebih lama diam | `0.6` diperbesar dan `0.4` diperkecil, jumlahnya tetap 1 |
| Gerakan lebih "berat" | `scrub: 1` jadi `2` |

**Selesai bila:** benang berubah dari gelombang ke kusut lalu lurus, scroll ke atas memutar balik semuanya, dan teks tidak pernah tampil bertumpuk.

## Tahap 6: Gambar benangnya

1. Buat kanvas 1000 x 600 di Figma atau Inkscape.
2. Gambar satu garis tanpa putus dengan pen tool, mengikuti bagian "Benang" tiap bab di `NASKAH.md`. Mulai dari bab 4 (kusut), karena itu yang paling penting.
3. Ekspor SVG, buka filenya, salin isi `d="..."` ke `adegan.ts`.

Supaya perubahan bentuknya mulus: pakai satu garis per adegan, jumlah titik yang mirip, dan arah gambar yang sama (kiri ke kanan).

Bunga di bab 2 tidak perlu digambar tangan. Pakai rumus kurva mawar, `r = cos(k * sudut)`: nilai `k` ganjil menghasilkan `k` kelopak.

Benang kedua di bab 5 dan titik yang bergerak di bab 6 dibuat sebagai elemen SVG terpisah. Jangan memaksa satu garis jadi banyak.

**Selesai bila:** delapan bab punya bentuk sendiri dan artinya terbaca tanpa dijelaskan.

## Tahap 7: Lengkapi

- [ ] Penanda adegan yang bisa diklik. Tambahkan di dalam blok animasi, sebelum `return`:

  ```ts
  const keAdegan = (i: number) => {
    const st = tl.scrollTrigger;
    if (!st) return;
    const posisi = i === 0 ? 0 : (i + 0.3) / tl.duration();
    lenis.scrollTo(st.start + posisi * (st.end - st.start));
  };
  document.querySelectorAll<HTMLButtonElement>("[data-ke]").forEach((tombol) => {
    tombol.onclick = () => keAdegan(Number(tombol.dataset.ke));
  });
  ```

  Tombolnya: `<button data-ke="0" aria-label="Pembuka"></button>`, dan seterusnya. Sembunyikan kalau `html` tidak punya kelas `animasi`.
- [ ] Font lokal, favicon, gambar pratinjau 1200x630
- [ ] Tautan kecil di penutup: portofolio dan kontak
- [ ] Petunjuk scroll di adegan pertama

**Selesai bila:** semua kebutuhan versi 1 di `PRD.md` terpenuhi.

## Tahap 8: Tes

| Yang dites | Caranya |
|---|---|
| HP asli | `npm run dev -- --host`, buka alamat Network dari HP di Wi-Fi yang sama |
| Animasi dimatikan | Chrome DevTools > Rendering > `prefers-reduced-motion: reduce` |
| Tanpa JavaScript | Matikan JavaScript di DevTools, muat ulang |
| Keyboard | Tekan Tab dari awal sampai akhir, fokus harus selalu terlihat |
| Kecepatan | `npm run build`, `npm run preview`, lalu Lighthouse mode mobile |
| Isi | Minta 5 orang yang belum kenal mencoba, minta mereka menceritakan ulang |

**Selesai bila:** angka di bagian "Ukuran keberhasilan" di `PRD.md` tercapai.

## Tahap 9: Terbitkan

1. Buat repo GitHub, push.
2. Import ke Vercel. Isi Root Directory dengan `web`.
3. Tambahkan domain di Settings > Domains, lalu buat CNAME di DNS sesuai nilai yang ditampilkan Vercel.
4. Pasang tautannya di linktree dan bio.

## Tambahan versi 2: video yang ikut scroll

Kerjakan hanya kalau versi 1 sudah tayang. Video harus buatan sendiri, 3 sampai 5 detik.

Video biasa patah-patah kalau digeser maju mundur, karena browser harus menghitung dari frame kunci terdekat. Solusinya, perbanyak frame kunci (`-g 4`):

```powershell
ffmpeg -i mentah.mp4 -an -vf "scale=1280:-2,fps=24" -c:v libx264 -crf 24 -preset slow -g 4 -pix_fmt yuv420p -movflags +faststart adegan.mp4
```

Di timeline, yang dianimasikan adalah waktu videonya:

```ts
const video = document.querySelector<HTMLVideoElement>("#video")!;
video.addEventListener(
  "loadedmetadata",
  () => tl.to(video, { currentTime: video.duration - 0.05, duration: 0.6 }, 3),
  { once: true }
);
```

Angka `3` adalah nomor adegan, dihitung dari 0. Elemen videonya wajib `muted playsinline preload="auto"` supaya jalan di iPhone. Potongan ini titik awal saja: tes di iPhone dan Android sebelum dipakai, dan jaga ukurannya di bawah 2 MB.
