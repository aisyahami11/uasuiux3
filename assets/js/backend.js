document.addEventListener("DOMContentLoaded", () => {
  // Tampilkan tanggal hari ini di header admin
  const tglEl = document.getElementById("tanggal-hari-ini");
  if (tglEl) {
    tglEl.textContent = new Date().toLocaleDateString("id-ID", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric"
    });
  }

  const getPegawai = () => JSON.parse(localStorage.getItem("simpeg_pegawai") || "[]");
  const savePegawai = (data) => localStorage.setItem("simpeg_pegawai", JSON.stringify(data));

  const getJabatan = () => JSON.parse(localStorage.getItem("simpeg_jabatan") || "[]");
  const saveJabatan = (data) => localStorage.setItem("simpeg_jabatan", JSON.stringify(data));

  const getPengajuan = () => JSON.parse(localStorage.getItem("simpeg_pengajuan") || "[]");
  const savePengajuan = (data) => localStorage.setItem("simpeg_pengajuan", JSON.stringify(data));

  // =========================================================
  // 1. DASHBOARD ADMIN (admin/dashboard.html)
  // =========================================================
  const dashPegawaiBody = document.getElementById("dashboard-pegawai-body");
  const dashPengajuanList = document.getElementById("dashboard-pengajuan-list");

  if (dashPegawaiBody) {
    const daftarPegawai = getPegawai();
    const daftarJabatan = getJabatan();
    const daftarPengajuan = getPengajuan();

    const aktifCount = daftarPegawai.filter((p) => p.status === "Aktif").length;
    const cutiCount = daftarPegawai.filter((p) => p.status === "Cuti").length;

    const elTotal = document.getElementById("stat-total-pegawai");
    const elAktif = document.getElementById("stat-pegawai-aktif");
    const elCuti = document.getElementById("stat-sedang-cuti");
    const elUnit = document.getElementById("stat-unit-kerja");

    if (elTotal) elTotal.textContent = String(daftarPegawai.length);
    if (elAktif) elAktif.textContent = String(aktifCount);
    if (elCuti) elCuti.textContent = String(cutiCount);
    if (elUnit) elUnit.textContent = String(daftarJabatan.length);

    if (daftarPegawai.length === 0) {
      dashPegawaiBody.innerHTML = `
        <tr>
          <td colspan="5" class="py-8 text-center text-xs text-slate-400">
            Belum ada data pegawai. Silakan tambah melalui menu Data Pegawai.
          </td>
        </tr>
      `;
    } else {
      dashPegawaiBody.innerHTML = daftarPegawai
        .slice(-5)
        .reverse()
        .map(
          (p) => `
          <tr>
            <td class="py-3.5 pr-4 font-mono text-xs">${p.nip}</td>
            <td class="py-3.5 pr-4 font-medium text-slate-900">${p.nama}</td>
            <td class="py-3.5 pr-4">${p.divisi}</td>
            <td class="py-3.5 pr-4">${p.jabatan}</td>
            <td class="py-3.5">
              <span class="px-2.5 py-1 rounded-full text-xs font-medium ${
                p.status === "Aktif" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"
              }">${p.status}</span>
            </td>
          </tr>
        `
        )
        .join("");
    }

    if (dashPengajuanList) {
      const menunggu = daftarPengajuan.filter((item) => item.status === "Menunggu");
      if (menunggu.length === 0) {
        dashPengajuanList.innerHTML = `<li class="text-slate-400 text-xs">Belum ada pengajuan cuti yang menunggu persetujuan.</li>`;
      } else {
        dashPengajuanList.innerHTML = menunggu
          .map(
            (item) => `
            <li class="py-1.5 border-b border-slate-50 last:border-0">
              <span class="font-medium text-slate-800">${item.jenis}</span> &middot; ${item.pegawai} (${item.tanggal})
            </li>
          `
          )
          .join("");
      }
    }
  }

  // =========================================================
  // 2. DATA PEGAWAI CRUD (admin/pegawai-form.html)
  // =========================================================
  const tabelPegawaiBody = document.getElementById("tabel-pegawai-body");
  const searchPegawai = document.getElementById("search-pegawai");
  const boxFormPegawai = document.getElementById("box-form-pegawai");
  const btnBukaFormPegawai = document.getElementById("btn-buka-form-pegawai");
  const btnBatalPegawai = document.getElementById("btn-batal-pegawai");
  const formPegawai = document.getElementById("form-pegawai");

  function renderPegawai(filter = "") {
    if (!tabelPegawaiBody) return;
    const daftar = getPegawai();
    const keyword = filter.toLowerCase().trim();

    const filtered = daftar
      .map((item, index) => ({ ...item, originalIndex: index }))
      .filter(
        (item) =>
          item.nip.toLowerCase().includes(keyword) ||
          item.nama.toLowerCase().includes(keyword) ||
          item.divisi.toLowerCase().includes(keyword) ||
          item.jabatan.toLowerCase().includes(keyword)
      );

    if (filtered.length === 0) {
      tabelPegawaiBody.innerHTML = `
        <tr>
          <td colspan="6" class="py-10 text-center text-xs text-slate-400">
            Belum ada data pegawai yang tersimpan. Klik "+ Tambah Pegawai" untuk menginput data baru.
          </td>
        </tr>
      `;
      return;
    }

    tabelPegawaiBody.innerHTML = filtered
      .map(
        (p) => `
        <tr>
          <td class="py-3.5 pr-4 font-mono text-xs">${p.nip}</td>
          <td class="py-3.5 pr-4 font-medium text-slate-900">${p.nama}</td>
          <td class="py-3.5 pr-4">${p.divisi}</td>
          <td class="py-3.5 pr-4">${p.jabatan}</td>
          <td class="py-3.5 pr-4">
            <span class="px-2.5 py-1 rounded-full text-xs font-medium ${
              p.status === "Aktif" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"
            }">${p.status}</span>
          </td>
          <td class="py-3.5 text-right space-x-2">
            <button type="button" data-index="${p.originalIndex}" class="btn-edit-pegawai text-xs font-semibold text-purple-600 hover:underline">Ubah</button>
            <button type="button" data-index="${p.originalIndex}" class="btn-hapus-pegawai text-xs font-semibold text-rose-600 hover:underline">Hapus</button>
          </td>
        </tr>
      `
      )
      .join("");
  }

  if (tabelPegawaiBody) {
    renderPegawai();

    btnBukaFormPegawai?.addEventListener("click", () => {
      formPegawai?.reset();
      document.getElementById("edit-index-pegawai").value = "";
      document.getElementById("judul-form-pegawai").textContent = "Tambah Data Pegawai";
      boxFormPegawai?.classList.remove("hidden");
    });

    btnBatalPegawai?.addEventListener("click", () => {
      boxFormPegawai?.classList.add("hidden");
      formPegawai?.reset();
    });

    formPegawai?.addEventListener("submit", (e) => {
      e.preventDefault();
      const nip = document.getElementById("input-nip").value.trim();
      const nama = document.getElementById("input-nama").value.trim();
      const divisi = document.getElementById("input-divisi").value.trim();
      const jabatan = document.getElementById("input-jabatan").value.trim();
      const status = document.getElementById("input-status").value;
      const editIdx = document.getElementById("edit-index-pegawai").value;

      const daftar = getPegawai();
      if (editIdx !== "") {
        daftar[Number(editIdx)] = { nip, nama, divisi, jabatan, status };
      } else {
        daftar.push({ nip, nama, divisi, jabatan, status });
      }
      savePegawai(daftar);

      formPegawai.reset();
      boxFormPegawai?.classList.add("hidden");
      renderPegawai(searchPegawai?.value || "");
    });

    searchPegawai?.addEventListener("input", () => {
      renderPegawai(searchPegawai.value);
    });

    tabelPegawaiBody.addEventListener("click", (e) => {
      const btnEdit = e.target.closest(".btn-edit-pegawai");
      if (btnEdit) {
        const idx = Number(btnEdit.dataset.index);
        const item = getPegawai()[idx];
        if (!item) return;

        document.getElementById("edit-index-pegawai").value = String(idx);
        document.getElementById("input-nip").value = item.nip;
        document.getElementById("input-nama").value = item.nama;
        document.getElementById("input-divisi").value = item.divisi;
        document.getElementById("input-jabatan").value = item.jabatan;
        document.getElementById("input-status").value = item.status;
        document.getElementById("judul-form-pegawai").textContent = "Ubah Data Pegawai";
        boxFormPegawai?.classList.remove("hidden");
        return;
      }

      const btnHapus = e.target.closest(".btn-hapus-pegawai");
      if (btnHapus) {
        const idx = Number(btnHapus.dataset.index);
        if (!confirm("Hapus data pegawai ini?")) return;
        const daftar = getPegawai();
        daftar.splice(idx, 1);
        savePegawai(daftar);
        renderPegawai(searchPegawai?.value || "");
      }
    });
  }

  // =========================================================
  // 3. DATA DIVISI / JABATAN CRUD (admin/jabatan.html)
  // =========================================================
  const tabelJabatanBody = document.getElementById("tabel-jabatan-body");
  const searchJabatan = document.getElementById("search-jabatan");
  const formJabatan = document.getElementById("form-jabatan");

  function renderJabatan(filter = "") {
    if (!tabelJabatanBody) return;
    const daftar = getJabatan();
    const keyword = filter.toLowerCase().trim();

    const filtered = daftar
      .map((item, index) => ({ ...item, originalIndex: index }))
      .filter(
        (item) =>
          item.kode.toLowerCase().includes(keyword) ||
          item.nama.toLowerCase().includes(keyword) ||
          item.unit.toLowerCase().includes(keyword)
      );

    if (filtered.length === 0) {
      tabelJabatanBody.innerHTML = `
        <tr>
          <td colspan="4" class="text-center text-muted py-4">
            Belum ada data jabatan. Tambahkan melalui form di atas.
          </td>
        </tr>
      `;
      return;
    }

    tabelJabatanBody.innerHTML = filtered
      .map(
        (j) => `
        <tr>
          <td>${j.kode}</td>
          <td class="fw-medium">${j.nama}</td>
          <td>${j.unit}</td>
          <td class="text-end">
            <button type="button" data-index="${j.originalIndex}" class="btn btn-outline-danger btn-sm btn-hapus-jabatan">Hapus</button>
          </td>
        </tr>
      `
      )
      .join("");
  }

  if (tabelJabatanBody) {
    renderJabatan();

    formJabatan?.addEventListener("submit", (e) => {
      e.preventDefault();
      const kode = document.getElementById("kode-jabatan")?.value.trim() || "-";
      const nama = document.getElementById("nama-jabatan")?.value.trim() || "-";
      const unit = document.getElementById("unit-jabatan")?.value || "-";

      const daftar = getJabatan();
      daftar.push({ kode, nama, unit });
      saveJabatan(daftar);

      formJabatan.reset();
      renderJabatan(searchJabatan?.value || "");
    });

    searchJabatan?.addEventListener("input", () => {
      renderJabatan(searchJabatan.value);
    });

    tabelJabatanBody.addEventListener("click", (e) => {
      const btn = e.target.closest(".btn-hapus-jabatan");
      if (!btn || !confirm("Hapus data jabatan ini?")) return;
      const daftar = getJabatan();
      daftar.splice(Number(btn.dataset.index), 1);
      saveJabatan(daftar);
      renderJabatan(searchJabatan?.value || "");
    });
  }

  // =========================================================
  // 4. DATA PENGAJUAN CUTI CRUD (admin/cuti.html)
  // =========================================================
  const tabelCutiBody = document.getElementById("tabel-cuti-body");
  const searchCuti = document.getElementById("search-cuti");
  const formCuti = document.getElementById("form-cuti");
  const btnResetCuti = document.getElementById("btn-reset-cuti");

  function renderCuti(filter = "") {
    if (!tabelCutiBody) return;
    const daftar = getPengajuan();
    const keyword = filter.toLowerCase().trim();

    const filtered = daftar
      .map((item, index) => ({ ...item, originalIndex: index }))
      .filter(
        (item) =>
          (item.pegawai || "").toLowerCase().includes(keyword) ||
          (item.nip || "").toLowerCase().includes(keyword) ||
          (item.jenis || "").toLowerCase().includes(keyword) ||
          (item.status || "").toLowerCase().includes(keyword)
      );

    if (filtered.length === 0) {
      tabelCutiBody.innerHTML = `
        <tr>
          <td colspan="5" class="text-center text-muted py-4">
            Belum ada pengajuan cuti yang masuk. Data akan muncul setelah pegawai mengisi Form Pengajuan Cuti.
          </td>
        </tr>
      `;
      return;
    }

    tabelCutiBody.innerHTML = filtered
      .map((item) => {
        const isApproved = item.status === "Disetujui";
        return `
          <tr>
            <td class="fw-medium">
              ${item.pegawai}
              ${item.nip ? `<div class="small text-muted">${item.nip}</div>` : ""}
            </td>
            <td>${item.jenis}</td>
            <td>${item.tanggal}</td>
            <td>
              <span class="badge ${
                isApproved ? "bg-success-subtle text-success" : "bg-warning-subtle text-warning-emphasis"
              }">${item.status}</span>
            </td>
            <td class="text-end">
              <button type="button" data-index="${item.originalIndex}" class="btn btn-outline-primary btn-sm btn-status-cuti me-1">
                ${isApproved ? "Batalkan" : "Setujui"}
              </button>
              <button type="button" data-index="${item.originalIndex}" class="btn btn-outline-danger btn-sm btn-hapus-cuti">
                Hapus
              </button>
            </td>
          </tr>
        `;
      })
      .join("");
  }

  if (tabelCutiBody) {
    renderCuti();

    searchCuti?.addEventListener("input", () => {
      renderCuti(searchCuti.value);
    });

    formCuti?.addEventListener("submit", (e) => {
      e.preventDefault();
      const pegawai = document.getElementById("pegawai-cuti")?.value.trim() || "-";
      const jenis = document.getElementById("jenis-cuti")?.value || "-";
      const tanggal = document.getElementById("tanggal-cuti")?.value || "-";
      const status = document.getElementById("status-cuti")?.value || "Menunggu";

      const daftar = getPengajuan();
      daftar.push({ pegawai, jenis, tanggal, status });
      savePengajuan(daftar);

      formCuti.reset();
      renderCuti(searchCuti?.value || "");
    });

    tabelCutiBody.addEventListener("click", (e) => {
      const btnStatus = e.target.closest(".btn-status-cuti");
      if (btnStatus) {
        const idx = Number(btnStatus.dataset.index);
        const daftar = getPengajuan();
        if (daftar[idx]) {
          daftar[idx].status = daftar[idx].status === "Disetujui" ? "Menunggu" : "Disetujui";
          savePengajuan(daftar);
          renderCuti(searchCuti?.value || "");
        }
        return;
      }

      const btnHapus = e.target.closest(".btn-hapus-cuti");
      if (btnHapus && confirm("Hapus data pengajuan cuti ini?")) {
        const daftar = getPengajuan();
        daftar.splice(Number(btnHapus.dataset.index), 1);
        savePengajuan(daftar);
        renderCuti(searchCuti?.value || "");
      }
    });

    btnResetCuti?.addEventListener("click", () => {
      if (!confirm("Hapus semua data pengajuan cuti?")) return;
      localStorage.removeItem("simpeg_pengajuan");
      renderCuti();
    });
  }
});