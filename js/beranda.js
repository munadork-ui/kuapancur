// Susunan beranda, kotak jam layanan, tab agenda, dan footer
(() => {
  const home = $("#home"), ext = (u, t) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`;
  // Jadwal akad pindah ke halaman Akad Nikah
  const akad = $("#akad");
  akad.querySelector(".isi").remove();
  akad.append(home.querySelector(".alat"), $("#jd-list"));
  [...home.children].filter(e => !e.classList.contains("atas")).forEach(e => e.remove());

  home.insertAdjacentHTML("beforeend", `
    <div class="tiga">
      <a href="https://wa.me/6289670007531?text=Aduan%20layanan" target="_blank" rel="noopener">Layanan Aduan</a>
      <a href="#kontak">Buku Tamu</a><a href="#kontak">Survei Kepuasan</a>
    </div>
    <div class="kepala"><h2>TERKINI</h2><a href="#artikel">Lainnya →</a></div><div id="home-art"></div>
    <div class="dialek"><div class="kepala"><h2>DIALEKTIKA</h2><a href="#artikel">Lainnya →</a></div><div id="dia"></div></div>`);

  // Kotak jam layanan, lokasi, kontak (tampil di semua halaman)
  $("main").insertAdjacentHTML("beforeend", `<div class="jam"><h2>JAM LAYANAN, LOKASI &amp; KONTAK</h2>
    <div class="tab"><button type="button" class="on">Jam Layanan</button><button type="button">Lokasi</button><button type="button">Kontak</button></div>
    <div class="pane"><p id="h-jam" style="white-space:pre-line"></p><p>Sabtu, Minggu, libur nasional, cuti bersama: <b>TUTUP</b></p></div>
    <div class="pane" hidden><p id="h-alamat"></p><iframe id="peta" title="Peta lokasi KUA Pancur" loading="lazy"></iframe></div>
    <div class="pane" hidden><p>${ext("https://wa.me/6289670007531", "WhatsApp 089670007531")}</p><p><a href="mailto:pancurkua@gmail.com">pancurkua@gmail.com</a></p></div></div>`);
  $$(".jam .tab button").forEach((b, i) => (b.onclick = () => {
    $$(".jam .tab button").forEach((x, j) => x.classList.toggle("on", i === j));
    $$(".jam .pane").forEach((p, j) => (p.hidden = i !== j));
  }));

  const tabs = [["akad","Akad Nikah"],["ag-bimwin","BIMWIN/BRUS"],["penyuluhan","Penyuluhan"],["ikrar","Ikrar Wakaf"]];
  tabs.forEach(([id]) => $(`#${id} h1`).insertAdjacentHTML("afterend",
    `<div class="atab">${tabs.map(([i, n]) => `<a href="#${i}"${i === id ? ' class="on"' : ""}>${n}</a>`).join("")}</div>`));

  const daftar = l => l.map(x => `<li>${x}</li>`).join("");
  const kolom = $("#footer-grid").children[2];
  kolom.innerHTML = `<b>Tautan Aplikasi</b><ul>${daftar([ext("https://simkah4.kemenag.go.id","SIMKAH"), ext("https://simas.kemenag.go.id","SIMAS"), ext("https://siwak.kemenag.go.id","SIWAK"), '<a href="#masuk">Akun Bimwin</a>', '<a href="admin.html">Panel Admin</a>'])}</ul>`;
  kolom.insertAdjacentHTML("afterend", `<div><b>Tautan Terkait</b><ul>${daftar([ext("https://kemenag.go.id","Kementerian Agama RI"), ext("https://jateng.kemenag.go.id","Kemenag Jawa Tengah"), ext("https://rembangkab.go.id","Pemkab Rembang"), ext("https://bimasislam.kemenag.go.id","Bimas Islam"), ext("https://www.lapor.go.id","LAPOR!")])}</ul></div>`);

  // Geser foto: diisi dari Panel Admin, kategori "Slider" (kolom ketiga = tautan foto)
  addEventListener("data", () => {
    const rows = window.D.rows || {};
    const foto = (rows.Slider || []).filter(r => r[2]);
    const hero = $(".atas .hero");
    if (foto.length && !$(".geser")) {
      hero.insertAdjacentHTML("beforebegin", `<div class="geser">${foto.map(r => `<img src="${esc(r[2])}" alt="${esc(r[0])}">`).join("")}</div>`);
      hero.hidden = true;
      setInterval(() => {
        const g = $(".geser");
        g.scrollTo({ left: g.scrollLeft + g.clientWidth >= g.scrollWidth - 5 ? 0 : g.scrollLeft + g.clientWidth, behavior: "smooth" });
      }, 5000);
    }
    // app.js mengisi #home-art setelah ini
    setTimeout(() => {
      const d = (rows.Artikel || []).filter(a => /dialektika|refleksi|opini/i.test(a[2] || ""));
      $("#dia").innerHTML = d.length ? d.slice(0, 3).map(a => `<a href="#artikel"><small>${esc(a[2])}</small><b>${esc(a[0])}</b></a>`).join("") : `<p class="mut">Belum ada tulisan.</p>`;
    });
  });
})();
