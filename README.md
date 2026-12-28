# Panduan Lengkap: Website dengan Google Apps Script, Sheets / Supabase, GitHub & Vercel

Template ini dirancang agar Anda bisa langsung membangun dan meluncurkan website full-stack **tanpa biaya server** menggunakan:
1. **Frontend**: HTML, CSS, JavaScript (di-hosting di **Vercel** + terhubung ke **GitHub** dan domain Anda).
2. **Backend / API**: **Google Apps Script** (`Code.gs`).
3. **Database**: Pilih salah satu:
   - **Opsi A (Paling Cepat & Gratis)**: **Google Sheets** (langsung terhubung dengan Google Apps Script).
   - **Opsi B (Lebih Skalabel / SQL)**: **Supabase** (PostgreSQL + REST API).

---

## Struktur Folder

```text
starter-website-gas-vercel/
├── index.html          # Halaman utama website
├── style.css           # Tampilan modern responsif + mode Gelap/Terang
├── config.js           # Pengaturan URL API (GAS / Supabase)
├── app.js              # Logika CRUD, jam WIB, dan fallback mode demo
├── vercel.json         # Konfigurasi deployment & header Vercel
├── .gitignore          # Daftar file yang diabaikan Git
├── README.md           # Panduan ini
└── backend/
    ├── Code.gs             # Script backend untuk Google Apps Script + Sheets
    └── supabase_schema.sql # Skema tabel SQL jika memilih Supabase
```

---

## Langkah 1: Siapkan Database & Backend

### Opsi A: Google Sheets + Google Apps Script (Direkomendasikan untuk Mulai Cepat)
1. Buka **Google Sheets** dan buat spreadsheet baru (misal: `Database Website`).
2. Klik menu **Extensions → Apps Script**.
3. Hapus kode bawaan di `Code.gs`, lalu salin seluruh isi file `backend/Code.gs` dari folder ini.
4. Klik **Save (Ctrl+S)**.
5. Jalankan fungsi `setupSheet` sekali untuk membuat sheet & header otomatis (izinkan akses saat diminta).
6. Klik **Deploy → New deployment**:
   - **Select type**: `Web app`
   - **Execute as**: `Me`
   - **Who has access**: `Anyone`
7. Klik **Deploy**, lalu salin **Web App URL** yang berakhiran `/exec`.

> **Penting:** Setiap kali Anda mengubah kode di `Code.gs`, Anda harus membuat **New deployment** (atau Manage deployments → edit → **New version**) agar perubahan aktif.

### Opsi B: Supabase (Jika Ingin Database SQL / Lebih Cepat)
1. Login ke [supabase.com](https://supabase.com) dan buat proyek baru.
2. Buka menu **SQL Editor**, lalu jalankan isi file `backend/supabase_schema.sql`.
3. Buka **Project Settings → API**, lalu salin:
   - **Project URL**
   - **anon public key**

---

## Langkah 2: Hubungkan Frontend (`config.js`)

Buka file `config.js` di folder utama dan isi sesuai database pilihan Anda:

```javascript
window.APP_CONFIG = {
  // Pilih: "DEMO" | "GAS" | "SUPABASE"
  DATA_MODE: "GAS",

  // Isi jika menggunakan Google Apps Script (Opsi A)
  GAS_WEB_APP_URL: "https://script.google.com/macros/s/XXXXXXX/exec",

  // Isi jika menggunakan Supabase (Opsi B)
  SUPABASE_URL: "https://xxxxxxxx.supabase.co",
  SUPABASE_ANON_KEY: "your-anon-public-key",

  // Nama tabel (default untuk Supabase)
  TABLE_NAME: "items"
};
```

*Tips:* Jika `GAS_WEB_APP_URL` masih kosong atau `DATA_MODE` diset ke `"DEMO"`, website tetap berjalan lancar menggunakan penyimpanan lokal browser (`localStorage`) untuk keperluan uji coba desain.

---

## Langkah 3: Upload ke GitHub

Karena Anda sudah memiliki akun GitHub:
1. Buat repository baru di GitHub (misal: `website-saya`), set ke **Public** atau **Private**.
2. Upload seluruh file proyek (kecuali folder zip mentahnya) ke repository tersebut:
   - **Cara mudah (web browser):** Klik **uploading an existing file**, lalu tarik semua file di dalam folder `starter-website-gas-vercel/` ke GitHub → klik **Commit changes**.
   - **Cara terminal (Git CLI):**
     ```bash
     git init
     git add .
     git commit -m "Initial commit: starter website GAS + Vercel"
     git branch -M main
     git remote add origin https://github.com/USERNAME/NAMA-REPO.git
     git push -u origin main
     ```

---

## Langkah 4: Deploy ke Vercel & Hubungkan Domain

1. Login ke [vercel.com](https://vercel.com) menggunakan akun GitHub Anda.
2. Klik **Add New… → Project**.
3. Pilih repository GitHub yang baru saja Anda buat → klik **Import**.
4. Pada pengaturan build:
   - **Framework Preset**: `Other`
   - **Root Directory**: `./`
   - **Build Command**: *(kosongkan)*
   - **Output Directory**: *(kosongkan)*
5. Klik **Deploy**. Tunggu beberapa detik hingga URL `*.vercel.app` aktif.
6. **Hubungkan Domain Anda**:
   - Buka tab **Settings → Domains** di proyek Vercel.
   - Masukkan domain Anda (misal: `namadomain.com`), lalu klik **Add**.
   - Ikuti instruksi record DNS (`A record` / `CNAME`) yang ditampilkan Vercel di penyedia domain Anda.
   - Tunggu propagasi DNS selesai (biasanya 5–30 menit), HTTPS/SSL akan aktif otomatis.

---

## Troubleshooting Umum

1. **Muncul teks JSON mentah saat membuka URL Apps Script**: Itu normal! URL `/exec` adalah endpoint API, bukan tampilan website. Website yang dibuka pengguna adalah domain Vercel Anda.
2. **Error CORS saat mengirim data ke Google Apps Script**: Template ini sudah menggunakan `Content-Type: text/plain;charset=utf-8` saat `POST` agar tidak memicu preflight CORS error di browser.
3. **Data tidak masuk ke Spreadsheet**: Pastikan Anda sudah menyetel **Who has access: Anyone** saat Deploy Web App di Google Apps Script, dan pastikan URL di `config.js` berakhiran `/exec` (bukan `/dev`).
