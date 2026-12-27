// Tali pilin. Titik tengahnya dikirim sebagai tekstur kecil, lalu kartu grafis yang membentuk
// badannya. Dengan begitu tali panjang tetap ringan walau berubah di setiap frame.
import {
  BufferAttribute,
  BufferGeometry,
  DataTexture,
  FloatType,
  Mesh,
  MeshDepthMaterial,
  MeshStandardMaterial,
  RGBADepthPacking,
  RGBAFormat,
  type Material,
} from "three";

const GLSL_TITIK = /* glsl */ `
uniform sampler2D uTitik;
uniform float uN, uR, uTarik, uPanjang;
varying float vFasa;
varying vec3 vMaju, vKeliling;
const float PUTARAN = 2.4 * 6.2831853;

vec3 titik(float i, int baris) {
  return texelFetch(uTitik, ivec2(int(clamp(i, 0.0, uN - 1.0)), baris), 0).xyz;
}

void bentukTali(out vec3 pos, out vec3 nor) {
  float t = min(position.x, uTarik);
  float f = t * (uN - 1.0);
  float i = floor(f), a = f - i, b = 1.0 - a;
  vec3 p0 = titik(i - 1.0, 0), p1 = titik(i, 0), p2 = titik(i + 1.0, 0), p3 = titik(i + 2.0, 0);
  // B-spline, supaya lengkungannya halus.
  vec3 c = (b * b * b * p0 + (3.0 * a * a * a - 6.0 * a * a + 4.0) * p1
    + (3.0 * b * b * b - 6.0 * b * b + 4.0) * p2 + a * a * a * p3) / 6.0;
  vec3 maju = normalize(p2 - p0 + (p3 - p1 - p2 + p0) * a + 1e-6);
  vec3 n = mix(titik(i, 1), titik(i + 1.0, 1), a);
  n = normalize(n - maju * dot(n, maju));
  vec3 bi = cross(maju, n);
  float ang = position.y;
  nor = n * cos(ang) + bi * sin(ang);
  vMaju = maju;
  vKeliling = bi * cos(ang) - n * sin(ang);
  vFasa = 3.0 * (ang - PUTARAN * t * uPanjang);
  // Ujung tali membulat.
  float ujung = min(t, uTarik - t) * uPanjang / uR;
  float r = uR * sqrt(clamp(ujung, 0.0, 1.0));
  #ifdef TALI_DETAIL
    r *= 0.8 + 0.24 * abs(cos(vFasa * 0.5));
  #endif
  pos = c + nor * r;
}
`;

function pasang(material: Material, uniforms: Record<string, { value: unknown }>, utama: boolean) {
  material.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uniforms);
    s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>\n${GLSL_TITIK}`);
    if (!utama) {
      s.vertexShader = s.vertexShader.replace(
        "#include <begin_vertex>",
        "vec3 transformed; vec3 norTali; bentukTali(transformed, norTali);"
      );
      return;
    }
    s.vertexShader = s.vertexShader
      .replace(
        "#include <beginnormal_vertex>",
        `vec3 posTali; vec3 objectNormal; bentukTali(posTali, objectNormal);
        vMaju = normalMatrix * vMaju; vKeliling = normalMatrix * vKeliling;`
      )
      .replace("#include <begin_vertex>", "vec3 transformed = posTali;");
    s.fragmentShader = s.fragmentShader
      .replace(
        "#include <common>",
        "#include <common>\nvarying float vFasa;\nvarying vec3 vMaju, vKeliling;"
      )
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
        // Tiga pilinan. Dari jauh reliefnya memudar supaya tidak berkedip.
        float relief = 1.0 - smoothstep(0.9, 2.6, fwidth(vFasa));
        float puncak = abs(cos(vFasa * 0.5));
        diffuseColor.rgb *= mix(0.72, mix(0.3, 1.0, smoothstep(0.0, 0.75, puncak)), relief);
        float serat = sin(vFasa * 7.0) * 0.06 * (1.0 - smoothstep(0.3, 1.0, fwidth(vFasa * 7.0)));
        diffuseColor.rgb *= 1.0 + serat;`
      )
      .replace(
        "#include <normal_fragment_maps>",
        `#include <normal_fragment_maps>
        float lereng = -sin(vFasa * 0.5) * sign(cos(vFasa * 0.5)) * relief;
        normal = normalize(normal - (normalize(vKeliling) * 0.75 - normalize(vMaju) * 0.6) * lereng);`
      );
  };
  material.customProgramCacheKey = () => `tali-${utama}`;
}

