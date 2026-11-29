
/* =========================================================
   KOPIHUB — GLOBAL HEADER
   Versi: 1.6.0

   GLOBAL HEADER STANDARD

   Digunakan oleh:
   - Dashboard Admin
   - Dashboard Owner
   - Dashboard Kasir
   - Menu Pelanggan
   - Checkout
   - Halaman publik

   Tanggung jawab:
   1. Memuat komponen header global.
   2. Mengatur identitas berdasarkan peran.
   3. Mengatur identitas dan logo kedai.
   4. Mengatur toolbar global.
   5. Mengelola menu navigasi.
   6. Menyediakan event navigasi global.
   7. Menyediakan API untuk halaman lain.

   Tidak mengubah:
   - Sistem autentikasi.
   - Database.
   - Transaksi.
   - Alur pembayaran.
   - Hak akses backend.
========================================================= */

(() => {
  "use strict";

  const HEADER_VERSION = "1.6.0";
  const CSS_VERSION = "1.7.0";

  const BASE_PATH = "/kopihub/";

  const SUPABASE_URL =
    "https://ozcliasebeydgyvgluht.supabase.co";

  const SUPABASE_PUBLIC_KEY =
    "sb_publishable_X3z6XFroL-eNdwB14y6dYw_81dvj1yN";


  /* =====================================================
     IDENTITAS GLOBAL KEDAI
  ===================================================== */

  window.KopiHubOwnerShopName =
    window.KopiHubOwnerShopName || "";

  window.KopiHubOwnerShopLogo =
    window.KopiHubOwnerShopLogo || "";

  window.KopiHubShopName =
    window.KopiHubShopName ||
    window.KopiHubOwnerShopName ||
    "";


  /* =====================================================
     KONFIGURASI MENU BERDASARKAN PERAN
  ===================================================== */

  const ROLE_CONFIG = {
    admin: {
      identity: "Admin",
      tagline: "Platform Management Center",
      label: "ADMIN KOPIHUB",
      title: "Menu Admin",

      items: [
        {
          id: "dashboard",
          label: "Dashboard",
          icon: "layout-dashboard"
        },
        {
          id: "partners",
          label: "Kedai Mitra",
          icon: "store"
        },
        {
          id: "applications",
          label: "Pendaftaran Mitra",
          icon: "clipboard-check"
        },
        {
          id: "users",
          label: "Pengguna & Akses",
          icon: "users"
        },
        {
          id: "orders",
          label: "Pesanan Platform",
          icon: "receipt-text"
        },
        {
          id: "transactions",
          label: "Transaksi Platform",
          icon: "credit-card"
        },
        {
          id: "revenue",
          label: "Komisi & Pendapatan",
          icon: "wallet"
        },
        {
          id: "settings",
          label: "Pengaturan Platform",
          icon: "settings"
        },
        {
          id: "audit",
          label: "Audit Log",
          icon: "history"
        },
        {
          id: "logout",
          label: "Keluar dari Admin",
          icon: "log-out",
          danger: true
        }
      ]
    },

    owner: {
      identity: "",
      tagline: "Management Coffee Shop",
      label: "OWNER KEDAI",
      title: "Menu Owner",

      items: [
        {
          id: "home",
          label: "Dashboard",
          icon: "layout-dashboard"
        },
        {
          id: "transactions",
          label: "Transaksi",
          icon: "receipt-text"
        },
        {
          id: "reports",
          label: "Laporan Penjualan",
          icon: "chart-no-axes-combined"
        },
        {
          id: "menu",
          label: "Manajemen Menu",
          icon: "coffee"
        },
        {
          id: "settings",
          label: "Pengaturan Kedai",
          icon: "store"
        },
        {
          id: "account-settings",
          label: "Pengaturan Akun",
          icon: "user-round-cog"
        },
        {
          id: "logout",
          label: "Keluar",
          icon: "log-out",
          danger: true
        }
      ]
    },

    cashier: {
      identity: "",
      tagline: "",
      label: "KASIR KEDAI",
      title: "Menu Kasir",

      items: [
        {
          id: "home",
          label: "Beranda",
          icon: "layout-dashboard"
        },
        {
          id: "orders",
          label: "Pesanan",
          icon: "receipt-text"
        },
        {
          id: "pos",
          label: "Buat Pesanan (POS)",
          icon: "shopping-bag"
        },
        {
          id: "profile",
          label: "Profil Kasir",
          icon: "user-round"
        },
        {
          id: "settings",
          label: "Pengaturan",
          icon: "settings"
        },
        {
          id: "refresh",
          label: "Muat Ulang Pesanan",
          icon: "refresh-cw"
        },
        {
          id: "logout",
          label: "Akhiri Shift",
          icon: "log-out",
          danger: true
        }
      ]
    },

    customer: {
      identity: "",
      tagline: "Pilih Menu Kesukaan Anda",
      label: "MENU PELANGGAN",
      title: "Menu",

      items: [
        {
          id: "customer-orders",
          label: "Pantau Pesanan",
          icon: "receipt-text"
        },
        {
          id: "shop-info",
          label: "Informasi Kedai",
          icon: "store"
        },
        {
          id: "about-kopihub",
          label: "Tentang KopiHub",
          icon: "info"
        }
      ]
    }
  };


  /* =====================================================
     DESKRIPSI MENU
  ===================================================== */

  const MENU_DESCRIPTIONS = {
    admin: {
      dashboard: "Ringkasan dan pemantauan platform KopiHub",
      partners: "Kelola kedai yang bergabung dengan KopiHub",
      applications: "Periksa dan kelola pendaftaran kedai mitra",
      users: "Kelola akun pengguna dan hak akses platform",
      orders: "Pantau pesanan dari seluruh kedai mitra",
      transactions: "Pantau transaksi pada platform KopiHub",
      revenue: "Kelola komisi dan pendapatan platform",
      settings: "Atur konfigurasi dan pengaturan platform",
      audit: "Lihat catatan aktivitas sistem",
      logout: "Keluar dari akun Admin KopiHub"
    },

    owner: {
      home: "Lihat ringkasan aktivitas dan performa kedai",
      transactions: "Pantau dan kelola transaksi kedai",
      reports: "Lihat laporan penjualan dan performa kedai",
      menu: "Tambah, ubah, dan kelola daftar menu kedai",
      settings: "Atur pajak, karyawan, dan operasional kedai",
      "account-settings": "Kelola informasi dan keamanan akun",
      logout: "Keluar dari akun Owner"
    },

    cashier: {
      home: "Lihat ringkasan aktivitas kasir",
      orders: "Lihat dan proses pesanan pelanggan",
      pos: "Buat pesanan langsung melalui kasir",
      profile: "Lihat informasi akun dan profil kasir",
      settings: "Atur preferensi dan pemberitahuan kasir",
      refresh: "Perbarui daftar pesanan terbaru",
      logout: "Akhiri sesi dan shift kasir"
    },

    customer: {
      "customer-orders": "Pantau status pesanan Anda",
      "shop-info": "Lihat informasi kedai ini",
      "about-kopihub": "Kenali platform KopiHub"
    }
  };


  /* =====================================================
     PEMETAAN HALAMAN ADMIN
  ===================================================== */

  const ADMIN_PAGE_MAP = {
    dashboard: "dashboard",
    partners: "shops",
    applications: "applications",
    users: "users",
    orders: "orders",
    transactions: "platformTransactions",
    revenue: "commission",
    settings: "settings"
  };


  /* =====================================================
     URL KOMPONEN
  ===================================================== */

  function getBaseUrl() {
    return new URL(
      BASE_PATH,
      window.location.origin
    );
  }

  function getHeaderUrl() {
    return new URL(
      "components/header.html",
      getBaseUrl()
    ).href;
  }

  function getCssUrl() {
    const url = new URL(
      "css/header.css",
      getBaseUrl()
    );

    url.searchParams.set("v", CSS_VERSION);

    return url.href;
  }


  /* =====================================================
     MEMUAT CSS GLOBAL
  ===================================================== */

  function loadStylesheet() {
    const existing = document.querySelector(
      "link[data-kh-header-css]"
    );

    if (existing) {
      existing.href = getCssUrl();
      existing.dataset.khHeaderCss = CSS_VERSION;
      return;
    }

    const link = document.createElement("link");

    link.rel = "stylesheet";
    link.href = getCssUrl();
    link.dataset.khHeaderCss = CSS_VERSION;

    document.head.appendChild(link);
  }


  /* =====================================================
     ICON LUCIDE
  ===================================================== */

  function refreshIcons(container) {
    if (
      window.lucide &&
      typeof window.lucide.createIcons === "function"
    ) {
      window.lucide.createIcons({
        root: container
      });
    }
  }


  /* =====================================================
     IDENTITAS DAN TAGLINE GLOBAL
  ===================================================== */

  function getShopName() {
    return String(
      window.KopiHubShopName ||
      window.KopiHubOwnerShopName ||
      ""
    ).trim();
  }

  function applyIdentity(
    root,
    role,
    shopName = getShopName()
  ) {
    if (!root) return;

    const identity = root.querySelector(
      "[data-kh-identity-name]"
    );

    const tagline = root.querySelector(
      "[data-kh-tagline]"
    );

    const config =
      ROLE_CONFIG[role] ||
      ROLE_CONFIG.customer;

    const name = String(shopName || "").trim();

    if (identity) {
      identity.textContent =
        role === "admin"
          ? "Admin"
          : name || "Nama Kedai";
    }

    if (tagline) {
      if (role === "cashier") {
        tagline.textContent = name
          ? `${name} Operasional`
          : "Operasional Kedai";
      } else {
        tagline.textContent = config.tagline;
      }
    }
  }

  function setShopName(
    root,
    value,
    role = null
  ) {
    const name = String(value || "").trim();

    window.KopiHubShopName = name;
    window.KopiHubOwnerShopName = name;

    const targetRole =
      role ||
      root?.closest("[data-role]")?.dataset.role ||
      document.querySelector(
        "[data-kopihub-header]"
      )?.dataset.role ||
      "owner";

    if (root) {
      applyIdentity(
        root,
        targetRole,
        name
      );
    }
  }


  /* =====================================================
     FOTO PROFIL KEDAI
  ===================================================== */

  function setShopLogo(root, value) {
    const image = root?.querySelector(
      "[data-kh-shop-logo]"
    );

    const fallback = root?.querySelector(
      "[data-kh-shop-logo-fallback]"
    );

    if (!image || !fallback) return;

    const logoUrl = String(value || "").trim();

    if (!logoUrl) {
      image.removeAttribute("src");
      image.hidden = true;
      fallback.hidden = false;
      return;
    }

    image.onload = () => {
      image.hidden = false;
      fallback.hidden = true;
    };

    image.onerror = () => {
      image.hidden = true;
      fallback.hidden = false;
    };

    image.hidden = true;
    fallback.hidden = false;

    image.src = logoUrl;
  }


  /* =====================================================
     LOGO RESMI KOPIHUB
  ===================================================== */

  async function loadOfficialLogo(root) {
    const image = root.querySelector(
      "[data-kh-logo]"
    );

    const fallback = root.querySelector(
      "[data-kh-logo-fallback]"
    );

    if (!image || !fallback) return;

    function showFallback() {
      image.hidden = true;
      fallback.hidden = false;
    }

    try {
      const response = await fetch(
        `${SUPABASE_URL}/rest/v1/rpc/kh_get_platform_logo_path`,
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
            "apikey": SUPABASE_PUBLIC_KEY,
            "Authorization": `Bearer ${SUPABASE_PUBLIC_KEY}`
          },

          body: "{}"
        }
      );

      if (!response.ok) {
        throw new Error(
          "Logo platform belum dapat dimuat."
        );
      }

      const path = await response.json();

      if (
        typeof path !== "string" ||
        !path.trim()
      ) {
        throw new Error(
          "Path logo belum tersedia."
        );
      }

      const safePath = path
        .split("/")
        .map(segment =>
          encodeURIComponent(segment)
        )
        .join("/");

      const logoUrl =
        `${SUPABASE_URL}/storage/v1/object/public/platform-assets/${safePath}`;

      image.onload = () => {
        image.hidden = false;
        fallback.hidden = true;
      };

      image.onerror = showFallback;
      image.src = logoUrl;

    } catch (error) {
      showFallback();

      console.warn(
        "[KopiHub Header] Logo:",
        error.message
      );
    }
  }


  /* =====================================================
     TOOLBAR GLOBAL
  ===================================================== */

  function getToolbarState(role) {
    const saved = window.KopiHubToolbarState;

    if (
      saved &&
      saved.role === role
    ) {
      return saved;
    }

    return {
      role,

      title:
        role === "owner"
          ? "Dashboard Owner"
          : "Dashboard",

      canGoBack: false
    };
  }

  function applyToolbarState(
    root,
    role,
    state = null
  ) {
    if (!root) return;

    const toolbar = root.querySelector(
      "[data-kh-global-toolbar]"
    );

    const backButton = root.querySelector(
      "[data-kh-toolbar-back]"
    );

    const titleElement = root.querySelector(
      "[data-kh-toolbar-title]"
    );

    if (
      !toolbar ||
      !backButton ||
      !titleElement
    ) {
      return;
    }

    const currentState =
      state || getToolbarState(role);

    titleElement.textContent = String(
      currentState.title || "Dashboard"
    );

    backButton.hidden =
      !currentState.canGoBack;

    backButton.setAttribute(
      "aria-label",
      "Kembali ke halaman sebelumnya"
    );
  }


  /* =====================================================
     MEMBUAT DAFTAR MENU
  ===================================================== */

  function renderMenu(root, role) {
    const config =
      ROLE_CONFIG[role] ||
      ROLE_CONFIG.customer;

    const descriptions =
      MENU_DESCRIPTIONS[role] ||
      MENU_DESCRIPTIONS.customer;

    const list = root.querySelector(
      "[data-kh-menu-list]"
    );

    const menuTitle = root.querySelector(
      "[data-kh-menu-title]"
    );

    if (!list) {
      console.warn(
        "[KopiHub Header] Elemen daftar menu tidak ditemukan."
      );

      return;
    }

    if (menuTitle) {
      menuTitle.textContent = config.title;
    }

    list.replaceChildren();

    config.items.forEach(item => {
      const button = document.createElement("button");

      button.type = "button";
      button.className = "kh-header-menu-item";
      button.dataset.khAction = item.id;

      if (item.danger) {
        button.classList.add("kh-danger");
      }

      if (item.disabled) {
        button.disabled = true;

        button.classList.add(
          "kh-menu-disabled"
        );

        button.setAttribute(
          "aria-disabled",
          "true"
        );
      }

      const icon = document.createElement("span");

      icon.className =
        "kh-header-menu-item-icon";

      const iconElement =
        document.createElement("i");

      iconElement.setAttribute(
        "data-lucide",
        item.icon
      );

      icon.appendChild(iconElement);


      const content = document.createElement("span");

      content.className =
        "kh-header-menu-item-content";


      const label = document.createElement("span");

      label.className =
        "kh-header-menu-item-label";

      label.textContent = item.label;


      const description =
        document.createElement("span");

      description.className =
        "kh-header-menu-item-description";

      description.textContent =
        descriptions[item.id] ||
        `Buka fitur ${item.label}`;


      content.append(
        label,
        description
      );


      const arrow = document.createElement("i");

      arrow.className =
        "kh-header-menu-item-arrow";

      arrow.setAttribute(
        "data-lucide",
        "chevron-right"
      );


      button.append(
        icon,
        content,
        arrow
      );

      list.appendChild(button);
    });

    refreshIcons(root);
  }


  /* =====================================================
     MEMBUKA MENU
  ===================================================== */

  function openMenu(root) {
    const menu = root.querySelector(
      "[data-kh-menu]"
    );

    const overlay = root.querySelector(
      "[data-kh-overlay]"
    );

    const openButton = root.querySelector(
      "[data-kh-menu-open]"
    );

    if (!menu || !overlay) return;

    if (
      menu.classList.contains("kh-open")
    ) {
      return;
    }

    overlay.hidden = false;

    requestAnimationFrame(() => {
      overlay.classList.add("kh-visible");
      menu.classList.add("kh-open");
    });

    menu.setAttribute(
      "aria-hidden",
      "false"
    );

    menu.inert = false;

    openButton?.setAttribute(
      "aria-expanded",
      "true"
    );

    document.body.classList.add(
      "kh-header-menu-open"
    );
  }


  /* =====================================================
     MENUTUP MENU
  ===================================================== */

  function closeMenu(root) {
    const menu = root.querySelector(
      "[data-kh-menu]"
    );

    const overlay = root.querySelector(
      "[data-kh-overlay]"
    );

    const openButton = root.querySelector(
      "[data-kh-menu-open]"
    );

    if (!menu || !overlay) return;

    menu.classList.remove("kh-open");
    overlay.classList.remove("kh-visible");

    menu.setAttribute(
      "aria-hidden",
      "true"
    );

    menu.inert = true;

    openButton?.setAttribute(
      "aria-expanded",
      "false"
    );

    document.body.classList.remove(
      "kh-header-menu-open"
    );

    window.setTimeout(() => {
      if (!menu.classList.contains("kh-open")) {
        overlay.hidden = true;
      }
    }, 350);
  }


  /* =====================================================
     NAVIGASI DAN LOGOUT
  ===================================================== */

  function sendNavigation(
    root,
    role,
    action
  ) {
    closeMenu(root);

    if (action === "logout") {
      document.dispatchEvent(
        new CustomEvent("kopihub:logout", {
          detail: { role }
        })
      );

      return;
    }

    let page = action;

    if (role === "admin") {
      page = ADMIN_PAGE_MAP[action] || action;
    }

    document.dispatchEvent(
      new CustomEvent("kopihub:navigate", {
        detail: {
          role,
          page,
          action
        }
      })
    );
  }


  /* =====================================================
     EVENT IDENTITAS KEDAI
  ===================================================== */

  function bindIdentityEvents(root, role) {
    if (role === "owner") {
      root.classList.add(
        "kh-header-owner-layout"
      );

      setShopLogo(
        root,
        window.KopiHubOwnerShopLogo
      );

      const profileButton = root.querySelector(
        "[data-kh-profile-open]"
      );

      if (profileButton) {
        profileButton.hidden = false;

        profileButton.addEventListener(
          "click",
          event => {
            event.preventDefault();
            event.stopPropagation();
          }
        );
      }
    }

    applyIdentity(root, role);

    document.addEventListener(
      "kopihub:shop-name",
      event => {
        const name =
          event.detail?.name || "";

        setShopName(
          root,
          name,
          role
        );
      }
    );

    document.addEventListener(
      "kopihub:shop-logo",
      event => {
        const logo =
          event.detail?.url || "";

        window.KopiHubOwnerShopLogo = logo;

        setShopLogo(root, logo);
      }
    );
  }


  /* =====================================================
     EVENT MENU DAN TOOLBAR
  ===================================================== */

  function bindEvents(root, role) {
    const openButton = root.querySelector(
      "[data-kh-menu-open]"
    );

    const closeButton = root.querySelector(
      "[data-kh-menu-close]"
    );

    const overlay = root.querySelector(
      "[data-kh-overlay]"
    );

    const list = root.querySelector(
      "[data-kh-menu-list]"
    );

    const toolbarBackButton = root.querySelector(
      "[data-kh-toolbar-back]"
    );


    /* MENU */

    openButton?.addEventListener(
      "click",
      () => openMenu(root)
    );

    closeButton?.addEventListener(
      "click",
      () => closeMenu(root)
    );

    overlay?.addEventListener(
      "click",
      () => closeMenu(root)
    );


    /* AKSI NAVIGASI */

    list?.addEventListener(
      "click",
      event => {
        const button = event.target.closest(
          "[data-kh-action]"
        );

        if (
          !button ||
          !list.contains(button)
        ) {
          return;
        }

        if (button.disabled) return;

        sendNavigation(
          root,
          role,
          button.dataset.khAction
        );
      }
    );


    /* TOMBOL KEMBALI */

    toolbarBackButton?.addEventListener(
      "click",
      () => {
        if (toolbarBackButton.hidden) return;

        document.dispatchEvent(
          new CustomEvent("kopihub:back", {
            detail: { role }
          })
        );
      }
    );


    /* PEMBARUAN TOOLBAR GLOBAL */

    document.addEventListener(
      "kopihub:toolbar-update",
      event => {
        const state = event.detail || {};

        if (state.role !== role) return;

        window.KopiHubToolbarState = state;

        applyToolbarState(
          root,
          role,
          state
        );
      }
    );


    /* TUTUP MENU DENGAN ESCAPE */

    document.addEventListener(
      "keydown",
      event => {
        if (
          event.key === "Escape" &&
          root
            .querySelector("[data-kh-menu]")
            ?.classList.contains("kh-open")
        ) {
          closeMenu(root);
        }
      }
    );
  }


  /* =====================================================
     INISIALISASI HEADER
  ===================================================== */

  async function initializeHeader(placeholder) {
    if (
      placeholder.dataset.khHeaderLoaded === "true" ||
      placeholder.dataset.khHeaderLoading === "true"
    ) {
      return;
    }

    placeholder.dataset.khHeaderLoading = "true";

    const role = (
      placeholder.dataset.role || "customer"
    ).toLowerCase();

    loadStylesheet();

    try {
      const response = await fetch(
        getHeaderUrl(),
        {
          cache: "no-cache"
        }
      );

      if (!response.ok) {
        throw new Error(
          "File header.html tidak dapat dimuat."
        );
      }

      placeholder.innerHTML =
        await response.text();


      const root = placeholder.querySelector(
        "[data-kh-header-root]"
      );

      if (!root) {
        throw new Error(
          "Struktur Global Header tidak ditemukan."
        );
      }


      /* MENU */

      renderMenu(root, role);


      /* IDENTITAS */

      bindIdentityEvents(
        root,
        role
      );


      /* EVENT */

      bindEvents(
        root,
        role
      );


      /* LOGO RESMI */

      if (role !== "owner") {
        loadOfficialLogo(root);
      }


      /* ICON */

      refreshIcons(root);


      /* TOOLBAR */

      applyToolbarState(
        root,
        role
      );


      placeholder.dataset.khHeaderLoaded =
        "true";


      /* HEADER SIAP DIGUNAKAN */

      document.dispatchEvent(
        new CustomEvent("kopihub:header-ready", {
          detail: { role }
        })
      );

    } catch (error) {
      console.error(
        "[KopiHub Header]",
        error
      );

      placeholder.innerHTML = `
        <div style="
          padding:16px;
          color:#FAF9F5;
          background:#123B2C;
          font:600 13px sans-serif;
        ">
          Header KopiHub belum dapat dimuat.
        </div>
      `;

    } finally {
      placeholder.dataset.khHeaderLoading =
        "false";
    }
  }


  /* =====================================================
     MENJALANKAN HEADER
  ===================================================== */

  function start() {
    document
      .querySelectorAll("[data-kopihub-header]")
      .forEach(initializeHeader);
  }


  if (
    document.readyState === "loading"
  ) {
    document.addEventListener(
      "DOMContentLoaded",
      start,
      { once: true }
    );

  } else {
    start();
  }


  /* =====================================================
     API GLOBAL HEADER
  ===================================================== */

  window.KopiHubHeader = {

    version: HEADER_VERSION,


    /* MEMBUKA MENU */

    open() {
      const root = document.querySelector(
        "[data-kh-header-root]"
      );

      if (root) {
        openMenu(root);
      }
    },


    /* MENUTUP MENU */

    close() {
      const root = document.querySelector(
        "[data-kh-header-root]"
      );

      if (root) {
        closeMenu(root);
      }
    },


    /* MENGUBAH NAMA KEDAI */

    setShopName(name, role = null) {
      const value = String(name || "");

      window.KopiHubShopName = value;
      window.KopiHubOwnerShopName = value;

      const placeholder = document.querySelector(
        "[data-kopihub-header]"
      );

      const targetRole =
        role ||
        placeholder?.dataset.role ||
        "owner";

      const root = document.querySelector(
        "[data-kh-header-root]"
      );

      if (root) {
        applyIdentity(
          root,
          targetRole,
          value
        );
      }
    },


    /* MENGUBAH LOGO KEDAI */

    setShopLogo(url) {
      window.KopiHubOwnerShopLogo =
        String(url || "");

      const root = document.querySelector(
        "[data-kh-header-root]"
      );

      if (
        root?.classList.contains(
          "kh-header-owner-layout"
        )
      ) {
        setShopLogo(root, url);
      }
    },


    /* MENGUBAH TOOLBAR */

    setToolbar(
      title,
      canGoBack = false,
      role = null
    ) {
      const placeholder = document.querySelector(
        "[data-kopihub-header]"
      );

      const targetRole =
        role ||
        placeholder?.dataset.role ||
        "customer";

      const state = {
        role: targetRole,
        title: String(title || "Dashboard"),
        canGoBack: Boolean(canGoBack)
      };

      window.KopiHubToolbarState = state;

      const root = document.querySelector(
        "[data-kh-header-root]"
      );

      if (root) {
        applyToolbarState(
          root,
          targetRole,
          state
        );
      }
    }

  };

})();
