// Menu, halaman tambahan, pencarian, dan mode gelap
(() => {
  // [id, label, ikon, sumber data: kategori tabel (Agenda/Data) atau nama panduan layanan]
  const MENUS = {
    Agenda: [["akad","Akad Nikah","heart","Jadwal Nikah"],["ag-bimwin","BIMWIN/BRUS","book","Agenda BIMWIN"],["penyuluhan","Penyuluhan","news","Agenda Penyuluhan"],["ikrar","Ikrar Wakaf","doc","Agenda Ikrar Wakaf"]],
    Data: [["d-nikah","Data Nikah","ring","Data Nikah"],["d-layanan","Data Layanan","dashboard","Data Layanan"],["d-usia","Data Usia Catin","clock","Data Usia Catin"],["d-u19","Catin Usia <19 Tahun","shield","Catin Usia <19"],["d-bimwin","Data BIMWIN & BRUS","book","Data BIMWIN"],["d-masjid","Data Masjid & Musholla","mosque","Data Tempat Ibadah"],["d-taklim","Data Majelis Taklim","people","Data Majelis Taklim"],["d-wilayah","Data Wilayah","land","Wilayah Kerja"],["d-wakaf","Data Wakaf","doc","Data Wakaf"]],
    Layanan: [["cek","Cek Status Berkas","globe",""],["kartu","Kartu Nikah Digital","doc"],["rekomendasi","Rekomendasi Nikah","star"],["skpm","Surat Keterangan Pernah Menikah","doc","Surat Keterangan Status Pernikahan"]],
    PTSP: [["pernikahan","Daftar Nikah","heart"],["legalisir","Legalisir Buku Nikah","stamp"],["duplikat","Duplikat Buku Nikah","doc"],["wakaf","Wakaf","land"],["kemasjidan","Kemasjidan","mosque"],["perbaikan","Perbaikan Data Nikah","pen","Perbaikan dan Perubahan Data Nikah"],["luar-negeri","Nikah Luar Negeri","globe","Pendaftaran Bukti Nikah Luar Negeri"],["konsultasi","Konsultasi Keluarga","talk","Konsultasi Keluarga Sakinah"],["mediasi","Mediasi Keluarga","talk","Konsultasi dan Mediasi Keluarga"],["isbat","Isbat Nikah","scale","Pencatatan Isbat Nikah"],["rujuk","Rujuk","loop","Pencatatan Rujuk"],["taukil","Taukil Wali","people","Surat Keterangan Berwakil Wali (Taukil Wali)"],["perjanjian","Perjanjian Perkawinan","doc","Pencatatan Perjanjian Perkawinan"]],
    Profil: [["tentang","Tentang KUA","shield"],["struktur","Struktur Organisasi","people"],["wilayah","Wilayah Kerja","land"],["kontak","Kontak","phone"],["privasi","Kebijakan Privasi","shield"],["admin","Input Data","settings"],["pengembang","Pengembang Web","pen"]]
  };
  const ikon = k => `<i class="mi"><svg viewBox="0 0 24 24"><path d="${SVG_PATHS[k]}"/></svg></i>`;
  const LABEL = { Layanan: '<p class="lbl on-l">ONLINE</p>', PTSP: '<p class="lbl off-l">OFFLINE</p>' };
  $("header nav").innerHTML = `<a href="#home">Beranda</a>` +
    Object.entries(MENUS).map(([m, l]) => `<details name="m"><summary>${m}</summary><div>${LABEL[m] || ""}${l.map(x => `<a href="#${x[0]}">${ikon(x[2])}<span>${esc(x[1])}</span></a>`).join("")}</div></details>`).join("") +
    `<button type="button" id="cari">Cari</button><button type="button" id="tema" aria-label="Ganti mode terang atau gelap">◐</button>`;

  const baru = [];
  Object.entries(MENUS).forEach(([m, l]) => l.forEach(x => {
    if (x[0] === "admin" || document.getElementById(x[0])) return;
    if (x[0] === "akad") { $("main").insertAdjacentHTML("beforeend", `<section id="akad"><h1 class="pg">Akad Nikah</h1><div class="isi"></div></section>`); return; }
    const tabel = m === "Agenda" || m === "Data";
    $("main").insertAdjacentHTML("beforeend", `<section id="${x[0]}"><h1 class="pg">${esc(x[1])}</h1><div class="isi"></div></section>`);
    baru.push({ id: x[0], src: x[3], tabel });
  }));

  const wa = `<p><a class="btn" href="https://wa.me/6289670007531" target="_blank" rel="noopener">Tanya petugas lewat WhatsApp</a></p>`;
  const tabelHtml = rows => `<div class="tbl-wrap"><table><tr><th>Nama / judul</th><th>Keterangan</th><th>Tanggal / lokasi</th></tr>${rows.map(r => `<tr><td>${esc(r[0])}</td><td>${esc(r[1])}</td><td>${esc(r[2])}</td></tr>`).join("")}</table></div>`;
  addEventListener("data", () => {
    const D = window.D, rows = D.rows || {};
    baru.forEach(p => {
      const el = $(`#${p.id} .isi`);
      if (p.tabel) {
        const r = rows[p.src] || [];
        el.innerHTML = r.length ? tabelHtml(r) : `<p class="mut">Data belum diisi.</p>`;
      } else {
        const g = (D.guide || {})[p.src], teks = typeof g === "string" ? g : g && g.teks;
        el.innerHTML = (p.id === "cek" ? "<p>Untuk menanyakan status berkas, hubungi petugas dan sebutkan nama pemohon serta tanggal pengajuan.</p>" : `<p style="white-space:pre-line">${esc(teks || "Persyaratan dan alur layanan ini belum diisi.")}</p>`) + wa;
      }
    });
    const ag = [["Akad Nikah","Jadwal Nikah"],["BIMWIN","Agenda BIMWIN"],["Penyuluhan","Agenda Penyuluhan"],["Ikrar Wakaf","Agenda Ikrar Wakaf"]]
      .flatMap(([n, k]) => (rows[k] || []).map(r => [n, r])).slice(0, 4);
    $("#dekat").innerHTML = ag.length
      ? ag.map(([n, r]) => `<div class="ag"><span class="badge">${n}</span><div><b>${esc(r[0])}</b><small>${esc(r[2] || r[1])}</small></div></div>`).join("")
      : `<p class="mut">Belum ada agenda.</p>`;
  });

  // "Input Data" membuka panel admin
  document.addEventListener("click", e => { if (e.target.closest('a[href="#admin"]')) location.href = "admin.html"; });
  $("#cari").onclick = () => { location.hash = "layanan"; setTimeout(() => $("#q").focus(), 50); };
  const root = document.documentElement;
  try { root.dataset.theme = localStorage.getItem("kua_tema") || "light"; } catch (e) { root.dataset.theme = "light"; }
  $("#tema").onclick = () => {
    root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
    try { localStorage.setItem("kua_tema", root.dataset.theme); } catch (e) {}
  };

  // Beranda: kotak utama di kiri, agenda terdekat di kanan
  const hero = $("#home > .hero");
  hero.insertAdjacentHTML("beforebegin", `<div class="atas"></div>`);
  $(".atas").append(hero);
  hero.insertAdjacentHTML("afterend", `<aside class="dekat"><h2>Agenda terdekat</h2><div id="dekat"></div><a href="#akad">Lihat semua agenda</a></aside>`);
})();
