# Lagu orisinal Black Ninja untuk versi publik: python3 scripts/duel_music.py
import math, random, struct, subprocess, wave
R = 22050
random.seed(7)
HZ = lambda n: 440 * 2 ** ((n - 69) / 12)
def buat(nama, bpm, akar, pola, detik, taiko, pluk):
    n = int(R * detik); buf = [0.0] * n; ketuk = 60 / bpm
    def tambah(t, lama, fn, vol):
        a = int(t * R)
        for i in range(int(lama * R)):
            if a + i >= n: break
            buf[a + i] += fn(i / R) * vol
    def petik(f):  # bunyi senar dipetik (Karplus-Strong)
        d = [random.uniform(-1, 1) for _ in range(max(2, int(R / f)))]
        def fn(t, k=[0]):
            j = int(t * R) % len(d); v = d[j]; d[j] = (d[j] + d[(j + 1) % len(d)]) * 0.498; return v
        return fn
    drum = lambda t: math.sin(2 * math.pi * (50 * t + 18 * (1 - math.exp(-t * 18)) / 2)) * math.exp(-t * 9)
    klik = lambda t: random.uniform(-1, 1) * math.exp(-t * 60)
    skala = [0, 1, 5, 7, 8, 12, 13, 17]  # nuansa pentatonik gelap
    bar, t = 0, 0.0
    while t < detik:
        dasar = akar + pola[bar % len(pola)]
        for h in (0, 7, 12):
            f = HZ(dasar + h - 12)
            tambah(t, ketuk * 4, lambda x, f=f: (math.sin(2 * math.pi * f * x) + 0.3 * math.sin(4 * math.pi * f * x)) * min(1, x * 2, (ketuk * 4 - x) * 2), 0.07)
        for s in range(16):
            st = t + s * ketuk / 4
            if s in taiko: tambah(st, 0.4, drum, 0.55)
            if s % 4 == 2 and len(taiko) > 3: tambah(st, 0.1, klik, 0.12)
            if s % 2 == 0 and random.random() < pluk:
                tambah(st, 0.7, petik(HZ(akar + 12 + random.choice(skala))), 0.2)
        t += ketuk * 4; bar += 1
    puncak = max(abs(v) for v in buf) or 1
    with wave.open('/tmp/duel.wav', 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(R)
        w.writeframes(b''.join(struct.pack('<h', int(v / puncak * 28000)) for v in buf))
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', '/tmp/duel.wav', '-b:a', '80k', f'assets/music/{nama}.mp3'], check=True)
buat('duel_title_original', 72, 50, [0, 0, -4, -2], 53.33, {0, 8, 11}, 0.45)
buat('duel_map_original', 84, 52, [0, 3, -2, 0], 45.71, {0, 10}, 0.6)
buat('duel_battle_original', 132, 45, [0, 0, 1, -2], 43.64, {0, 3, 4, 8, 10, 12, 14}, 0.7)
