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

  // 4 Layanan teratas di Home
  $$("#l .card")
    .slice(0, 4)
    .forEach(b => {
      const c = b.cloneNode(true);
      c.onclick = b.onclick;
      $("#top").append(c);
    });

  // Menu Arsip
  let curArsip = "Data Nikah";
  ARSIP_LIST.forEach(n => {
    const a = document.createElement("a");
    a.href = "#arsip";
    a.textContent = n;
    a.onclick = () => {
      curArsip = n;
      renderArsip();
    };
    $("#am").append(a);
  });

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
  function renderProfil() {
    const id = { ...DEFAULT_ID, ...D.id };
    const staf = (D.rows || {}).Staf || [];
    const foto = id.fotoKepala ? `<img class="avatar" src="${esc(id.fotoKepala)}" alt="Foto Kepala KUA">` : "";
    $("#profil-grid").innerHTML = `
      <div class="card">${foto}<b>Kepala KUA</b>${esc(id.kepala)}<br><small>${esc(id.sambutan)}</small></div>
      <div class="card"><b>Visi &amp; Misi</b><small style="white-space:pre-line">${esc(id.visi)}</small></div>
      <div class="card"><b>Prestasi</b><small style="white-space:pre-line">${esc(id.prestasi || "Belum diisi.")}</small></div>
    `;
    $("#staf-wrap").innerHTML =
      `<h3>Staf / Karyawan</h3>` +
      (staf.length
        ? `<div class="g3">${staf
            .map(
              s =>
                `<div class="card">${s[2] ? `<img class="avatar" src="${esc(s[2])}" alt="${esc(s[0])}">` : ""}<b>${esc(s[0])}</b><small>${esc(s[1])}</small></div>`
            )
            .join("")}</div>`
        : `<p class="mut">Data staf/karyawan belum diisi melalui Panel Admin.</p>`);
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

  let curJd = "today";
  function renderJadwal() {
    const list = (D.rows || {})["Jadwal Nikah"] || [];
    if (!list.length) {
      $("#jd-list").innerHTML = `<p class="mut">Jadwal akad nikah belum diisi.</p>`;
      return;
    }
    const filtered = list.filter(r => {
      const kat = (r[2] || "").toLowerCase();
      if (curJd === "today") return kat.includes("hari ini") || !kat;
      if (curJd === "tomorrow") return kat.includes("besok");
      return true;
    });
    $("#jd-list").innerHTML = filtered.length
      ? `<div class="g3" style="margin-top:8px;text-align:left">${filtered.map(r => `<div class="card"><b>${esc(r[0])}</b><small>${esc(r[1])}${r[2] ? " • " + esc(r[2]) : ""}</small></div>`).join("")}</div>`
      : `<p class="mut">Tidak ada jadwal akad nikah untuk periode ini.</p>`;
  }
  $$("#jd button").forEach(b => {
    b.onclick = () => {
      curJd = b.dataset.j;
      $$("#jd button").forEach(x => (x.className = x == b ? "a" : ""));
      renderJadwal();
    };
  });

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
