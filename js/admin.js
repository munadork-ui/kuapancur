// =========================================================================
// LOGIKA PANEL ADMIN KUA (admin.html)
// =========================================================================
(() => {
  let D = API ? seedDefaults({}) : loadLocalData();
  let P = API ? [] : loadLocalPendaftar();
  let PW = sessionStorage.getItem("kua_adm_pw") || "";

  const IC = {
    Dashboard: SVG_PATHS.dashboard,
    Bimwin: SVG_PATHS.heart,
    Identitas: SVG_PATHS.people,
    Pelayanan: SVG_PATHS.doc,
    Manajemen: SVG_PATHS.box,
    Tampilan: "M4 5h16v14H4zM4 9h16M9 9v10",
    Settings: SVG_PATHS.settings,
    "Backup & Restore": SVG_PATHS.backup,
    "Halaman Website": SVG_PATHS.globe,
    Logout: SVG_PATHS.logout
  };

  const MENU = [
    "Dashboard",
    "Bimwin",
    "Identitas",
    "Pelayanan",
    "Manajemen",
    "Tampilan",
    "Settings",
    "Backup & Restore",
    "Halaman Website",
    "Logout"
  ];
  const DATA_CATS = [
    "Data Nikah",
    "Data Wakaf",
    "Data Zakat",
    "Data Tempat Ibadah",
    "Data Majelis Taklim",
    "Data Pondok Pesantren",
    "Data TPQ & Madin",
    "Foto",
    "Video",
    "Artikel",
    "Jadwal Nikah",
    "Wilayah Kerja",
    "Agenda BIMWIN",
    "Agenda Penyuluhan",
    "Agenda Ikrar Wakaf",
    "Data Layanan",
    "Data Usia Catin",
    "Catin Usia <19",
    "Data BIMWIN",
    "Slider"
  ];
  const BIMWIN_TABS = ["Pendaftar", "Pre-test", "Modul", "Post-test", "Sertifikat"];

  let page = "Dashboard";
  let tab = "Pendaftar";
  let cat = DATA_CATS[0];
  const admMain = $("#am2");

  const pn = (h, cls = "") => `<div class="pn ${cls}">${h}</div>`;
  const sel = (id, list, v) =>
    `<select id="${id}" aria-label="Pilih">${list
      .map(x => `<option${x == v ? " selected" : ""}>${esc(x)}</option>`)
      .join("")}</select>`;
  const inp = (id, l, v, area, type = "text") =>
    `<label>${l}${area ? `<textarea id="${id}">${esc(v)}</textarea>` : `<input type="${type}" id="${id}" value="${esc(v)}">`}</label>`;

  const save = msgEl => {
    if (API) {
      post({ action: "save", pw: PW, data: D })
        .then(() => {
          if (msgEl) msgEl.textContent = "Tersimpan ke Google Spreadsheet.";
        })
        .catch(x => alert("Gagal menyimpan: " + x.message));
    } else {
      saveLocalData(D, P);
      if (msgEl) msgEl.textContent = "Tersimpan (mode lokal browser).";
    }
  };

  function crud(key, l1, l2, l3) {
    const R = ((D.rows ||= {})[key] ||= []);
    let edit = -1;
    admMain.insertAdjacentHTML(
      "beforeend",
      pn(
        `<div class="no-print">${inp("c1", l1, "")}${inp("c2", l2, "", 1)}${l3 ? inp("c3", l3, "") : ""}<div class="row-act"><button class="btn" id="cs">Simpan</button><button class="btn ghost" id="ce">Ekspor CSV</button><label class="btn ghost" style="margin:0;cursor:pointer">Impor JSON<input type="file" id="ci" accept=".json" hidden></label><button class="btn ghost" onclick="print()">Cetak</button></div></div>`
      ) +
        pn(
          R.length
            ? `<table><tr><th>${l1}</th><th>${l2}</th>${l3 ? `<th>${l3}</th>` : ""}<th class="no-print">Aksi</th></tr>${R.map(
                (r, i) =>
                  `<tr><td>${esc(r[0])}</td><td>${esc(r[1])}</td>${l3 ? `<td>${esc(r[2] || "")}</td>` : ""}<td class="no-print"><button class="btn ghost sm" data-e="${i}">Sunting</button> <button class="btn ghost sm" data-x="${i}">Hapus</button></td></tr>`
              ).join("")}</table>`
            : "Belum ada data. Isi formulir di atas lalu tekan Simpan."
        )
    );

    $("#cs").onclick = () => {
      const r = [$("#c1").value.trim(), $("#c2").value.trim()];
      if (l3) r.push($("#c3").value.trim());
      if (!r[0]) return;
      edit < 0 ? R.push(r) : (R[edit] = r);
      save();
      drawAdmin();
    };
    $("#ce").onclick = () =>
      dlFile(key.toLowerCase().replace(/\s+/g, "-") + ".csv", csvFromRows(l3 ? [l1, l2, l3] : [l1, l2], R), "text/csv");
    $("#ci").onchange = e => {
      const f = e.target.files[0];
      if (!f) return;
      f.text().then(t => {
        try {
          const arr = JSON.parse(t);
          if (!Array.isArray(arr)) throw 0;
          D.rows[key] = arr;
          save();
          drawAdmin();
        } catch (err) {
          alert("Format JSON impor harus berupa array.");
        }
      });
    };
    $$("[data-e]").forEach(b => {
      b.onclick = () => {
        edit = +b.dataset.e;
        $("#c1").value = R[edit][0] || "";
        $("#c2").value = R[edit][1] || "";
        if (l3) $("#c3").value = R[edit][2] || "";
        $("#c1").focus();
      };
    });
    $$("[data-x]").forEach(b => {
      b.onclick = () => {
        if (!b.dataset.y) {
          b.dataset.y = 1;
          b.textContent = "Yakin hapus?";
          return;
        }
        R.splice(+b.dataset.x, 1);
        save();
        drawAdmin();
      };
    });
  }

  function drawAdmin() {
    $("#as").innerHTML =
      `<div class="p-brand">Panel Admin KUA</div>` +
      MENU.map(
        m =>
          `<a class="${m == page ? "a" : ""}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[m]}"/></svg><span>${m}</span></a>`
      ).join("");

    $$("#as a").forEach((a, i) => {
      a.onclick = e => {
        e.preventDefault();
        if (MENU[i] === "Logout") {
          sessionStorage.removeItem("kua_adm_pw");
          PW = "";
          location.href = "index.html#masuk";
          return;
        }
        if (MENU[i] === "Halaman Website") {
          location.href = "index.html";
          return;
        }
        page = MENU[i];
        drawAdmin();
      };
    });

    admMain.innerHTML = `<h1>${page}</h1><p class="mut no-print">${
      API ? "Tersambung ke Google Spreadsheet." : "Mode pratinjau lokal: data tersimpan di browser ini."
    }</p>`;
    const add = h => admMain.insertAdjacentHTML("beforeend", h);

    if (page === "Dashboard") {
      const n = DATA_CATS.slice(0, 7).map(k => ((D.rows || {})[k] || []).length);
      const total = n.reduce((a, b) => a + b, 0);
      const mx = Math.max(1, ...n);
      add(
        `<div class="kpi"><div><b>${P.length}</b>Pendaftar Bimwin</div><div><b>${total}</b>Total Data Manajemen</div><div><b>${((D.rows || {}).Modul || []).length}</b>Modul Bimwin</div><div><b>${D.kkm || 70}</b>KKM Sertifikat</div></div>`
      );
      add(
        pn(
          `<h3>Grafik Data Manajemen</h3><div class="bars">${DATA_CATS.slice(0, 7)
            .map((k, i) => `<div><span>${k}</span><i style="width:${Math.max(2, (n[i] / mx) * 55)}%"></i><b>${n[i]}</b></div>`)
            .join("")}</div>`
        )
      );
    }

    if (page === "Bimwin") {
      const cfg = D.bimwinCfg || { acak: true, antiSalin: true, antiSS: true, noSkipVideo: true };
      add(
        `<div class="row-act no-print">${sel("bt", BIMWIN_TABS, tab)}<button class="btn ghost" id="bexp">Ekspor JSON</button><button class="btn ghost" onclick="print()">Cetak</button></div><br>`
      );
      $("#bt").onchange = e => {
        tab = e.target.value;
        drawAdmin();
      };
      $("#bexp").onclick = () =>
        dlFile(
          "bimwin-backup.json",
          JSON.stringify(
            {
              pendaftar: P,
              modul: (D.rows || {}).Modul || [],
              pre: (D.rows || {})["Pre-test"] || [],
              post: (D.rows || {})["Post-test"] || [],
              kkm: D.kkm || 70,
              cfg
            },
            null,
            2
          ),
          "application/json"
        );

      if (tab === "Pendaftar") {
        add(
          pn(
            P.length
              ? `<table><tr><th>Waktu</th><th>Calon Pria (NIK)</th><th>Calon Wanita</th><th>No. HP</th><th>Nilai Pre / Post</th></tr>${P.map(
                  p =>
                    `<tr><td>${esc(p.waktu || p[0])}</td><td>${esc(p.namaPria || p[1])} (${esc(p.nikPria || "-")})</td><td>${esc(
                      p.namaWanita || p[2]
                    )}</td><td>${esc(p.hp || p[3])}</td><td>${p.preScore ?? "-"} / ${p.postScore ?? "-"}</td></tr>`
                ).join("")}</table>`
              : "Belum ada pendaftar Bimwin."
          )
        );
      } else if (tab === "Sertifikat") {
        add(
          pn(
            `<h3>Pengaturan Sertifikat &amp; Keamanan Ujian</h3>` +
              inp("kkm", "Nilai minimal lulus (KKM)", D.kkm || 70, 0, "number") +
              `<label class="chk-line"><input type="checkbox" id="o_acak"${cfg.acak ? " checked" : ""}> Acak urutan soal ujian</label>` +
              `<label class="chk-line"><input type="checkbox" id="o_salin"${cfg.antiSalin ? " checked" : ""}> Aktifkan anti salin teks (copy/paste)</label>` +
              `<label class="chk-line"><input type="checkbox" id="o_ss"${cfg.antiSS ? " checked" : ""}> Aktifkan peringatan / proteksi anti screenshot</label>` +
              `<label class="chk-line"><input type="checkbox" id="o_skip"${cfg.noSkipVideo ? " checked" : ""}> Video modul tidak dapat di-skip</label>` +
              `<div class="row-act"><button class="btn" id="ks">Simpan Pengaturan</button><span id="ok" role="status"></span></div>`
          )
        );
        $("#ks").onclick = () => {
          D.kkm = Number($("#kkm").value) || 70;
          D.bimwinCfg = {
            acak: $("#o_acak").checked,
            antiSalin: $("#o_salin").checked,
            antiSS: $("#o_ss").checked,
            noSkipVideo: $("#o_skip").checked
          };
          save($("#ok"));
        };
      } else if (tab === "Modul") {
        crud("Modul", "Judul Modul", "Isi Materi / Artikel Psikologi", "Link YouTube / File PDF");
      } else {
        crud(tab, "Pertanyaan / Soal", "Pilihan Jawaban (pisahkan dengan | misal: A. ...|B. ...|C. ...|D. ...)", "Kunci Jawaban (misal: A)");
      }
    }

    if (page === "Identitas") {
      const id = { ...DEFAULT_ID, ...D.id };
      const F = [
        ["kepala", "Nama Kepala KUA", 0],
        ["fotoKepala", "Link / URL Foto Kepala KUA", 0],
        ["alamat", "Alamat Kantor KUA", 1],
        ["hp", "No. HP / WhatsApp", 0],
        ["email", "Email", 0],
        ["website", "Alamat Website", 0],
        ["visi", "Visi & Misi", 1],
        ["sambutan", "Sambutan Kepala KUA", 1],
        ["prestasi", "Prestasi KUA", 1]
      ];
      add(
        pn(
          `<h3>Identitas Kantor</h3>` +
            F.map(f => inp("i_" + f[0], f[1], id[f[0]] || "", f[2])).join("") +
            `<div class="row-act"><button class="btn" id="is">Simpan Identitas</button><span id="ok" role="status"></span></div>`
        )
      );
      $("#is").onclick = () => {
        D.id = D.id || {};
        F.forEach(f => (D.id[f[0]] = $("#i_" + f[0]).value.trim()));
        save($("#ok"));
      };
      add(`<h3 style="margin:14px 0 6px">Daftar Staf / Karyawan</h3>`);
      crud("Staf", "Nama Staf / Karyawan", "Jabatan & Keterangan", "Link / URL Foto");
    }

    if (page === "Pelayanan") {
      add(
        pn(
          `<h3>Kelola Panduan Layanan (28 Layanan)</h3>` +
            sel("ps", ALL_SERVICE_NAMES) +
            inp("pj", "Judul Panduan", "") +
            inp("pt", "Teks Panduan / Persyaratan / Alur", "", 1) +
            inp("pf", "Link / URL File PDF atau DOCX (untuk diunduh)", "") +
            `<div class="row-act"><button class="btn" id="pb">Simpan Panduan</button><button class="btn ghost" id="px">Hapus Panduan</button><span id="ok" role="status"></span></div>`
        )
      );
      const load = () => {
        const g = (D.guide || {})[$("#ps").value];
        if (typeof g === "object" && g) {
          $("#pj").value = g.judul || "";
          $("#pt").value = g.teks || "";
          $("#pf").value = g.file || "";
        } else {
          $("#pj").value = $("#ps").value;
          $("#pt").value = g || "";
          $("#pf").value = "";
        }
        $("#ok").textContent = "";
      };
      $("#ps").onchange = load;
      load();
      $("#pb").onclick = () => {
        ((D.guide ||= {})[$("#ps").value] = {
          judul: $("#pj").value.trim(),
          teks: $("#pt").value.trim(),
          file: $("#pf").value.trim()
        });
        save($("#ok"));
      };
      $("#px").onclick = () => {
        delete (D.guide || {})[$("#ps").value];
        save($("#ok"));
        load();
      };
    }

    if (page === "Manajemen") {
      add(`<p class="no-print">${sel("mc", DATA_CATS, cat)}</p>`);
      $("#mc").onchange = e => {
        cat = e.target.value;
        drawAdmin();
      };
      crud(cat, "Nama / Judul Data", "Keterangan / Rincian", "Tanggal / Lokasi / Kategori");
    }

    if (page === "Tampilan") {
      const S = [
        ["ig", "Instagram"],
        ["fb", "Facebook"],
        ["tt", "TikTok"],
        ["yt", "YouTube"],
        ["th", "Threads"],
        ["wb", "Website"]
      ];
      const H = ["Beranda", "Agenda", "Data", "Layanan", "PTSP", "Profil"];
      add(
        pn(
          `<h3>Logo, Slide Depan &amp; Jam Pelayanan</h3>` +
            inp("t_lgk", "Link Logo Kemenag", D.logoKemenag || "") +
            inp("t_lgo", "Link Logo Kantor", D.logoKantor || "") +
            inp("t_jam", "Hari & Jam Pelayanan (Footer)", (D.id && D.id.jamKerja) || DEFAULT_ID.jamKerja, 1) +
            inp("t_slt", "Judul Slide Depan", D.slideJudul || "") +
            inp("t_btn", "Teks Tombol Slide Depan", D.slideBtn || "")
        )
      );
      add(pn(`<h3>Link Media Sosial</h3>` + S.map(x => inp("s_" + x[0], x[1] + " (diawali https://)", (D.sos || {})[x[0]] || "")).join("")));
      add(
        pn(
          `<h3>Tampilkan Menu Depan (On/Off)</h3>` +
            H.map(h => `<label class="chk-line"><input type="checkbox" value="${h}"${(D.hide || []).includes(h) ? "" : " checked"}> ${h}</label>`).join("") +
            `<div class="row-act"><button class="btn" id="ts">Simpan Tampilan</button><span id="ok" role="status"></span></div>`
        )
      );
      $("#ts").onclick = () => {
        D.logoKemenag = $("#t_lgk").value.trim();
        D.logoKantor = $("#t_lgo").value.trim();
        (D.id ||= {}).jamKerja = $("#t_jam").value.trim();
        D.slideJudul = $("#t_slt").value.trim();
        D.slideBtn = $("#t_btn").value.trim();
        D.sos = {};
        S.forEach(x => (D.sos[x[0]] = $("#s_" + x[0]).value.trim()));
        D.hide = $$("#am2 input[type=checkbox]")
          .filter(c => !c.checked)
          .map(c => c.value);
        save($("#ok"));
      };
    }

    if (page === "Settings") {
      add(
        pn(
          `<h3>Akun Admin</h3>` +
            inp("sa_u", "Username Admin", D.adminUser || "admin") +
            inp("sa_p", "Kata Sandi Admin Baru (mode lokal)", D.adminPass || "admin123", 0, "password") +
            `<p class="mut" style="font-size:13px">Jika memakai Google Apps Script, kata sandi utama dikelola di Script Properties (<code>ADMIN_PASSWORD</code>).</p>` +
            `<div class="row-act"><button class="btn" id="sa_s">Simpan Akun Admin</button><span id="ok" role="status"></span></div>`
        )
      );
      $("#sa_s").onclick = () => {
        D.adminUser = $("#sa_u").value.trim() || "admin";
        if ($("#sa_p").value) D.adminPass = $("#sa_p").value;
        save($("#ok"));
      };
      add(
        pn(
          `<h3>Data Akun Pendaftar Bimwin</h3>${
            P.length
              ? `<table><tr><th>Waktu</th><th>Calon Pria (NIK)</th><th>Calon Wanita</th><th>No. HP</th><th>Aksi</th></tr>${P.map(
                  (p, i) =>
                    `<tr><td>${esc(p.waktu || p[0])}</td><td>${esc(p.namaPria || p[1])} (${esc(p.nikPria || "-")})</td><td>${esc(
                      p.namaWanita || p[2]
                    )}</td><td>${esc(p.hp || p[3])}</td><td><button class="btn ghost sm" data-rp="${i}">Reset Sandi</button></td></tr>`
                ).join("")}</table>`
              : "Belum ada akun pendaftar."
          }`
        )
      );
      $$("[data-rp]").forEach(b => {
        b.onclick = () => {
          const idx = +b.dataset.rp;
          const np = prompt("Masukkan kata sandi baru untuk pendaftar ini (min. 8 karakter):", "12345678");
          if (np === null) return;
          if (np.length < 8) {
            alert("Kata sandi minimal 8 karakter.");
            return;
          }
          if (!API) {
            P[idx].pw = np;
            saveLocalData(D, P);
            alert("Kata sandi berhasil direset menjadi: " + np);
            return;
          }
          post({ action: "resetPendaftarPw", pw: PW, nik: P[idx].nikPria, newPw: np })
            .then(() => alert("Kata sandi di Spreadsheet berhasil direset menjadi: " + np))
            .catch(x => alert("Gagal reset sandi: " + x.message));
        };
      });
    }

    if (page === "Backup & Restore") {
      add(
        pn(
          `<h3>Cadangkan &amp; Pulihkan Data</h3>` +
            inp("bk", "Data JSON (salin untuk cadangan, atau tempel untuk memulihkan)", JSON.stringify(D, null, 2), 1) +
            `<div class="row-act"><button class="btn" id="bdl">Unduh File .json</button><label class="btn ghost" style="margin:0;cursor:pointer">Unggah File .json<input type="file" id="bup" accept=".json" hidden></label><button class="btn" id="rs">Pulihkan dari Teks</button><span id="ok" role="status"></span></div>`
        )
      );
      $("#bdl").onclick = () => dlFile("backup-kua-pancur.json", JSON.stringify(D, null, 2), "application/json");
      $("#bup").onchange = e => {
        const f = e.target.files[0];
        if (!f) return;
        f.text().then(t => {
          $("#bk").value = t;
          $("#ok").textContent = "File dimuat. Klik 'Pulihkan dari Teks' untuk menerapkan.";
        });
      };
      $("#rs").onclick = () => {
        try {
          const x = JSON.parse($("#bk").value);
          if (!x || typeof x != "object") throw 0;
          D = x;
          save($("#ok"));
        } catch (e) {
          $("#ok").textContent = "Teks cadangan tidak valid.";
        }
      };
    }
  }

  function showLoginForm() {
    $("#as").innerHTML = `<div class="p-brand">Panel Admin KUA</div><a href="index.html">Kembali ke website</a>`;
    admMain.innerHTML = `<h1>Masuk Admin</h1><div class="pn" style="max-width:460px"><form id="lf"><label>Username Admin<input id="lu" value="admin" required></label><label>Kata sandi admin<input type="password" id="lp" required></label><button class="btn">Masuk</button><p id="le" role="status"></p></form></div>`;
    $("#lf").onsubmit = e => {
      e.preventDefault();
      const u = $("#lu").value.trim();
      const pw = $("#lp").value;
      if (!API) {
        const adminU = D.adminUser || "admin";
        const adminP = D.adminPass || "admin123";
        if (u === adminU && pw === adminP) {
          PW = pw;
          sessionStorage.setItem("kua_adm_pw", pw);
          drawAdmin();
          return;
        }
        $("#le").textContent = "Username atau kata sandi salah (default lokal: admin / admin123).";
        return;
      }
      $("#le").textContent = "Memeriksa...";
      post({ action: "login", pw })
        .then(j => {
          PW = pw;
          sessionStorage.setItem("kua_adm_pw", pw);
          D = seedDefaults(j.data || {});
          P = j.pendaftar || [];
          drawAdmin();
        })
        .catch(x => ($("#le").textContent = x.message));
    };
  }

  // Init Admin
  if (!PW) {
    showLoginForm();
  } else if (API) {
    post({ action: "login", pw: PW })
      .then(j => {
        D = seedDefaults(j.data || {});
        P = j.pendaftar || [];
        drawAdmin();
      })
      .catch(() => {
        sessionStorage.removeItem("kua_adm_pw");
        PW = "";
        showLoginForm();
      });
  } else {
    drawAdmin();
  }
})();
