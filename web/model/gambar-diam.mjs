// Memotret gambar tiap bab untuk versi tanpa animasi (public/diam).
// Jalankan "npm run dev" dulu, lalu di terminal lain: npm run gambar-diam
import { spawn } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as tidur } from "node:timers/promises";

const alamat = process.argv[2] ?? "http://localhost:4321/";
const chrome = process.env.CHROME_PATH ?? "C:/Program Files/Google/Chrome/Application/chrome.exe";
const tujuan = join(import.meta.dirname, "../public/diam");
const port = 9777;
const proses = spawn(chrome, [
  "--headless=new",
  "--hide-scrollbars",
  "--enable-gpu",
  "--ignore-gpu-blocklist",
  `--user-data-dir=${mkdtempSync(join(tmpdir(), "diam-"))}`,
  `--remote-debugging-port=${port}`,
  "about:blank",
]);

let tab;
for (let i = 0; i < 40 && !tab; i++) {
  await tidur(250);
  tab = await fetch(`http://127.0.0.1:${port}/json`)
    .then((r) => r.json())
    .then((t) => t.find((x) => x.type === "page"))
    .catch(() => undefined);
}
const ws = new WebSocket(tab.webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let nomor = 0;
const tunggu = new Map();
ws.onmessage = (e) => {
  const m = JSON.parse(e.data);
  tunggu.get(m.id)?.(m.result);
};
const kirim = (method, params = {}) =>
  new Promise((r) => {
    tunggu.set(++nomor, r);
    ws.send(JSON.stringify({ id: nomor, method, params }));
  });
const js = async (expression) =>
  (await kirim("Runtime.evaluate", { expression, returnByValue: true })).result.value;

await kirim("Emulation.setDeviceMetricsOverride", {
  width: 400,
  height: 760,
  deviceScaleFactor: 2,
  mobile: true,
});
await kirim("Page.navigate", { url: alamat });
await tidur(5000);
const id = await js(`[...document.querySelectorAll(".bab")].map((b) => b.id)`);
await js(`document.head.insertAdjacentHTML("beforeend",
  "<style>.atas,.navigasi,.bab,.petunjuk{visibility:hidden!important}</style>")`);
for (const [i, nama] of id.entries()) {
  await js(`document.querySelectorAll(".navigasi a")[${i}].click()`);
  await tidur(3000);
  if (i > 0) await js(`scrollBy(0, innerHeight * 0.3)`);
  await tidur(1300);
  // Posisi potret dihitung dari atas dokumen, bukan dari layar.
  const y = (await js("scrollY")) + 34;
  const { data } = await kirim("Page.captureScreenshot", {
    format: "webp",
    quality: 82,
    clip: { x: 0, y, width: 400, height: 400, scale: 1 },
  });
  writeFileSync(join(tujuan, `${nama}.webp`), Buffer.from(data, "base64"));
  console.log("jadi:", nama);
}
await kirim("Browser.close");
