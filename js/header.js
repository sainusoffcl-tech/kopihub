
/* =========================================================
   KOPIHUB — GLOBAL HEADER
   Versi: 3.0.0

   TERINTEGRASI DENGAN:
   - js/navigation.js v2.0.0
   - components/header.html v1.5.0
   - css/header.css v3.0.0
   - css/design-system.css v1.9.0

   REVISI v3.0.0:
   - Menyelaraskan Header dengan Navigation v2.0.0
   - Mendukung menu full-screen slide-in dari kiri
   - Accordion tertutup setiap kali menu dibuka
   - Mempertahankan satu kelompok accordion terbuka
   - Memisahkan tujuan halaman submenu Owner
   - Mengaktifkan Preferensi Notifikasi Owner
   - Menggunakan riwayat navigasi gabungan untuk tombol Kembali
   - Menambahkan pengelolaan fokus dan Escape
   - Menjaga penguncian scroll ketika menu terbuka
   - Mempertahankan ID aksi navigasi yang sudah ada

   TIDAK MENGUBAH:
   - Autentikasi
   - Database
   - Transaksi
   - Pembayaran
   - Hak akses backend
========================================================= */

(() => {
  "use strict";

  /* =====================================================
     KONFIGURASI VERSI
  ===================================================== */

  const HEADER_VERSION = "3.0.0";
  const CSS_VERSION = "3.0.0";

  const BASE_PATH = "/kopihub/";

  const HEADER_SELECTOR = "[data-kopihub-header]";
  const ROOT_SELECTOR = "[data-kh-header-root]";

  const MENU_OPEN_CLASS = "kh-active";
  const MENU_CLOSE_DELAY = 300;

  const initializedRoots = new WeakSet();

  let globalIdentityEventsBound = false;

  /* =====================================================
     IDENTITAS GLOBAL KEDAI
  ===================================================== */

  window.KopiHubOwnerShopName =
    window.KopiHubOwnerShopName || "";

  window.KopiHubShopName =
    window.KopiHubShopName ||
    window.KopiHubOwnerShopName ||
    "";

  /* =====================================================
     KONFIGURASI MENU BERDASARKAN PERAN
  ===================================================== */

  const ROLE_CONFIG = {

    /* =================================================
       ADMIN
    ================================================= */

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
          id: "group-users",
          label: "Pengguna & Akses",
          icon: "users",

          children: [
            {
              id: "users",
              label: "Pengguna",
              icon: "users"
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
            }
          ]
        },

        {
          id: "group-platform",
          label: "Pengelolaan Platform",
          icon: "layers",

          children: [
            {
              id: "orders",
              label: "Pesanan Platform",
              icon: "receipt-text"
            },
            {
              id: "transactions",
              label: "Transaksi Platform",
              icon: "credit-card"
            }
          ]
        },

        {
          id: "group-commission",
          label: "Komisi KopiHub",
          icon: "wallet",

          children: [
            {
              id: "commission-summary",
              label: "Ringkasan Komisi",
              icon: "chart-no-axes-combined"
            },
            {
              id: "platform-income",
              label: "Pendapatan Platform",
              icon: "wallet"
            },
            {
              id: "partner-invoices",
              label: "Tagihan Mitra KopiHub",
              icon: "file-text"
            },
            {
              id: "payment-verification",
              label: "Verifikasi Pembayaran",
              icon: "clipboard-check"
            },
            {
              id: "partner-payment-history",
              label: "Riwayat Pembayaran Tagihan Mitra",
              icon: "history"
            }
          ]
        },

        {
          id: "group-settings",
          label: "Pengaturan Platform",
          icon: "settings",

          children: [
            {
              id: "service-fee",
              label: "Biaya Layanan",
              icon: "wallet"
            },
            {
              id: "bank-accounts",
              label: "Rekening Pembayaran",
              icon: "landmark"
            },
            {
              id: "platform-logo",
              label: "Logo Resmi KopiHub",
              icon: "image"
            },
            {
              id: "platform-info",
              label: "Informasi Resmi Platform",
              icon: "info"
            }
          ]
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

    /* =================================================
       OWNER
    ================================================= */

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

    /* OPERASIONAL */

    {
      id: "group-owner-operations",
      label: "Operasional",
      icon: "store",

      children: [
        {
          id: "transactions",
          label: "Pesanan Masuk",
          icon: "receipt-text"
        },
        {
          id: "menu-list",
          label: "Daftar Menu",
          icon: "coffee"
        },
        {
          id: "menu-create",
          label: "Tambah Menu",
          icon: "plus-circle"
        },
        {
          id: "qr-menu",
          label: "QR Menu",
          icon: "qr-code"
        }
      ]
    },

  
/* KEUANGAN KEDAI */
{
  id: "group-owner-finance",
  label: "Keuangan Kedai",
  icon: "wallet",
  children: [
    {
      id: "finance-summary",
      label: "Ringkasan Keuangan",
      icon: "chart-no-axes-combined"
    },
    {
      id: "income",
      label: "Pendapatan",
      icon: "trending-up"
    },
    {
      id: "expenses",
      label: "Pengeluaran",
      icon: "trending-down"
    },
    {
      id: "cost-hpp",
      label: "Biaya dan HPP",
      icon: "calculator"
    },
    {
      id: "profit-loss",
      label: "Laporan Laba Rugi",
      icon: "file-chart-column"
    }
  ]
},


    /* MANAJEMEN KARYAWAN */

    {
      id: "group-owner-employees",
      label: "Manajemen Karyawan",
      icon: "users",

      children: [
        {
          id: "employee-create",
          label: "Tambah Karyawan",
          icon: "user-plus"
        },
        {
          id: "employee-list",
          label: "Daftar Karyawan",
          icon: "users"
        },
        {
          id: "employee-roles",
          label: "Jabatan dan Hak Akses",
          icon: "shield-check"
        },
        {
          id: "employee-pin",
          label: "Akun dan PIN",
          icon: "lock-keyhole"
        },
        {
          id: "employee-status",
          label: "Status Karyawan",
          icon: "user-check"
        },
        {
          id: "employee-activity",
          label: "Riwayat Aktivitas",
          icon: "clipboard-list"
        }
      ]
    },

    /* PENGATURAN KEDAI */

    {
      id: "group-owner-shop-settings",
      label: "Pengaturan Kedai",
      icon: "store",

      children: [
        {
          id: "identity",
          label: "Informasi Kedai",
          icon: "store"
        },
        {
          id: "payment-settings",
          label: "Pengaturan Pembayaran",
          icon: "wallet"
        },
        {
          id: "tax-service-fees",
          label: "Pajak dan Biaya Layanan",
          icon: "receipt"
        },
        {
          id: "business-hours",
          label: "Jam Operasional",
          icon: "clock"
        },
        {
          id: "shop-location",
          label: "Lokasi Kedai",
          icon: "map-pin"
        }
      ]
    },

    /* PENGATURAN AKUN */

    {
      id: "group-owner-account-settings",
      label: "Pengaturan Akun",
      icon: "user-round-cog",

      children: [
        {
          id: "account-settings",
          label: "Profil Pemilik",
          icon: "user-round"
        },
        {
          id: "account-security",
          label: "Keamanan Akun",
          icon: "shield-check"
        },
        {
          id: "change-password",
          label: "Ubah Kata Sandi",
          icon: "lock"
        },
        {
          id: "notification-preferences",
          label: "Preferensi Notifikasi",
          icon: "bell"
        }
      ]
    },

    {
      id: "logout",
      label: "Keluar",
      icon: "log-out",
      danger: true
    }
  ]
},

    
    /* =================================================
       KASIR
    ================================================= */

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
          id: "group-cashier-operations",
          label: "Operasional Kasir",
          icon: "shopping-bag",

          children: [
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
              id: "refresh",
              label: "Muat Ulang Pesanan",
              icon: "refresh-cw"
            }
          ]
        },

        {
          id: "group-cashier-account",
          label: "Akun & Preferensi",
          icon: "user-round-cog",

          children: [
            {
              id: "profile",
              label: "Profil Kasir",
              icon: "user-round"
            },
            {
              id: "settings",
              label: "Pengaturan",
              icon: "settings"
            }
          ]
        },

        {
          id: "logout",
          label: "Akhiri Shift",
          icon: "log-out",
          danger: true
        }
      ]
    },

    /* =================================================
       CUSTOMER
    ================================================= */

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
      dashboard:
        "Ringkasan dan pemantauan platform KopiHub",

      partners:
        "Kelola kedai yang bergabung dengan KopiHub",

      applications:
        "Periksa dan kelola pendaftaran kedai mitra",

      users:
        "Kelola akun pengguna dan hak akses platform",

      orders:
        "Pantau pesanan dari seluruh kedai mitra",

      transactions:
        "Pantau transaksi pada platform KopiHub",

      "commission-summary":
        "Ringkasan komisi dan biaya layanan KopiHub",

      "platform-income":
        "Lihat pendapatan KopiHub dari pembayaran biaya layanan mitra",

      "partner-invoices":
        "Kelola draft dan tagihan bulanan kedai mitra",

      "payment-verification":
        "Periksa dan verifikasi pembayaran tagihan mitra",

      "partner-payment-history":
        "Lihat riwayat pembayaran tagihan kedai mitra",

      "service-fee":
        "Atur ketentuan dan tarif biaya layanan KopiHub",

      "bank-accounts":
        "Kelola rekening resmi untuk pembayaran biaya layanan mitra",

      "platform-logo":
        "Kelola logo resmi identitas platform KopiHub",

      "platform-info":
        "Kelola informasi resmi dan identitas platform KopiHub",

      settings:
        "Atur konfigurasi dan pengaturan platform",

      audit:
        "Lihat catatan aktivitas sistem",

      logout:
        "Keluar dari akun Admin KopiHub"
    },

    
