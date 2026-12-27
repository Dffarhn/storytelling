// Merekam website jadi video vertikal 1080x1920 untuk Instagram Stories dan TikTok.
// Suaranya dibuat dulu: python suara.py, lalu python musik.py (di folder video).
// Jalankan "npm run build" dan "npx astro preview --port 4331" di folder web, lalu: node video/rekam.mjs
// Coba beberapa gambar saja: node video/rekam.mjs coba 1 6.5 20
import { spawn, spawnSync, execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as tidur } from "node:timers/promises";
import { bab, susunJadwal } from "../web/src/data/bab.ts";

const ALAMAT = process.env.ALAMAT ?? "http://localhost:4331/";
const FPS = 30;
const PEKERJA = 3;
const chrome = process.env.CHROME_PATH ?? "C:/Program Files/Google/Chrome/Application/chrome.exe";
const kerja = mkdtempSync(join(tmpdir(), "rekam-"));

// ---- Urutan waktu: [detik, posisi cerita]. Jadwalnya mengikuti voice over ----
const waktu = JSON.parse(readFileSync(join(import.meta.dirname, "waktu.json"), "utf8"));
const { jadwal, total } = susunJadwal();
const PEMBUKA = waktu.pembuka;
const MUNDUR = waktu.tiba[1] - PEMBUKA;
const DURASI = waktu.durasi;
const kusut = jadwal[bab.findIndex((b) => b.id === "kusut")].mulai;
const kunci = [
  [0, kusut + 0.1],
  [PEMBUKA, kusut + 0.3],
];
bab.forEach((_, i) => {
  const { mulai, pindah } = jadwal[i];
  const berikut = waktu.tiba[i + 2];
  kunci.push([waktu.tiba[i + 1], i ? mulai + 0.05 : 0]);
  kunci.push(berikut ? [berikut - waktu.pindah, pindah + 0.02] : [DURASI - 0.6, total]);
});

// Interpolasi mulus yang tidak pernah kelewatan dari titiknya (Fritsch-Carlson).
const lereng = kunci.slice(1).map(([t, p], i) => (p - kunci[i][1]) / (t - kunci[i][0]));
const singgung = kunci.map((_, i) => {
  const a = lereng[i - 1];
  const b = lereng[i];
  if (a === undefined || b === undefined || a * b <= 0) return 0;
  return (2 * a * b) / (a + b);
});
const posisi = (t) => {
  let i = kunci.length - 2;
  while (i > 0 && t < kunci[i][0]) i--;
  const [t0, p0] = kunci[i];
  const [t1, p1] = kunci[i + 1];
  const h = t1 - t0;
  const x = Math.min(1, Math.max(0, (t - t0) / h));
  return (
    (2 * x ** 3 - 3 * x ** 2 + 1) * p0 +
    (x ** 3 - 2 * x ** 2 + x) * h * singgung[i] +
    (-2 * x ** 3 + 3 * x ** 2) * p1 +
    (x ** 3 - x ** 2) * h * singgung[i + 1]
  );
};
const halus = (a, b, t) => {
  const x = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return x * x * (3 - 2 * x);
};

