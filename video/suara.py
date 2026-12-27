"""Membuat voice over tiap bab. Jalankan dari folder video: python suara.py
Ganti kalimat di NASKAH, atau taruh rekaman suaramu sendiri di suara/00.wav sampai suara/11.wav."""
import asyncio, pathlib, subprocess, edge_tts

SUARA = "id-ID-ArdiNeural"
NASKAH = [
    "Saya pernah menyerah di frontend. Sekarang, itu pekerjaan saya.",
    "Dari kecil, saya suka matematika. Jadi, saya memilih Informatika.",
    "Program pertama saya, bunga dari kode Python.",
    "Lalu aplikasi kasir. Isinya cuma teks di terminal.",
    "Lalu, saya bertemu frontend. Dan menyerah.",
    "Sampai seorang dosen mengajak saya membuat sistem untuk riset kesehatan mental.",
    "Project berikutnya membawa saya ke Malaysia, dan dapat Silver Medal.",
    "Yang dulu membuat saya menyerah, sekarang paling saya sukai.",
    "Sejak itu, saya tidak berhenti membuat. Dari platform automasi, sampai aplikasi kasir.",
    "Medali itu bukan yang terakhir. Ada best paper, cum laude, dan beasiswa S2.",
    "Dan sekarang, website jadi pekerjaan saya.",
    "Untangle it. Then ship it.",
]
FOLDER = pathlib.Path(__file__).parent / "suara"

ANTRE = asyncio.Semaphore(3)

async def buat(i, teks):
    mp3 = FOLDER / f"{i:02}.mp3"
    wav = FOLDER / f"{i:02}.wav"
    if wav.exists():  # hapus berkasnya kalau mau dibuat ulang
        return
    for coba in range(12):  # layanannya kadang gagal sesaat
        try:
            async with ANTRE:
                audio, kata = b"", []
                async for c in edge_tts.Communicate(teks, SUARA, rate="-2%", boundary="WordBoundary").stream():
                    if c["type"] == "audio":
                        audio += c["data"]
                    else:
                        kata.append((c["text"], (c["offset"] + c["duration"]) / 1e7))
            mp3.write_bytes(audio)
            lama = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries",
                "format=duration", "-of", "csv=p=0", mp3]))
            # Pastikan semua kata terucap dan tidak terpotong.
            if len(kata) < len(teks.split()) or lama < kata[-1][1]:
                print(f"suara {i} terpotong, diulang", len(kata), len(teks.split()), lama)
                continue
            print(i, f"{lama:.2f} detik, kata terakhir {kata[-1][0]} di {kata[-1][1]:.2f}")
            break
        except edge_tts.exceptions.NoAudioReceived:
            await asyncio.sleep(1.5)
    else:
        raise SystemExit(f"Suara {i} gagal dibuat, coba lagi nanti")
    potong = "silenceremove=start_periods=1:start_threshold=-45dB"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", mp3, "-af",
        f"{potong},areverse,{potong},areverse,aresample=48000", "-ac", "1", wav], check=True)
    mp3.unlink()

async def utama():
    await asyncio.gather(*(buat(i, t) for i, t in enumerate(NASKAH)))
asyncio.run(utama())
