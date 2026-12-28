# Sistem Pelayanan Administrasi KUA Kecamatan Pancur (HTML/JS + Google Apps Script + Vercel)

Paket ini siap di-deploy ke **GitHub + Vercel** dengan backend **Google Apps Script + Google Sheets**.

## 1. Setup Google Sheets & Apps Script
1. Buat **Google Sheets** baru di Google Drive (misal: `DB_KUA_PANCUR`).
2. Klik menu **Extensions → Apps Script**.
3. Hapus kode bawaan, lalu salin seluruh isi file **`Code.gs`** ke dalam editor.
4. Pilih fungsi **`setupDatabase`** di dropdown atas, lalu klik **Run** (berikan izin akses Google Account saat diminta).
5. Klik **Deploy → New deployment**:
   - Type: **Web app**
   - Execute as: **Me**
   - Who has access: **Anyone**
6. Salin **Web app URL** yang muncul (berakhiran `/exec`).
   > *Catatan:* Membuka URL `/exec` langsung di browser hanya menampilkan JSON status API (`"API aktif..."`). Itu normal. Tampilan website diakses lewat URL Vercel.

## 2. Hubungkan ke `config.js`
Buka file **`config.js`**, lalu tempel URL `/exec` tersebut ke dalam `GAS_API_URL`:
```js
window.KUA_CONFIG = {
  GAS_API_URL: "https://script.google.com/macros/s/XXXX/exec",
  INSTANSI: "KUA Kecamatan Pancur",
  KABUPATEN: "Kabupaten Rembang",
  KKM_DEFAULT: 70
};
```

## 3. Deploy ke GitHub & Vercel
1. Buat repository baru di **GitHub** (misal: `kua-pancur-web`).
2. Upload file: `index.html`, `config.js`, `vercel.json`, dan `README.md`.
3. Masuk ke **Vercel** → **Add New Project** → impor repository GitHub tersebut → klik **Deploy**.
4. Login awal Panel Admin:
   - Username: `admin`
   - Password: `admin123` (segera ubah di menu **Settings**).
