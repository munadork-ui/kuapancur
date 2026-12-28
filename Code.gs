/**
 * Backend Google Apps Script (API) - Sistem Pelayanan KUA Kecamatan Pancur, Kabupaten Rembang
 * Database: Google Sheets (Otomatis dibuat saat fungsi setupDatabase() dijalankan)
 * Deploy: Web App -> Execute as: Me -> Who has access: Anyone
 */

const SHEET_NAMES = {
  CONFIG: 'Config',
  USERS_ADMIN: 'AdminUsers',
  CATIN: 'PendaftarBimwin',
  LAYANAN: 'Layanan',
  ARTIKEL: 'Artikel',
  ARSIP: 'ArsipData',
  SOAL: 'BankSoal',
  MODUL: 'ModulBimwin',
  IDENTITAS: 'IdentitasKUA'
};

function getSpreadsheet() {
  return SpreadsheetApp.getActiveSpreadsheet();
}

function getOrCreateSheet(name, headers) {
  const ss = getSpreadsheet();
  let sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    if (headers && headers.length) {
      sh.getRange(1, 1, 1, headers.length).setValues([headers]);
      sh.getRange(1, 1, 1, headers.length).setFontWeight('bold').setBackground('#065f46').setFontColor('#ffffff');
      sh.setFrozenRows(1);
    }
  }
  return sh;
}

/**
 * Jalankan fungsi ini SEKALI dari editor Apps Script untuk membuat semua tab database.
 */
function setupDatabase() {
  getOrCreateSheet(SHEET_NAMES.CONFIG, ['key', 'value']);
  const adminSh = getOrCreateSheet(SHEET_NAMES.USERS_ADMIN, ['id', 'username', 'password', 'nama', 'role', 'updated_at']);
  if (adminSh.getLastRow() === 1) {
    adminSh.appendRow(['ADM-001', 'admin', hashPassword('admin123'), 'Administrator KUA Pancur', 'superadmin', new Date().toISOString()]);
  }

  getOrCreateSheet(SHEET_NAMES.CATIN, [
    'id', 'nik_pria', 'nama_pria', 'nik_wanita', 'nama_wanita',
    'email', 'no_hp', 'no_daftar_nikah', 'alamat', 'password_hash',
    'pretest_score', 'modul_selesai', 'posttest_score', 'status_lulus',
    'no_sertifikat', 'created_at'
  ]);

  getOrCreateSheet(SHEET_NAMES.LAYANAN, ['id', 'judul', 'kategori', 'deskripsi', 'file_url', 'updated_at']);
  getOrCreateSheet(SHEET_NAMES.ARTIKEL, ['id', 'judul', 'kategori', 'isi', 'gambar_url', 'tanggal', 'status']);
  getOrCreateSheet(SHEET_NAMES.ARSIP, ['id', 'kategori', 'judul', 'tahun', 'keterangan', 'file_url', 'updated_at']);
  getOrCreateSheet(SHEET_NAMES.SOAL, ['id', 'tipe', 'pertanyaan', 'opsi_a', 'opsi_b', 'opsi_c', 'opsi_d', 'kunci']);
  getOrCreateSheet(SHEET_NAMES.MODUL, ['id', 'judul', 'tipe', 'url_atau_isi', 'durasi_detik', 'urutan']);
  const idSh = getOrCreateSheet(SHEET_NAMES.IDENTITAS, ['key', 'value']);
  if (idSh.getLastRow() === 1) {
    const defaults = [
      ['nama_instansi', 'KUA Kecamatan Pancur'],
      ['kabupaten', 'Kabupaten Rembang'],
      ['kepala_kua', 'H. Ahmad Fauzi, S.Ag.'],
      ['sambutan', 'Selamat datang di portal pelayanan administrasi terpadu KUA Kecamatan Pancur.'],
      ['alamat', 'Jl. Raya Pancur - Lasem No. 12, Pancur, Kabupaten Rembang, Jawa Tengah'],
      ['no_hp', '081234567890'],
      ['email', 'kuapancur@kemenag.go.id'],
      ['website', 'https://kuapancur.vercel.app'],
      ['visi', 'Terwujudnya pelayanan keagamaan yang prima, transparan, dan berbasis digital.'],
      ['misi', '1. Meningkatkan kualitas layanan nikah dan rujuk.\n2. Memperkuat bimbingan perkawinan.\n3. Digitalisasi arsip keagamaan.'],
      ['jam_layanan', 'Senin - Kamis: 07.30 - 16.00 WIB | Jumat: 07.30 - 16.30 WIB'],
      ['kkm_bimwin', '70'],
      ['logo_kemenag', ''],
      ['logo_kantor', ''],
      ['menu_artikel', 'ON'],
      ['menu_arsip', 'ON'],
      ['menu_daftar', 'ON']
    ];
    idSh.getRange(2, 1, defaults.length, 2).setValues(defaults);
  }

  return { ok: true, message: 'Database KUA Pancur berhasil diinisialisasi.' };
}

