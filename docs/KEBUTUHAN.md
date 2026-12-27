# Yang Diperlukan

## Alat

| Alat | Untuk apa | Status di laptop |
|---|---|---|
| Node.js | Menjalankan proyek | Sudah ada |
| Git | Menyimpan riwayat kode | Sudah ada |
| VS Code | Menulis kode | Sudah ada |
| ffmpeg | Menyiapkan video (hanya versi 2) | Sudah ada |
| Sculta 0.5.1 | Membuat benda 3D dari teks | Dijalankan lewat `npx`, tidak perlu dipasang |
| HP asli | Mengetes scroll | Pakai HP sendiri |

## Paket npm

`astro`, `gsap`, `lenis`, dan `three`. Semuanya sudah terpasang di folder `web`.

## Yang harus kamu siapkan sendiri

Ini tidak bisa dikerjakan orang lain atau AI:

- [x] Cerita pribadi, sudah ditulis di `NASKAH.md`
- [ ] Ganti kalimat di `NASKAH.md` yang tidak terdengar seperti kamu
- [x] Pastikan tiga fakta di akhir `NASKAH.md`
- [ ] Keputusan di bagian terakhir `PRD.md`

## Aset

| Aset | Jumlah | Sumber |
|---|---|---|
| Bentuk benang | 11, satu per bab | Sudah jadi, dihitung dari rumus di `web/src/lib/bentuk.ts` |
| Benda 3D | 3 model Sculta | Sudah jadi, sumbernya di `web/model`. Medali, laptop, dan layar dibuat langsung di `web/src/lib/panggung.ts` |
| Tangkapan layar project | 5 | Sudah jadi, `web/public/layar`, disalin dari Porto2024 |
| Foto diri | 1 | Sudah jadi, `web/public/layar/foto.webp` (30 KB), dari `me.png` di Porto2024 |
| Font Bricolage Grotesque dan DM Mono | 2 | Salin dari `linktree/public/fonts`. Nama filenya acak, jadi salin juga definisinya dari `linktree/src/app/fonts.css` |
| Gambar pratinjau saat dibagikan | 1, ukuran 1200x630 | Sudah jadi, `web/public/og.png` |
| Favicon | 1 | Salin dari Porto2024 |

## Yang perlu dipelajari

Urut dari yang paling penting:

1. **CSS `position: sticky`**: membuat panggung diam saat halaman di-scroll.
2. **GSAP timeline**: menyusun animasi berurutan.
3. **ScrollTrigger dengan `scrub`**: menghubungkan timeline ke posisi scroll.
4. **SVG path**: cara garis digambar dan diubah bentuknya.

Dokumentasi: [GSAP](https://gsap.com/docs/v3/), [Lenis](https://github.com/darkroomengineering/lenis), [Astro](https://docs.astro.build).

## Biaya

| Kebutuhan | Biaya |
|---|---|
| GSAP, Lenis, Astro | Gratis. GSAP punya lisensi sendiri, bukan MIT, dan boleh dipakai untuk website seperti ini |
| Vercel Hobby | Gratis untuk website pribadi yang tidak komersial. Cek lagi aturannya kalau halaman ini dipakai untuk menawarkan jasa |
| Subdomain | Gratis, domainnya sudah ada |
