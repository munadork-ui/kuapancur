# Aplikasi Website & Android KUA Kecamatan Pancur, Kabupaten Rembang

Paket lengkap siap deploy menggunakan **Vercel + Google Apps Script + Google Spreadsheet + GitHub Actions (APK Android)**.

## Isi File
- `index.html` — Antarmuka lengkap (Web Luar, Panel Admin, Portal Akun BIMWIN)
- `config.js` — Pengaturan URL API Google Apps Script
- `Code.gs` — Backend API untuk Google Apps Script + auto-init Google Spreadsheet
- `vercel.json` — Konfigurasi deployment Vercel
- `.github/workflows/build-apk.yml` — Workflow otomatis build APK Android (Capacitor WebView)

## Langkah Cepat Menjalankan
1. **Google Spreadsheet & Apps Script**
   - Buat Google Spreadsheet baru -> menu **Ekstensi** -> **Apps Script**.
   - Salin seluruh isi `Code.gs` lalu jalankan fungsi **`setupDatabase`** 1 kali.
   - Klik **Deploy** -> **New Deployment** -> **Web App** (*Execute as: Me*, *Who has access: Anyone*).
   - Salin URL Web App yang berakhiran `/exec`.
2. **Hubungkan ke Frontend**
   - Buka `config.js`, tempelkan URL Web App ke `API_URL`.
3. **Deploy ke Vercel**
   - Upload seluruh isi folder ini (kecuali `Code.gs` tidak masalah jika ikut) ke repository GitHub.
   - Buka Vercel -> **Add New Project** -> pilih repo GitHub tersebut -> **Deploy**.
4. **Build APK Android**
   - Di repository GitHub Anda, buka tab **Actions** -> pilih **Build Android APK - KUA Pancur** -> **Run workflow**.
   - Masukkan URL Vercel Anda -> tunggu selesai -> unduh file `KUA-Pancur-APK` (`app-debug.apk`).
