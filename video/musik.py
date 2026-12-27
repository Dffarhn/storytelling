"""Menyusun jadwal video dari panjang voice over, membuat musiknya, lalu mencampur keduanya.
Hasil: waktu.json (dipakai rekam.mjs) dan suara.wav. Musiknya dihitung dari nol, jadi bebas hak cipta."""
import json, math, pathlib
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve

DI = pathlib.Path(__file__).parent
SR = 48000
KETUK = 60 / 96
rng = np.random.default_rng(7)

# ---- Jadwal ----
vo = [sf.read(DI / "suara" / f"{i:02}.wav")[0] for i in range(12)]
d = [len(v) / SR for v in vo]
baca = [0, 2.2, 2.2, 2.4, 3.1, 2.8, 3.1, 3.0, 4.6, 4.5, 3.2]  # waktu baca paling sedikit
AWAL, PINDAH, MAJU = 0.25, 1.15, 0.45
genap = lambda t, n=0.5: math.ceil((t - 0.08) / (KETUK * n)) * KETUK * n
tiba = [0, genap(AWAL + d[0] + 0.1 + 1.2)]
for i in range(1, 11):
    jeda = max(d[i] + 0.4, baca[i] + PINDAH)
    # Bab yang mengganti suasana musik jatuh tepat di ketukan.
    tiba.append(genap(tiba[-1] + jeda, 1 if i + 1 in (4, 5, 7, 11) else 0.5))
mulai_vo = [AWAL] + [t - MAJU for t in tiba[1:]]
durasi = tiba[11] + 3.5
(DI / "waktu.json").write_text(json.dumps(
    {"pembuka": round(AWAL + d[0] + 0.1, 3), "tiba": [round(t, 4) for t in tiba], "pindah": PINDAH, "durasi": round(durasi, 3)}, indent=1))
print("durasi", round(durasi, 2), "tiba", [round(t, 2) for t in tiba])

N = int(durasi * SR)
kering = np.zeros((N + SR * 4, 2))
gema = np.zeros_like(kering)

# ---- Alat musik ----
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def saring(x, f, jenis="low", o=2):
    return sosfilt(butter(o, f, jenis, fs=SR, output="sos"), x)
def taruh(x, t, vol, geser=0.0, basah=0.3):
    i = int(t * SR)
    if i < 0 or i >= N: return
    x = x[: len(kering) - i] * vol
    s = np.stack([x * math.cos((geser + 1) * math.pi / 4), x * math.sin((geser + 1) * math.pi / 4)], 1) * 1.2
    kering[i:i + len(x)] += s
    gema[i:i + len(x)] += s * basah
def piano(m, p=2.2, keras=0.6):
    t = np.arange(int(p * SR)) / SR; f = hz(m); x = np.zeros_like(t)
    for k in range(1, 9):
        fk = f * k * math.sqrt(1 + 0.0004 * k * k)
        if fk > 9000: break
        x += np.sin(2 * np.pi * fk * t) * np.exp(-t * (1.3 + 0.9 * k)) * keras ** (k - 1) / k ** 0.6
    ketuk = saring(rng.normal(size=len(t)), 900) * np.exp(-t * 90) * 0.25
    return (x + ketuk) * np.minimum(1, t / 0.006) * np.minimum(1, (p - t) / 0.08)
def pad(nada, p, terang):
    t = np.arange(int((p + 0.9) * SR)) / SR; x = np.zeros_like(t)
    for m in nada:
        for c in (-0.07, 0.0, 0.06):
            f = hz(m + c); a = rng.uniform(0, 6.28)
            for k in range(1, 7): x += np.sin(2 * np.pi * f * k * t + a * k) / k ** 1.3
    return saring(x, terang) * np.minimum(1, t / 0.5) * np.clip((p + 0.9 - t) / 0.9, 0, 1) / len(nada)
def bas(m, p):
    t = np.arange(int(p * SR)) / SR; f = hz(m)
    return (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(4 * np.pi * f * t) + 0.12 * np.sin(6 * np.pi * f * t)) * np.minimum(1, t / 0.01) * np.exp(-t * 0.9) * np.minimum(1, (p - t) / 0.05)
def kik():
    t = np.arange(int(0.35 * SR)) / SR
    return np.sin(2 * np.pi * (48 * t + 3.2 * (1 - np.exp(-t * 32)))) * np.exp(-t * 11)
def jentik():
    t = np.arange(int(0.18 * SR)) / SR
    return saring(rng.normal(size=len(t)), [1400, 5200], "band") * np.exp(-t * 34)
def kocok():
    t = np.arange(int(0.07 * SR)) / SR
    return saring(rng.normal(size=len(t)), 6500, "high") * np.exp(-t * 60) * np.minimum(1, t / 0.008)
def desir(p, naik):
    t = np.arange(int(p * SR)) / SR; e = (t / p) ** 2.2 if naik else np.sin(np.pi * t / p) ** 2
    return saring(rng.normal(size=len(t)), [350, 2600], "band") * e