function hashPassword(plain) {
  const raw = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(plain) + 'KUA_PANCUR_SALT');
  return raw.map(b => ('0' + (b & 0xff).toString(16)).slice(-2)).join('');
}

function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function sheetToObjects(sheetName) {
  const sh = getSpreadsheet().getSheetByName(sheetName);
  if (!sh || sh.getLastRow() < 2) return [];
  const data = sh.getDataRange().getValues();
  const headers = data[0];
  return data.slice(1).map((row, idx) => {
    const obj = { _row: idx + 2 };
    headers.forEach((h, i) => obj[h] = row[i]);
    return obj;
  });
}

function kvToObject(sheetName) {
  const rows = sheetToObjects(sheetName);
  const out = {};
  rows.forEach(r => { if (r.key) out[r.key] = r.value; });
  return out;
}

function setKvValue(sheetName, key, value) {
  const sh = getSpreadsheet().getSheetByName(sheetName);
  const data = sh.getDataRange().getValues();
  for (let i = 1; i < data.length; i++) {
    if (String(data[i][0]) === String(key)) {
      sh.getRange(i + 1, 2).setValue(value);
      return;
    }
  }
  sh.appendRow([key, value]);
}

function doGet(e) {
  try {
    const action = (e && e.parameter && e.parameter.action) ? e.parameter.action : 'status';
    if (action === 'status') {
      return jsonResponse({ ok: true, service: 'API KUA Kecamatan Pancur', message: 'API aktif. Buka antarmuka web melalui URL Vercel Anda.' });
    }
    if (action === 'bootstrap') {
      return jsonResponse({
        ok: true,
        identitas: kvToObject(SHEET_NAMES.IDENTITAS),
        layanan: sheetToObjects(SHEET_NAMES.LAYANAN),
        artikel: sheetToObjects(SHEET_NAMES.ARTIKEL),
        arsip: sheetToObjects(SHEET_NAMES.ARSIP),
        soal: sheetToObjects(SHEET_NAMES.SOAL),
        modul: sheetToObjects(SHEET_NAMES.MODUL)
      });
    }
    if (action === 'listCatin') {
      const catin = sheetToObjects(SHEET_NAMES.CATIN).map(c => { delete c.password_hash; return c; });
      return jsonResponse({ ok: true, data: catin });
    }
    if (action === 'backup') {
      const backup = {};
      Object.values(SHEET_NAMES).forEach(name => {
        backup[name] = sheetToObjects(name);
      });
      return jsonResponse({ ok: true, exported_at: new Date().toISOString(), data: backup });
    }
    return jsonResponse({ ok: false, error: 'Action GET tidak dikenal: ' + action });
  } catch (err) {
    return jsonResponse({ ok: false, error: err.message });
  }
}