export type Tali = ReturnType<typeof buatTali>;

export function buatTali(opsi: { warna: string; jumlah: number; ruas: number; detail: boolean }) {
  const { jumlah, ruas, detail } = opsi;
  const sisi = detail ? 14 : 8;
  const posisi = new Float32Array((ruas + 1) * (sisi + 1) * 3);
  const indeks = new Uint32Array(ruas * sisi * 6);
  let n = 0;
  for (let i = 0; i <= ruas; i++) {
    for (let j = 0; j <= sisi; j++) {
      const k = (i * (sisi + 1) + j) * 3;
      posisi[k] = i / ruas;
      posisi[k + 1] = (j / sisi) * Math.PI * 2;
      if (i === ruas || j === sisi) continue;
      const a = i * (sisi + 1) + j;
      const b = a + sisi + 1;
      indeks.set([a, a + 1, b, a + 1, b + 1, b], n);
      n += 6;
    }
  }
  const geometri = new BufferGeometry();
  geometri.setAttribute("position", new BufferAttribute(posisi, 3));
  geometri.setIndex(new BufferAttribute(indeks, 1));

  const data = new Float32Array(jumlah * 2 * 4);
  const tekstur = new DataTexture(data, jumlah, 2, RGBAFormat, FloatType);
  const uniforms = {
    uTitik: { value: tekstur },
    uN: { value: jumlah },
    uR: { value: 0.07 },
    uTarik: { value: 1 },
    uPanjang: { value: 10 },
  };
  const material = new MeshStandardMaterial({ color: opsi.warna, roughness: 0.72 });
  const bayangan = new MeshDepthMaterial({ depthPacking: RGBADepthPacking });
  if (detail) {
    material.defines = { ...material.defines, TALI_DETAIL: "" };
    bayangan.defines = { TALI_DETAIL: "" };
  }
  pasang(material, uniforms, true);
  pasang(bayangan, uniforms, false);

  const mesh = new Mesh(geometri, material);
  mesh.customDepthMaterial = bayangan;
  mesh.frustumCulled = false;
  mesh.castShadow = mesh.receiveShadow = true;

  /** Mengisi titik tengah tali beserta arah sampingnya. */
  const isi = (titik: Float32Array) => {
    let [nx, ny, nz] = [0, 0, 1];
    let panjang = 0;
    for (let i = 0; i < jumlah; i++) {
      const k = i * 3;
      const o = i * 4;
      const a = Math.max(0, i - 1) * 3;
      const b = Math.min(jumlah - 1, i + 1) * 3;
      let mx = titik[b] - titik[a];
      let my = titik[b + 1] - titik[a + 1];
      let mz = titik[b + 2] - titik[a + 2];
      const m = Math.hypot(mx, my, mz) || 1;
      mx /= m;
      my /= m;
      mz /= m;
      // Arah samping diteruskan dari titik sebelumnya, jadi talinya tidak terpuntir mendadak.
      const d = nx * mx + ny * my + nz * mz;
      nx -= mx * d;
      ny -= my * d;
      nz -= mz * d;
      const q = Math.hypot(nx, ny, nz);
      if (q > 1e-4) {
        nx /= q;
        ny /= q;
        nz /= q;
      } else [nx, ny, nz] = Math.abs(mx) < 0.9 ? [1, 0, 0] : [0, 1, 0];
      data[o] = titik[k];
      data[o + 1] = titik[k + 1];
      data[o + 2] = titik[k + 2];
      const s = jumlah * 4 + o;
      data[s] = nx;
      data[s + 1] = ny;
      data[s + 2] = nz;
      if (i > 0)
        panjang += Math.hypot(titik[k] - titik[k - 3], titik[k + 1] - titik[k - 2], titik[k + 2] - titik[k - 1]);
    }
    uniforms.uPanjang.value = panjang;
    tekstur.needsUpdate = true;
  };

  return { mesh, isi, uniforms };
}