# ---- Suasana: chord tiap birama (4 ketukan). [bas, nada...] ----
TERANG = [[38, 62, 66, 69, 73], [35, 62, 66, 69, 74], [43, 59, 62, 66, 71], [45, 61, 64, 69, 71]]
GELAP = [[35, 59, 62, 66, 73], [34, 58, 62, 65, 69]]
BANGUN = [[43, 59, 62, 66, 69], [45, 61, 64, 69, 71]]
POLA = [1, 3, 2, 4, 3, 2, 4, 3]
#            dari, sampai, chord, arpeggio, bas, kik, jentik, kocok, terang pad
bagian = [
    (0, tiba[1] - 1.2, [GELAP[0]], 0, 0.5, 0, 0, 0, 600),
    (tiba[1], tiba[4], TERANG, 0.75, 0.55, 0, 0, 0.25, 900),
    (tiba[4], tiba[5], GELAP, 0.22, 0.6, 0, 0, 0, 480),
    (tiba[5], tiba[7], BANGUN, 0.7, 0.7, 0.6, 0, 0.5, 1000),
    (tiba[7], tiba[11], TERANG, 1.0, 0.9, 1.0, 0.6, 0.8, 1700),
]
for dari, sampai, chord, arp, vb, vk, vj, vs, terang in bagian:
    t, b = dari, 0
    while t < sampai - 0.05:
        c = chord[b % len(chord)]; p = min(4 * KETUK, sampai - t)
        taruh(pad(c[1:], p, terang), t, 0.10, 0, 0.5)
        if vb: taruh(bas(c[0], p), t, 0.26 * vb, 0, 0.05)
        for e in range(8):
            te = t + e * KETUK / 2
            if te >= sampai - 0.05: break
            if arp and not (arp < 0.5 and e % 4): 
                n = c[POLA[(e + 3 * (b % 2)) % 8]] + (12 if e in (3, 6) and arp > 0.6 else 0)
                taruh(piano(n), te + rng.uniform(0, 0.012), 0.15 * arp * rng.uniform(0.75, 1), rng.uniform(-0.5, 0.5), 0.45)
            if vk and e in (0, 5): taruh(kik(), te, 0.5 * vk, 0, 0.02)
            if vj and e in (2, 6): taruh(jentik(), te, 0.17 * vj, 0.1, 0.3)
            if vs: taruh(kocok(), te, (0.05 if e % 2 else 0.028) * vs, 0.35, 0.15)
        t += 4 * KETUK; b += 1
# Tiap bab datang: satu nada lonceng dan desir tali.
for i in range(1, 11):
    taruh(piano(86 if i not in (4,) else 78, 3, 0.35), tiba[i], 0.10, 0.3, 0.8)
    if i > 1: taruh(desir(0.9, False), tiba[i] - 0.95, 0.05, 0, 0.3)
taruh(desir(1.25, True), tiba[1] - 1.25, 0.16, 0, 0.3)
taruh(desir(1.6, True), tiba[7] - 1.6, 0.13, 0, 0.3)
# Penutup: satu chord yang dibiarkan habis.
taruh(pad([62, 66, 69, 74], 2.6, 1300), tiba[11], 0.13, 0, 0.6)
taruh(bas(38, 3.4), tiba[11], 0.26, 0, 0.05)
for k, n in enumerate([50, 62, 66, 69, 74, 78]):
    taruh(piano(n, 3.5), tiba[11] + k * 0.055, 0.15, (k - 2.5) / 6, 0.6)

# ---- Gema ruangan dan pelunakan musik saat ada suara ----
t = np.arange(int(1.9 * SR)) / SR
ruang = np.stack([saring(rng.normal(size=len(t)), 4200) * np.exp(-t * 3.4) for _ in range(2)], 1)
ruang /= np.sqrt((ruang ** 2).sum(0))
musik = kering + np.stack([fftconvolve(gema[:, k], ruang[:, k])[: len(gema)] for k in range(2)], 1) * 0.9
musik = musik[:N]
bicara = np.zeros(N)
for v, s in zip(vo, mulai_vo):
    i = int(s * SR); v = saring(v, 85, "high"); v = v[: N - i]
    v = np.tanh(v / np.sqrt(np.mean(v ** 2)) * 0.11 * 1.6) / 1.6
    bicara[i:i + len(v)] += v
ada = saring((np.abs(saring(np.abs(bicara), 12)) > 0.012).astype(float), 2.2, o=1)
musik *= (1 - 0.52 * np.clip(ada, 0, 1))[:, None]
rms = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9)
musik *= 10 ** ((-29 - rms(musik)) / 20) * 1.35
sinar = saring(bicara, 5000)
ruangvo = np.stack([fftconvolve(sinar, ruang[: SR // 2, k])[:N] for k in range(2)], 1) * 0.035
akhir = musik + bicara[:, None] + ruangvo
akhir[-int(0.5 * SR):] *= np.linspace(1, 0, int(0.5 * SR))[:, None]
m = ada > 0.6
print("suara dibanding musik saat bicara: %.1f dB" % (rms(bicara[m]) - rms(musik[m].mean(1))))
for n, (a, b) in {"pembuka": (0, tiba[1]), "awal": (tiba[1], tiba[4]), "kusut": (tiba[4], tiba[5]), "bangun": (tiba[5], tiba[7]), "puncak": (tiba[7], tiba[11]), "akhir": (tiba[11], durasi)}.items():
    print(n, "musik %.1f dB" % rms(musik[int(a * SR):int(b * SR)]), end=" | ")
sf.write(DI / "campuran.wav", akhir / max(1, np.abs(akhir).max() / 0.95), SR, subtype="PCM_24")
