/* =========================================================
   KOPIHUB — GLOBAL HEADER
   Versi: 2.0.0
   TERINTEGRASI DENGAN:
   - js/navigation.js v1.1.0
   - components/header.html v1.3.0
   - css/header.css v2.0.0
   - css/design-system.css v1.8.0
   CAKUPAN GLOBAL:
   - Dashboard Admin
   - Dashboard Owner
   - Dashboard Kasir
   - Menu Pelanggan
   - Checkout
   - Halaman publik
   - Seluruh submenu
   TANGGUNG JAWAB:
   1. Memuat komponen Header global.
   2. Mengatur identitas berdasarkan peran.
   3. Mengatur nama kedai secara dinamis.
   4. Mengatur Toolbar global.
   5. Mengelola menu navigasi.
   6. Terintegrasi dengan KopiHubNavigation.
   7. Menyediakan event navigasi global.
   8. Menyediakan API untuk halaman lain.
   ATURAN IDENTITAS:
   - Header hanya menggunakan wordmark teks KopiHub.
   - Kopi putih.
   - Hub oranye.
   - Logo foto resmi hanya di Footer.
   - Foto/logo kedai tidak ditampilkan di Header.
   TIDAK MENGUBAH:
   - Autentikasi
   - Database
   - Transaksi
   - Pembayaran
   - Hak akses backend
========================================================= */
(() => {
  "use strict";
  const HEADER_VERSION = "2.0.0";
  const CSS_VERSION = "2.0.0";
  const BASE_PATH = "/kopihub/";
  const HEADER_SELECTOR = "[data-kopihub-header]";
  const ROOT_SELECTOR = "[data-kh-header-root]";
  const MENU_OPEN_CLASS = "kh-active";
  const MENU_CLOSE_DELAY = 250;
  const initializedRoots = new WeakSet();
  let globalIdentityEventsBound = false;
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
     UTILITAS DASAR
  ===================================================== */
  function normalizeRole(role) {
    const value = String(
      role || "customer"
    ).toLowerCase();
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
    window.KopiHubShopName = name;
    window.KopiHubOwnerShopName = name;
    if (root) {
      applyIdentity(
        root,
        normalizeRole(role),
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
          role &&
          normalizeRole(role) !== targetRole
        ) {
          return;
        }
        applyIdentity(
          targetRoot,
          targetRole,
          name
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
     TOOLBAR GLOBAL
  ===================================================== */
  function getToolbarState(role) {
    role = normalizeRole(role);
    const saved = window.KopiHubToolbarState;
    if (
      saved &&
      normalizeRole(saved.role) === role
    ) {
      return saved;
    }
    let canGoBack = false;
    if (
      window.KopiHubNavigation &&
      typeof window.KopiHubNavigation.getState === "function"
    ) {
      const navigationState =
        window.KopiHubNavigation.getState(role);
      canGoBack = Boolean(
        navigationState?.canGoBack
      );
    }
    return {
      role,
      title:
        role === "owner"
          ? "Dashboard Owner"
          : role === "admin"
            ? "Dashboard Admin"
            : role === "cashier"
              ? "Dashboard Kasir"
              : "Menu",
      canGoBack
    };
  }
  function applyToolbarState(
    root,
    role,
    state = null
  ) {
    if (!root) return;
    role = normalizeRole(role);
    const backButton = root.querySelector(
      "[data-kh-toolbar-back]"
    );
    const titleElement = root.querySelector(
      "[data-kh-toolbar-title]"
    );
    if (!backButton || !titleElement) {
      return;
    }
    const currentState =
      state || getToolbarState(role);
    titleElement.textContent = String(
      currentState.title || "Dashboard"
    );
    backButton.hidden =
      !Boolean(currentState.canGoBack);
    backButton.setAttribute(
      "aria-label",
      "Kembali ke halaman sebelumnya"
    );
    backButton.setAttribute(
      "type",
      "button"
    );
  }
  function updateToolbarForRole(role, state) {
    role = normalizeRole(role);
    document
      .querySelectorAll(HEADER_SELECTOR)
      .forEach(placeholder => {
        if (
          getPlaceholderRole(placeholder) !== role
        ) {
          return;
        }
        const root =
          getRootFromPlaceholder(placeholder);
        if (root) {
          applyToolbarState(
            root,
            role,
            state
          );
        }
      });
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
     STATUS MENU
  ===================================================== */
  function isMenuOpen(root) {
    return Boolean(
      root.querySelector("[data-kh-menu]")
        ?.classList.contains(MENU_OPEN_CLASS)
    );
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
    if (isMenuOpen(root)) return;
    overlay.hidden = false;
    menu.hidden = false;
    menu.classList.add(MENU_OPEN_CLASS);
    overlay.classList.add(MENU_OPEN_CLASS);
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
      if (!isMenuOpen(root)) {
        overlay.hidden = true;
        menu.hidden = true;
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
    closeMenu(root);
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
        : action;
    let navigationManaged = false;
    if (
      window.KopiHubNavigation &&
      typeof window.KopiHubNavigation.navigate === "function"
    ) {
      window.KopiHubNavigation.navigate(
        role,
        page
      );
      navigationManaged = true;
    }
    /*
      Event ini dipertahankan untuk kompatibilitas
      dengan halaman lama yang masih menggunakan
      kopihub:navigate.
      navigationManaged bernilai true jika riwayat
      sudah dicatat oleh KopiHubNavigation.
    */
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
     INTEGRASI TOMBOL KEMBALI
  ===================================================== */
  function handleToolbarBack(role) {
    role = normalizeRole(role);
    const navigation =
      window.KopiHubNavigation;
    if (
      navigation &&
      typeof navigation.backPage === "function"
    ) {
      const previousPage =
        navigation.backPage(role);
      if (previousPage !== null &&
          previousPage !== undefined) {
        dispatchDocumentEvent(
          "kopihub:back",
          {
            role,
            previousPage,
            navigationManaged: true
          }
        );
      }
      return;
    }
    /*
      Fallback untuk halaman yang belum memakai
      KopiHubNavigation.
    */
    dispatchDocumentEvent(
      "kopihub:back",
      {
        role,
        navigationManaged: false
      }
    );
  }
  /* =====================================================
     EVENT MENU DAN TOOLBAR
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
        handleToolbarBack(role);
      }
    );
    /* PEMBARUAN TOOLBAR */
    document.addEventListener(
      "kopihub:toolbar-update",
      event => {
        const state = event.detail || {};
        if (
          state.role &&
          normalizeRole(state.role) !== role
        ) {
          return;
        }
        const nextState = {
          role,
          title: String(
            state.title || "Dashboard"
          ),
          canGoBack: Boolean(
            state.canGoBack
          )
        };
        window.KopiHubToolbarState =
          nextState;
        applyToolbarState(
          root,
          role,
          nextState
        );
      }
    );
    /* PERUBAHAN HALAMAN NAVIGASI */
    document.addEventListener(
      "kopihub:navigation-change",
      event => {
        const detail = event.detail || {};
        if (
          detail.role &&
          normalizeRole(detail.role) !== role
        ) {
          return;
        }
        const navigation =
          window.KopiHubNavigation;
        if (
          navigation &&
          typeof navigation.getState === "function"
        ) {
          const state =
            navigation.getState(role);
          if (state) {
            const toolbarState = {
              role,
              title:
                window.KopiHubToolbarState?.role === role
                  ? window.KopiHubToolbarState.title
                  : getToolbarState(role).title,
              canGoBack: Boolean(
                state.canGoBack
              )
            };
            window.KopiHubToolbarState =
              toolbarState;
            applyToolbarState(
              root,
              role,
              toolbarState
            );
          }
        }
      }
    );
    /* ESCAPE */
    document.addEventListener(
      "keydown",
      event => {
        if (
          event.key === "Escape" &&
          isMenuOpen(root)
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
      renderMenu(root, role);
      applyIdentity(
        root,
        role
      );
      bindEvents(
        root,
        role
      );
      refreshIcons(root);
      applyToolbarState(
        root,
        role,
        getToolbarState(role)
      );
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
    /* MEMBUKA MENU */
    open() {
      const root = getFirstRoot();
      if (root) {
        openMenu(root);
      }
    },
    /* MENUTUP MENU */
    close() {
      const root = getFirstRoot();
      if (root) {
        closeMenu(root);
      }
    },
    /* MENGUBAH NAMA KEDAI */
    setShopName(name, role = null) {
      const value = String(
        name || ""
      ).trim();
      window.KopiHubShopName = value;
      window.KopiHubOwnerShopName = value;
      setShopName(
        null,
        value,
        role
      );
    },
    /* KOMPATIBILITAS LOGO KEDAI */
    setShopLogo(url) {
      /*
        Disimpan untuk kompatibilitas halaman lama.
        Foto/logo kedai tidak ditampilkan di Header.
      */
      window.KopiHubOwnerShopLogo =
        String(url || "");
    },
    /* MENGUBAH TOOLBAR */
    setToolbar(
      title,
      canGoBack = false,
      role = null
    ) {
      const placeholder = document.querySelector(
        HEADER_SELECTOR
      );
      const targetRole = normalizeRole(
        role ||
        placeholder?.dataset.role ||
        "customer"
      );
      const state = {
        role: targetRole,
        title: String(
          title || "Dashboard"
        ),
        canGoBack: Boolean(canGoBack)
      };
      window.KopiHubToolbarState = state;
      updateToolbarForRole(
        targetRole,
        state
      );
      dispatchDocumentEvent(
        "kopihub:toolbar-update",
        state
      );
    },
    /* MEMPERBARUI IKON */
    refreshIcons() {
      document
        .querySelectorAll(ROOT_SELECTOR)
        .forEach(refreshIcons);
    },
    /* MEMBUKA HALAMAN MELALUI NAVIGASI GLOBAL */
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
    /* KEMBALI MELALUI NAVIGASI GLOBAL */
    back(role = null) {
      const placeholder = document.querySelector(
        HEADER_SELECTOR
      );
      const targetRole = normalizeRole(
        role ||
        placeholder?.dataset.role ||
        "customer"
      );
      handleToolbarBack(targetRole);
    }
  };
})();
