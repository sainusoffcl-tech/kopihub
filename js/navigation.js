/* =========================================================
   KOPIHUB — GLOBAL NAVIGATION SYSTEM
   Versi: 1.1.0

   INTEGRASI:
   - js/header.js
   - components/header.html
   - css/header.css

   FUNGSI:
   1. Mengelola riwayat halaman setiap peran.
   2. Mengelola riwayat panel secara terpisah.
   3. Mendukung kembali ke halaman sebelumnya.
   4. Mencegah riwayat antarperan bercampur.
   5. Mengirim event navigasi kepada halaman.
   6. Menyinkronkan status tombol Kembali Toolbar.
   7. Menyediakan API global untuk seluruh halaman.

   TIDAK MENGUBAH:
   - Autentikasi
   - Database
   - Transaksi
   - Pembayaran
   - Hak akses backend
========================================================= */

(() => {
  "use strict";

  const VERSION = "1.1.0";

  const roles = new Map();

  let activeRole = null;

  /* =====================================================
     UTILITAS
  ===================================================== */

  function normalizeRole(role) {
    const value = String(role || "").trim().toLowerCase();

    return value || null;
  }

  function dispatch(name, detail = {}) {
    document.dispatchEvent(
      new CustomEvent(name, { detail })
    );
  }

  /* =====================================================
     MEMBUAT RUANG NAVIGASI SETIAP PERAN
  ===================================================== */

  function createRoleState(initialPage = null) {
    return {
      currentPage: initialPage,
      pageHistory: [],
      panels: new Map()
    };
  }

  function getRoleState(role) {
    const key = normalizeRole(role);

    if (!key) {
      console.warn(
        "[KopiHub Navigation] Peran tidak valid."
      );

      return null;
    }

    if (!roles.has(key)) {
      roles.set(key, createRoleState());
    }

    return roles.get(key);
  }

  /* =====================================================
     STATUS TOOLBAR
  ===================================================== */

  function updateToolbar(role) {
    const key = normalizeRole(role);

    if (!key) return;

    const state = getRoleState(key);

    if (!state) return;

    const previousToolbar =
      window.KopiHubToolbarState || {};

    const toolbarRole = normalizeRole(
      previousToolbar.role
    );

    // Jangan mengubah Toolbar milik peran lain.
    if (
      activeRole &&
      activeRole !== key
    ) {
      return;
    }

    if (
      toolbarRole &&
      toolbarRole !== key
    ) {
      return;
    }

    dispatch("kopihub:toolbar-update", {
      role: key,
      title:
        previousToolbar.title ||
        (key === "owner"
          ? "Dashboard Owner"
          : "Dashboard"),
      canGoBack: state.pageHistory.length > 0,
      currentPage: state.currentPage
    });
  }

  /* =====================================================
     EVENT PERUBAHAN HALAMAN
  ===================================================== */

  function emitPageChange(role, page, previousPage, options = {}) {
    dispatch("kopihub:navigation-change", {
      role,
      page,
      previousPage,
      direction: options.direction || "forward",
      replace: Boolean(options.replace)
    });
  }

  /* =====================================================
     INISIALISASI NAVIGASI
  ===================================================== */

  function init(role, initialPage, options = {}) {
    const key = normalizeRole(role);

    const state = getRoleState(key);

    if (!state) return null;

    const page = initialPage
      ? String(initialPage)
      : null;

    const previousPage = state.currentPage;

    if (page && !state.currentPage) {
      state.currentPage = page;
    }

    if (options.activate !== false) {
      activeRole = key;
    }

    if (
      page &&
      previousPage !== page
    ) {
      emitPageChange(
        key,
        page,
        previousPage,
        { direction: "init", replace: true }
      );
    }

    updateToolbar(key);

    return getState(key);
  }

  /* =====================================================
     AKTIFKAN PERAN
  ===================================================== */

  function setActiveRole(role) {
    const key = normalizeRole(role);

    if (!key) return false;

    getRoleState(key);

    activeRole = key;

    updateToolbar(key);

    dispatch("kopihub:navigation-role-change", {
      role: key
    });

    return true;
  }

  /* =====================================================
     NAVIGASI HALAMAN
  ===================================================== */

  function navigate(role, page, options = {}) {
    const key = normalizeRole(role);

    const state = getRoleState(key);

    if (!state || !page) return false;

    const target = String(page);
    const current = state.currentPage;

    if (target === current) {
      return true;
    }

    if (options.replace === true) {
      state.pageHistory = [];
    } else if (current) {
      state.pageHistory.push(current);
    }

    state.currentPage = target;

    if (options.activate !== false) {
      activeRole = key;
    }

    emitPageChange(
      key,
      target,
      current,
      {
        direction: "forward",
        replace: options.replace
      }
    );

    updateToolbar(key);

    return true;
  }

  /* =====================================================
     MENGGANTI HALAMAN TANPA MENAMBAH RIWAYAT
  ===================================================== */

  function replace(role, page) {
    return navigate(role, page, {
      replace: true
    });
  }

  /* =====================================================
     KEMBALI KE HALAMAN SEBELUMNYA
  ===================================================== */

  function backPage(role = activeRole) {
    const key = normalizeRole(role);

    const state = getRoleState(key);

    if (!state || state.pageHistory.length === 0) {
      updateToolbar(key);
      return null;
    }

    const currentPage = state.currentPage;
    const previousPage = state.pageHistory.pop();

    state.currentPage = previousPage;
    activeRole = key;

    emitPageChange(
      key,
      previousPage,
      currentPage,
      { direction: "back" }
    );

    updateToolbar(key);

    return previousPage;
  }

  /* =====================================================
     RIWAYAT PANEL / SUBMENU
  ===================================================== */

  function getPanelState(role, group) {
    const state = getRoleState(role);

    if (!state || !group) return null;

    const key = String(group);

    if (!state.panels.has(key)) {
      state.panels.set(key, {
        currentPanel: null,
        history: []
      });
    }

    return state.panels.get(key);
  }

  /* =====================================================
     MEMBUKA PANEL
  ===================================================== */

  function navigatePanel(role, group, panel, options = {}) {
    const state = getPanelState(role, group);

    if (!state || !panel) return false;

    const target = String(panel);
    const current = state.currentPanel;

    if (target === current) return true;

    if (options.replace === true) {
      state.history = [];
    } else if (current) {
      state.history.push(current);
    }

    state.currentPanel = target;

    dispatch("kopihub:panel-navigation-change", {
      role: normalizeRole(role),
      group: String(group),
      panel: target,
      previousPanel: current,
      direction: "forward",
      replace: Boolean(options.replace)
    });

    return true;
  }

  /* =====================================================
     KEMBALI KE PANEL SEBELUMNYA
  ===================================================== */

  function backPanel(role, group) {
    const state = getPanelState(role, group);

    if (!state || state.history.length === 0) {
      return null;
    }

    const currentPanel = state.currentPanel;
    const previousPanel = state.history.pop();

    state.currentPanel = previousPanel;

    dispatch("kopihub:panel-navigation-change", {
      role: normalizeRole(role),
      group: String(group),
      panel: previousPanel,
      previousPanel: currentPanel,
      direction: "back",
      replace: false
    });

    return previousPanel;
  }

  /* =====================================================
     MENGATUR PANEL TANPA MENAMBAH RIWAYAT
  ===================================================== */

  function replacePanel(role, group, panel) {
    return navigatePanel(role, group, panel, {
      replace: true
    });
  }

  /* =====================================================
     PEMERIKSAAN RIWAYAT
  ===================================================== */

  function canGoBackPage(role = activeRole) {
    const state = getRoleState(role);

    return Boolean(
      state &&
      state.pageHistory.length > 0
    );
  }

  function canGoBackPanel(role, group) {
    const state = getPanelState(role, group);

    return Boolean(
      state &&
      state.history.length > 0
    );
  }

  /* =====================================================
     MENGAMBIL STATUS NAVIGASI
  ===================================================== */

  function getState(role) {
    const key = normalizeRole(role);

    const state = getRoleState(key);

    if (!state) return null;

    const panels = {};

    state.panels.forEach((panelState, group) => {
      panels[group] = {
        currentPanel: panelState.currentPanel,
        history: [...panelState.history]
      };
    });

    return {
      role: key,
      currentPage: state.currentPage,
      pageHistory: [...state.pageHistory],
      canGoBack: state.pageHistory.length > 0,
      isActive: activeRole === key,
      panels
    };
  }

  /* =====================================================
     RESET RIWAYAT
  ===================================================== */

  function reset(role, initialPage = null) {
    const key = normalizeRole(role);

    if (!key) return false;

    roles.set(
      key,
      createRoleState(
        initialPage ? String(initialPage) : null
      )
    );

    if (activeRole === key) {
      updateToolbar(key);
    }

    dispatch("kopihub:navigation-reset", {
      role: key,
      initialPage: initialPage || null
    });

    return true;
  }

  /* =====================================================
     RESET SEMUA PERAN
  ===================================================== */

  function resetAll() {
    roles.clear();
    activeRole = null;

    window.KopiHubToolbarState = null;

    dispatch("kopihub:navigation-reset-all");
  }

  /* =====================================================
     API GLOBAL KOPIHUB
  ===================================================== */

  window.KopiHubNavigation = {
    version: VERSION,

    init,
    setActiveRole,

    navigate,
    replace,
    backPage,

    navigatePanel,
    replacePanel,
    backPanel,

    canGoBackPage,
    canGoBackPanel,

    getState,
    reset,
    resetAll
  };

  console.info(
    "[KopiHub Navigation] Sistem navigasi global siap.",
    VERSION
  );

})();
