// Mengubah semua berkas .sculta di folder ini menjadi GLB di public/model.
// Jalankan dari folder web: npm run model
import { exec } from "node:child_process";
import { mkdirSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { promisify } from "node:util";

const jalankan = promisify(exec);
const sumber = import.meta.dirname;
const tujuan = join(sumber, "../public/model");
mkdirSync(tujuan, { recursive: true });

const berkas = readdirSync(sumber).filter((f) => f.endsWith(".sculta"));
const buat = async (f) => {
  const hasil = join(tujuan, f.replace(".sculta", ".glb"));
  await jalankan(
    `npx -y sculta-3d@0.5.1 eval --strict --scene --out "${hasil}" "${join(sumber, f)}"`
  );
  console.log("jadi:", hasil);
};
// Empat sekaligus, supaya cepat tanpa membebani komputer.
for (let i = 0; i < berkas.length; i += 4) await Promise.all(berkas.slice(i, i + 4).map(buat));
