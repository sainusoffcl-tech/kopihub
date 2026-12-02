/* =========================================
   KOPIHUB - SCRIPT UTAMA
========================================= */
/* =========================================
   KONFIGURASI SUPABASE KOPIHUB
========================================= */
const KOPIHUB_SUPABASE_URL =
  "https://ozcliasebeydgyvgluht.supabase.co";
const KOPIHUB_SUPABASE_KEY =
  "sb_publishable_X3z6XFroL-eNdwB14y6dYw_81dvj1yN";
/* =========================================
   MEMBUAT KLIEN SUPABASE
========================================= */
if (!window.supabase) {
  console.error(
    "KopiHub: Library Supabase belum berhasil dimuat."
  );
} else {
  window.kopihubSupabaseClient =
    window.supabase.createClient(
      KOPIHUB_SUPABASE_URL,
      KOPIHUB_SUPABASE_KEY
    );
  console.log(
    "KopiHub: Klien Supabase berhasil dibuat."
  );
}
/* =========================================
   INTERAKSI HALAMAN
========================================= */
document.addEventListener("DOMContentLoaded", () => {
  /* Tahun footer otomatis */
  const year = document.querySelector("[data-year]");
  if (year) {
    year.textContent = new Date().getFullYear();
  }
  /* Pesan saat pelanggan membuka menu */
  const menuLinks = document.querySelectorAll(
    'a[href="menu.html"]'
  );
  menuLinks.forEach((link) => {
    link.addEventListener("click", () => {
      console.log(
        "Pelanggan membuka menu coffee shop."
      );
    });
  });
  /* Tombol pendaftaran mitra */
  const partnerButton = document.querySelector(
    "[data-partner-button]"
  );
  if (partnerButton) {
    partnerButton.addEventListener("click", () => {
      alert(
        "Terima kasih atas minat Anda! Fitur pendaftaran mitra akan segera tersedia."
      );
    });
  }
});
