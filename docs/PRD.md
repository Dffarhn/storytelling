# PRD: Storytelling Daffa

Website profil satu halaman. Pengunjung scroll, dan cerita perjalanan Daffa berjalan mengikuti scroll itu.

Status: draf 5, 27 Desember 2026. Tampilan studio gelap sudah dibuat di folder `web`, belum diterbitkan. Tampilan sebelumnya disimpan di `arsip/versi-1`. Hal yang masih perlu diputuskan ada di bagian terakhir.

## 1. Kenapa dibuat

Portofolio yang sekarang (daffaraihan.my.id) lengkap: proyek, artikel, halaman untuk perusahaan, klien, dan peneliti. Isinya untuk orang yang sudah mau mencari tahu.

Website ini untuk langkah sebelumnya: orang yang baru kenal, punya waktu sekitar satu menit, dan perlu alasan untuk ingat Daffa. Portofolio lama tetap jadi tempat detail; website ini mengantar orang ke sana.

## 2. Untuk siapa

Siapa saja yang baru kenal Daffa, misalnya dari Instagram, linktree, atau setelah bertemu. Mereka datang karena penasaran orangnya, bukan mencari daftar proyek. Yang ingin tahu lebih jauh diantar ke portofolio.

## 3. Ide cerita

**Benang: hal yang dulu membuat Daffa menyerah, sekarang paling ia sukai.** Konsep benang sudah disetujui.

Benangnya adalah perjalanan Daffa. Ia mulai rapi, kusut total saat bertemu frontend, lalu terurai pelan-pelan. Di akhir, pengunjung sadar bahwa halaman yang mereka baca adalah buktinya. Tagline "Untangle it. Then ship it." dari linktree jadi penutupnya.

Prinsip:

- Urut waktu, satu bab satu momen.
- Bagian menyerah adalah pusat cerita, bukan disembunyikan.
- Pencapaian, project, dan pekerjaan tampil setelah cerita baliknya, supaya terasa sebagai hasil.
- Benangnya tali 3D yang dihitung langsung di browser, jadi tidak perlu video berat atau syuting.

## 4. Susunan bab

Teks lengkap ada di `NASKAH.md`. Kalau berbeda, `NASKAH.md` yang dipakai.

| # | Bab | Yang terjadi | Bentuk benang |
|---|---|---|---|
| 1 | Suka matematika | Suka matematika sejak SD, lalu memilih Informatika | Gelombang rapi |
| 2 | Bunga | Program Python pertama: bunga bermunculan | Bunga dari rumus |
| 3 | Kasir | Aplikasi kasir di terminal | Struk dan kursor |
| 4 | Kusut | Bertemu frontend, lalu menyerah | Kusut total |
| 5 | Diajak | KeepUp, project pertama, diajak dosen | Benang kedua datang membantu |
| 6 | Ke luar negeri | HalalMate, Silver Medal INDES 2025 | Jalur terbang |
| 7 | Kembali | Frontend jadi yang paling disukai, kasir jadi Mibebi | Terurai jadi bingkai website |
| 8 | Project | IMUII, Mibebi, HalalMate, AHLAN | Melingkari layar project |
| 9 | Pencapaian | Medali, best paper, cum laude, beasiswa | Pita medali |
| 10 | Pekerjaan | QBIT, Emica, dan S2 | Kabel laptop |
| 11 | Penutup | "Untangle it. Then ship it." | Lurus, kembali ke gulungan |

Aturan isi:

- Satu kalimat utama dan maksimal dua baris pendukung per bab. Bab 8 sampai 10 memakai daftar pendek, paling banyak empat baris.
- Tidak mengarang cerita, angka, atau klaim. Yang belum diketahui ditanyakan ke Daffa.
- Pekerjaan klien dan kantor tidak ditampilkan tanpa izin.

## 5. Kebutuhan

### Wajib di versi 1

1. Sebelas bab di atas, maju dan mundur mengikuti scroll.
2. Penanda adegan (titik di samping) yang bisa diklik dan dipakai dengan keyboard.
3. Tautan "Langsung ke portofolio" yang selalu terlihat, untuk orang yang tidak mau menunggu.
4. Berjalan baik di HP. Kebanyakan orang membuka tautan bio dari HP.
5. Pengunjung yang mematikan animasi di perangkatnya (`prefers-reduced-motion`) melihat versi biasa: adegan tersusun ke bawah tanpa animasi.
6. Tanpa JavaScript, semua teks tetap terbaca.
7. Judul, deskripsi, dan gambar pratinjau benar saat tautan dibagikan.

