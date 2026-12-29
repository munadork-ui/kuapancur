# Website Pelayanan KUA Kecamatan Pancur

Stack teknologi:
- **Frontend**: HTML/CSS/JS modular statis — di-host di **Vercel** melalui **GitHub**
- **Backend API**: **Google Apps Script** (`Code.gs`)
- **Database**: **Google Spreadsheet** (otomatis membuat sheet `Config` dan `Pendaftar`)

## Struktur File

```text
kua-pancur/
├── index.html       # Halaman website luar (Home, Profil, Artikel, Layanan, Arsip, Daftar, Masuk, Kontak)
├── admin.html       # Panel Admin KUA
├── bimwin.html      # Panel Akun Peserta Bimwin (Catin)
├── css/
│   └── style.css    # Styling terpadu (responsive desktop, tablet, HP & mode cetak)
├── js/
│   ├── config.js    # Konfigurasi URL API, konstanta layanan, dan helper penyimpanan
│   ├── icons.js     # Kumpulan ikon SVG & injeksi ikon otomatis
│   ├── app.js       # Logika halaman website luar
│   ├── admin.js     # Logika Panel Admin
│   └── bimwin.js    # Logika Panel Akun Bimwin (Ujian, Modul, Sertifikat)
├── Code.gs          # Kode backend untuk Google Apps Script
└── README.md        # Panduan setup & deploy
```

---

## Langkah 1: Setup Google Spreadsheet & Apps Script

1. Buka [Google Sheets](https://sheets.google.com) dan buat **Spreadsheet baru** (misal beri nama `Database KUA Pancur`).
2. Klik menu **Ekstensi (Extensions)** → **Apps Script**.
3. Hapus semua kode bawaan di editor, lalu salin dan tempel seluruh isi file `Code.gs` ke dalamnya.
4. Klik ikon **Simpan (Save)**.
5. *(Opsional tapi disarankan)* Atur kata sandi admin:
   - Klik ikon **Setelan Proyek (Project Settings)** di sidebar kiri Apps Script.
   - Gulir ke bawah ke bagian **Properti Skrip (Script Properties)** → klik **Tambahkan properti skrip**.
   - Properti: `ADMIN_PASSWORD` | Nilai: *(kata sandi admin pilihan Anda; jika tidak diisi, default-nya `admin123`)*.
6. Klik tombol **Terapkan (Deploy)** di kanan atas → **Deployment baru (New deployment)**:
   - Pilih jenis: **Aplikasi Web (Web app)**.
   - **Jalankan sebagai (Execute as)**: `Saya (Me)`.
   - **Yang memiliki akses (Who has access)**: `Siapa saja (Anyone)`.
   - Klik **Terapkan (Deploy)** dan berikan izin akses (Authorize access) ke akun Google Anda.
7. **Salin URL Aplikasi Web** yang berakhiran `/exec`.

---

## Langkah 2: Hubungkan `js/config.js` dengan URL Apps Script

1. Buka file `js/config.js`.
2. Ubah baris `const API = "";` menjadi URL `/exec` dari Langkah 1, misalnya:
   ```js
   const API = "https://script.google.com/macros/s/AKfycbx.../exec";
   ```
3. Simpan `js/config.js`.

---

## Langkah 3: Push ke GitHub & Deploy di Vercel

1. Buat repository baru di **GitHub** (misalnya `kua-pancur`).
2. Unggah / `git push` seluruh isi folder proyek (`index.html`, `admin.html`, `bimwin.html`, `css/`, `js/`, `Code.gs`, `README.md`).
3. Buka [Vercel](https://vercel.com), klik **Add New → Project**, lalu pilih repository GitHub `kua-pancur`.
4. Karena ini website statis murni:
   - **Framework Preset**: `Other`
   - **Build Command**: *(kosongkan)*
   - **Output Directory**: `.` *(atau kosongkan)*
5. Klik **Deploy**. Website KUA Kecamatan Pancur siap diakses online!
