(function () {
  const cfg = window.APP_CONFIG || {};
  const DEMO_KEY = "starter_gas_vercel_items_v1";

  const modeBadge = document.getElementById("modeBadge");
  const tableBody = document.getElementById("tableBody");
  const dataForm = document.getElementById("dataForm");
  const submitBtn = document.getElementById("submitBtn");
  const refreshBtn = document.getElementById("refreshBtn");
  const statusMsg = document.getElementById("statusMsg");
  const themeToggle = document.getElementById("themeToggle");
  const wibClock = document.getElementById("wibClock");

  function getActiveMode() {
    if (cfg.DATA_MODE === "GAS" && cfg.GAS_WEB_APP_URL) return "GAS";
    if (cfg.DATA_MODE === "SUPABASE" && cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY) return "SUPABASE";
    return "DEMO";
  }

  function updateClock() {
    const now = new Date();
    const text = new Intl.DateTimeFormat("id-ID", {
      timeZone: "Asia/Jakarta",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false
    }).format(now).replaceAll(".", ":");
    wibClock.textContent = `${text} WIB`;
  }
  updateClock();
  setInterval(updateClock, 1000);

  // Theme toggle
  const savedTheme = localStorage.getItem("starter_theme");
  if (savedTheme === "dark") {
    document.body.classList.add("dark");
    themeToggle.textContent = "☀️";
  }
  themeToggle.addEventListener("click", () => {
    const isDark = document.body.classList.toggle("dark");
    themeToggle.textContent = isDark ? "☀️" : "🌙";
    localStorage.setItem("starter_theme", isDark ? "dark" : "light");
  });

  function setStatus(msg, isError = false) {
    statusMsg.textContent = msg;
    statusMsg.style.color = isError ? "#dc2626" : "var(--primary)";
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
  }

  // --- Data Layer ---
  async function fetchItems() {
    const mode = getActiveMode();
    modeBadge.textContent = `MODE: ${mode}`;

    if (mode === "DEMO") {
      const raw = localStorage.getItem(DEMO_KEY);
      if (!raw) {
        const seed = [
          {
            id: "demo-1",
            nama: "Contoh Data Pertama",
            kategori: "Umum",
            catatan: "Edit config.js untuk terhubung ke Google Sheets atau Supabase.",
            created_at: new Date().toLocaleString("id-ID", { timeZone: "Asia/Jakarta" })
          }
        ];
        localStorage.setItem(DEMO_KEY, JSON.stringify(seed));
        return seed;
      }
      return JSON.parse(raw);
    }

    if (mode === "GAS") {
      const res = await fetch(`${cfg.GAS_WEB_APP_URL}?action=list`);
      const json = await res.json();
      if (!json.ok) throw new Error(json.error || "Gagal memuat data dari GAS");
      return json.data || [];
    }

    if (mode === "SUPABASE") {
      const res = await fetch(
        `${cfg.SUPABASE_URL}/rest/v1/${cfg.TABLE_NAME}?select=*&order=created_at.desc`,
        {
          headers: {
            apikey: cfg.SUPABASE_ANON_KEY,
            Authorization: `Bearer ${cfg.SUPABASE_ANON_KEY}`
          }
        }
      );
      if (!res.ok) throw new Error("Gagal memuat data dari Supabase");
      return await res.json();
    }
  }

  async function addItem(payload) {
    const mode = getActiveMode();

    if (mode === "DEMO") {
      const items = await fetchItems();
      items.unshift({
        id: "demo-" + Date.now(),
        ...payload,
        created_at: new Date().toLocaleString("id-ID", { timeZone: "Asia/Jakarta" })
      });
      localStorage.setItem(DEMO_KEY, JSON.stringify(items));
      return;
    }

    if (mode === "GAS") {
      const res = await fetch(cfg.GAS_WEB_APP_URL, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({ action: "create", ...payload })
      });
      const json = await res.json();
      if (!json.ok) throw new Error(json.error || "Gagal menyimpan ke GAS");
      return;
    }

    if (mode === "SUPABASE") {
      const res = await fetch(`${cfg.SUPABASE_URL}/rest/v1/${cfg.TABLE_NAME}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: cfg.SUPABASE_ANON_KEY,
          Authorization: `Bearer ${cfg.SUPABASE_ANON_KEY}`,
          Prefer: "return=minimal"
        },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error("Gagal menyimpan ke Supabase");
    }
  }

  async function deleteItem(id) {
    const mode = getActiveMode();

    if (mode === "DEMO") {
      const items = (await fetchItems()).filter((x) => String(x.id) !== String(id));
      localStorage.setItem(DEMO_KEY, JSON.stringify(items));
      return;
    }

    if (mode === "GAS") {
      const res = await fetch(cfg.GAS_WEB_APP_URL, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({ action: "delete", id })
      });
      const json = await res.json();
      if (!json.ok) throw new Error(json.error || "Gagal menghapus data");
      return;
    }

    if (mode === "SUPABASE") {
      const res = await fetch(
        `${cfg.SUPABASE_URL}/rest/v1/${cfg.TABLE_NAME}?id=eq.${encodeURIComponent(id)}`,
        {
          method: "DELETE",
          headers: {
            apikey: cfg.SUPABASE_ANON_KEY,
            Authorization: `Bearer ${cfg.SUPABASE_ANON_KEY}`
          }
        }
      );
      if (!res.ok) throw new Error("Gagal menghapus dari Supabase");
    }
  }

  async function renderTable() {
    try {
      const items = await fetchItems();
      if (!items.length) {
        tableBody.innerHTML = '<tr><td colspan="5" class="empty">Belum ada data.</td></tr>';
        return;
      }
      tableBody.innerHTML = items
        .map(
          (item) => `
          <tr>
            <td><strong>${escapeHtml(item.nama)}</strong></td>
            <td>${escapeHtml(item.kategori)}</td>
            <td>${escapeHtml(item.catatan || "-")}</td>
            <td>${escapeHtml(item.created_at || "-")}</td>
            <td style="text-align:right;">
              <button class="btn-delete" data-id="${escapeHtml(item.id)}" type="button">Hapus</button>
            </td>
          </tr>
        `
        )
        .join("");

      tableBody.querySelectorAll(".btn-delete").forEach((btn) => {
        btn.addEventListener("click", async () => {
          if (!confirm("Hapus data ini?")) return;
          try {
            await deleteItem(btn.dataset.id);
            setStatus("Data berhasil dihapus.");
            renderTable();
          } catch (err) {
            setStatus(err.message, true);
          }
        });
      });
    } catch (err) {
      tableBody.innerHTML = `<tr><td colspan="5" class="empty">${escapeHtml(err.message)}</td></tr>`;
    }
  }

  dataForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    submitBtn.disabled = true;
    setStatus("Menyimpan...");

    const payload = {
      nama: dataForm.nama.value.trim(),
      kategori: dataForm.kategori.value,
      catatan: dataForm.catatan.value.trim()
    };

    try {
      await addItem(payload);
      dataForm.reset();
      setStatus("Data berhasil disimpan.");
      await renderTable();
    } catch (err) {
      setStatus(err.message, true);
    } finally {
      submitBtn.disabled = false;
    }
  });

  refreshBtn.addEventListener("click", renderTable);
  renderTable();
})();