owner: {
  home:
    "Lihat ringkasan aktivitas dan performa kedai",
"finance-summary":
  "Pantau ringkasan kondisi keuangan kedai",
  transactions:
    "Lihat daftar pesanan kedai yang telah selesai",

  "menu-list":
    "Lihat dan kelola daftar menu kedai",

  "menu-create":
    "Tambahkan produk atau menu baru",

  "qr-menu":
    "Buat dan bagikan QR Menu digital kedai",

  income:
    "Kelola pendapatan dari transaksi platform dan pendapatan lain-lain",

  expenses:
    "Catat dan pantau pengeluaran kedai",

  "cost-hpp":
    "Kelola biaya bahan baku dan harga pokok penjualan",

  "profit-loss":
    "Lihat laporan pendapatan, biaya, dan laba rugi kedai",

  "employee-create":
    "Tambah karyawan baru ke dalam tim kedai",

  "employee-list":
    "Lihat dan kelola daftar karyawan kedai",

  "employee-roles":
    "Atur jabatan dan hak akses setiap karyawan",

  "employee-pin":
    "Kelola akun dan PIN akses karyawan",

  "employee-status":
    "Pantau dan kelola status aktif karyawan",

  "employee-activity":
    "Lihat riwayat aktivitas karyawan",

  identity:
    "Lihat dan kelola informasi kedai",

  "payment-settings":
    "Atur metode dan rekening pembayaran kedai",

  "tax-service-fees":
    "Atur pajak dan ketentuan biaya layanan kedai",

  "business-hours":
    "Atur jadwal dan jam operasional kedai",

  "shop-location":
    "Kelola alamat dan lokasi kedai",

  "account-settings":
    "Lihat dan kelola profil pemilik kedai",

  "account-security":
    "Kelola keamanan dan perlindungan akun",

  "change-password":
    "Ubah kata sandi akun",

  "notification-preferences":
    "Atur preferensi pemberitahuan akun",

  logout:
    "Keluar dari akun"
},

    cashier: {
      home:
        "Lihat ringkasan aktivitas kasir",

      orders:
        "Lihat dan proses pesanan pelanggan",

      pos:
        "Buat pesanan langsung melalui kasir",

      profile:
        "Lihat informasi akun dan profil kasir",

      settings:
        "Atur preferensi dan pemberitahuan kasir",

      refresh:
        "Perbarui daftar pesanan terbaru",

      logout:
        "Akhiri sesi dan shift kasir"
    },

    customer: {
      "customer-orders":
        "Pantau status pesanan Anda",

      "shop-info":
        "Lihat informasi kedai ini",

      "about-kopihub":
        "Kenali platform KopiHub"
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

    "commission-summary": "commission",
    "platform-income": "platform-income",
    "partner-invoices": "commission-invoices",
    "payment-verification": "commission-verification",
    "partner-payment-history": "commission-payment-history",

    "service-fee": "settings-service-fee",
    "bank-accounts": "settings-bank-accounts",
    "platform-logo": "settings-platform-logo",
    "platform-info": "settings-platform-info",

    settings: "settings",
    audit: "audit"

  };

  /* =====================================================
     PEMETAAN HALAMAN OWNER
     
     Setiap submenu memiliki ID tujuan sendiri.
     Tidak lagi diarahkan ke halaman "lainnya".
  ===================================================== */

  const OWNER_PAGE_MAP = {

  home: "home",

  // Operasional
  transactions: "transactions",
  "menu-list": "menu",
  "menu-create": "menu",
  "qr-menu": "menu",

// Keuangan Kedai
"finance-summary": "keuangan",
income: "keuangan",
expenses: "keuangan",
"cost-hpp": "keuangan",
"profit-loss": "keuangan",
  // Manajemen Karyawan
  "employee-create": "cashiers",
  "employee-list": "cashiers",
  "employee-roles": "cashiers",
  "employee-pin": "cashiers",
  "employee-status": "cashiers",
  "employee-activity": "cashiers",

  // Pengaturan Kedai
  identity: "identity",
  "payment-settings": "payment-settings",
  "tax-service-fees": "tax-service-fees",
  "business-hours": "business-hours",
  "shop-location": "shop-location",

  // Pengaturan Akun
  "account-settings": "account-settings",
  "account-security": "account-security",
  "change-password": "change-password",
  "notification-preferences": "notification-preferences"

};

  /* =====================================================
     UTILITAS DASAR
  ===================================================== */

  function normalizeRole(role) {

    const value = String(
      role || "customer"
    ).trim().toLowerCase();

    return ROLE_CONFIG[value]
      ? value
      : "customer";

  }

  function dispatchDocumentEvent(name, detail = {}) {

    document.dispatchEvent(
      new CustomEvent(name, {
        detail
      })
    );

  }

  function getPlaceholderRole(placeholder) {

    return normalizeRole(
      placeholder?.dataset.role
    );

  }

  function getRootFromPlaceholder(placeholder) {

    return placeholder?.querySelector(
      ROOT_SELECTOR
    ) || null;

  }

  function getFirstRoot() {

    return document.querySelector(
      ROOT_SELECTOR
    );

  }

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

    url.searchParams.set(
      "v",
      CSS_VERSION
    );

    return url.href;

  }

  /* =====================================================
     MEMUAT CSS GLOBAL
  ===================================================== */

  function loadStylesheet() {

    let link = document.querySelector(
      "link[data-kh-header-css]"
    );

    if (!link) {

      link = document.createElement("link");

      link.rel = "stylesheet";

      link.dataset.khHeaderCss = CSS_VERSION;

      document.head.appendChild(link);

    }

    const cssUrl = getCssUrl();

    if (link.href !== cssUrl) {
      link.href = cssUrl;
    }

    link.dataset.khHeaderCss = CSS_VERSION;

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

  function getShopName(role = null) {

    const key = role
      ? normalizeRole(role)
      : null;

    if (key === "owner") {

      return String(
        window.KopiHubOwnerShopName ||
        window.KopiHubShopName ||
        ""
      ).trim();

    }

    return String(
      window.KopiHubShopName || ""
    ).trim();

  }

  function applyIdentity(
    root,
    role,
    shopName = getShopName(role)
  ) {

    if (!root) return;

    role = normalizeRole(role);

    const identity = root.querySelector(
      "[data-kh-identity-name]"
    );

    const tagline = root.querySelector(
      "[data-kh-tagline]"
    );

    const config = ROLE_CONFIG[role];

    const name = String(
      shopName || ""
    ).trim();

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

  /* =====================================================
     MENGUBAH NAMA KEDAI
  ===================================================== */

  function setShopName(
    root,
    value,
    role = null
  ) {

    const name = String(
      value || ""
    ).trim();

    const key = role
      ? normalizeRole(role)
      : null;

    window.KopiHubShopName = name;

    if (key === "owner") {
      window.KopiHubOwnerShopName = name;
    }

    if (root) {

      applyIdentity(
        root,
        key || "customer",
        name
      );

      return;

    }

    document
      .querySelectorAll(HEADER_SELECTOR)
      .forEach(placeholder => {

        const targetRoot =
          getRootFromPlaceholder(placeholder);

        if (!targetRoot) return;

        const targetRole =
          getPlaceholderRole(placeholder);

        if (
          key &&
          key !== targetRole
        ) {
          return;
        }

        applyIdentity(
          targetRoot,
          targetRole,
          getShopName(targetRole)
        );

      });

  }

  /* =====================================================
     EVENT IDENTITAS KEDAI GLOBAL
  ===================================================== */

  function bindGlobalIdentityEvents() {

    if (globalIdentityEventsBound) return;

    globalIdentityEventsBound = true;

    document.addEventListener(
      "kopihub:shop-name",
      event => {

        const name =
          event.detail?.name || "";

        const role =
          event.detail?.role || null;

        setShopName(
          null,
          name,
          role
        );

      }
    );

  }

  /* =====================================================
     MEMBUAT SATU ITEM MENU
  ===================================================== */

  function createMenuItem(item, descriptions) {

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
      item.icon || "circle"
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

    const arrow = document.createElement("span");

    arrow.className =
      "kh-header-menu-item-arrow";

    const arrowIcon =
      document.createElement("i");

    arrowIcon.setAttribute(
      "data-lucide",
      "chevron-right"
    );

    arrow.appendChild(arrowIcon);

    button.append(
      icon,
      content,
      arrow
    );

    return button;

  }

  /* =====================================================
     MEMBUAT KELOMPOK ACCORDION
  ===================================================== */

  function createMenuGroup(item, descriptions) {

    const group = document.createElement("section");

    group.className = "kh-header-menu-group";

    group.dataset.khMenuGroup = item.id;

    const toggle = document.createElement("button");

    toggle.type = "button";

    toggle.className =
      "kh-header-menu-group-button";

    toggle.dataset.khAccordion = item.id;

    toggle.setAttribute(
      "aria-expanded",
      "false"
    );

    const title = document.createElement("span");

    title.className =
      "kh-header-menu-group-title";

    title.textContent = item.label;

    const arrow = document.createElement("span");

    arrow.className =
      "kh-header-menu-group-arrow";

    const arrowIcon =
      document.createElement("i");

    arrowIcon.setAttribute(
      "data-lucide",
      "chevron-down"
    );

    arrow.appendChild(arrowIcon);

    toggle.append(
      title,
      arrow
    );

    const submenu = document.createElement("div");

    submenu.className = "kh-header-submenu";

    submenu.dataset.khSubmenu = item.id;

    submenu.hidden = true;

    (item.children || []).forEach(child => {

      submenu.appendChild(
        createMenuItem(child, descriptions)
      );

    });

    group.append(
      toggle,
      submenu
    );

    return group;

  }

  /* =====================================================
     MEMBUAT DAFTAR MENU
  ===================================================== */

  function renderMenu(root, role) {

    role = normalizeRole(role);

    const config = ROLE_CONFIG[role];

    const descriptions =
      MENU_DESCRIPTIONS[role];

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

      if (
        Array.isArray(item.children) &&
        item.children.length > 0
      ) {

        list.appendChild(
          createMenuGroup(item, descriptions)
        );

      } else {

        list.appendChild(
          createMenuItem(item, descriptions)
        );

      }

    });

    refreshIcons(root);

  }

  /* =====================================================
     ACCORDION — SATU KELOMPOK TERBUKA
  ===================================================== */

  function closeAllSubmenus(list, exceptId = null) {

    if (!list) return;

    list
      .querySelectorAll("[data-kh-accordion]")
      .forEach(toggle => {

        const id = toggle.dataset.khAccordion;

        if (id === exceptId) return;

        toggle.setAttribute(
          "aria-expanded",
          "false"
        );

        const submenu = Array.from(
          list.querySelectorAll("[data-kh-submenu]")
        ).find(element => {
          return element.dataset.khSubmenu === id;
        });

        if (submenu) {
          submenu.hidden = true;
        }

        const icon = toggle.querySelector(
          ".kh-header-menu-group-arrow i"
        );

        if (icon) {

          icon.setAttribute(
            "data-lucide",
            "chevron-down"
          );

        }

      });

    refreshIcons(list);

  }

  function toggleSubmenu(list, id) {

    if (!list || !id) return;

    const toggle = Array.from(
      list.querySelectorAll("[data-kh-accordion]")
    ).find(element => {
      return element.dataset.khAccordion === id;
    });

    const submenu = Array.from(
      list.querySelectorAll("[data-kh-submenu]")
    ).find(element => {
      return element.dataset.khSubmenu === id;
    });

    if (!toggle || !submenu) return;

    const isExpanded =
      toggle.getAttribute("aria-expanded") === "true";

    closeAllSubmenus(
      list,
      isExpanded ? null : id
    );

    if (isExpanded) {

      toggle.setAttribute(
        "aria-expanded",
        "false"
      );

      submenu.hidden = true;

    } else {

      toggle.setAttribute(
        "aria-expanded",
        "true"
      );

      submenu.hidden = false;

    }

    refreshIcons(list);

  }

  /* =====================================================
     STATUS MENU
  ===================================================== */

  function isMenuOpen(root) {

    return Boolean(
      root.querySelector("[data-kh-menu]")
        ?.classList.contains(MENU_OPEN_CLASS)
    );

  }

  /* =====================================================
     MENGEMBALIKAN FOKUS KE TOMBOL HAMBURGER
  ===================================================== */

  function restoreMenuFocus(root) {

    const openButton = root.querySelector(
      "[data-kh-menu-open]"
    );

    if (openButton) {
      openButton.focus();
    }

  }

  /* =====================================================
     MEMBUKA MENU GLOBAL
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

    const closeButton = root.querySelector(
      "[data-kh-menu-close]"
    );

    const list = root.querySelector(
      "[data-kh-menu-list]"
    );

    if (!menu || !overlay) return;

    if (isMenuOpen(root)) return;

    // Accordion selalu tertutup saat menu dibuka.
    closeAllSubmenus(list);

    // Tampilkan elemen sebelum animasi.
    overlay.hidden = false;
    menu.hidden = false;

    menu.classList.remove(MENU_OPEN_CLASS);
    overlay.classList.remove(MENU_OPEN_CLASS);

    menu.setAttribute(
      "aria-hidden",
      "false"
    );

    menu.inert = false;

    // Kunci halaman di belakang menu.
    document.body.classList.add(
      "kh-header-menu-open"
    );

    openButton?.setAttribute(
      "aria-expanded",
      "true"
    );

    // Jalankan animasi setelah elemen ditampilkan.
    requestAnimationFrame(() => {

      menu.classList.add(MENU_OPEN_CLASS);

      overlay.classList.add(MENU_OPEN_CLASS);

      closeButton?.focus();

    });

  }

  /* =====================================================
     MENUTUP MENU GLOBAL
  ===================================================== */

  function closeMenu(root, restoreFocus = true) {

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

    if (!isMenuOpen(root)) return;

    menu.classList.remove(MENU_OPEN_CLASS);

    overlay.classList.remove(MENU_OPEN_CLASS);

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

      // Jangan sembunyikan jika menu sudah dibuka kembali.
      if (!isMenuOpen(root)) {

        overlay.hidden = true;

        menu.hidden = true;

        if (restoreFocus) {
          restoreMenuFocus(root);
        }

      }

    }, MENU_CLOSE_DELAY);

  }

  /* =====================================================
     INTEGRASI NAVIGASI GLOBAL
  ===================================================== */

  function sendNavigation(
    root,
    role,
    action
  ) {

    // Navigasi tidak perlu mengembalikan fokus ke hamburger.
    closeMenu(root, false);

    role = normalizeRole(role);

    if (action === "logout") {

      dispatchDocumentEvent(
        "kopihub:logout",
        { role }
      );

      return;

    }

    const page =
      role === "admin"
        ? ADMIN_PAGE_MAP[action] || action
        : role === "owner"
          ? OWNER_PAGE_MAP[action] || action
          : action;

    let navigationManaged = false;

    if (
      window.KopiHubNavigation &&
      typeof window.KopiHubNavigation.navigate === "function"
    ) {

      navigationManaged =
        window.KopiHubNavigation.navigate(
          role,
          page
        ) !== false;

    }

    dispatchDocumentEvent(
      "kopihub:navigate",
      {
        role,
        page,
        action,
        navigationManaged
      }
    );

  }

  /* =====================================================
     NAVIGASI KEMBALI GLOBAL
     
     Navigation v2.0.0 menggunakan riwayat gabungan:
     halaman, panel, subpanel, dan langkah.
  ===================================================== */

  function handleBack(role) {

    role = normalizeRole(role);

    const navigation =
      window.KopiHubNavigation;

    if (
      !navigation ||
      typeof navigation.back !== "function"
    ) {

      dispatchDocumentEvent(
        "kopihub:back",
        {
          role,
          navigationManaged: false
        }
      );

      return null;

    }

    const result = navigation.back(role);

    if (!result) {

      dispatchDocumentEvent(
        "kopihub:back-unavailable",
        {
          role,
          navigationManaged: true
        }
      );

      return null;

    }

    dispatchDocumentEvent(
      "kopihub:back",
      {
        role,
        level: "history",
        navigationManaged: true,

        page: result.page,
        group: result.group,
        panel: result.panel,
        step: result.step,

        result
      }
    );

    return result;

  }

  /* =====================================================
     EVENT HEADER DAN MENU
  ===================================================== */

  function bindEvents(root, role) {

    if (initializedRoots.has(root)) return;

    initializedRoots.add(root);

    role = normalizeRole(role);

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

    /* MEMBUKA MENU */

    openButton?.addEventListener(
      "click",
      () => {
        openMenu(root);
      }
    );

    /* MENUTUP MENU DENGAN TOMBOL X */

    closeButton?.addEventListener(
      "click",
      () => {
        closeMenu(root);
      }
    );

    /* MENUTUP MENU DENGAN OVERLAY */

    overlay?.addEventListener(
      "click",
      () => {
        closeMenu(root);
      }
    );

    /* ACCORDION DAN AKSI NAVIGASI */

    list?.addEventListener(
      "click",
      event => {

        const accordion = event.target.closest(
          "[data-kh-accordion]"
        );

        if (
          accordion &&
          list.contains(accordion)
        ) {

          toggleSubmenu(
            list,
            accordion.dataset.khAccordion
          );

          return;

        }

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

    /* ESCAPE UNTUK MENUTUP MENU */

    document.addEventListener(
      "keydown",
      event => {

        if (
          event.key === "Escape" &&
          isMenuOpen(root)
        ) {

          event.preventDefault();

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

    const role = getPlaceholderRole(placeholder);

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

      const html = await response.text();

      placeholder.innerHTML = html;

      const root = getRootFromPlaceholder(
        placeholder
      );

      if (!root) {

        throw new Error(
          "Struktur Global Header tidak ditemukan."
        );

      }

      renderMenu(
        root,
        role
      );

      applyIdentity(
        root,
        role,
        getShopName(role)
      );

      bindEvents(
        root,
        role
      );

      refreshIcons(root);

      placeholder.dataset.khHeaderLoaded = "true";

      placeholder.dataset.khHeaderLoading = "false";

      dispatchDocumentEvent(
        "kopihub:header-ready",
        { role }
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

      placeholder.dataset.khHeaderLoading = "false";

    }

  }

  /* =====================================================
     MENJALANKAN HEADER
  ===================================================== */

  function start() {

    bindGlobalIdentityEvents();

    loadStylesheet();

    document
      .querySelectorAll(HEADER_SELECTOR)
      .forEach(initializeHeader);

  }

  if (document.readyState === "loading") {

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

    open() {

      const root = getFirstRoot();

      if (root) {
        openMenu(root);
      }

    },

    close() {

      const root = getFirstRoot();

      if (root) {
        closeMenu(root);
      }

    },

    setShopName(name, role = null) {

      setShopName(
        null,
        name,
        role
      );

    },

    refreshIcons() {

      document
        .querySelectorAll(ROOT_SELECTOR)
        .forEach(root => {
          refreshIcons(root);
        });

    },

    navigate(role, page, options = {}) {

      role = normalizeRole(role);

      const navigation =
        window.KopiHubNavigation;

      if (
        navigation &&
        typeof navigation.navigate === "function"
      ) {

        return navigation.navigate(
          role,
          page,
          options
        );

      }

      dispatchDocumentEvent(
        "kopihub:navigate",
        {
          role,
          page,
          action: page,
          navigationManaged: false
        }
      );

      return false;

    },

    back(role = null) {

      const placeholder = document.querySelector(
        HEADER_SELECTOR
      );

      const targetRole = normalizeRole(
        role ||
        placeholder?.dataset.role ||
        "customer"
      );

      return handleBack(targetRole);

    }

  };

  console.info(
    "[KopiHub Header] Header global siap.",
    HEADER_VERSION
  );

})();
