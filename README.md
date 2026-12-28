# Perang Patung — Eclipeage studio (versi 0.5.2)

Game strategi perang 2D side-scrolling (tug-of-war RTS).

## Cara build dengan GitHub Actions
1. Buat repo baru di GitHub (Public, agar GitHub Pages gratis).
2. Unggah **isi** folder ini ke branch `main`, termasuk folder tersembunyi `.github`.
3. Buka **Settings > Pages > Source**, pilih **GitHub Actions**.
4. APK dibuat otomatis setiap push. Versi web hanya dibuat lewat **Actions > Build game > Run workflow**.
5. Hasil:
   - APK: buka run yang selesai, unduh `perang-patung-v0.5.2` di bagian Artifacts.
   - Web: link muncul pada job "Terbitkan ke GitHub Pages".

APK ini versi debug (untuk tes dan dibagikan langsung), belum bisa diunggah ke Play Store.

## Kontrol
- Geser layar atau slider untuk memindah kamera.
- Ketuk prajurit untuk mengendalikannya (joystick, Lompat, Pukul, Lepas).
- Keyboard: panah/A-D, Spasi lompat, J pukul, K skill, Esc lepas.

## Edit
Ubah `src/game.html`, lalu jalankan `npm run build` (hasil di `dist/index.html`).

## Multiplayer
- **Online**: pertandingan diteruskan lewat server MQTT publik gratis (EMQX / HiveMQ). Tanpa jaminan selalu aktif, dan pesan di sana tidak terenkripsi antar pemain, jadi jangan pakai foto pribadi.
- **LAN**: satu HP menyalakan hotspot, lalu "Host Player". Teman menyambung ke hotspot itu, memasukkan IP host, lalu "Join Player". Port 8765.
- **Play with Bot**: tanpa internet.

## Lagu pertandingan
Saat pertandingan, lagu diputar lewat pemutar YouTube (perlu internet). Bisa dimatikan di Pengaturan. Kalau ada `assets/music/battle.mp3`, file itu yang dipakai dan bisa offline.

## Secret mode
Ketuk tulisan "Perang Patung" di menu utama 5 kali. Aktifkan Debug mode, lalu saat bermain ketuk patungmu.

## Website download
Folder `website/` diterbitkan ke GitHub Pages setiap push. APK publiknya ada di Releases dan memakai `assets/music/battle_original.mp3`.

## Versi PC
Folder `pc/` (Electron). GitHub Actions membuat `perang-patung-pc.exe` dan menambahkannya ke Releases.
