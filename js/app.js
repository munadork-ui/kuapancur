// =========================================================================
// LOGIKA HALAMAN WEBSITE LUAR (index.html)
// =========================================================================
(() => {
  let D = API ? seedDefaults({}) : loadLocalData();
  let P = API ? [] : loadLocalPendaftar();

  // Inisialisasi Logo
  $("#lg0").src = DEFAULT_LOGO;
  $("#lg1").src = DEFAULT_LOGO;

  // Render Kartu 28 Layanan
  SERVICES.forEach((t, g) =>
    t.split("|").forEach(n => {
      const b = document.createElement("button");
      b.className = "card";
      b.dataset.g = g;
      b.innerHTML = `<b>${esc(n)}</b><small>Lihat panduan</small>`;
      b.onclick = () => {
        $("#dt").textContent = n;
        $("#d").showModal();
      };
      $("#l").append(b);
    })
  );

  // Filter Pencarian & Kategori Layanan
  let cur = -1;
  function filter() {
    let n = 0;
    const q = $("#q").value.toLowerCase();
    $$("#l .card").forEach(b => {
      b.hidden = !(
        (cur < 0 || b.dataset.g == cur) &&
        b.querySelector("b").textContent.toLowerCase().includes(q)
      );
      if (!b.hidden) n++;
    });
    $("#no").hidden = n > 0;
  }

  ["Semua", ...SERVICE_GROUPS].forEach((t, i) => {
    const b = document.createElement("button");
    b.textContent = t;
    if (!i) b.className = "a";
    b.onclick = () => {
      cur = i - 1;
      $$("#c button").forEach(x => (x.className = x == b ? "a" : ""));
      filter();
    };
    $("#c").append(b);
  });
  $("#q").oninput = filter;

  let curArsip = "Data Nikah";
  // Halaman Arsip: pilihan kategori
  $("#arsip-body").insertAdjacentHTML("beforebegin", `<div class="chips" id="am">${ARSIP_LIST.map(n => `<button type="button">${esc(n)}</button>`).join("")}</div>`);
  $$("#am button").forEach(b => (b.onclick = () => { curArsip = b.textContent; renderArsip(); }));

  // Menu Mobile
  function menu(o) {
    $("#h").classList.toggle("open", o);
    $("#mb").setAttribute("aria-expanded", o);
  }
  $("#mb").onclick = () => menu(!$("#h").classList.contains("open"));
  $("#ask").onclick = () => $("#d").close();

  // Tutup dropdown menu saat klik di luar menu atau tekan Escape
  document.addEventListener("click", e => {
    if (!e.target.closest("header nav details")) {
      $$("header nav details[open]").forEach(d => (d.open = false));
    }
  });
  document.addEventListener("keydown", e => {
    if (e.key === "Escape") {
      $$("header nav details[open]").forEach(d => (d.open = false));
      menu(false);
    }
  });

  // Injeksi Ikon SVG
  injectWebsiteIcons();

  // Render Konten Dinamis dari Data
  const kartu = (n, k, foto) =>
    `<div class="card">${foto ? `<img class="avatar" src="${esc(foto)}" alt="">` : ""}<b>${esc(n)}</b><small>${esc(k)}</small></div>`;
  function renderProfil() {
    const id = { ...DEFAULT_ID, ...D.id };
    const rows = D.rows || {};
    $("#profil-grid").innerHTML =
      kartu("Sambutan Kepala KUA", id.sambutan, id.fotoKepala) +
      kartu("Visi dan misi", id.visi) +
      kartu("Prestasi", id.prestasi || "Belum diisi.");
    const staf = rows.Staf || [];
    $("#org").innerHTML =
      `<div class="pucuk">${kartu(id.kepala, "Kepala KUA", id.fotoKepala)}</div>` +
      (staf.length ? `<div class="g3">${staf.map(s => kartu(s[0], s[1], s[2])).join("")}</div>` : `<p class="mut c">Data staf belum diisi.</p>`);
    const wil = rows["Wilayah Kerja"] || [];
    $("#wil").innerHTML = wil.length
      ? `<div class="g4">${wil.map(w => kartu(w[0], w[1])).join("")}</div>`
      : `<p class="mut">Daftar desa belum diisi. Tambahkan melalui Panel Admin, menu Manajemen.</p>`;
    $("#h-jam").textContent = id.jamKerja || DEFAULT_ID.jamKerja;
    $("#h-alamat").textContent = id.alamat;
    const src = "https://maps.google.com/maps?output=embed&q=" + encodeURIComponent("KUA Kecamatan Pancur Rembang");
    if ($("#peta").getAttribute("src") !== src) $("#peta").src = src;
    // Panduan dari Panel Admin menggantikan teks bawaan halaman layanan
    $$(".isi[data-svc]").forEach(el => {
      const g = (D.guide || {})[el.dataset.svc];
      const teks = typeof g === "string" ? g : g && g.teks;
      if (!teks) return;
      el.innerHTML = `<p style="white-space:pre-line">${esc(teks)}</p>` +
        (g.file ? `<p><a class="btn ghost" href="${esc(g.file)}" target="_blank" rel="noopener">Unduh berkas</a></p>` : "");
    });
  }

  function renderKontak() {
    const id = { ...DEFAULT_ID, ...D.id };
    const waNum = id.hp.replace(/\D/g, "").replace(/^0/, "62");
    $("#kontak-grid").innerHTML = `
      <div class="card"><b>HP / WhatsApp</b><small><a href="https://wa.me/${esc(waNum)}" target="_blank" rel="noopener">${esc(id.hp)}</a></small></div>
      <div class="card"><b>Alamat Kantor</b><small>${esc(id.alamat)}</small></div>
      <div class="card"><b>Email</b><small><a href="mailto:${esc(id.email)}">${esc(id.email)}</a></small></div>
      <div class="card"><b>Website</b><small>${id.website ? `<a href="${esc(id.website)}" target="_blank" rel="noopener">${esc(id.website)}</a>` : "Belum diisi"}</small></div>
    `;
  }

  function renderArtikel() {
    const arts = (D.rows || {}).Artikel || [];
    $("#art-list").innerHTML = arts.length
      ? arts.map(a => `<div class="card"><b>${esc(a[0])}</b><small>${esc(a[2] || "Info KUA")}</small><p style="margin:8px 0 0;font-size:14px">${esc(a[1])}</p></div>`).join("")
      : `<p class="mut">Belum ada berita atau info terbit.</p>`;
    $("#home-art").innerHTML = arts.length
      ? `<div class="g3">${arts
          .slice(0, 3)
          .map(a => `<div class="card"><b>${esc(a[0])}</b><small>${esc(a[2] || "Info KUA")}</small><p style="margin:8px 0 0;font-size:14px">${esc(a[1])}</p></div>`)
          .join("")}</div>`
      : `<p class="c mut">Belum ada artikel terbit.</p>`;
  }

  const BULAN = ["Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober","November","Desember"];
  const now = new Date();
  $("#th").innerHTML = [-1, 0, 1].map(i => `<option${i ? "" : " selected"}>${now.getFullYear() + i}</option>`).join("");
  $("#bl").innerHTML = `<option value="">Semua bulan</option>` + BULAN.map((b, i) => `<option value="${i + 1}"${i == now.getMonth() ? " selected" : ""}>${b}</option>`).join("");
  // Membaca tanggal "2027-01-15", "15-01-2027", "15/01/2027", atau "15 Januari 2027"
  function bacaTanggal(t) {
    let m = t.match(/(\d{4})-(\d{1,2})-\d{1,2}/);
    if (m) return [+m[1], +m[2]];
    m = t.match(/\d{1,2}[\/-](\d{1,2})[\/-](\d{4})/);
    if (m) return [+m[2], +m[1]];
    const i = BULAN.findIndex(b => t.toLowerCase().includes(b.toLowerCase()));
    const y = t.match(/20\d{2}/);
    return i >= 0 && y ? [+y[0], i + 1] : null;
  }
  function jadwalTerpilih() {
    return ((D.rows || {})["Jadwal Nikah"] || []).filter(r => {
      const d = bacaTanggal(`${r[2] || ""} ${r[1] || ""}`);
      return !d || (d[0] == $("#th").value && (!$("#bl").value || d[1] == $("#bl").value));
    });
  }
  function renderJadwal() {
    const list = jadwalTerpilih();
    $("#jd-list").innerHTML = list.length
      ? `<div class="tbl-wrap"><table><tr><th>No</th><th>Pengantin</th><th>Keterangan</th><th>Tanggal / tempat</th></tr>${list
          .map((r, i) => `<tr><td>${i + 1}</td><td>${esc(r[0])}</td><td>${esc(r[1])}</td><td>${esc(r[2])}</td></tr>`).join("")}</table></div>`
      : `<p class="mut c">Belum ada jadwal akad nikah pada periode ini.</p>`;
  }
  $("#th").onchange = $("#bl").onchange = renderJadwal;
  $("#pdf").onclick = () => print();
  $("#xls").onclick = () =>
    dlFile("jadwal-akad-nikah.csv", "\ufeff" + csvFromRows(["Pengantin", "Keterangan", "Tanggal / tempat"], jadwalTerpilih().map(r => [r[0], r[1], r[2]])), "text/csv");

  function renderArsip() {
    $("#at").textContent = curArsip;
    const rows = (D.rows || {})[curArsip] || [];
    if (!rows.length) {
      $("#arsip-body").innerHTML = `<p class="mut">Belum ada data pada arsip <b>${esc(curArsip)}</b>.</p>`;
      return;
    }
    $("#arsip-body").innerHTML = `<div class="tbl-wrap"><table><tr><th>Judul / Nama</th><th>Keterangan</th><th>Tanggal / Lokasi / Tautan</th></tr>${rows
      .map(
        r =>
          `<tr><td>${esc(r[0])}</td><td>${esc(r[1])}</td><td>${
            /^https?:\/\//.test(r[2] || "")
              ? `<a href="${esc(r[2])}" target="_blank" rel="noopener" style="color:var(--g);font-weight:600">Buka Tautan</a>`
              : esc(r[2] || "-")
          }</td></tr>`
      )
      .join("")}</table></div>`;
  }

  function apply() {
    window.D = D;
    dispatchEvent(new Event("data"));
    const id = { ...DEFAULT_ID, ...D.id };
    const waHref = "https://wa.me/" + id.hp.replace(/\D/g, "").replace(/^0/, "62");
    $$('a[href^="https://wa.me"]').forEach(a => (a.href = waHref));
    $("#f-alamat").textContent = id.alamat;
    $("#f-hp").textContent = id.hp;
    $("#f-hp").href = waHref;
    $("#f-email").textContent = id.email;
    $("#f-email").href = "mailto:" + id.email;
    $("#f-jam").textContent = id.jamKerja || DEFAULT_ID.jamKerja;

    if (D.logoKantor) {
      $("#lg0").src = $("#lg1").src = D.logoKantor;
    } else {
      $("#lg0").src = $("#lg1").src = DEFAULT_LOGO;
    }

    if (D.logoKemenag) {
      $("#hero-tag").innerHTML = `<img src="${esc(D.logoKemenag)}" alt="" style="height:18px;vertical-align:-3px;margin-right:6px">Kementerian Agama Republik Indonesia`;
    } else {
      $("#hero-tag").textContent = "Kementerian Agama Republik Indonesia";
    }

    $("#hero-title").innerHTML = D.slideJudul ? esc(D.slideJudul) : "Kantor Urusan Agama<br>Kecamatan Pancur";
    $("#hero-cta").textContent = D.slideBtn || "Daftar Bimwin";

    $$(".so").forEach(a => {
      const u = (D.sos || {})[a.dataset.s];
      if (u && /^https?:\/\//.test(u)) {
        a.href = u;
        a.target = "_blank";
        a.rel = "noopener";
      } else {
        a.removeAttribute("href");
      }
    });

    $$("header nav>a,header nav>details").forEach(e => {
      const n = (e.querySelector("summary") || e).textContent.trim();
      e.style.display = (D.hide || []).includes(n) ? "none" : "";
    });

    renderProfil();
    renderKontak();
    renderArtikel();
    renderJadwal();
    renderArsip();
  }

  // Modal Panduan Layanan
  document.addEventListener("click", e => {
    const c = e.target.closest("#l .card,#top .card");
    if (!c) return;
    const nama = c.querySelector("b").textContent;
    const g = (D.guide || {})[nama];
    if (typeof g === "object" && g) {
      $("#d p").innerHTML = `<b>${esc(g.judul || nama)}</b>\n${esc(g.teks || "Persyaratan dan alur belum diisi.")}${
        g.file ? `\n\n<a class="btn" href="${esc(g.file)}" target="_blank" rel="noopener">Unduh Berkas Panduan (PDF/DOCX)</a>` : ""
      }`;
    } else {
      $("#d p").textContent = g || "Persyaratan, alur, dan berkas unduhan belum diisi oleh admin.";
    }
  });

  // Form Pendaftaran Bimwin 3 Langkah
  let step = 0;
  const F = $$("#f fieldset");
  function showStep() {
    F.forEach((x, i) => (x.hidden = x.disabled = i != step));
    $("#p").value = step + 1;
    $("#back").hidden = !step;
    $("#next").textContent = step < 2 ? "Lanjut" : "Daftar sekarang";
  }
  $("#back").onclick = () => {
    step--;
    showStep();
  };
  $("#see").onchange = e => $$(".pw").forEach(i => (i.type = e.target.checked ? "text" : "password"));

  $("#f").onsubmit = e => {
    e.preventDefault();
    const m = $("#msg");
    m.textContent = "";
    if (step < 2) {
      step++;
      showStep();
      return;
    }
    const [a, b] = $$(".pw");
    if (a.value != b.value) {
      m.textContent = "Kata sandi belum sama. Ketik ulang.";
      return;
    }
    const v = $$("#f input:not([type=checkbox]),#f textarea").map(i => i.value.trim());
    const record = {
      waktu: new Date().toLocaleString("id-ID"),
      namaPria: v[0],
      nikPria: v[1],
      namaWanita: v[2],
      nikWanita: v[3],
      email: v[4],
      hp: v[5],
      noNikah: v[6],
      alamat: v[7],
      pw: a.value,
      preScore: null,
      postScore: null
    };
    const done = t => {
      e.target.reset();
      step = 0;
      showStep();
      m.innerHTML = t;
    };
    if (!API) {
      if (P.some(x => (x.nikPria || x[1]) === record.nikPria)) {
        m.textContent = "NIK calon pria sudah terdaftar. Silakan masuk di menu Masuk.";
        return;
      }
      P.push(record);
      saveLocalData(D, P);
      done(
        `Pendaftaran berhasil disimpan! Username Anda: <b>${esc(record.nikPria)}</b>. <a href="#masuk" style="color:var(--g);text-decoration:underline">Masuk ke Akun Bimwin sekarang</a>.`
      );
      return;
    }
    $("#next").disabled = true;
    m.textContent = "Mengirim...";
    post({ action: "daftar", data: [v[0], v[1], v[2], v[3], v[4], v[5], v[6], v[7], a.value] })
      .then(() =>
        done(
          `Pendaftaran berhasil disimpan! Username Anda: <b>${esc(v[1])}</b>. <a href="#masuk" style="color:var(--g);text-decoration:underline">Masuk ke Akun Bimwin sekarang</a>.`
        )
      )
      .catch(x => (m.textContent = "Gagal mendaftar: " + x.message))
      .finally(() => ($("#next").disabled = false));
  };

  // Login Terpadu (#masuk) -> Redirect ke bimwin.html atau admin.html
  let loginMode = "catin";
  $$("#login-tabs button").forEach(b => {
    b.onclick = () => {
      loginMode = b.dataset.lt;
      $$("#login-tabs button").forEach(x => (x.className = x == b ? "a" : ""));
      $("#lbl-user").firstChild.textContent = loginMode === "catin" ? "Username (NIK Calon Pria)" : "Username Admin";
      $("#l_user").placeholder = loginMode === "catin" ? "Masukkan 16 digit NIK" : "admin";
      $("#btn-to-reg").style.display = loginMode === "catin" ? "" : "none";
      $("#l_msg").textContent = "";
    };
  });

  $("#login-form").onsubmit = e => {
    e.preventDefault();
    const u = $("#l_user").value.trim();
    const p = $("#l_pass").value;
    const msg = $("#l_msg");
    msg.textContent = "";

    if (loginMode === "admin") {
      if (!API) {
        const adminU = D.adminUser || "admin";
        const adminP = D.adminPass || "admin123";
        if (u === adminU && p === adminP) {
          sessionStorage.setItem("kua_adm_pw", p);
          location.href = "admin.html";
          return;
        }
        msg.textContent = "Username atau kata sandi admin salah (default lokal: admin / admin123).";
        return;
      }
      msg.textContent = "Memeriksa...";
      post({ action: "login", pw: p })
        .then(() => {
          sessionStorage.setItem("kua_adm_pw", p);
          location.href = "admin.html";
        })
        .catch(x => (msg.textContent = x.message));
    } else {
      if (!API) {
        const found = P.find(x => (x.nikPria || x[1]) === u && (x.pw === p || !x.pw));
        if (!found) {
          msg.textContent = "NIK atau kata sandi tidak cocok. Pastikan Anda sudah mendaftar Bimwin.";
          return;
        }
        sessionStorage.setItem("kua_catin", JSON.stringify(found));
        sessionStorage.setItem("kua_catin_pw", p);
        location.href = "bimwin.html";
        return;
      }
      msg.textContent = "Memeriksa...";
      post({ action: "loginCatin", nik: u, pw: p })
        .then(j => {
          sessionStorage.setItem("kua_catin", JSON.stringify(j.catin));
          sessionStorage.setItem("kua_catin_pw", p);
          location.href = "bimwin.html";
        })
        .catch(x => (msg.textContent = x.message));
    }
  };

  // Router Section
  function route() {
    const h = location.hash;
    if (h === "#admin") {
      location.href = "admin.html";
      return;
    }
    if (h === "#bimwin") {
      location.href = "bimwin.html";
      return;
    }
    const el = document.getElementById(h.slice(1));
    const sec = el && el.tagName == "SECTION" ? el : $("#home");
    $$("nav details").forEach(d => d.classList.toggle("aktif", !!d.querySelector(`a[href="#${sec.id}"]`)));
    $$("nav > a").forEach(a => a.classList.toggle("aktif", a.hash == "#" + sec.id));
    $$("section").forEach(x => x.classList.toggle("on", x == sec));
    $$("nav details").forEach(d => (d.open = false));
    $$(".bar a").forEach(a => (a.className = a.hash == "#" + sec.id ? "a" : ""));
    menu(false);
    scrollTo(0, 0);
  }

  addEventListener("hashchange", route);
  apply();
  route();

  if (API) {
    fetch(API)
      .then(x => x.json())
      .then(j => {
        if (j && j.data) {
          D = seedDefaults(j.data);
          apply();
        }
      })
      .catch(() => {});
  }
})();
