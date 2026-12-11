document.addEventListener("DOMContentLoaded", () => {
  // Update statistik di halaman depan dari data asli yang pernah diinput
  const landingPegawai = document.getElementById("landing-total-pegawai");
  const landingCuti = document.getElementById("landing-total-cuti");
  const dataPegawai = JSON.parse(localStorage.getItem("simpeg_pegawai") || "[]");
  const dataPengajuan = JSON.parse(localStorage.getItem("simpeg_pengajuan") || "[]");

  if (landingPegawai) landingPegawai.textContent = String(dataPegawai.length);
  if (landingCuti) landingCuti.textContent = String(dataPengajuan.length);

  // Tombol simulasi video profil
  const btnVideo = document.getElementById("btn-video-profil");
  if (btnVideo) {
    btnVideo.addEventListener("click", () => {
      alert("Video Profil SIMPEG: Sistem pengelolaan data pegawai dan pengajuan cuti terpadu.");
    });
  }

  // Login User -> masuk ke Dashboard Admin
  const loginForm = document.getElementById("login-form");
  const loginAlert = document.getElementById("login-alert");

  if (loginForm) {
    loginForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const username = document.getElementById("username")?.value.trim();
      const password = document.getElementById("password")?.value.trim();

      if (!username || !password) {
        if (loginAlert) {
          loginAlert.textContent = "Harap isi username dan password terlebih dahulu.";
          loginAlert.classList.remove("hidden");
        }
        return;
      }
      window.location.href = "admin/dashboard.html";
    });
  }

  // Form Pengajuan Cuti (hanya data yang disubmit yang masuk ke storage)
  const layananForm = document.getElementById("layanan-form");
  const layananSuccess = document.getElementById("layanan-success");

  if (layananForm) {
    layananForm.addEventListener("submit", (e) => {
      e.preventDefault();

      const nip = document.getElementById("nip-pegawai")?.value.trim() || "";
      const pegawai = document.getElementById("nama-pegawai")?.value.trim() || "";
      const divisi = document.getElementById("divisi-pegawai")?.value || "";
      const jenis = document.getElementById("jenis-layanan")?.value || "";
      const tanggalMulai = document.getElementById("tanggal-mulai")?.value || "";
      const tanggalSelesai = document.getElementById("tanggal-selesai")?.value || "";
      const alasan = document.getElementById("alasan-cuti")?.value.trim() || "";

      const daftarPengajuan = JSON.parse(localStorage.getItem("simpeg_pengajuan") || "[]");
      daftarPengajuan.push({
        nip,
        pegawai,
        divisi,
        jenis,
        tanggalMulai,
        tanggalSelesai,
        tanggal: `${tanggalMulai} s/d ${tanggalSelesai}`,
        alasan,
        status: "Menunggu"
      });
      localStorage.setItem("simpeg_pengajuan", JSON.stringify(daftarPengajuan));

      if (layananSuccess) {
        layananSuccess.textContent = `Permohonan "${jenis}" atas nama ${pegawai} (${nip}) berhasil dikirim.`;
        layananSuccess.classList.remove("hidden");
      }

      layananForm.reset();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }
});