// ---- Yang disuntikkan ke halaman ----
// Jam palsu: setelah dibekukan, waktu hanya maju kalau disuruh.
const JAM = `(() => {
  const asliRaf = window.requestAnimationFrame.bind(window);
  const asliNow = performance.now.bind(performance), asliDate = Date.now;
  let beku = false, t = 0, dasar = 0, antre = new Map(), id = 1e6;
  performance.now = () => beku ? t : asliNow();
  Date.now = () => beku ? dasar + t : asliDate();
  window.requestAnimationFrame = f => {
    const n = ++id;
    antre.set(n, f);
    if (!beku) asliRaf(w => { if (!beku && antre.delete(n)) f(w); });
    return n;
  };
  window.cancelAnimationFrame = n => antre.delete(n);
  const mm = window.matchMedia.bind(window);
  // Pakai kualitas penuh walau layarnya sempit.
  window.matchMedia = q => q.includes("pointer: coarse") ? { matches: false } : mm(q);
  window.__beku = () => { t = asliNow(); dasar = asliDate() - t; beku = true; };
  window.__maju = (y, teks, pembuka) => {
    scrollTo(0, y);
    window.dispatchEvent(new Event("scroll"));
    document.dispatchEvent(new Event("scroll"));
    document.documentElement.style.setProperty("--teks", teks);
    document.querySelector("#pembuka").style.opacity = pembuka;
    t += ${1000 / FPS};
    const s = antre; antre = new Map();
    s.forEach(f => f(t));
  };
  window.__tampil = () => new Promise(r => asliRaf(() => asliRaf(r)));
})()`;
const GAYA = `
  .atas, .navigasi, .petunjuk { display: none !important; }
  .bab { padding: 0 98px 202px 38px !important; }
  .bab > * { opacity: var(--teks, 0); }
  .bab h2, #pembuka p + p { max-width: none !important; font-size: 45px !important; line-height: 1.05 !important; }
  #pembuka p + p { font-size: 39px !important; }
  .label { font-size: 20px !important; margin-bottom: 10px !important; }
  .pendukung { font-size: 21px !important; line-height: 1.4 !important; max-width: none !important; }
  .daftar { max-width: none !important; font-size: 17.5px !important; }
  .daftar div { grid-template-columns: 6.4em 1fr !important; }
  .daftar a { text-decoration: none; }
  #pembuka { position: absolute; left: 38px; right: 98px; bottom: 202px; }
  #pembuka p { margin: 0; letter-spacing: -.03em; white-space: nowrap; }
  #pembuka p:first-child { font-size: 20px; letter-spacing: 0; color: var(--redup); margin-bottom: 10px; }
  *, *::before { transition: none !important; }
`;
const SIAPKAN = `(() => {
  document.head.insertAdjacentHTML("beforeend", ${JSON.stringify(`<style>${GAYA}</style>`)});
  document.querySelector("#panggung").insertAdjacentHTML("beforeend",
    '<div id="pembuka"><p>Daffa Raihan</p><p>Saya pernah menyerah<br>di frontend. Sekarang<br>itu pekerjaan saya.</p></div>');
  // Tautan tidak bisa diklik di video, jadi alamatnya ditulis.
  document.querySelector("#penutup .pendukung").textContent = "daffaraihan.my.id";
  document.querySelector("#penutup .tautan").remove();
})()`;

async function bukaHalaman(no) {
  const port = 9790 + no;
  const proses = spawn(chrome, [
    "--headless=new", "--hide-scrollbars", "--enable-gpu", "--ignore-gpu-blocklist",
    "--force-color-profile=srgb",
    `--user-data-dir=${join(kerja, `chrome${no}`)}`, `--remote-debugging-port=${port}`, "about:blank",
  ]);
  let tab;
  for (let i = 0; i < 60 && !tab; i++) {
    await tidur(250);
    tab = await fetch(`http://127.0.0.1:${port}/json`).then((r) => r.json())
      .then((t) => t.find((x) => x.type === "page")).catch(() => undefined);
  }
  const ws = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));
  let n = 0;
  const tunggu = new Map();
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.id) tunggu.get(m.id)?.(m.result);
  };
  const kirim = (method, params = {}) =>
    new Promise((r) => {
      tunggu.set(++n, r);
      ws.send(JSON.stringify({ id: n, method, params }));
    });
  const js = async (expression) => {
    const h = await kirim("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
    if (h.exceptionDetails) throw new Error(h.exceptionDetails.exception?.description);
    return h.result.value;
  };
  await kirim("Page.enable");
  await kirim("Page.addScriptToEvaluateOnNewDocument", { source: JAM });
  await kirim("Emulation.setDeviceMetricsOverride", { width: 540, height: 960, deviceScaleFactor: 2, mobile: false });
  await kirim("Page.navigate", { url: ALAMAT });
  let siap = false;
  for (let i = 0; i < 90 && !siap; i++) {
    await tidur(500);
    siap = await js(`document.documentElement?.classList.contains("siap") ?? false`);
  }
  if (!siap) throw new Error("3D belum siap setelah 45 detik");
  // Benda bab berikutnya masih dimuat setelah itu.
  await tidur(8000);
  await js(SIAPKAN);
  await tidur(300);
  await js("__beku()");
  const tinggi = await js("document.documentElement.scrollHeight - innerHeight");

  const maju = (t) => {
    const teks = halus(PEMBUKA + MUNDUR - 0.35, PEMBUKA + MUNDUR + 0.1, t);
    const pembuka = 1 - halus(PEMBUKA - 0.25, PEMBUKA + 0.05, t);
    const y = (posisi(Math.max(0, t)) / total) * tinggi;
    return js(`__maju(${y}, ${teks}, ${pembuka})`);
  };
  const potret = async () => {
    await js("__tampil()");
    const { data } = await kirim("Page.captureScreenshot", { format: "jpeg", quality: 96 });
    return Buffer.from(data, "base64");
  };
  return { maju, potret, tutup: () => kirim("Browser.close") };
}

