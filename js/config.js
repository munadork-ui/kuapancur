// =========================================================================
// KONFIGURASI UTAMA WEBSITE KUA KECAMATAN PANCUR
// =========================================================================
// GANTI dengan URL Web App Google Apps Script (berakhiran /exec) jika ingin
// menyimpan data ke Google Spreadsheet.
// Jika kosong (""), website berjalan otomatis menggunakan penyimpanan lokal browser (localStorage).
const API = "https://script.google.com/macros/s/AKfycbyb5OeuJRYuIlTnlEV0lEn7szyRagRELJ8HqbbGvvvlT5-oxXCErHYdWjeqN74myfdfaA/exec";

const post = b =>
  fetch(API, { method: "POST", body: JSON.stringify(b) })
    .then(x => x.json())
    .then(j => {
      if (!j.ok) throw new Error(j.error);
      return j;
    });

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const esc = t =>
  String(t ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

const DEFAULT_LOGO = "img/logo-kua.png";

const DEFAULT_ID = {
  kepala: "Cholid Abdullah, S.Ud, M.Ud.",
  alamat: "Jalan Raya Lasem, Jl. Jatirogo No. KM.03, Tiang, Kec. Pancur, Kabupaten Rembang, Jawa Tengah 59262",
  hp: "089670007531",
  email: "pancurkua@gmail.com",
  website: "",
  visi: "Terwujudnya masyarakat Kecamatan Pancur yang taat beragama, rukun, cerdas, dan sejahtera lahir batin.",
  sambutan:
    "Selamat datang di portal resmi pelayanan KUA Kecamatan Pancur. Kami berkomitmen menghadirkan pelayanan nikah, bimbingan keluarga, dan administrasi keagamaan yang cepat, transparan, dan ramah masyarakat.",
  fotoKepala: "",
  prestasi: "Penilaian Pelayanan Publik Prima Tingkat Kabupaten Rembang.",
  jamKerja: "Senin–Kamis 07.30–16.00 WIB\nJumat 07.30–16.30 WIB"
};

const SERVICE_GROUPS = ["Nikah dan rujuk", "Keluarga", "Masjid dan musala", "Wakaf", "Lainnya"];
const SERVICES = [
  "Pendaftaran Nikah|Bimbingan Perkawinan (Bimwin)|Penerbitan Buku Nikah Pengganti|Legalisasi Buku Nikah|Pencatatan Isbat Nikah|Rekomendasi Nikah (Numpang Nikah)|Perbaikan dan Perubahan Data Nikah|Pernikahan Campuran (WNA)|Surat Keterangan Status Pernikahan|Surat Keterangan Berwakil Wali (Taukil Wali)|Pendaftaran Bukti Nikah Luar Negeri|Pencatatan Perjanjian Perkawinan|Pencatatan Rujuk",
  "Konsultasi Keluarga Sakinah|Konsultasi dan Mediasi Keluarga",
  "Pendaftaran Nomor Identitas Masjid/Musala|Perubahan Data Masjid/Musala|Surat Rekomendasi Bantuan Masjid/Musala|Perubahan Status Musala Menjadi Masjid",
  "Pembuatan Salinan AIW/APAIW|Surat Pengantar Permohonan Penggantian Nazhir|Persyaratan Akta Ikrar Wakaf",
  "Konsultasi Hukum Islam|Kalibrasi Arah Kiblat|Pendampingan Produk Halal|Deteksi Dini Konflik Sosial Berdimensi Keagamaan|Surat Rekomendasi Bantuan Keagamaan|Bukti Daftar Majelis Taklim (TDMT)"
];

const ALL_SERVICE_NAMES = SERVICES.flatMap(g => g.split("|"));
const ARSIP_LIST = [
  "Data Nikah",
  "Data Wakaf",
  "Data Zakat",
  "Data Tempat Ibadah",
  "Data Majelis Taklim",
  "Data Pondok Pesantren",
  "Data TPQ & Madin",
  "Foto",
  "Video"
];

function seedDefaults(D) {
  D.rows = D.rows || {};
  if (!D.rows["Pre-test"] || !D.rows["Pre-test"].length) {
    D.rows["Pre-test"] = [
      ["Batas minimal pendaftaran nikah di KUA sebelum akad adalah...", "A. 3 hari kerja|B. 7 hari kerja|C. 10 hari kerja|D. 14 hari kerja", "C"],
      ["Biaya pencatatan nikah di KUA pada hari dan jam kerja adalah...", "A. Rp0 (Gratis)|B. Rp300.000|C. Rp600.000|D. Rp1.000.000", "A"]
    ];
  }
  if (!D.rows["Post-test"] || !D.rows["Post-test"].length) {
    D.rows["Post-test"] = [
      ["Tujuan utama Bimbingan Perkawinan (Bimwin) adalah...", "A. Mempersulit proses nikah|B. Membekali calon pengantin membangun keluarga sakinah|C. Mengganti wali nikah|D. Menentukan mahar", "B"],
      ["Salah satu pilar keluarga sakinah menurut Kemenag adalah...", "A. Saling menghormati dan bermusyawarah|B. Tidak berkomunikasi|C. Menghindari tanggung jawab|D. Menunda pencatatan", "A"]
    ];
  }
  if (!D.rows.Modul || !D.rows.Modul.length) {
    D.rows.Modul = [
      ["Fondasi Keluarga Sakinah & Komunikasi Pasangan", "Komunikasi efektif, saling memahami peran suami-istri, dan manajemen konflik rumah tangga secara sehat dan Islami.", ""]
    ];
  }
  return D;
}

function loadLocalData() {
  let D = {};
  try {
    D = JSON.parse(localStorage.getItem("kua") || "{}");
  } catch (e) {}
  return seedDefaults(D);
}

function loadLocalPendaftar() {
  try {
    return JSON.parse(localStorage.getItem("kua_pendaftar") || "[]");
  } catch (e) {
    return [];
  }
}

function saveLocalData(D, P) {
  try {
    localStorage.setItem("kua", JSON.stringify(D));
    if (P) localStorage.setItem("kua_pendaftar", JSON.stringify(P));
  } catch (e) {}
}

function dlFile(name, content, mime) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([content], { type: mime }));
  a.download = name;
  a.click();
}

function csvFromRows(headers, rows) {
  const qv = v => `"${String(v ?? "").replace(/"/g, '""')}"`;
  return [headers.map(qv).join(","), ...rows.map(r => r.map(qv).join(","))].join("\n");
}
