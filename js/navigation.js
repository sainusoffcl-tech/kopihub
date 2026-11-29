
/* =========================================================
   KOPIHUB — GLOBAL NAVIGATION SYSTEM
   Versi: 1.2.0

   INTEGRASI:
   - js/header.js
   - components/header.html
   - css/header.css

   FUNGSI:
   1. Mengelola riwayat halaman setiap peran.
   2. Mengelola riwayat panel secara terpisah.
   3. Memprioritaskan tombol Kembali ke panel.
   4. Kembali ke halaman jika riwayat panel habis.
   5. Mencegah riwayat antarperan bercampur.
   6. Mengirim event navigasi kepada halaman.
   7. Menyediakan API global untuk seluruh halaman.

   STANDAR GLOBAL:
   - Tidak menggunakan Toolbar putih.
   - Judul halaman tetap berada di area konten.
   - Tombol Kembali berada di bawah judul halaman.
   - Riwayat navigasi setiap peran tetap terisolasi.

   TIDAK MENGUBAH:
   - Autentikasi
   - Database
   - Transaksi
   - Pembayaran
   - Hak akses backend
========================================================= */

(() => {
  "use strict";

  const VERSION = "1.2.0";

  const roles = new Map();

  let activeRole = null;

  /* =====================================================
     UTILITAS
  ===================================================== */

  function normalizeRole(role) {
    const value = String(role || "")
      .trim()
      .toLowerCase();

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
      panels: new Map(),
      activePanelGroup: null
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
     EVENT PERUBAHAN HALAMAN
  ===================================================== */

  function emitPageChange(
    role,
    page,
    previousPage,
    options = {}
  ) {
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
        {
          direction: "init",
          replace: true
        }
      );
    }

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

    // Navigasi halaman baru memulai konteks panel baru.
    state.activePanelGroup = null;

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
     RIWAYAT PANEL / SUBMENU
  ===================================================== */

  function getPanelState(role, group) {
    const key = normalizeRole(role);

    const roleState = getRoleState(key);

    if (
      !roleState ||
      group === undefined ||
      group === null ||
      String(group).trim() === ""
    ) {
      return null;
    }

    const groupKey = String(group);

    if (!roleState.panels.has(groupKey)) {
      roleState.panels.set(groupKey, {
        currentPanel: null,
        history: []
      });
    }

    return roleState.panels.get(groupKey);
  }

  /* =====================================================
     MEMBUKA PANEL
  ===================================================== */

  function navigatePanel(
    role,
    group,
    panel,
    options = {}
  ) {
    const key = normalizeRole(role);

    const roleState = getRoleState(key);

    const state = getPanelState(key, group);

    if (!state || !panel) return false;

    const groupKey = String(group);
    const target = String(panel);
    const current = state.currentPanel;

    if (target === current) {
      roleState.activePanelGroup = groupKey;
      return true;
    }

    if (options.replace === true) {
      state.history = [];
    } else if (current) {
      state.history.push(current);
    }

    state.currentPanel = target;

    roleState.activePanelGroup = groupKey;

    if (options.activate !== false) {
      activeRole = key;
    }

    dispatch("kopihub:panel-navigation-change", {
      role: key,
      group: groupKey,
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
    const key = normalizeRole(role);

    const roleState = getRoleState(key);

    const state = getPanelState(key, group);

    if (!state || state.history.length === 0) {
      return null;
    }

    const groupKey = String(group);

    const currentPanel = state.currentPanel;

    const previousPanel = state.history.pop();

    state.currentPanel = previousPanel;

    roleState.activePanelGroup = groupKey;

    activeRole = key;

    dispatch("kopihub:panel-navigation-change", {
      role: key,
      group: groupKey,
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
     KEMBALI GLOBAL

     PRIORITAS:
     1. Riwayat panel aktif.
     2. Riwayat halaman.

     group bersifat opsional.
     Jika tidak diberikan, sistem menggunakan
     grup panel yang terakhir aktif.
  ===================================================== */

  function back(role = activeRole, group = null) {
    const key = normalizeRole(role);

    const roleState = getRoleState(key);

    if (!roleState) return null;

    const groupKey = group !== null &&
      group !== undefined
      ? String(group)
      : roleState.activePanelGroup;

    // Prioritas pertama: kembali dari panel.
    if (groupKey) {
      const panelState = roleState.panels.get(
        groupKey
      );

      if (
        panelState &&
        panelState.history.length > 0
      ) {
        const currentPanel = panelState.currentPanel;

        const previousPanel =
          panelState.history.pop();

        panelState.currentPanel = previousPanel;

        roleState.activePanelGroup = groupKey;

        activeRole = key;

        dispatch(
          "kopihub:panel-navigation-change",
          {
            role: key,
            group: groupKey,
            panel: previousPanel,
            previousPanel: currentPanel,
            direction: "back",
            replace: false
          }
        );

        return {
          level: "panel",
          role: key,
          group: groupKey,
          panel: previousPanel,
          previousPanel: currentPanel
        };
      }
    }

    // Prioritas kedua: kembali ke halaman.
    if (roleState.pageHistory.length > 0) {
      const currentPage = roleState.currentPage;

      const previousPage =
        roleState.pageHistory.pop();

      roleState.currentPage = previousPage;

      roleState.activePanelGroup = null;

      activeRole = key;

      emitPageChange(
        key,
        previousPage,
        currentPage,
        { direction: "back" }
      );

      return {
        level: "page",
        role: key,
        page: previousPage,
        previousPage: currentPage
      };
    }

    return null;
  }

  /* =====================================================
     KEMBALI KHUSUS HALAMAN

     Dipertahankan untuk kompatibilitas API lama.
  ===================================================== */

  function backPage(role = activeRole) {
    const key = normalizeRole(role);

    const state = getRoleState(key);

    if (
      !state ||
      state.pageHistory.length === 0
    ) {
      return null;
    }

    const currentPage = state.currentPage;

    const previousPage = state.pageHistory.pop();

    state.currentPage = previousPage;

    state.activePanelGroup = null;

    activeRole = key;

    emitPageChange(
      key,
      previousPage,
      currentPage,
      { direction: "back" }
    );

    return previousPage;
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

  function canGoBack(role = activeRole, group = null) {
    const key = normalizeRole(role);

    const state = getRoleState(key);

    if (!state) return false;

    const groupKey = group !== null &&
      group !== undefined
      ? String(group)
      : state.activePanelGroup;

    if (groupKey) {
      const panelState = state.panels.get(
        groupKey
      );

      if (
        panelState &&
        panelState.history.length > 0
      ) {
        return true;
      }
    }

    return state.pageHistory.length > 0;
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
        history: [...panelState.history],
        canGoBack: panelState.history.length > 0
      };
    });

    return {
      role: key,
      currentPage: state.currentPage,
      pageHistory: [...state.pageHistory],
      activePanelGroup: state.activePanelGroup,
      canGoBackPage: state.pageHistory.length > 0,
      canGoBack: canGoBack(key),
      isActive: activeRole === key,
      panels
    };
  }

  /* =====================================================
     RESET RIWAYAT SATU PERAN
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

    back,
    backPage,

    navigatePanel,
    replacePanel,
    backPanel,

    canGoBack,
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
