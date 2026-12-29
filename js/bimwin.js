// =========================================================================
// LOGIKA PANEL AKUN PESERTA BIMWIN (bimwin.html)
// =========================================================================
(() => {
  let D = API ? seedDefaults({}) : loadLocalData();
  let P = API ? [] : loadLocalPendaftar();
  let CUR_CATIN = null;
  const CATIN_PW = sessionStorage.getItem("kua_catin_pw") || "";

  try {
    CUR_CATIN = JSON.parse(sessionStorage.getItem("kua_catin") || "null");
  } catch (e) {}

  if (!CUR_CATIN) {
    location.href = "index.html#masuk";
    return;
  }

  const BIM_MENU = ["Profil Catin", "Pre-Test", "Modul", "Post-Test", "Hasil Nilai", "Sertifikat", "Settings", "Logout"];
  const BIM_IC = {
    "Profil Catin": SVG_PATHS.people,
    "Pre-Test": SVG_PATHS.doc,
    Modul: SVG_PATHS.book,
    "Post-Test": SVG_PATHS.doc,
    "Hasil Nilai": SVG_PATHS.dashboard,
    Sertifikat: SVG_PATHS.star,
    Settings: SVG_PATHS.settings,
    Logout: SVG_PATHS.logout
  };

  let bimPage = "Profil Catin";
  const pn = (h, cls = "") => `<div class="pn ${cls}">${h}</div>`;

  function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function syncLocalPendaftarScore(field, score) {
    const idx = P.findIndex(x => (x.nikPria || x[1]) === CUR_CATIN.nikPria);
    if (idx >= 0) {
      P[idx][field] = score;
      saveLocalData(D, P);
    }
    sessionStorage.setItem("kua_catin", JSON.stringify(CUR_CATIN));
  }

  function renderQuiz(targetEl, key, scoreField) {
    const cfg = D.bimwinCfg || { acak: true, antiSalin: true, antiSS: true };
    const list = (D.rows || {})[key] || [];
    if (!list.length) {
      targetEl.innerHTML = pn(`<p class="mut">Soal ${esc(key)} belum dibuat oleh admin.</p>`);
      return;
    }
    const indexed = list.map((qItem, idx) => ({ qItem, idx }));
    const displayList = cfg.acak ? shuffle(indexed) : indexed;

    targetEl.innerHTML = pn(`
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px">
        <h3 style="margin:0">${esc(key)}</h3>
        ${cfg.antiSS ? `<span class="badge">Proteksi Anti-Screenshot &amp; Anti-Salin Aktif</span>` : ""}
      </div>
      <form id="qform" class="${cfg.antiSalin ? "no-copy" : ""}">
        ${displayList
          .map((o, no) => {
            const opts = (o.qItem[1] || "").split("|").filter(Boolean);
            return (
              `<div class="q-box"><b>${no + 1}. ${esc(o.qItem[0])}</b>` +
              opts
                .map(opt => {
                  const val = opt.trim().charAt(0).toUpperCase();
                  return `<label class="opt-lbl"><input type="radio" name="q_${o.idx}" value="${esc(val)}" required><span>${esc(opt)}</span></label>`;
                })
                .join("") +
              `</div>`
            );
          })
          .join("")}
        <button class="btn" type="submit">Kirim Jawaban ${esc(key)}</button>
      </form>
    `);

    if (cfg.antiSalin) {
      $("#qform").addEventListener("copy", e => {
        e.preventDefault();
        alert("Menyalin soal tidak diperbolehkan selama ujian!");
      });
      $("#qform").addEventListener("contextmenu", e => e.preventDefault());
    }

    $("#qform").onsubmit = e => {
      e.preventDefault();
      let benar = 0;
      indexed.forEach(o => {
        const selOpt = $(`input[name="q_${o.idx}"]:checked`);
        const kunci = (o.qItem[2] || "").trim().toUpperCase();
        if (selOpt && selOpt.value === kunci) benar++;
      });
      const skor = Math.round((benar / indexed.length) * 100);
      CUR_CATIN[scoreField] = skor;

      if (!API) {
        syncLocalPendaftarScore(scoreField, skor);
        alert(`Nilai ${key} Anda: ${skor} (${benar} benar dari ${indexed.length} soal).`);
        bimPage = "Hasil Nilai";
        drawBimwin();
        return;
      }

      post({ action: "saveScore", nik: CUR_CATIN.nikPria, pw: CATIN_PW, field: scoreField, score: skor })
        .then(() => {
          sessionStorage.setItem("kua_catin", JSON.stringify(CUR_CATIN));
          alert(`Nilai ${key} Anda: ${skor} (${benar} benar dari ${indexed.length} soal) dan telah tersimpan.`);
          bimPage = "Hasil Nilai";
          drawBimwin();
        })
        .catch(x => alert("Gagal menyimpan nilai: " + x.message));
    };
  }

  function drawBimwin() {
    const bs = $("#bs");
    const bm = $("#bm");
    bs.innerHTML =
      `<div class="p-brand">Akun Bimwin Catin</div>` +
      BIM_MENU.map(
        m =>
          `<a class="${m == bimPage ? "a" : ""}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${BIM_IC[m]}"/></svg><span>${m}</span></a>`
      ).join("");

    $$("#bs a").forEach((a, i) => {
      a.onclick = e => {
        e.preventDefault();
        if (BIM_MENU[i] === "Logout") {
          sessionStorage.removeItem("kua_catin");
          sessionStorage.removeItem("kua_catin_pw");
          location.href = "index.html#masuk";
          return;
        }
        bimPage = BIM_MENU[i];
        drawBimwin();
      };
    });

    bm.innerHTML = `<h1>${esc(bimPage)}</h1><p class="mut no-print">Selamat datang, <b>${esc(CUR_CATIN.namaPria)}</b> &amp; <b>${esc(
      CUR_CATIN.namaWanita
    )}</b></p>`;
    const add = h => bm.insertAdjacentHTML("beforeend", h);
    const kkm = D.kkm || 70;
    const postSc = CUR_CATIN.postScore;
    const lulus = postSc !== null && postSc >= kkm;

    if (bimPage === "Profil Catin") {
      add(
        pn(`
        <h3>Data Calon Pengantin</h3>
        <table>
          <tr><th>Calon Pria</th><td>${esc(CUR_CATIN.namaPria)} (NIK: ${esc(CUR_CATIN.nikPria)})</td></tr>
          <tr><th>Calon Wanita</th><td>${esc(CUR_CATIN.namaWanita)} (NIK: ${esc(CUR_CATIN.nikWanita)})</td></tr>
          <tr><th>Email / No. HP</th><td>${esc(CUR_CATIN.email)} / ${esc(CUR_CATIN.hp)}</td></tr>
          <tr><th>Alamat</th><td>${esc(CUR_CATIN.alamat)}</td></tr>
          <tr><th>No. Daftar Nikah</th><td>${esc(CUR_CATIN.noNikah || "-")}</td></tr>
        </table>
        <div class="row-act no-print"><button class="btn ghost" onclick="print()">Cetak Profil</button></div>
      `)
      );
    }

    if (bimPage === "Pre-Test") {
      const box = document.createElement("div");
      bm.append(box);
      renderQuiz(box, "Pre-test", "preScore");
    }

    if (bimPage === "Modul") {
      const mods = (D.rows || {}).Modul || [];
      const cfg = D.bimwinCfg || { noSkipVideo: true };
      if (!mods.length) {
        add(pn(`<p class="mut">Belum ada modul yang ditambahkan admin.</p>`));
        return;
      }
      mods.forEach((m, i) => {
        const link = m[2] || "";
        const ytMatch = link.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]+)/);
        let media = "";
        if (ytMatch) {
          media = `<div style="margin-top:10px"><iframe width="100%" height="315" style="border-radius:10px;border:0;max-width:560px" src="https://www.youtube.com/embed/${esc(
            ytMatch[1]
          )}?controls=${cfg.noSkipVideo ? 0 : 1}&disablekb=${cfg.noSkipVideo ? 1 : 0}" allowfullscreen title="${esc(m[0])}"></iframe>${
            cfg.noSkipVideo ? `<p class="mut" style="font-size:12px">Mode belajar aktif: video tidak dapat di-skip.</p>` : ""
          }</div>`;
        } else if (link) {
          media = `<div class="row-act"><a class="btn sm" href="${esc(link)}" target="_blank" rel="noopener">Buka / Unduh Materi PDF</a></div>`;
        }
        add(pn(`<h3>${i + 1}. ${esc(m[0])}</h3><p style="white-space:pre-line">${esc(m[1])}</p>${media}`));
      });
    }

    if (bimPage === "Post-Test") {
      const box = document.createElement("div");
      bm.append(box);
      renderQuiz(box, "Post-test", "postScore");
    }

    if (bimPage === "Hasil Nilai") {
      add(
        pn(`
        <h3>Rekap Hasil Ujian Bimwin</h3>
        <table>
          <tr><th>Tahap</th><th>Nilai</th><th>Status</th></tr>
          <tr><td>Pre-Test (Pengetahuan Awal)</td><td><b>${CUR_CATIN.preScore ?? "Belum dikerjakan"}</b></td><td><span class="badge">${
            CUR_CATIN.preScore !== null ? "Selesai" : "Menunggu"
          }</span></td></tr>
          <tr><td>Post-Test (Evaluasi Akhir)</td><td><b>${postSc ?? "Belum dikerjakan"}</b></td><td>${
            postSc === null
              ? `<span class="badge">Menunggu</span>`
              : lulus
              ? `<span class="badge pass">LULUS (KKM ${kkm})</span>`
              : `<span class="badge fail">BELUM LULUS (KKM ${kkm})</span>`
          }</td></tr>
        </table>
        <div class="row-act no-print">
          <button class="btn ghost" onclick="print()">Cetak Hasil Nilai</button>
        </div>
      `)
      );
    }

    if (bimPage === "Sertifikat") {
      if (!lulus) {
        add(
          pn(
            `<h3>Sertifikat Belum Tersedia</h3><p class="mut">Anda harus menyelesaikan <b>Post-Test</b> dan mencapai nilai minimal (KKM: <b>${kkm}</b>) untuk dapat mengunduh atau mencetak sertifikat.</p>`
          )
        );
      } else {
        add(
          pn(`
          <div class="cert-box" id="cert-area">
            <div class="cert-gold">KEMENTERIAN AGAMA REPUBLIK INDONESIA</div>
            <h2>SERTIFIKAT BIMBINGAN PERKAWINAN (BIMWIN)</h2>
            <p>Kantor Urusan Agama Kecamatan Pancur, Kabupaten Rembang</p>
            <p style="margin:18px 0">Diberikan kepada pasangan calon pengantin:</p>
            <h3 style="font-size:20px;margin:4px 0">${esc(CUR_CATIN.namaPria)} &amp; ${esc(CUR_CATIN.namaWanita)}</h3>
            <p class="mut">NIK: ${esc(CUR_CATIN.nikPria)} / ${esc(CUR_CATIN.nikWanita)}</p>
            <p style="margin-top:16px">Telah mengikuti seluruh rangkaian Bimbingan Perkawinan Mandiri dan dinyatakan <b>LULUS</b> dengan nilai akhir <b>${postSc}</b>.</p>
            <p style="margin-top:24px;font-size:14px">Kepala KUA Kecamatan Pancur<br><br><b>${esc((D.id && D.id.kepala) || DEFAULT_ID.kepala)}</b></p>
          </div>
          <div class="row-act no-print">
            <button class="btn" onclick="print()">Cetak / Simpan PDF Sertifikat</button>
          </div>
        `)
        );
      }
    }

    if (bimPage === "Settings") {
      const waNum = ((D.id && D.id.hp) || DEFAULT_ID.hp).replace(/\D/g, "").replace(/^0/, "62");
      add(
        pn(`
        <h3>Pengaturan Akun &amp; Reset Password</h3>
        <p>Untuk melakukan reset kata sandi akun Bimwin, <b>bisa menghubungi nomor pelayanan atau admin Kantor Urusan Agama (KUA) Kecamatan Pancur</b>.</p>
        <div class="row-act">
          <a class="btn" href="https://wa.me/${esc(waNum)}" target="_blank" rel="noopener">Hubungi Admin KUA via WhatsApp</a>
        </div>
      `)
      );
    }
  }

  if (API) {
    fetch(API)
      .then(x => x.json())
      .then(j => {
        if (j && j.data) D = seedDefaults(j.data);
        drawBimwin();
      })
      .catch(() => drawBimwin());
  } else {
    drawBimwin();
  }
})();