function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents || '{}');
    const action = body.action || '';

    if (action === 'registerCatin') {
      const d = body.data || {};
      const sh = getSpreadsheet().getSheetByName(SHEET_NAMES.CATIN);
      const existing = sheetToObjects(SHEET_NAMES.CATIN);
      if (existing.some(r => String(r.nik_pria) === String(d.nik_pria))) {
        return jsonResponse({ ok: false, error: 'NIK Pria sudah terdaftar.' });
      }
      const id = 'BIM-' + Date.now().toString().slice(-6);
      sh.appendRow([
        id, String(d.nik_pria || ''), d.nama_pria || '', String(d.nik_wanita || ''), d.nama_wanita || '',
        d.email || '', d.no_hp || '', d.no_daftar_nikah || '', d.alamat || '',
        hashPassword(d.password || ''), '', '0', '', 'BELUM', '', new Date().toISOString()
      ]);
      return jsonResponse({ ok: true, message: 'Pendaftaran Bimwin berhasil.', id: id });
    }

    if (action === 'login') {
      const { role, username, password } = body;
      const hash = hashPassword(password || '');
      if (role === 'admin') {
        const admins = sheetToObjects(SHEET_NAMES.USERS_ADMIN);
        const found = admins.find(a => String(a.username) === String(username) && String(a.password) === hash);
        if (!found) return jsonResponse({ ok: false, error: 'Username atau password admin salah.' });
        return jsonResponse({ ok: true, role: 'admin', user: { id: found.id, username: found.username, nama: found.nama } });
      } else {
        const catins = sheetToObjects(SHEET_NAMES.CATIN);
        const found = catins.find(c => (String(c.nik_pria) === String(username) || String(c.nik_wanita) === String(username)) && String(c.password_hash) === hash);
        if (!found) return jsonResponse({ ok: false, error: 'NIK atau password Catin salah.' });
        delete found.password_hash;
        return jsonResponse({ ok: true, role: 'catin', user: found });
      }
    }

    if (action === 'submitExam') {
      const { id, type, score } = body;
      const sh = getSpreadsheet().getSheetByName(SHEET_NAMES.CATIN);
      const rows = sheetToObjects(SHEET_NAMES.CATIN);
      const target = rows.find(r => r.id === id);
      if (!target) return jsonResponse({ ok: false, error: 'Akun Catin tidak ditemukan.' });
      const identitas = kvToObject(SHEET_NAMES.IDENTITAS);
      const kkm = Number(identitas.kkm_bimwin || 70);
      if (type === 'pretest') {
        sh.getRange(target._row, 11).setValue(Number(score));
      } else if (type === 'modul') {
        sh.getRange(target._row, 12).setValue('1');
      } else if (type === 'posttest') {
        const lulus = Number(score) >= kkm;
        sh.getRange(target._row, 13).setValue(Number(score));
        sh.getRange(target._row, 14).setValue(lulus ? 'LULUS' : 'TIDAK LULUS');
        if (lulus && !target.no_sertifikat) {
          sh.getRange(target._row, 15).setValue('SRT-KUA-PNCR-' + new Date().getFullYear() + '-' + String(target._row).padStart(4, '0'));
        }
      }
      return jsonResponse({ ok: true, message: 'Progres tersimpan.' });
    }

    if (action === 'saveIdentitas') {
      const updates = body.data || {};
      Object.keys(updates).forEach(k => setKvValue(SHEET_NAMES.IDENTITAS, k, updates[k]));
      return jsonResponse({ ok: true, message: 'Identitas & tampilan diperbarui.' });
    }

    if (action === 'addRecord') {
      const { sheet, record } = body;
      const sh = getSpreadsheet().getSheetByName(sheet);
      if (!sh) return jsonResponse({ ok: false, error: 'Sheet tidak ditemukan: ' + sheet });
      const headers = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0];
      const row = headers.map(h => h === 'id' ? (record.id || (sheet.slice(0,3).toUpperCase() + '-' + Date.now().toString().slice(-5))) : (record[h] !== undefined ? record[h] : ''));
      sh.appendRow(row);
      return jsonResponse({ ok: true, message: 'Data berhasil ditambahkan.' });
    }

    if (action === 'deleteRecord') {
      const { sheet, id } = body;
      const sh = getSpreadsheet().getSheetByName(sheet);
      const rows = sheetToObjects(sheet);
      const target = rows.find(r => String(r.id) === String(id));
      if (!target) return jsonResponse({ ok: false, error: 'Data tidak ditemukan.' });
      sh.deleteRow(target._row);
      return jsonResponse({ ok: true, message: 'Data dihapus.' });
    }

    if (action === 'resetCatinPassword') {
      const { id, newPassword } = body;
      const sh = getSpreadsheet().getSheetByName(SHEET_NAMES.CATIN);
      const rows = sheetToObjects(SHEET_NAMES.CATIN);
      const target = rows.find(r => String(r.id) === String(id));
      if (!target) return jsonResponse({ ok: false, error: 'Akun Catin tidak ditemukan.' });
      sh.getRange(target._row, 10).setValue(hashPassword(newPassword));
      return jsonResponse({ ok: true, message: 'Password Catin berhasil direset.' });
    }

    if (action === 'resetAdminAuth') {
      const { newUsername, newPassword } = body;
      const sh = getSpreadsheet().getSheetByName(SHEET_NAMES.USERS_ADMIN);
      if (newUsername) sh.getRange(2, 2).setValue(newUsername);
      if (newPassword) sh.getRange(2, 3).setValue(hashPassword(newPassword));
      sh.getRange(2, 6).setValue(new Date().toISOString());
      return jsonResponse({ ok: true, message: 'Akun admin diperbarui.' });
    }

    return jsonResponse({ ok: false, error: 'Action POST tidak dikenal: ' + action });
  } catch (err) {
    return jsonResponse({ ok: false, error: err.message });
  }
}