### Boleh menyusul (versi 2)

- Bahasa Inggris. Naikkan ke versi 1 kalau target utamanya perusahaan luar negeri.
- Satu adegan dengan video buatan sendiri yang ikut scroll.
- Suara latar dengan tombol, mati secara bawaan.

### Tidak dikerjakan

- CMS, database, login, atau backend. Isi jarang berubah, jadi cukup satu file data.
- Daftar proyek lengkap dan artikel. Itu tugas portofolio.

## 6. Tampilan

Studio foto yang gelap dan hangat, dengan satu lampu sorot. Yang berwarna terang hanya tali dan project-nya.

| Warna | Dipakai untuk |
|---|---|
| `#141311` | Latar |
| `#f1ede4` | Teks |
| `#aca69a` | Teks pendukung |
| `#2b55ff` | Tali |

Project ditampilkan dengan tangkapan layar aslinya, bukan ikon. Lampu meredup di bab Kusut dan terang lagi setelahnya. Di HP, tali dan bayangannya memakai versi yang lebih sederhana.

Font: Bricolage Grotesque untuk semua teks, DM Mono hanya di layar terminal dan laptop. Teks tidak boleh bertabrakan dengan benang sampai sulit dibaca; benang diberi ruang sendiri di atas atau di samping teks.

## 7. Teknologi

| Bagian | Pilihan | Alasan |
|---|---|---|
| Kerangka | Astro + TypeScript | Hasilnya HTML statis yang ringan, dan sudah dipakai di Porto2024 |
| Animasi | GSAP (ScrollTrigger) | Kuat untuk animasi berbasis scroll, gratis dipakai. Bentuk benang dihitung sendiri dari rumus |
| Studio 3D | three.js. Bunga, pesawat, dan gulungan dibuat dengan Sculta | Dimuat setelah halaman tampil. Kalau gagal, cerita tetap jalan |
| Scroll halus | Lenis | Kecil dan cocok dengan GSAP |
| Gaya | CSS biasa | Hanya satu halaman |
| Hosting | Vercel Hobby | Sudah dipakai, gratis |

## 8. Ukuran keberhasilan

| Ukuran | Target |
|---|---|
| Lighthouse mobile: Performance | >= 90 |
| Lighthouse mobile: Accessibility | >= 95 |
| Total unduhan saat pertama dibuka | < 500 KB |
| Sebelas bab terbaca di layar 360px | Ya, tanpa teks terpotong |
| Orang yang belum kenal bisa menceritakan ulang: dulu menyerah di frontend, sekarang paling suka | 4 dari 5 orang yang dites |

Hasil ukur 27 Desember 2026 di laptop, dengan simulasi HP: Accessibility 100, Best Practices 100, SEO 100. Dua target belum tercapai:

- **Performance 70 sampai 72.** Ada jeda saat 3D pertama kali dinyalakan. Teks pertama tetap tampil dalam sekitar 1 detik.
- **Unduhan 661 KB.** Sebagian besar dari three.js, foto, dan tangkapan layar project.

Scroll-nya stabil di 60 frame per detik, juga saat prosesor diperlambat 4 kali. Kartu grafisnya tetap milik laptop, jadi HP asli masih perlu dites.

Tidak ada layar loading. Kalau sampai butuh, berarti asetnya terlalu berat.

## 9. Risiko

| Risiko | Cara mengatasi |
|---|---|
| Terlalu sibuk mengatur animasi, isinya tidak selesai | Tulis semua teks dan pastikan enak dibaca sebelum ada animasi |
| Patah-patah di HP murah | Animasikan `transform` dan `opacity`, batasi jumlah titik di garis, tes di HP asli tiap tahap |
| Pengunjung bingung dan pergi | Petunjuk scroll di adegan pertama, tautan portofolio selalu terlihat |
| Mirip website lain | Boleh mengamati ritme dan teknik. Kode, video, gambar, dan teks harus buatan sendiri |

## 10. Yang perlu diputuskan

1. **Alamat.** Usulan: `story.daffaraihan.my.id`.
2. **Pengunjung utama.** Karena fokusnya perjalanan, penutup cukup berisi tautan kecil ke portofolio dan kontak. Tidak ada tombol khusus perekrut, klien, atau peneliti.
3. **Bahasa versi 1.** Usulan: Indonesia dulu, dengan tagline tetap Inggris.
4. **3D di HP.** Kalau di HP asli terasa berat, pilihannya mematikan 3D di layar kecil dan memakai gambar diam yang sudah ada.
