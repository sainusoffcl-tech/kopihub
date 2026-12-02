
/* =========================================
   KOPIHUB - GLOBAL FOOTER
   Versi: 1.0.4
========================================= */

(() => {
  "use strict";

  const FOOTER_VERSION = "1.0.4";

  const FOOTER_HTML =
    "/kopihub/components/footer.html";

  const FOOTER_CSS =
    "/kopihub/css/footer.css?v=" + FOOTER_VERSION;

  const SUPABASE_URL =
    "https://ozcliasebeydgyvgluht.supabase.co";

  const SUPABASE_KEY =
    "sb_publishable_X3z6XFroL-eNdwB14y6dYw_81dvj1yN";

  /* =========================================
     MEMUAT CSS
  ========================================= */

  function loadFooterCSS() {
    if (document.querySelector("[data-kopihub-footer-css]")) {
      return;
    }

    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = FOOTER_CSS;
    link.dataset.kopihubFooterCss = "true";

    document.head.appendChild(link);
  }

  /* =========================================
     MEMUAT LOGO RESMI DARI SUPABASE
  ========================================= */

  async function loadOfficialLogo(footer) {
    const logo = footer.querySelector("#kh-footer-logo-image");

    if (!logo) return;

    try {
      const response = await fetch(
        SUPABASE_URL + "/rest/v1/rpc/kh_get_platform_logo_path",
        {
          method: "POST",
          headers: {
            "apikey": SUPABASE_KEY,
            "Authorization": "Bearer " + SUPABASE_KEY,
            "Content-Type": "application/json"
          },
          body: "{}"
        }
      );

      if (!response.ok) {
        throw new Error("Gagal mengambil lokasi logo.");
      }

      const logoPath = await response.json();

      if (!logoPath || typeof logoPath !== "string") {
        logo.hidden = true;
        return;
      }

      const encodedPath = logoPath
        .split("/")
        .map(encodeURIComponent)
        .join("/");

      const publicURL =
        SUPABASE_URL +
        "/storage/v1/object/public/platform-assets/" +
        encodedPath;

      logo.onload = () => {
        logo.hidden = false;
      };

      logo.onerror = () => {
        logo.hidden = true;
        console.error("KopiHub: Logo footer gagal ditampilkan.");
      };

      logo.hidden = true;
      logo.src = publicURL;

    } catch (error) {
      logo.hidden = true;
      console.error("KopiHub: Logo footer gagal dimuat.", error);
    }
  }

  /* =========================================
     MEMUAT INFORMASI RESMI PLATFORM
  ========================================= */

  async function loadPlatformIdentity(footer) {
    try {
      const response = await fetch(
        SUPABASE_URL +
        "/rest/v1/kh_platform_settings" +
        "?select=platform_email,platform_instagram,platform_creator,platform_version" +
        "&id=eq.true",
        {
          method: "GET",
          cache: "no-store",
          headers: {
            "apikey": SUPABASE_KEY,
            "Authorization": "Bearer " + SUPABASE_KEY
          }
        }
      );

      if (!response.ok) {
        throw new Error(
          "Informasi platform tidak dapat diakses. Periksa izin baca publik Supabase."
        );
      }

      const records = await response.json();
      const settings = records?.[0];

      if (!settings) {
        throw new Error(
          "Informasi resmi platform belum ditemukan."
        );
      }

      /* EMAIL RESMI */

      const email = footer.querySelector(
        '[data-footer-social="email"]'
      );

      if (email) {
        const emailValue =
          String(settings.platform_email || "").trim();

        if (emailValue) {
          email.href = "mailto:" + emailValue;
          email.textContent = emailValue;
          email.removeAttribute("aria-disabled");
        } else {
          email.href = "#";
          email.textContent = "Email belum diatur";
          email.setAttribute("aria-disabled", "true");
        }
      }

      /* INSTAGRAM RESMI */

      const instagram = footer.querySelector(
        '[data-footer-social="instagram"]'
      );

      if (instagram) {
        const instagramValue =
          String(settings.platform_instagram || "").trim();

        try {
          const instagramURL = new URL(instagramValue);

          if (
            instagramURL.protocol === "https:" &&
            (
              instagramURL.hostname === "instagram.com" ||
              instagramURL.hostname === "www.instagram.com"
            )
          ) {
            instagram.href = instagramURL.href;
            instagram.target = "_blank";
            instagram.rel = "noopener noreferrer";
            instagram.textContent = "Instagram";
            instagram.removeAttribute("aria-disabled");
          } else {
            throw new Error("URL Instagram tidak valid.");
          }

        } catch {
          instagram.href = "#";
          instagram.textContent = "Instagram belum diatur";
          instagram.setAttribute("aria-disabled", "true");
        }
      }

      /* NAMA PENCIPTA DAN PENGEMBANG */

      const creator = footer.querySelector(
        "[data-platform-creator]"
      );

      if (creator) {
        creator.textContent =
          String(settings.platform_creator || "").trim() ||
          "Belum ditetapkan";
      }

      /* VERSI PLATFORM */

      const version = footer.querySelector(
        "[data-platform-version]"
      );

      if (version) {
        version.textContent =
          String(settings.platform_version || "").trim() ||
          "Belum ditetapkan";
      }

      console.info(
        "KopiHub: Informasi resmi footer berhasil dimuat."
      );

    } catch (error) {
      console.error(
        "KopiHub: Informasi resmi footer gagal dimuat.",
        error
      );
    }
  }

  /* =========================================
     MEMUAT FOOTER HTML
  ========================================= */

  async function loadFooter() {
    const placeholders = document.querySelectorAll(
      "[data-kopihub-footer]"
    );

    if (!placeholders.length) return;

    loadFooterCSS();

    try {
      const response = await fetch(FOOTER_HTML, {
        cache: "no-cache"
      });

      if (!response.ok) {
        throw new Error("File footer.html tidak ditemukan.");
      }

      const html = await response.text();

      for (const placeholder of placeholders) {
        if (placeholder.dataset.footerLoaded === "true") {
          continue;
        }

        placeholder.innerHTML = html;
        placeholder.dataset.footerLoaded = "true";

        const footer = placeholder.querySelector(
          ".kh-global-footer"
        );

        if (!footer) continue;

        footer.querySelectorAll("[data-year]").forEach(element => {
          element.textContent = new Date().getFullYear();
        });

        await Promise.all([
          loadOfficialLogo(footer),
          loadPlatformIdentity(footer)
        ]);
      }

    } catch (error) {
      console.error(
        "KopiHub: Footer gagal dimuat.",
        error
      );
    }
  }

  /* =========================================
     MENJALANKAN FOOTER
  ========================================= */

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", loadFooter);
  } else {
    loadFooter();
  }

})();
