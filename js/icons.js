// Kumpulan Ikon SVG & Injeksi Otomatis
const SVG_PATHS = {
  home: "M4 21V11C4 7 9 6 12 3c3 3 8 4 8 8v10zM10 21v-4a2 2 0 014 0v4",
  ring: "M9 21a6 6 0 110-12 6 6 0 010 12zM15 17a6 6 0 100-12 6 6 0 00-5 3M13 2h4l-2 3z",
  book: "M12 7C9 4 5 4 3 5v14c3-1 6-1 9 2 3-3 6-3 9-2V5c-2-1-6-1-9 2zM12 7v14",
  heart: "M12 20L4 12c-3-4 3-10 8-5 5-5 11 1 8 5zM8 12h2l2-3 2 5 1-2h2",
  stamp: "M9 14V10C6 7 8 3 12 3s6 4 3 7v4M5 14h14v3H5zM4 21h16",
  doc: "M6 3h9l4 4v14H6zM15 3v4h4M9 12h7M9 16h4",
  pen: "M4 20l2-6L16 4l4 4L10 18zM13 7l4 4M13 21h8",
  globe: "M12 21a9 9 0 110-18 9 9 0 010 18zM3 12h18M12 3c-5 5-5 13 0 18 5-5 5-13 0-18",
  loop: "M19 8a8 8 0 00-14 2M5 16a8 8 0 0014-2M19 3v5h-5M5 21v-5h5",
  talk: "M3 4h13v10H8l-5 4zM19 9h2v12l-4-3h-7v-1",
  mosque: "M3 21h18M6 21v-7c0-4 4-4 6-8 2 4 6 4 6 8v7M10 21v-3a2 2 0 014 0v3M12 6V3M3 21V10M21 21V10",
  land: "M3 20l5-9 4 5 3-4 6 8zM12 3a3 3 0 013 3c0 2-3 5-3 5S9 8 9 6a3 3 0 013-3z",
  gift: "M3 14h4l4 2h4a2 2 0 010 4H9l-6-2M15 4a3 3 0 110 6 3 3 0 010-6zM15 10v2",
  scale: "M12 3v18M7 21h10M5 6h14M5 6l-3 7a3 3 0 006 0zM19 6l-3 7a3 3 0 006 0z",
  kiblat: "M12 22a9 9 0 110-18 9 9 0 010 18zM12 8l3 8-3-2-3 2zM10 1h4v3h-4z",
  leaf: "M5 19C4 9 10 4 21 3c0 11-6 17-16 16zM8 15l3 2 5-7",
  shield: "M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM12 8v5M12 16v1",
  people: "M9 11a3.5 3.5 0 110-7 3.5 3.5 0 010 7zM3 20c0-8 12-8 12 0zM16 5a3 3 0 010 6M17 14c3 0 4 3 4 6",
  news: "M4 10v4h3l9 5V5l-9 5zM8 15l1 6h3l-1-4M19 9a5 5 0 010 6",
  box: "M3 4h18v5H3zM5 9v12h14V9M10 13h4",
  star: "M12 2l3 4 5 1-1 5 2 5-5 1-4 4-4-4-5-1 2-5-1-5 5-1zM9 12l2 2 4-4",
  photo: "M3 5h18v14H3zM3 17l6-6 5 5 3-3 4 4M16 8h.1",
  video: "M3 6h13v12H3zM16 10l5-3v10l-5-3M8 9l4 3-4 3z",
  phone: "M5 3h4l2 5-3 2c1 3 3 5 6 6l2-3 5 2v4c-1 4-9 2-13-3S2 4 5 3z",
  pin: "M12 22C6 15 4 12 4 9a8 8 0 0116 0c0 3-2 6-8 13zM8 12V9l4-3 4 3v3z",
  mail: "M3 6h18v13H3zM3 7l9 7 9-7",
  clock: "M12 21a9 9 0 110-18 9 9 0 010 18zM12 7v5l4 2",
  dashboard: "M3 12h7V3H3v9zm11 9h7v-6h-7v6zM3 21h7v-5H3v5zm11-11h7V3h-7v7z",
  settings: "M12 15a3 3 0 100-6 3 3 0 000 6zM19.4 15a1.6 1.6 0 00.3 1.8l.1.1-2 2-.1-.1a1.6 1.6 0 00-1.8-.3 1.6 1.6 0 00-1 1.5V21h-3v-.2a1.6 1.6 0 00-1-1.5 1.6 1.6 0 00-1.8.3l-.1.1-2-2 .1-.1a1.6 1.6 0 00.3-1.8 1.6 1.6 0 00-1.5-1H3v-3h.2a1.6 1.6 0 001.5-1 1.6 1.6 0 00-.3-1.8l-.1-.1 2-2 .1.1a1.6 1.6 0 001.8.3H9a1.6 1.6 0 001-1.5V3h3v.2a1.6 1.6 0 001 1.5 1.6 1.6 0 001.8-.3l.1-.1 2 2-.1.1a1.6 1.6 0 00-.3 1.8V9a1.6 1.6 0 001.5 1H21v3h-.2a1.6 1.6 0 00-1.4 2z",
  backup: "M12 3v12m0 0l-4-4m4 4l4-4M4 19h16",
  logout: "M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9"
};

function injectWebsiteIcons() {
  const rules = [
    [/beranda|home/i, "home"], [/kalibrasi|kiblat/i, "kiblat"], [/foto/i, "photo"],
    [/video/i, "video"], [/halal/i, "leaf"], [/konflik/i, "shield"], [/hukum/i, "scale"],
    [/bantuan|zakat|rp0/i, "gift"], [/wakaf|aiw|nazhir/i, "land"], [/masjid|musala|ibadah/i, "mosque"],
    [/taklim|pondok|tpq/i, "book"], [/konsultasi|mediasi|tanyakan/i, "talk"], [/bimbingan|bimwin/i, "heart"],
    [/legalisasi/i, "stamp"], [/luar negeri|campuran|website/i, "globe"], [/perbaikan|perjanjian/i, "pen"],
    [/rujuk|pengganti/i, "loop"], [/hari kerja|jadwal|jam /i, "clock"], [/nikah|taukil|perkawinan/i, "ring"],
    [/kepala|staf|profil/i, "people"], [/visi|prestasi/i, "star"], [/artikel|berita|pengumuman/i, "news"],
    [/arsip|data /i, "box"], [/daftar/i, "pen"], [/whatsapp|hubungi|petugas|kontak/i, "phone"],
    [/alamat/i, "pin"], [/email/i, "mail"], [/layanan/i, "doc"]
  ];
  const add = (el, text, cls) => {
    const m = rules.find(r => r[0].test(text));
    if (!m || el.querySelector(".ic")) return;
    el.insertAdjacentHTML("afterbegin", `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="${SVG_PATHS[m[1]]}"/></svg>`);
  };
  const each = (q, cls, f) => document.querySelectorAll(q).forEach(e => add(e, f ? f(e) : e.textContent, cls));
  each("nav a, nav summary, .act a", "s");
  each(".bar a", "m");
  each(".card", "l", e => (e.querySelector("b") || e).textContent);
  each(".stats div", "l");
  each("h2", "s");
  each("footer b", "s");
}
