import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { bab, susunJadwal } from "../data/bab";
import type { NamaBentuk } from "../lib/bentuk";
import type { Keadaan, buatPanggung } from "../lib/panggung";

declare global {
  interface Window {
    ceritaSiap?: boolean;
  }
}

gsap.registerPlugin(ScrollTrigger);
// Address bar HP yang muncul dan hilang tidak perlu menghitung ulang posisi.
ScrollTrigger.config({ ignoreMobileResize: true });

const cari = <T extends Element>(s: string) => document.querySelector<T>(s)!;

// Urutan bentuk. Sebelum jadi bingkai website, talinya kusut lagi sebentar.
const urutan: NamaBentuk[] = [];
const posisiBab = bab.map((b) => {
  if (b.bentuk === "bingkai") urutan.push("kusutKecil");
  return urutan.push(b.bentuk) - 1;
});

const mm = gsap.matchMedia();
mm.add("(prefers-reduced-motion: no-preference)", () => {
  const root = document.documentElement;
  root.classList.add("animasi");

  const panggungEl = cari<HTMLElement>("#panggung");
  const kanvas = cari<HTMLCanvasElement>("#kanvas");
  const elBab = gsap.utils.toArray<HTMLElement>(".bab");
  const elNav = gsap.utils.toArray<HTMLAnchorElement>(".navigasi a");
  const { jadwal } = susunJadwal();
  // HP memakai tali dan bayangan yang lebih sederhana.
  const ringan = matchMedia("(pointer: coarse), (max-width: 799px)").matches;

  const nol = () => Object.fromEntries(bab.map((b) => [b.bentuk, 0]));
  const keadaan: Keadaan = {
    posisi: 0,
    tarik: 0,
    kedua: 0,
    terbang: 0.08,
    cahaya: 1,
    dekat: 0,
    bab: nol(),
    baca: nol(),
  };
  let panggung: Awaited<ReturnType<typeof buatPanggung>> | undefined;
  const gambar = () => panggung?.gambar(keadaan);
  const ukur = () => {
    panggung?.ukur(panggungEl.clientWidth, panggungEl.clientHeight);
    gambar();
  };
  const pengamat = new ResizeObserver(ukur);
  pengamat.observe(panggungEl);

  // Scroll halus, disamakan dengan detak GSAP.
  const lenis = new Lenis();
  lenis.on("scroll", ScrollTrigger.update);
  const detak = (detik: number) => lenis.raf(detik * 1000);
  gsap.ticker.add(detak);
  gsap.ticker.lagSmoothing(0);

  // Bab yang sedang dibaca
  let aktif = -1;
  const tandai = () => {
    const t = tl.time();
    let i = jadwal.length - 1;
    while (i > 0 && t < jadwal[i].mulai - 0.3) i--;
    if (i === aktif) return;
    aktif = i;
    elBab.forEach((el, n) => el.classList.toggle("aktif", n === i));
    elNav.forEach((el, n) =>
      n === i ? el.setAttribute("aria-current", "true") : el.removeAttribute("aria-current")
    );
  };

  const tl = gsap.timeline({
    defaults: { ease: "none" },
    onUpdate: () => {
      gambar();
      tandai();
    },
    scrollTrigger: { trigger: "#cerita", start: "top top", end: "bottom bottom", scrub: 0.8 },
  });
  tl.to(".petunjuk", { opacity: 0, duration: 0.15 }, 0.1);

  jadwal.forEach(({ mulai, pindah, lamaPindah }, i) => {
    const b = bab[i];
    const susulan = elBab[i].querySelector(".susulan");
    if (susulan) tl.fromTo(susulan, { opacity: 0 }, { opacity: 1, duration: 0.15 }, mulai + 0.5);

    // Benda bab ini masuk sebelum talinya selesai berubah.
    if (i === 0) keadaan.bab[b.bentuk] = 1;
    else tl.to(keadaan.bab, { [b.bentuk]: 1, duration: 0.42, ease: "power3.out" }, mulai - 0.38);
    tl.to(keadaan.baca, { [b.bentuk]: 1, duration: b.tahan + 0.6 }, Math.max(0, mulai - 0.38));

    if (b.bentuk === "diajak") {
      tl.to(keadaan, { kedua: 1, duration: 0.6 }, mulai - 0.15);
      tl.to(keadaan, { kedua: 0, duration: 0.25 }, pindah);
    }
    if (b.bentuk === "terbang") {
      tl.to(keadaan, { terbang: 0.95, duration: b.tahan + 0.25 }, mulai - 0.2);
    }

    if (!lamaPindah) {
      tl.to({}, { duration: b.tahan }, mulai);
      return;
    }

    // Pindah ke bab berikutnya
    const lanjut = bab[i + 1];
    tl.to(elBab[i], { opacity: 0, y: -24, duration: 0.2 }, pindah);
    tl.to(keadaan.bab, { [b.bentuk]: 2, duration: 0.4, ease: "power2.in" }, pindah);
    tl.to(keadaan, { posisi: posisiBab[i + 1], duration: lamaPindah }, pindah);
    tl.to(keadaan, { cahaya: lanjut.cahaya ?? 1, duration: lamaPindah }, pindah);
    tl.to(keadaan, { dekat: i % 2 ? 0 : 1, duration: lamaPindah + b.tahan }, mulai);
    tl.fromTo(
      elBab[i + 1],
      { opacity: 0, y: 24 },
      { opacity: 1, y: 0, duration: 0.2 },
      pindah + lamaPindah - 0.2
    );
  });
  tandai();

  // Lompat ke bab lewat navigasi, atau saat fokus keyboard masuk ke bab.
  const keBab = (i: number, langsung = false) => {
    const st = tl.scrollTrigger!;
    const posisi = i === 0 ? 0 : (jadwal[i].mulai + 0.05) / tl.duration();
    lenis.scrollTo(st.start + posisi * (st.end - st.start), {
      immediate: langsung,
      duration: 1.6,
    });
  };
  const batal = new AbortController();
  const { signal } = batal;
  elNav.forEach((el, i) =>
    el.addEventListener(
      "click",
      (e) => {
        e.preventDefault();
        keBab(i);
      },
      { signal }
    )
  );
  elBab.forEach((el, i) =>
    el.addEventListener("focusin", () => i !== aktif && keBab(i), { signal })
  );
  const dariAlamat = bab.findIndex((b) => `#${b.id}` === location.hash);
  if (dariAlamat > 0) {
    ScrollTrigger.refresh();
    keBab(dariAlamat, true);
  }

  // Studio 3D dimuat setelah teksnya tampil. Kalau gagal, pakai versi gambar diam.
  let selesai = false;
  const muat = async () => {
    try {
      const { buatPanggung } = await import("../lib/panggung");
      const hasil = await buatPanggung(kanvas, urutan, ringan);
      if (selesai) return hasil.hapus();
      panggung = hasil;
      if (tl.scrollTrigger!.progress > 0) keadaan.tarik = 1;
      ukur();
      root.classList.add("siap");
      gsap.to(keadaan, { tarik: 1, duration: 1.8, ease: "power2.inOut", onUpdate: gambar });
      await hasil.muatSisa(gambar);
    } catch (galat) {
      console.warn("Studio 3D tidak bisa dimuat:", galat);
      if (!panggung) mm.revert();
    }
  };
  if (document.readyState === "complete") muat();
  else addEventListener("load", muat, { once: true, signal });
  window.ceritaSiap = true;

  return () => {
    selesai = true;
    panggung?.hapus();
    batal.abort();
    pengamat.disconnect();
    lenis.destroy();
    gsap.ticker.remove(detak);
    root.classList.remove("animasi", "siap");
  };
});
