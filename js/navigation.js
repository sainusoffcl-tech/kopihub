
/* =========================================================
   KOPIHUB — GLOBAL NAVIGATION SYSTEM
   Version: 2.0.0

   SISTEM:
   - Riwayat berurutan per peran.
   - Mendukung halaman, panel, subpanel, dan formulir.
   - Tombol Kembali mengikuti urutan kunjungan aktual.
   - Satu kali Kembali memulihkan satu snapshot.
   - Riwayat setiap peran tetap terisolasi.
   - Mempertahankan API versi 1.x.
   - Admin dan Kasir tetap kompatibel.

   EVENT:
   - kopihub:navigation-change
   - kopihub:panel-navigation-change
   - kopihub:navigation-step-change
   - kopihub:navigation-back
   - kopihub:navigation-role-change
   - kopihub:navigation-reset
   - kopihub:navigation-reset-all

   TIDAK MENGUBAH:
   - Autentikasi
   - Database
   - Transaksi
   - Pembayaran
   - Hak akses backend
========================================================= */

(() => {
  "use strict";

  const VERSION = "2.0.0";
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

  function clonePanels(panels) {
    const result = new Map();

    if (!(panels instanceof Map)) {
      return result;
    }

    panels.forEach((value, key) => {
      result.set(key, {
        currentPanel: value.currentPanel,
        history: [...(value.history || [])]
      });
    });

    return result;
  }

  function createRoleState(initialPage = null) {
    return {
      currentPage: initialPage,
      pageHistory: [],

      panels: new Map(),
      activePanelGroup: null,

      // Riwayat gabungan seluruh tingkat navigasi.
      history: [],

      // Tahap aktif, misalnya formulir atau subpanel.
      currentStep: null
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
     SNAPSHOT KONDISI NAVIGASI
  ===================================================== */

  function createSnapshot(state) {
    return {
      currentPage: state.currentPage,

      // Riwayat halaman pada saat snapshot dibuat.
      pageHistory: [...state.pageHistory],

      panels: clonePanels(state.panels),
      activePanelGroup: state.activePanelGroup,
      currentStep: state.currentStep
    };
  }

  function pushHistory(state) {
    state.history.push(
      createSnapshot(state)
    );
  }

  function getCurrentPanel(state, group) {
    const panelState = state.panels.get(
      String(group)
    );

    return panelState?.currentPanel || null;
  }

  /* =====================================================
     EVENT HALAMAN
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
     EVENT PANEL
  ===================================================== */

  function emitPanelChange(
    role,
    group,
    panel,
    previousPanel,
    options = {}
  ) {
    dispatch("kopihub:panel-navigation-change", {
      role,
      group,
      panel,
      previousPanel,
      direction: options.direction || "forward",
      replace: Boolean(options.replace)
    });
  }

  /* =====================================================
     EVENT STEP / FORMULIR
  ===================================================== */

  function emitStepChange(
    role,
    step,
    previousStep,
    options = {}
  ) {
    dispatch("kopihub:navigation-step-change", {
      role,
      step,
      previousStep,
      direction: options.direction || "forward",
      replace: Boolean(options.replace)
    });
  }

  /* =====================================================
     INISIALISASI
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

    if (page && previousPage !== page) {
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

    if (options.replace !== true) {
      // Simpan keadaan sebelum berpindah halaman.
      pushHistory(state);

      if (current) {
        state.pageHistory.push(current);
      }
    }

    // Replace mengganti halaman aktif tanpa
    // menghapus riwayat kunjungan sebelumnya.
    state.currentPage = target;
    state.activePanelGroup = null;
    state.currentStep = null;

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

  function replace(role, page) {
    return navigate(role, page, {
      replace: true
    });
  }

  /* =====================================================
     STATUS PANEL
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
     NAVIGASI PANEL

     Panel masuk ke riwayat gabungan.
  ===================================================== */

  function navigatePanel(
    role,
    group,
    panel,
    options = {}
  ) {
    const key = normalizeRole(role);
    const roleState = getRoleState(key);
    const panelState = getPanelState(key, group);

    if (!roleState || !panelState || !panel) {
      return false;
    }

    const groupKey = String(group);
    const target = String(panel);
    const current = panelState.currentPanel;

    if (target === current) {
      roleState.activePanelGroup = groupKey;
      return true;
    }

    if (options.replace !== true) {
      // Simpan keadaan global sebelum panel berubah.
      pushHistory(roleState);

      if (current) {
        panelState.history.push(current);
      }
    } else {
      // Ganti panel aktif tanpa menambah riwayat.
      panelState.history = [];
    }

    panelState.currentPanel = target;
    roleState.activePanelGroup = groupKey;
    roleState.currentStep = null;

    if (options.activate !== false) {
      activeRole = key;
    }

    emitPanelChange(
      key,
      groupKey,
      target,
      current,
      {
        direction: "forward",
        replace: options.replace
      }
    );

    return true;
  }

  function replacePanel(role, group, panel) {
    return navigatePanel(
      role,
      group,
      panel,
      { replace: true }
    );
  }

  /* =====================================================
     NAVIGASI STEP / SUBPANEL / FORMULIR

     Contoh:
     navigateStep("owner", "qris-form")
  ===================================================== */

  function navigateStep(
    role,
    step,
    options = {}
  ) {
    const key = normalizeRole(role);
    const state = getRoleState(key);

    if (!state || !step) return false;

    const target = String(step);
    const current = state.currentStep;

    if (target === current) {
      return true;
    }

    if (options.replace !== true) {
      // Simpan keadaan sebelum tahap berubah.
      pushHistory(state);
    }

    // Replace mempertahankan riwayat global,
    // tetapi mengganti tahap aktif.
    state.currentStep = target;

    if (options.activate !== false) {
      activeRole = key;
    }

    emitStepChange(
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

  function replaceStep(role, step) {
    return navigateStep(
      role,
      step,
      { replace: true }
    );
  }

  /* =====================================================
     PEMULIHAN SNAPSHOT
  ===================================================== */

  function restoreSnapshot(role, state, snapshot) {
    const previousPage = state.currentPage;
    const previousGroup = state.activePanelGroup;
    const previousStep = state.currentStep;
    const previousPanels = state.panels;

    // Pulihkan seluruh keadaan dari snapshot.
    state.currentPage = snapshot.currentPage;

    state.pageHistory = [
      ...(snapshot.pageHistory || [])
    ];

    state.panels = clonePanels(snapshot.panels);

    state.activePanelGroup =
      snapshot.activePanelGroup;

    state.currentStep = snapshot.currentStep;

    activeRole = role;

    // Pulihkan halaman.
    if (previousPage !== state.currentPage) {
      emitPageChange(
        role,
        state.currentPage,
        previousPage,
        { direction: "back" }
      );
    }

    // Pulihkan panel yang relevan.
    const groups = new Set([
      ...previousPanels.keys(),
      ...state.panels.keys()
    ]);

    groups.forEach(group => {
      const oldPanel = getCurrentPanel(
        { panels: previousPanels },
        group
      );

      const newPanel = getCurrentPanel(
        state,
        group
      );

      if (
        oldPanel !== newPanel &&
        (
          previousGroup === group ||
          state.activePanelGroup === group
        )
      ) {
        emitPanelChange(
          role,
          group,
          newPanel,
          oldPanel,
          { direction: "back" }
        );
      }
    });

    // Pulihkan tahap.
    if (previousStep !== state.currentStep) {
      emitStepChange(
        role,
        state.currentStep,
        previousStep,
        { direction: "back" }
      );
    }

    dispatch("kopihub:navigation-back", {
      role,
      state: getState(role)
    });
  }

  /* =====================================================
     KEMBALI GLOBAL — RIWAYAT BERURUTAN
  ===================================================== */

  function back(role = activeRole) {
    const key = normalizeRole(role);
    const state = getRoleState(key);

    if (!state || state.history.length === 0) {
      return null;
    }

    // Ambil tepat satu keadaan sebelumnya.
    const previous = state.history.pop();

    // Pulihkan snapshot tanpa menambah riwayat.
    restoreSnapshot(key, state, previous);

    return {
      level: "history",
      role: key,
      page: state.currentPage,
      group: state.activePanelGroup,

      panel: state.activePanelGroup
        ? getCurrentPanel(
            state,
            state.activePanelGroup
          )
        : null,

      step: state.currentStep
    };
  }

  /* =====================================================
     KEMBALI KHUSUS PANEL — API LAMA
     Dipertahankan untuk kompatibilitas.
  ===================================================== */

  function backPanel(role, group) {
    const key = normalizeRole(role);
    const state = getRoleState(key);
    const panelState = getPanelState(key, group);

    if (!state || !panelState) return null;

    const groupKey = String(group);

    if (panelState.history.length === 0) {
      return null;
    }

    const current = panelState.currentPanel;
    const previous = panelState.history.pop();

    // Sinkronkan snapshot gabungan jika langkah
    // terakhir memang berasal dari panel ini.
    const last = state.history[state.history.length - 1];

    if (
      last &&
      last.activePanelGroup === groupKey &&
      getCurrentPanel(last, groupKey) === previous
    ) {
      state.history.pop();
    }

    panelState.currentPanel = previous;
    state.activePanelGroup = groupKey;

    activeRole = key;

    emitPanelChange(
      key,
      groupKey,
      previous,
      current,
      { direction: "back" }
    );

    return previous;
  }

  /* =====================================================
     KEMBALI KHUSUS HALAMAN — API LAMA
     Dipertahankan untuk kompatibilitas.
  ===================================================== */

  function backPage(role = activeRole) {
    const key = normalizeRole(role);
    const state = getRoleState(key);

    if (!state || state.pageHistory.length === 0) {
      return null;
    }

    const currentPage = state.currentPage;
    const previousPage = state.pageHistory.pop();

    state.currentPage = previousPage;
    state.activePanelGroup = null;
    state.currentStep = null;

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

  function canGoBack(role = activeRole) {
    const state = getRoleState(role);

    return Boolean(
      state &&
      state.history.length > 0
    );
  }

  /* =====================================================
     STATUS NAVIGASI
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

      pageHistory: [
        ...state.pageHistory
      ],

      activePanelGroup: state.activePanelGroup,
      currentStep: state.currentStep,

      // Ringkasan riwayat gabungan.
      history: state.history.map(item => ({
        currentPage: item.currentPage,
        pageHistory: [...(item.pageHistory || [])],
        activePanelGroup: item.activePanelGroup,
        currentStep: item.currentStep
      })),

      historyLength: state.history.length,
      canGoBackPage: state.pageHistory.length > 0,
      canGoBack: state.history.length > 0,
      isActive: activeRole === key,
      panels
    };
  }

  /* =====================================================
     RESET SATU PERAN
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
     API GLOBAL
  ===================================================== */

  window.KopiHubNavigation = {
    version: VERSION,

    init,
    setActiveRole,

    navigate,
    replace,

    navigatePanel,
    replacePanel,
    backPanel,

    navigateStep,
    replaceStep,

    back,
    backPage,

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