/** Memajukan halaman dari sedikit sebelumnya, supaya gerakannya sama persis di tiap potongan. */
const pemanasan = async (h, sampai) => {
  for (let f = Math.max(-75, sampai - 90); f < sampai; f++) await h.maju(f / FPS);
};

if (process.argv[2] === "coba") {
  const keluar = process.env.KELUAR ?? kerja;
  const daftar = process.argv.slice(3).map(Number);
  await Promise.all(
    Array.from({ length: Math.min(PEKERJA, daftar.length) }, async (_, no) => {
      const h = await bukaHalaman(no);
      for (let i = no; i < daftar.length; i += PEKERJA) {
        const f = Math.round(daftar[i] * FPS);
        await pemanasan(h, f);
        await h.maju(f / FPS);
        writeFileSync(join(keluar, `coba-${i}.jpg`), await h.potret());
      }
      h.tutup();
    })
  );
  console.log("durasi", DURASI.toFixed(1), "gambar di", keluar);
} else {
  const jumlah = Math.round(DURASI * FPS);
  const gambar = join(kerja, "gambar");
  mkdirSync(gambar);
  await Promise.all(
    Array.from({ length: PEKERJA }, async (_, no) => {
      const h = await bukaHalaman(no);
      const dari = Math.floor((jumlah * no) / PEKERJA);
      const sampai = Math.floor((jumlah * (no + 1)) / PEKERJA);
      await pemanasan(h, dari);
      for (let f = dari; f < sampai; f++) {
        await h.maju(f / FPS);
        writeFileSync(join(gambar, `${String(f).padStart(5, "0")}.jpg`), await h.potret());
      }
      h.tutup();
      console.log("potongan", no + 1, "selesai");
    })
  );
  const hasil = join(import.meta.dirname, "benang-story.mp4");
  // Dua putaran, supaya kerasnya pas di -14 LUFS seperti standar aplikasi.
  const suara = join(import.meta.dirname, "campuran.wav");
  const target = "loudnorm=I=-14:TP=-1.5:LRA=11";
  const ukur = spawnSync("ffmpeg", ["-hide_banner", "-i", suara, "-af", `${target}:print_format=json`, "-f", "null", "-"], { encoding: "utf8" }).stderr;
  const u = JSON.parse(ukur.slice(ukur.lastIndexOf("{"), ukur.lastIndexOf("}") + 1));
  const norma = `${target}:linear=true:measured_I=${u.input_i}:measured_TP=${u.input_tp}:measured_LRA=${u.input_lra}:measured_thresh=${u.input_thresh}:offset=${u.target_offset}`;
  execFileSync("ffmpeg", [
    "-v", "error", "-y", "-framerate", String(FPS), "-i", join(gambar, "%05d.jpg"), "-i", suara, "-af", norma, "-ar", "48000", "-c:a", "aac", "-b:a", "192k",
    "-vf", `scale=out_color_matrix=bt709:out_range=tv,format=yuv420p,fade=t=out:st=${DURASI - 0.4}:d=0.4`,
    "-c:v", "libx264", "-preset", "slow", "-crf", "16", "-profile:v", "high",
    "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
    "-movflags", "+faststart", hasil,
  ]);
  console.log("jadi:", hasil, `${DURASI.toFixed(1)} detik`);
  await tidur(1000);
  try { rmSync(kerja, { recursive: true, force: true, maxRetries: 5 }); } catch {}
}
