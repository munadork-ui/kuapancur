# Panduan Pemasangan & Deploy — Panel Admin KUA Kecamatan Pancur

Paket ini berisi file siap pakai untuk menjalankan **Panel Admin KUA Kecamatan Pancur** tanpa mengubah tampilan `index.html` asli Anda.

## Isi Paket ZIP
- `admin.html` — Panel Admin lengkap & responsif (Desktop/Tablet/HP) dengan mode Terang/Gelap dan jam WIB live.
- `Code.gs` — Backend Google Apps Script (terhubung ke Google Spreadsheet).
- `PANDUAN.md` — Panduan langkah demi langkah ini.

> **Catatan:** Letakkan file `index.html` asli Anda di folder/repositori yang sama dengan `admin.html`.

---

## Langkah 1 — Siapkan Google Spreadsheet & Apps Script
1. Buat atau buka **Google Spreadsheet** baru untuk database KUA.
2. Klik menu **Ekstensi > Apps Script**.
3. Hapus kode default, lalu tempel seluruh isi file `Code.gs` ke editor dan simpan.
4. Buka **Setelan Proyek** (ikon roda gigi di kiri) > **Properti Skrip** > **Tambahkan properti skrip**:
   - **Properti:** `ADMIN_PASSWORD`
   - **Nilai:** kata sandi admin pilihan Anda (minimal 10 karakter).
5. Kembali ke editor, pilih fungsi `setup` lalu klik **Jalankan** (setujui izin akses bila diminta). Ini akan membuat sheet `Konten` dan `Pendaftar` otomatis.

## Langkah 2 — Deploy Web App Apps Script
1. Klik tombol **Terapkan (Deploy) > Deployment baru**.
2. Pilih jenis **Aplikasi web (Web app)**.
3. Atur:
   - **Jalankan sebagai:** Saya (akun Google Anda)
   - **Yang memiliki akses:** Siapa saja (Anyone)
4. Klik **Terapkan**, lalu **salin URL Web App** (berakhiran `/exec`).

## Langkah 3 — Hubungkan `admin.html` (dan `index.html`)
1. Buka `admin.html` dengan teks editor.
2. Temukan baris di bagian atas:
   ```js
   const API = "";
   ```
   Ubah menjadi:
   ```js
   const API = "https://script.google.com/macros/s/XXXX/exec";
   ```
3. Lakukan hal yang sama pada `const API = "";` di file `index.html` Anda agar data depan dan admin sinkron.

## Langkah 4 — Upload ke GitHub & Deploy via Vercel
1. Upload `admin.html` dan `index.html` ke repositori GitHub Anda.
2. Vercel akan otomatis membangun ulang situs Anda.
3. Akses halaman publik di `https://domain-anda.vercel.app/` dan akses panel admin di:
   - `https://domain-anda.vercel.app/admin.html`
4. Masuk menggunakan nilai `ADMIN_PASSWORD` yang telah diatur di Apps Script.
