/**
 * CampusPulse v2 — Frontend Application Controller
 * ------------------------------------------------------------
 * Zero backend, zero API keys, Netlify Drop ready.
 * Persists bookmarks, survival checklist, and trip budget strictly
 * inside browser localStorage.
 */

(function () {
  "use strict";

  /**
   * Architectural Note on Static Auth & Authorization:
   * CampusPulse is 100% static with zero backend server, so real authentication
   * or authorization cannot be enforced client-side. If user accounts are added
   * later via an identity provider (e.g., Supabase Auth, Firebase Auth, or
   * Netlify Identity), scope localStorage keys per verified user ID namespace
   * via `getNamespacedKey(baseKey, userId)`.
   */
  const STORAGE_BOOKMARKS = "campuspulse_bookmarks_v1";
  const STORAGE_CHECKLIST = "campuspulse_checklist_v1";
  const STORAGE_BUDGET = "campuspulse_budget_v1";
  const STORAGE_STATUS = "campuspulse_status_v1";
  const STORAGE_TEAM_ROLES = "campuspulse_team_roles_v1";
  const STORAGE_COMPARE = "campuspulse_compare_v1";
  const STORAGE_CITY_FILTER = "campuspulse_city_filter_v1";
  const STORAGE_PINNED_ROUTE = "campuspulse_pinned_route_v1";

  const VALID_TABS = [
    "explore",
    "fests",
    "corporate",
    "private",
    "government",
    "fellowships",
    "certifications",
    "hackathons",
    "survival",
    "travel",
    "news",
    "saved"
  ];

  const DATA = window.CAMPUS_DATA || {
    fests: [],
    certifications: [],
    hackathons: [],
    news: [],
    cityGuides: {},
    mapHubs: [],
    indiaPolygon: "",
    originCities: [],
    survivalChecklist: [],
    lastUpdated: "December 2026"
  };

  /* ---------- Global Tactical HUD State Machine ---------- */
  window.CP_HUD_STATE = {
    viewLevel: "tier1", // "tier1" | "tier2" | "tier3"
    activeCategory: "fests", // "fests" | "hackathons" | "fellowships" | "corporate"
    selectedItemId: null,
    orbit: { yaw: 0, pitch: 18, zoom: 1, mode: "default" },
    sensor: { armed: false },
    audio: { playing: false, level: 0 },
    activePanel: null,
    reducedMotion: Boolean(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches)
  };

  /* ---------- Application State ---------- */
  const state = {
    tab: readInitialTab(),
    query: "",
    bookmarks: loadJSON(STORAGE_BOOKMARKS, []),
    checklist: loadJSON(STORAGE_CHECKLIST, {}), // { [itemId]: true }
    statusMap: loadJSON(STORAGE_STATUS, {}), // { [itemId]: "Not Started" | ... }
    teamRoles: loadJSON(STORAGE_TEAM_ROLES, {}), // { [itemId]: ["Frontend", ...] }
    compareIds: loadJSON(STORAGE_COMPARE, []), // [{ section, id }]
    cityFilter: loadJSON(STORAGE_CITY_FILTER, "All"),
    pinnedRoute: loadJSON(STORAGE_PINNED_ROUTE, null),
    closingSoonOnly: false,
    noCodingOnly: false,
    budget: loadInitialBudget(),
    fests: {
      type: "All",
      eligibility: "All", // All | 1st-year | all
      fee: "All", // All | free | paid
      city: "All", // All | cityKey
      sort: "deadline"
    },
    corporate: { firstYear: false, freeOnly: false, format: "All", perk: "All" },
    private: { firstYear: false, freeOnly: false, type: "All" },
    government: { firstYear: false, freeOnly: false, perk: "All" },
    fellowships: { firstYear: false, freeOnly: false, type: "All", comp: "All" },
    certifications: {
      paidMode: "free", // "free" | "paid"
      level: "All",
      stack: "All"
    },
    hackathons: { mode: "All", track: "All", sort: "deadline" },
    survival: { city: "mumbai", checklistFilter: "All" },
    travel: {
      originKey: "bengaluru",
      destType: "city", // "city" | "fest"
      destValue: "mumbai",
      modePref: "Cheapest", // Cheapest | Fastest | Balanced
      squadSize: 2,
      bufferMins: 45,
      gpsStatus: null, // null | { tone: 'ok'|'warn', message: string }
      gpsLoading: false
    },
    news: { topic: "All", sort: "latest" },
    saved: { section: "All", confirmClear: false },
    drawerItem: null,
    lastTriggerEl: null
  };

  /* ---------- DOM Cache ---------- */
  const dom = {
    searchInput: document.getElementById("global-search"),
    searchClear: document.getElementById("search-clear"),
    savedCountBadge: document.getElementById("saved-count-badge"),
    mobileSavedDot: document.getElementById("mobile-saved-dot"),
    metaFests: document.getElementById("meta-count-fests"),
    metaCorp: document.getElementById("meta-count-corp"),
    metaPriv: document.getElementById("meta-count-priv"),
    metaGov: document.getElementById("meta-count-gov"),
    metaFel: document.getElementById("meta-count-fel"),
    metaCerts: document.getElementById("meta-count-certs"),
    metaHacks: document.getElementById("meta-count-hacks"),
    metaNews: document.getElementById("meta-count-news"),
    metaSaved: document.getElementById("meta-count-saved"),
    navTabs: Array.from(document.querySelectorAll(".nav-tab")),
    mobileBtns: Array.from(document.querySelectorAll(".mb-nav-btn")),
    viewHero: document.getElementById("view-hero"),
    toolbar: document.getElementById("toolbar"),
    contentRoot: document.getElementById("content-root"),
    drawerOverlay: document.getElementById("detail-overlay"),
    drawer: document.getElementById("detail-drawer"),
    drawerEyebrow: document.getElementById("drawer-eyebrow"),
    drawerBody: document.getElementById("drawer-body"),
    drawerFooter: document.getElementById("drawer-footer"),
    drawerCloseBtn: document.getElementById("drawer-close-btn"),
    drawerBookmarkBtn: document.getElementById("drawer-bookmark-btn"),
    drawerBookmarkLabel: document.getElementById("drawer-bookmark-label"),
    toastRegion: document.getElementById("toast-region"),
    creatorBadge: document.getElementById("creator-badge"),
    creatorOverlay: document.getElementById("creator-modal-overlay"),
    creatorModal: document.getElementById("creator-modal"),
    creatorClose: document.getElementById("creator-modal-close"),
    creatorDone: document.getElementById("creator-done-btn"),
    creatorCopy: document.getElementById("creator-copy-btn"),
    creatorNoteText: document.getElementById("creator-note-text"),
    compareBar: document.getElementById("compare-bar"),
    compareBarText: document.getElementById("compare-bar-text"),
    compareNowBtn: document.getElementById("compare-now-btn"),
    compareClearBtn: document.getElementById("compare-clear-btn"),
    compareOverlay: document.getElementById("compare-modal-overlay"),
    compareModal: document.getElementById("compare-modal"),
    compareClose: document.getElementById("compare-modal-close"),
    compareBody: document.getElementById("compare-modal-body")
  };

  /* ---------- Persistence Helpers (Validated & Fault-Tolerant) ---------- */
  function loadJSON(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      if (parsed == null) return fallback;
      if (Array.isArray(fallback) && !Array.isArray(parsed)) return fallback;
      if (!Array.isArray(fallback) && typeof fallback === "object" && (typeof parsed !== "object" || Array.isArray(parsed))) {
        return fallback;
      }
      if (typeof fallback === "string" && typeof parsed !== "string") return fallback;
      return parsed;
    } catch (e) {
      return fallback;
    }
  }

  const saveTimers = {};

  function saveJSON(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      // Gracefully ignore private-mode or quota limits
    }
  }

  function saveJSONDebounced(key, value, delayMs) {
    if (saveTimers[key]) {
      window.clearTimeout(saveTimers[key]);
    }
    saveTimers[key] = window.setTimeout(function () {
      saveTimers[key] = null;
      saveJSON(key, value);
    }, delayMs || 150);
  }

  function loadInitialBudget() {
    const defaultGuide = DATA.cityGuides.mumbai;
    const base = (defaultGuide && defaultGuide.avgBudget) || {
      transport: 1800,
      stayPerNight: 900,
      nights: 3,
      foodPerDay: 450,
      days: 4,
      passFee: 500
    };
    const saved = loadJSON(STORAGE_BUDGET, null);
    if (saved && typeof saved === "object") {
      return {
        cityKey: saved.cityKey || "mumbai",
        transport: clampNum(saved.transport, 0, 100000, base.transport),
        stayPerNight: clampNum(saved.stayPerNight, 0, 50000, base.stayPerNight),
        nights: clampNum(saved.nights, 0, 30, base.nights),
        foodPerDay: clampNum(saved.foodPerDay, 0, 10000, base.foodPerDay),
        days: clampNum(saved.days, 1, 30, base.days),
        passFee: clampNum(saved.passFee, 0, 50000, base.passFee),
        groupSize: clampNum(saved.groupSize, 1, 30, 1)
      };
    }
    return {
      cityKey: "mumbai",
      transport: base.transport,
      stayPerNight: base.stayPerNight,
      nights: base.nights,
      foodPerDay: base.foodPerDay,
      days: base.days,
      passFee: base.passFee,
      groupSize: 1
    };
  }

  function clampNum(val, min, max, fallback) {
    const n = Number(val);
    if (!Number.isFinite(n)) return fallback;
    return Math.min(max, Math.max(min, n));
  }

  function computeBudgetTotals() {
    const b = state.budget;
    const stayTotal = clampNum(b.stayPerNight, 0, 50000, 0) * clampNum(b.nights, 0, 30, 0);
    const foodTotal = clampNum(b.foodPerDay, 0, 10000, 0) * clampNum(b.days, 1, 30, 1);
    const transport = clampNum(b.transport, 0, 100000, 0);
    const passFee = clampNum(b.passFee, 0, 50000, 0);
    const groupSize = Math.max(1, Math.round(clampNum(b.groupSize, 1, 30, 1)));
    const total = transport + stayTotal + foodTotal + passFee;
    return {
      total: Math.round(total),
      perPerson: Math.round(total / groupSize),
      groupSize: groupSize
    };
  }

  /* ---------- Utilities ---------- */
  function safeUrl(rawUrl) {
    const val = String(rawUrl || "").trim();
    if (!val) return "#";
    try {
      const parsed = new URL(val, window.location.origin);
      if (parsed.protocol === "https:" || parsed.protocol === "http:") {
        return parsed.href;
      }
      return "#";
    } catch (e) {
      return "#";
    }
  }

  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatINR(num) {
    return "₹" + Math.round(Number(num) || 0).toLocaleString("en-IN");
  }

  function hydrateIcons() {
    if (window.lucide && typeof window.lucide.createIcons === "function") {
      try {
        window.lucide.createIcons();
      } catch (e) {
        // Ignore if CDN icon set encounters an unexpected SVG edge case
      }
    }
  }

  function readInitialTab() {
    const hash = (window.location.hash || "").replace(/^#/, "").toLowerCase();
    return VALID_TABS.includes(hash) ? hash : "explore";
  }

  function bookmarkKey(section, id) {
    return section + ":" + id;
  }

  function isBookmarked(section, id) {
    return Array.isArray(state.bookmarks) && state.bookmarks.includes(bookmarkKey(section, id));
  }

  function findItem(section, id) {
    const list = DATA[section];
    if (!Array.isArray(list)) return null;
    return list.find(function (item) {
      return item.id === id;
    }) || null;
  }

  /**
   * Smart search matcher: uses word-boundary matching for short tokens (<= 4 chars)
   * so searching "Rust" won't falsely match "trust", and "Go" won't match "good".
   */
  function matchesQuery(textParts, query) {
    const q = (query || "").trim().toLowerCase();
    if (!q) return true;
    const haystack = textParts.filter(Boolean).join(" ").toLowerCase();
    return q.split(/\s+/).every(function (token) {
      const escaped = token.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      if (token.length <= 4 && /^[a-z0-9]+$/i.test(token)) {
        const re = new RegExp("\\b" + escaped + "\\b", "i");
        return re.test(haystack);
      }
      return haystack.includes(token);
    });
  }

  function formatDateShort(isoStr) {
    const date = new Date(isoStr);
    if (Number.isNaN(date.getTime())) return isoStr;
    return date.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });
  }

  function formatDateTime(isoStr) {
    const date = new Date(isoStr);
    if (Number.isNaN(date.getTime())) return isoStr;
    return date.toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  }

  /**
   * Computes live client-side countdown & urgency badge state:
   *   - Red: Last Day Today or Closes in X days (daysLeft <= 3)
   *   - Amber: Closes in X days (daysLeft <= 7)
   *   - Green: Open (daysLeft > 7)
   *   - Muted gray: Closed (past) or Upcoming (no exact deadline)
   */
  function getCountdown(isoOrDate) {
    let raw = String(isoOrDate || "").trim();
    if (!raw) {
      return { label: "Upcoming", state: "upcoming", diffMs: Infinity, days: 999 };
    }
    if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
      raw += "T23:59:59+05:30";
    }
    const target = new Date(raw).getTime();
    const now = Date.now();
    if (Number.isNaN(target)) {
      return { label: "Upcoming", state: "upcoming", diffMs: Infinity, days: 999 };
    }
    const diff = target - now;
    if (diff <= 0) {
      return { label: "Closed", state: "closed", diffMs: diff, days: -1 };
    }
    const daysLeft = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (diff < 48 * 60 * 60 * 1000) {
      const hrs = Math.max(1, Math.floor(diff / (60 * 60 * 1000)));
      return { label: "Closes in " + hrs + "h", state: "urgent-red", diffMs: diff, days: daysLeft };
    }
    if (daysLeft <= 3) {
      return {
        label: "Closes in " + daysLeft + (daysLeft === 1 ? " day" : " days"),
        state: "urgent-red",
        diffMs: diff,
        days: daysLeft
      };
    }
    if (daysLeft <= 7) {
      return {
        label: "Closes in " + daysLeft + " days",
        state: "urgent-amber",
        diffMs: diff,
        days: daysLeft
      };
    }
    return { label: "Open", state: "open-green", diffMs: diff, days: daysLeft };
  }

  /**
   * Haversine great-circle distance in kilometers
   */
  function haversineKm(lat1, lon1, lat2, lon2) {
    const toRad = function (deg) {
      return (deg * Math.PI) / 180;
    };
    const R = 6371;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(toRad(lat1)) *
        Math.cos(toRad(lat2)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  /**
   * Generates a crisp deterministic decorative SVG QR-style pattern
   */
  function renderTicketQR(seedStr) {
    let hash = 2166136261;
    for (let i = 0; i < seedStr.length; i++) {
      hash ^= seedStr.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    const size = 11;
    const rects = [];

    function drawFinder(ox, oy) {
      for (let y = 0; y < 3; y++) {
        for (let x = 0; x < 3; x++) {
          const border = x === 0 || x === 2 || y === 0 || y === 2;
          if (border || (x === 1 && y === 1)) {
            rects.push(
              '<rect x="' + (ox + x) + '" y="' + (oy + y) + '" width="1" height="1" fill="#09090b"/>'
            );
          }
        }
      }
    }

    drawFinder(0, 0);
    drawFinder(size - 3, 0);
    drawFinder(0, size - 3);

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const inTopLeft = x < 4 && y < 4;
        const inTopRight = x >= size - 4 && y < 4;
        const inBotLeft = x < 4 && y >= size - 4;
        if (inTopLeft || inTopRight || inBotLeft) continue;
        hash = Math.imul(hash ^ (x * 31 + y * 17), 16777619);
        if ((hash >>> 0) % 2 === 0) {
          rects.push(
            '<rect x="' + x + '" y="' + y + '" width="1" height="1" fill="#09090b"/>'
          );
        }
      }
    }

    return (
      '<svg viewBox="0 0 ' + size + " " + size + '" width="68" height="68" shape-rendering="crispEdges" aria-hidden="true">' +
      rects.join("") +
      "</svg>"
    );
  }

  const SECTION_LABELS = {
    corporate: "Corporate",
    privateFests: "Private Fest",
    government: "Government",
    fellowships: "Fellowship"
  };

  function makeSerialCode(section, id) {
    let h = 0;
    const s = section + id;
    for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 9999;
    const prefix =
      section === "fests"
        ? "FST"
        : section === "certifications"
          ? "CRT"
          : section === "hackathons"
            ? "HCK"
            : section === "news"
              ? "NWS"
              : "OPP";
    return "CP-" + prefix + "-" + String(h).padStart(4, "0");
  }

  function copyTextSafe(text, toastMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard
        .writeText(text)
        .then(function () {
          showToast(toastMsg || "Copied to clipboard");
        })
        .catch(function () {
          fallbackCopy(text, toastMsg);
        });
    } else {
      fallbackCopy(text, toastMsg);
    }
  }

  function fallbackCopy(text, toastMsg) {
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      showToast(toastMsg || "Copied to clipboard");
    } catch (e) {
      showToast("Clipboard unavailable in this browser context");
    }
  }

  function copyFestForWhatsApp(fest) {
    if (!fest) return;
    const cd = getCountdown(fest.deadline);
    const eligText = fest.eligibility === "1st-year" ? "1st Year / Sem 1–2 Eligible" : "Open to All Semesters";
    const appUrl = window.location.href.split("#")[0] + "#fests";
    const message = [
      "*" + fest.name + "* — " + fest.institute + " (" + fest.city + ")",
      "Eligibility: " + eligText,
      "Entry Fee: " + fest.feeLabel,
      "Deadline: " + fest.deadline + " (" + cd.label + ")",
      "Register: " + fest.registerUrl,
      "Found on CampusPulse: " + appUrl
    ].join("\n");
    copyTextSafe(message, "Formatted fest invite copied for WhatsApp!");
  }

  function showToast(message) {
    const el = document.createElement("div");
    el.className = "toast";
    el.innerHTML = '<span class="toast-dot" aria-hidden="true"></span><span>' + escapeHtml(message) + "</span>";
    dom.toastRegion.appendChild(el);
    setTimeout(function () {
      el.classList.add("is-leaving");
      setTimeout(function () {
        if (el.parentNode) el.parentNode.removeChild(el);
      }, 220);
    }, 2600);
  }

  /* ---------- Bookmark Management ---------- */
  function toggleBookmark(section, id) {
    const key = bookmarkKey(section, id);
    const idx = state.bookmarks.indexOf(key);
    let savedNow = false;
    if (idx === -1) {
      state.bookmarks.unshift(key);
      savedNow = true;
      showToast("Added to My Fest Pass");
    } else {
      state.bookmarks.splice(idx, 1);
      savedNow = false;
      showToast("Removed from My Fest Pass");
    }
    saveJSON(STORAGE_BOOKMARKS, state.bookmarks);
    updateCounts();
    syncBookmarkButtons(section, id, savedNow);

    if (state.tab === "saved") {
      renderCurrentView();
    }
  }

  function syncBookmarkButtons(section, id, savedNow) {
    const selector =
      '.bookmark-btn[data-section="' + section + '"][data-id="' + id + '"]';
    document.querySelectorAll(selector).forEach(function (btn) {
      btn.classList.toggle("is-saved", savedNow);
      btn.setAttribute("aria-pressed", String(savedNow));
      btn.setAttribute("aria-label", savedNow ? "Remove bookmark" : "Save bookmark");
    });

    if (
      state.drawerItem &&
      state.drawerItem.section === section &&
      state.drawerItem.id === id
    ) {
      dom.drawerBookmarkBtn.classList.toggle("is-saved", savedNow);
      dom.drawerBookmarkBtn.setAttribute("aria-pressed", String(savedNow));
      dom.drawerBookmarkLabel.textContent = savedNow ? "Saved" : "Save";
    }
  }

  function countValidBookmarks() {
    return state.bookmarks.filter(function (key) {
      const parts = String(key).split(":");
      return Boolean(findItem(parts[0], parts.slice(1).join(":")));
    }).length;
  }

  function updateCounts() {
    const totalSaved = countValidBookmarks();
    dom.metaFests.textContent = String(DATA.fests.length);
    if (dom.metaCorp) dom.metaCorp.textContent = String((DATA.corporate || []).length);
    if (dom.metaPriv) dom.metaPriv.textContent = String((DATA.privateFests || []).length);
    if (dom.metaGov) dom.metaGov.textContent = String((DATA.government || []).length);
    if (dom.metaFel) dom.metaFel.textContent = String((DATA.fellowships || []).length);
    dom.metaCerts.textContent = String(DATA.certifications.length);
    dom.metaHacks.textContent = String(DATA.hackathons.length);
    dom.metaNews.textContent = String(DATA.news.length);
    dom.metaSaved.textContent = String(totalSaved);
    dom.savedCountBadge.textContent = String(totalSaved);

    if (totalSaved > 0) {
      dom.mobileSavedDot.hidden = false;
      dom.mobileSavedDot.textContent = String(totalSaved);
    } else {
      dom.mobileSavedDot.hidden = true;
    }
  }

  /* ---------- Filtering ---------- */
  function passesClosingSoon(deadline) {
    if (!state.closingSoonOnly) return true;
    const days = getCountdown(deadline).days;
    return days >= 0 && days <= 7;
  }

  function renderClosingSoonChip() {
    return (
      '<button type="button" class="chip' + (state.closingSoonOnly ? " is-active" : "") +
      '" data-action="toggle-closing-soon" aria-pressed="' + state.closingSoonOnly + '">Closing Soon</button>'
    );
  }

  function renderTrackSelect() {
    const tracks = Array.from(new Set(DATA.hackathons.flatMap(function (h) { return h.tracks || []; }))).sort();
    return (
      '<select class="sort-select" data-sort="hackTrack" aria-label="Filter by track">' +
      ["All"].concat(tracks).map(function (t) {
        return '<option value="' + escapeHtml(t) + '"' + (state.hackathons.track === t ? " selected" : "") + ">Track: " + escapeHtml(t) + "</option>";
      }).join("") +
      "</select>"
    );
  }

  function getFilteredFests() {
    const q = state.query;
    const f = state.fests;
    let items = DATA.fests.filter(function (item) {
      if (f.type !== "All" && item.type !== f.type) return false;
      if (f.eligibility !== "All" && item.eligibility !== f.eligibility) return false;
      if (f.fee === "free" && item.isPaid) return false;
      if (f.fee === "paid" && !item.isPaid) return false;
      if (f.city !== "All" && item.cityKey !== f.city) return false;
      if (state.tab === "fests" && !passesClosingSoon(item.deadline)) return false;
      return matchesQuery(
        [
          item.name,
          item.institute,
          item.city,
          item.cityKey,
          item.type,
          item.season,
          item.feeLabel,
          item.eligibility === "1st-year" ? "1st year first year freshman sem 1 sem 2" : "all semesters",
          item.summary,
          (item.flagshipEvents || []).join(" ")
        ],
        q
      );
    });

    items = items.slice();
    if (f.sort === "name") {
      items.sort(function (a, b) {
        return a.name.localeCompare(b.name);
      });
    } else if (f.sort === "institute") {
      items.sort(function (a, b) {
        return a.institute.localeCompare(b.institute);
      });
    } else {
      items.sort(function (a, b) {
        const ca = getCountdown(a.deadline);
        const cb = getCountdown(b.deadline);
        if ((ca.state === "closed") !== (cb.state === "closed")) {
          return ca.state === "closed" ? 1 : -1;
        }
        return new Date(a.deadline) - new Date(b.deadline);
      });
    }
    return items;
  }

  function getFilteredCerts() {
    const q = state.query;
    const f = state.certifications;
    return DATA.certifications.filter(function (item) {
      if (f.paidMode === "free" && item.isPaid) return false;
      if (f.paidMode === "paid" && !item.isPaid) return false;
      if (f.level !== "All" && item.level !== f.level) return false;
      if (f.stack !== "All" && item.stack !== f.stack) return false;
      return matchesQuery(
        [
          item.title,
          item.stack,
          item.provider,
          item.level,
          item.format,
          item.feeLabel,
          item.isPaid ? "paid" : "free unpaid",
          item.summary,
          (item.syllabus || []).join(" ")
        ],
        q
      );
    });
  }

  function getFilteredHackathons() {
    const q = state.query;
    const f = state.hackathons;
    let items = DATA.hackathons.filter(function (item) {
      if (f.mode !== "All" && item.mode !== f.mode) return false;
      if (f.track !== "All" && !(item.tracks || []).includes(f.track)) return false;
      if (state.tab === "hackathons" && !passesClosingSoon(item.registrationDeadline)) return false;
      return matchesQuery(
        [
          item.title,
          item.organizer,
          item.mode,
          item.location,
          item.prizePool,
          item.summary,
          (item.tracks || []).join(" ")
        ],
        q
      );
    });

    items = items.slice();
    if (f.sort === "prize") {
      items.sort(function (a, b) {
        return (b.prizePoolValue || 0) - (a.prizePoolValue || 0);
      });
    } else if (f.sort === "title") {
      items.sort(function (a, b) {
        return a.title.localeCompare(b.title);
      });
    } else {
      items.sort(function (a, b) {
        const ca = getCountdown(a.registrationDeadline);
        const cb = getCountdown(b.registrationDeadline);
        if ((ca.state === "closed") !== (cb.state === "closed")) {
          return ca.state === "closed" ? 1 : -1;
        }
        return new Date(a.registrationDeadline) - new Date(b.registrationDeadline);
      });
    }
    return items;
  }

  function getFilteredNews() {
    const q = state.query;
    const f = state.news;
    let items = DATA.news.filter(function (item) {
      if (f.topic !== "All" && item.topic !== f.topic) return false;
      return matchesQuery(
        [
          item.title,
          item.topic,
          item.source,
          item.summary,
          (item.body || []).join(" ")
        ],
        q
      );
    });

    items = items.slice();
    if (f.sort === "readtime") {
      items.sort(function (a, b) {
        return (parseInt(a.readTime, 10) || 0) - (parseInt(b.readTime, 10) || 0);
      });
    } else {
      items.sort(function (a, b) {
        return new Date(b.date) - new Date(a.date);
      });
    }
    return items;
  }

  function getSavedEntries() {
    const out = [];
    state.bookmarks.forEach(function (key) {
      const parts = String(key).split(":");
      const section = parts[0];
      const id = parts.slice(1).join(":");
      if (state.saved.section !== "All" && state.saved.section !== section) return;
      const item = findItem(section, id);
      if (!item) return;

      const textParts = [
        item.name || item.title,
        item.institute,
        item.organizer,
        item.college,
        item.ministry,
        item.city,
        item.stack,
        item.topic,
        item.type,
        item.mode,
        item.summary
      ];
      if (!matchesQuery(textParts, state.query)) return;
      out.push({ section: section, item: item });
    });
    return out;
  }

  /* ---------- Reusable UI Fragments ---------- */
  function renderBookmarkButton(section, id) {
    const saved = isBookmarked(section, id);
    return (
      '<button type="button" class="bookmark-btn' +
      (saved ? " is-saved" : "") +
      '" data-action="bookmark" data-section="' +
      escapeHtml(section) +
      '" data-id="' +
      escapeHtml(id) +
      '" aria-pressed="' +
      saved +
      '" aria-label="' +
      (saved ? "Remove bookmark" : "Save bookmark") +
      '"><i data-lucide="bookmark"></i></button>'
    );
  }

  function countdownClass(cd) {
    return cd.state === "urgent-red" || cd.state === "urgent-amber" || cd.state === "open-green"
      ? "badge-" + cd.state
      : "badge-closed";
  }

  function renderCountdownBadge(isoStr) {
    const cd = getCountdown(isoStr);
    const cls = "badge " + countdownClass(cd);
    const iconName = cd.state === "urgent-red" ? "flame" : "clock";
    return (
      '<span class="' +
      cls +
      '" data-countdown="' +
      escapeHtml(isoStr || "") +
      '"><i data-lucide="' +
      iconName +
      '"></i><span>' +
      escapeHtml(cd.label) +
      "</span></span>"
    );
  }

  function renderDifficultyAndCodingBadges(item) {
    let html = "";
    if (item.difficulty) {
      const shortDiff = item.difficulty.startsWith("Beginner") ? "Beginner" : item.difficulty;
      html += '<span class="badge">' + escapeHtml(shortDiff) + "</span>";
    }
    if (item.noCodingRequired) {
      html += '<span class="badge badge-nocoding">No Coding Required</span>';
    }
    return html;
  }

  function renderCompareButton(section, id) {
    const selected = state.compareIds.some(function (c) {
      return c.section === section && c.id === id;
    });
    return (
      '<button type="button" class="btn btn-secondary btn-xs compare-toggle-btn' +
      (selected ? " is-selected" : "") +
      '" data-action="toggle-compare" data-section="' +
      escapeHtml(section) +
      '" data-id="' +
      escapeHtml(id) +
      '"><i data-lucide="columns-2"></i>' +
      (selected ? "Selected" : "Compare") +
      "</button>"
    );
  }

  function matchesCityFilter(item) {
    const cf = state.cityFilter || "All";
    if (cf === "All") return true;
    const raw = [item.city, item.location, item.mode, item.format, item.venueMode].filter(Boolean).join(" ").toLowerCase();
    if (cf === "Online") return raw.includes("online") || raw.includes("remote");
    if (cf === "Bengaluru") return raw.includes("bengaluru") || raw.includes("bangalore");
    if (cf === "Mumbai") return raw.includes("mumbai");
    if (cf === "Delhi NCR") return raw.includes("delhi") || raw.includes("ncr");
    if (cf === "Chennai") return raw.includes("chennai");
    if (cf === "Hyderabad") return raw.includes("hyderabad");
    if (cf === "Other") {
      return !(
        raw.includes("online") ||
        raw.includes("remote") ||
        raw.includes("bengaluru") ||
        raw.includes("bangalore") ||
        raw.includes("mumbai") ||
        raw.includes("delhi") ||
        raw.includes("ncr") ||
        raw.includes("chennai") ||
        raw.includes("hyderabad")
      );
    }
    return true;
  }

  function matchesSharedQuickFilters(item, deadlineField) {
    if (state.noCodingOnly && !item.noCodingRequired) return false;
    if (state.closingSoonOnly) {
      const cd = getCountdown(item[deadlineField || "deadline"]);
      if (cd.days < 0 || cd.days > 7) return false;
    }
    return matchesCityFilter(item);
  }

  function renderSharedQuickPills() {
    const cities = ["All", "Online", "Bengaluru", "Mumbai", "Delhi NCR", "Chennai", "Hyderabad", "Other"];
    return (
      '<button type="button" class="chip' + (state.closingSoonOnly ? " is-active" : "") + '" data-action="toggle-closing-soon">Closing Soon</button>' +
      '<button type="button" class="chip' + (state.noCodingOnly ? " is-active" : "") + '" data-action="toggle-nocoding">No Coding Required</button>' +
      '<select class="sort-select" data-action-select="city-filter" aria-label="Filter by City or Mode">' +
      cities.map(function (c) {
        return '<option value="' + escapeHtml(c) + '"' + (state.cityFilter === c ? " selected" : "") + ">City/Mode: " + escapeHtml(c) + "</option>";
      }).join("") +
      "</select>"
    );
  }

  function renderChipGroup(groupName, options, activeVal, ariaLabel) {
    return (
      '<div class="filter-group" role="group" aria-label="' +
      escapeHtml(ariaLabel || groupName) +
      '">' +
      options
        .map(function (opt) {
          const value = typeof opt === "string" ? opt : opt.value;
          const label = typeof opt === "string" ? opt : opt.label;
          const active = activeVal === value;
          return (
            '<button type="button" class="chip' +
            (active ? " is-active" : "") +
            '" data-filter-group="' +
            escapeHtml(groupName) +
            '" data-filter-value="' +
            escapeHtml(value) +
            '" aria-pressed="' +
            active +
            '">' +
            escapeHtml(label) +
            "</button>"
          );
        })
        .join("") +
      "</div>"
    );
  }

  function renderEmptyState(title, text, actionHtml) {
    return (
      '<div class="empty-state fade-in">' +
      '<div class="empty-icon"><i data-lucide="search-x"></i></div>' +
      '<h3 class="empty-title">' +
      escapeHtml(title) +
      "</h3>" +
      '<p class="empty-text">' +
      escapeHtml(text) +
      "</p>" +
      (actionHtml || "") +
      "</div>"
    );
  }

  /* ---------- Interactive India Fest Hubs Mini-Map ---------- */
  function renderIndiaHubMap() {
    const activeCity = state.survival.city;
    const hubsSvg = DATA.mapHubs
      .map(function (hub) {
        const isAct = state.tab === "survival" && activeCity === hub.cityKey;
        const count = DATA.fests.filter(function (f) {
          return f.cityKey === hub.cityKey;
        }).length;
        return (
          '<g class="map-hub-node' +
          (isAct ? " is-active" : "") +
          '" tabindex="0" role="button" data-action="hub-city" data-city="' +
          escapeHtml(hub.cityKey) +
          '" aria-label="' +
          escapeHtml(hub.name + " (" + hub.shortCampus + ", " + count + " fests)") +
          '">' +
          '<circle class="map-hub-pulse" cx="' + hub.x + '" cy="' + hub.y + '" r="8"></circle>' +
          '<circle class="map-hub-dot" cx="' + hub.x + '" cy="' + hub.y + '" r="5.5"></circle>' +
          '<text class="map-hub-label" x="' +
          (hub.x + hub.dx) +
          '" y="' +
          (hub.y + hub.dy) +
          '" text-anchor="' +
          hub.anchor +
          '">' +
          escapeHtml(hub.name) +
          "</text></g>"
        );
      })
      .join("");

    const cityButtons = DATA.mapHubs
      .map(function (hub) {
        const count = DATA.fests.filter(function (f) {
          return f.cityKey === hub.cityKey;
        }).length;
        return (
          '<button type="button" class="hub-city-btn" data-action="hub-city" data-city="' +
          escapeHtml(hub.cityKey) +
          '">' +
          '<span class="hub-city-name"><i data-lucide="map-pin"></i>' +
          escapeHtml(hub.name) +
          "</span>" +
          '<span class="hub-city-meta">' +
          escapeHtml(hub.shortCampus) +
          " &middot; " +
          count +
          (count === 1 ? " fest" : " fests") +
          "</span></button>"
        );
      })
      .join("");

    return (
      '<section class="hub-map-panel fade-in" aria-label="Interactive India Fest Hubs map">' +
      '<div class="india-map-wrap">' +
      '<svg class="india-map-svg" viewBox="0 0 420 460" role="img" aria-label="Map of India showing 8 major fest hub cities">' +
      '<line class="map-grid-line" x1="20" y1="120" x2="400" y2="120"></line>' +
      '<line class="map-grid-line" x1="20" y1="230" x2="400" y2="230"></line>' +
      '<line class="map-grid-line" x1="20" y1="340" x2="400" y2="340"></line>' +
      '<line class="map-grid-line" x1="140" y1="20" x2="140" y2="440"></line>' +
      '<line class="map-grid-line" x1="260" y1="20" x2="260" y2="440"></line>' +
      '<polygon class="india-outline" points="' +
      escapeHtml(DATA.indiaPolygon) +
      '"></polygon>' +
      hubsSvg +
      "</svg>" +
      "</div>" +
      '<div class="hub-map-copy">' +
      '<div class="eyebrow-row" style="margin-bottom:6px"><span class="eyebrow-dot"></span><span class="eyebrow">Interactive Hub Radar</span></div>' +
      "<h2>India Fest Hubs Mini-Map</h2>" +
      "<p>Click any city pin to immediately filter fests in that city and launch its full Fest Survival &amp; Explore Guide—with budget stays, food zones, transit tips, and packing checklist.</p>" +
      '<div class="hub-city-grid">' +
      cityButtons +
      "</div>" +
      "</div>" +
      "</section>"
    );
  }

  /* ---------- Tactical Hologram Command Center (3-Tier Stage) ---------- */
  function renderTacticalHologramStage() {
    const H = window.CP_HUD_STATE;
    const cats = [
      { key: "fests", label: "IIT Fests", count: (DATA.fests || []).length },
      { key: "hackathons", label: "Hackathons", count: (DATA.hackathons || []).length },
      { key: "fellowships", label: "Fellowships & Exams", count: (DATA.fellowships || []).length },
      { key: "corporate", label: "Corporate & Companies", count: (DATA.corporate || []).length }
    ];
    const activeList = DATA[H.activeCategory] || DATA.fests || [];
    const selectedItem =
      (H.selectedItemId && activeList.find(function (x) { return x.id === H.selectedItemId; })) ||
      activeList[0];

    const pitch = H.orbit.mode === "bottom" ? -65 : H.orbit.pitch;
    const transformStr =
      "rotateX(" + pitch + "deg) rotateY(" + H.orbit.yaw + "deg) scale(" + H.orbit.zoom.toFixed(2) + ")";

    let stageContent = "";
    if (H.viewLevel === "tier1") {
      stageContent =
        '<div class="tactical-tier-grid">' +
        activeList.slice(0, 4).map(function (it) {
          const cd = getCountdown(it.deadlineDate);
          return (
            '<button type="button" class="tactical-node" data-hud-select="' + escapeHtml(it.id) + '">' +
            '<div class="tactical-node-title">' + escapeHtml(it.name || it.title) + "</div>" +
            '<div class="tactical-node-meta">' + escapeHtml(it.city || it.mode || it.organizer || "India") + " &middot; " + escapeHtml(cd.label) + "</div>" +
            "</button>"
          );
        }).join("") +
        "</div>";
    } else if (H.viewLevel === "tier2" && selectedItem) {
      const zones = selectedItem.elevationLayers || selectedItem.venueZones || ["Main Arena", "Registration Desk", "Hack Zone"];
      stageContent =
        '<div class="tactical-tier-grid">' +
        zones.map(function (z, i) {
          return (
            '<div class="tactical-node" data-hud-tier="tier3">' +
            '<div class="tactical-node-title">Layer ' + (i + 1) + "</div>" +
            '<div class="tactical-node-meta">' + escapeHtml(z) + "</div>" +
            "</div>"
          );
        }).join("") +
        "</div>";
    } else if (selectedItem) {
      const cd = getCountdown(selectedItem.deadlineDate);
      const savedCount = countValidBookmarks();
      stageContent =
        '<div class="tactical-deck">' +
        '<div class="tactical-deck-card"><div class="fact-label">Deadline Burn-Rate</div><div class="tactical-node-title">' + escapeHtml(cd.label) + '</div><div class="tactical-node-meta">' + escapeHtml(selectedItem.eligibilityTag || "All Semesters") + "</div></div>" +
        '<div class="tactical-deck-card"><div class="fact-label">My Fest Pass Clash Check</div><div class="tactical-node-title">' + (savedCount > 0 ? savedCount + " Saved Passes Active" : "No Clashes") + '</div><div class="tactical-node-meta">Track: ' + escapeHtml(selectedItem.certTrack || "Competition") + "</div></div>" +
        '<div class="tactical-deck-card"><div class="fact-label">Offline Field Survival</div><div class="tactical-node-title">' + escapeHtml(selectedItem.city || "Remote / Online") + '</div><div class="tactical-node-meta">Default Origin: ' + escapeHtml(DATA.defaultOriginCity || "bengaluru") + "</div></div>" +
        "</div>";
    }

    return (
      '<section id="tactical-hologram-stage" class="tactical-stage fade-in" aria-label="Tactical Hologram Command Center">' +
      '<div class="tactical-head">' +
      '<h2 class="tactical-title"><i data-lucide="cpu"></i>Tactical Hologram Command Center &middot; ' + escapeHtml(H.viewLevel.toUpperCase()) + "</h2>" +
      '<div class="tactical-controls">' +
      cats.map(function (c) {
        return '<button type="button" class="chip' + (H.activeCategory === c.key ? " is-active" : "") + '" data-hud-cat="' + escapeHtml(c.key) + '">' + escapeHtml(c.label) + " (" + c.count + ")</button>";
      }).join("") +
      "</div>" +
      "</div>" +
      '<div id="tactical-viewport" class="tactical-viewport">' +
      '<div id="tactical-3d-plane" class="tactical-3d-plane" style="transform:' + escapeHtml(transformStr) + '">' +
      stageContent +
      "</div>" +
      "</div>" +
      '<div class="tactical-head">' +
      '<div class="tactical-controls">' +
      '<button type="button" class="btn btn-secondary btn-xs" data-hud-action="zoom-in">+</button>' +
      '<button type="button" class="btn btn-secondary btn-xs" data-hud-action="zoom-out">-</button>' +
      '<button type="button" class="btn btn-secondary btn-xs" data-hud-action="bottom-view">' + (H.orbit.mode === "bottom" ? "Default View" : "Bottom View (-65°)") + "</button>" +
      '<button type="button" class="btn btn-secondary btn-xs" data-hud-action="reset">Reset View</button>' +
      (H.viewLevel !== "tier1" ? '<button type="button" class="btn btn-secondary btn-xs" data-hud-action="back">Zoom Out / Back</button>' : "") +
      "</div>" +
      '<div class="tactical-controls">' +
      '<button type="button" class="btn btn-secondary btn-xs" data-nav="travel">Route Finder</button>' +
      '<button type="button" class="btn btn-secondary btn-xs" data-nav="survival">Survival</button>' +
      '<button type="button" class="btn btn-primary btn-xs" data-nav="saved">My Fest Pass</button>' +
      "</div>" +
      "</div>" +
      "</section>"
    );
  }

  /* ---------- Cards ---------- */
  function renderFestCard(fest) {
    const eligBadge =
      fest.eligibility === "1st-year"
        ? '<span class="badge badge-firstyear"><i data-lucide="graduation-cap"></i>1st Yr / Sem 1–2</span>'
        : '<span class="badge"><i data-lucide="users"></i>All Semesters</span>';

    const feeBadge = fest.isPaid
      ? '<span class="badge badge-paid">' + escapeHtml(fest.feeLabel) + "</span>"
      : '<span class="badge badge-free">' + escapeHtml(fest.feeLabel) + "</span>";

    return (
      '<article class="card card--fests card-clickable fade-in" data-action="open" data-section="fests" data-id="' +
      escapeHtml(fest.id) +
      '">' +
      '<div class="card-top">' +
      '<div class="badge-row">' +
      '<span class="badge badge-fest">' + escapeHtml(fest.type) + "</span>" +
      eligBadge +
      feeBadge +
      renderCountdownBadge(fest.deadline) +
      "</div>" +
      renderBookmarkButton("fests", fest.id) +
      "</div>" +
      '<div class="card-kicker">' +
      escapeHtml(fest.institute) +
      " &middot; " +
      escapeHtml(fest.city) +
      "</div>" +
      '<h3 class="card-title">' + escapeHtml(fest.name) + "</h3>" +
      '<p class="card-desc">' + escapeHtml(fest.summary) + "</p>" +
      '<div class="card-facts">' +
      '<div class="fact"><span class="fact-label">Deadline</span><span class="fact-value">' +
      escapeHtml(fest.deadline) +
      "</span></div>" +
      '<div class="fact"><span class="fact-label">Typical Scale</span><span class="fact-value">' +
      escapeHtml(fest.scale) +
      "</span></div>" +
      "</div>" +
      '<div class="fest-actions-grid">' +
      '<a class="btn btn-primary btn-xs" href="' +
      safeUrl(fest.registerUrl) +
      '" target="_blank" rel="noopener noreferrer" data-stop-card="true"><i data-lucide="external-link"></i>Register</a>' +
      '<a class="btn btn-secondary btn-xs" href="' +
      escapeHtml(fest.stayUrl) +
      '" target="_blank" rel="noopener noreferrer" data-stop-card="true"><i data-lucide="bed-double"></i>Book Stay</a>' +
      '<div class="fest-actions-subrow">' +
      renderCompareButton("fests", fest.id) +
      '<button type="button" class="btn btn-secondary btn-xs" data-action="open-guide" data-city="' +
      escapeHtml(fest.cityKey) +
      '"><i data-lucide="backpack"></i>Guide</button>' +
      '<button type="button" class="btn btn-secondary btn-xs" data-action="fest-ics" data-id="' +
      escapeHtml(fest.id) +
      '"><i data-lucide="calendar-plus"></i>.ics</button>' +
      '<button type="button" class="btn btn-whatsapp btn-xs" data-action="whatsapp" data-id="' +
      escapeHtml(fest.id) +
      '"><i data-lucide="message-circle"></i>WhatsApp</button>' +
      "</div>" +
      "</div>" +
      "</article>"
    );
  }

  function renderCertCard(cert) {
    const pricingClass = cert.isPaid ? "badge-paid" : "badge-free";
    return (
      '<article class="card card--certifications card-clickable fade-in" data-action="open" data-section="certifications" data-id="' +
      escapeHtml(cert.id) +
      '">' +
      '<div class="card-top">' +
      '<div class="badge-row">' +
      '<span class="badge badge-cert">' + escapeHtml(cert.stack) + "</span>" +
      '<span class="badge ' + pricingClass + '">' + escapeHtml(cert.feeLabel) + "</span>" +
      "</div>" +
      renderBookmarkButton("certifications", cert.id) +
      "</div>" +
      '<div class="card-kicker">' + escapeHtml(cert.provider) + "</div>" +
      '<h3 class="card-title">' + escapeHtml(cert.title) + "</h3>" +
      '<p class="card-desc">' + escapeHtml(cert.summary) + "</p>" +
      '<div class="card-facts">' +
      '<div class="fact"><span class="fact-label">Level</span><span class="fact-value">' + escapeHtml(cert.level) + "</span></div>" +
      '<div class="fact"><span class="fact-label">Format</span><span class="fact-value">' + escapeHtml(cert.format) + "</span></div>" +
      "</div>" +
      '<div class="card-footer">' +
      '<a class="btn btn-primary btn-sm" href="' +
      escapeHtml(cert.enrollUrl) +
      '" target="_blank" rel="noopener noreferrer" data-stop-card="true"><i data-lucide="external-link"></i>Enroll / Register</a>' +
      '<button type="button" class="btn btn-link" data-action="open" data-section="certifications" data-id="' +
      escapeHtml(cert.id) +
      '">Syllabus <i data-lucide="arrow-right"></i></button>' +
      "</div>" +
      "</article>"
    );
  }

  function renderHackCard(hack) {
    return (
      '<article class="card card--hackathons card-clickable fade-in" data-action="open" data-section="hackathons" data-id="' +
      escapeHtml(hack.id) +
      '">' +
      '<div class="card-top">' +
      '<div class="badge-row">' +
      '<span class="badge">' + escapeHtml(hack.mode) + "</span>" +
      renderCountdownBadge(hack.registrationDeadline) +
      "</div>" +
      renderBookmarkButton("hackathons", hack.id) +
      "</div>" +
      '<div class="card-kicker">' + escapeHtml(hack.organizer) + "</div>" +
      '<h3 class="card-title">' + escapeHtml(hack.title) + "</h3>" +
      '<p class="card-desc">' + escapeHtml(hack.summary) + "</p>" +
      '<div class="card-tags">' +
      (hack.tracks || [])
        .map(function (tr) {
          return '<span class="tag">' + escapeHtml(tr) + "</span>";
        })
        .join("") +
      "</div>" +
      '<div class="card-facts">' +
      '<div class="fact"><span class="fact-label">Prize Pool</span><span class="fact-value fact-value--accent">' +
      escapeHtml(hack.prizePool) +
      "</span></div>" +
      '<div class="fact"><span class="fact-label">Team Size</span><span class="fact-value">' +
      escapeHtml(hack.teamSize) +
      "</span></div>" +
      "</div>" +
      '<div class="card-footer">' +
      '<button type="button" class="btn btn-secondary btn-sm" data-action="hack-ics" data-id="' +
      escapeHtml(hack.id) +
      '" data-ics-kind="deadline"><i data-lucide="calendar-plus"></i>Add .ics</button>' +
      '<button type="button" class="btn btn-link" data-action="open" data-section="hackathons" data-id="' +
      escapeHtml(hack.id) +
      '">Details <i data-lucide="arrow-right"></i></button>' +
      "</div>" +
      "</article>"
    );
  }

  function renderNewsCard(article) {
    return (
      '<article class="card card--news card-clickable fade-in" data-action="open" data-section="news" data-id="' +
      escapeHtml(article.id) +
      '">' +
      '<div class="card-top">' +
      '<div class="badge-row">' +
      '<span class="badge badge-news">' + escapeHtml(article.topic) + "</span>" +
      '<span class="badge">' + escapeHtml(article.readTime) + "</span>" +
      "</div>" +
      renderBookmarkButton("news", article.id) +
      "</div>" +
      '<div class="card-kicker">' +
      escapeHtml(article.source) +
      " &middot; " +
      escapeHtml(formatDateShort(article.date)) +
      "</div>" +
      '<h3 class="card-title">' + escapeHtml(article.title) + "</h3>" +
      '<p class="card-desc">' + escapeHtml(article.summary) + "</p>" +
      '<div class="card-footer">' +
      '<button type="button" class="btn btn-link" data-action="open" data-section="news" data-id="' +
      escapeHtml(article.id) +
      '">Read Brief <i data-lucide="arrow-right"></i></button>' +
      "</div>" +
      "</article>"
    );
  }

  /* ---------- View 1: Explore (Bento Grid + India Mini-Map) ---------- */
  function getItemStatus(id) {
    return state.statusMap[id] || "Not Started";
  }

  function cycleItemStatus(id, section) {
    const steps =
      section === "fellowships"
        ? ["Not Started", "Applied", "Completed"]
        : ["Not Started", "Registered", "Submitted"];
    const cur = getItemStatus(id);
    const next = steps[(steps.indexOf(cur) + 1) % steps.length];
    state.statusMap[id] = next;
    saveJSONDebounced(STORAGE_STATUS, state.statusMap, 150);
    document.querySelectorAll('.status-tracker-btn[data-id="' + id + '"]').forEach(function (btn) {
      btn.setAttribute("data-status", next);
      const span = btn.querySelector("span");
      if (span) span.textContent = next;
    });
    showToast("Status updated: " + next);
  }

  function renderStatusButton(id, section) {
    const status = getItemStatus(id);
    return (
      '<button type="button" class="status-tracker-btn" data-action="cycle-status" data-id="' +
      escapeHtml(id) +
      '" data-section="' +
      escapeHtml(section) +
      '" data-status="' +
      escapeHtml(status) +
      '"><i data-lucide="check-circle-2"></i><span>' +
      escapeHtml(status) +
      "</span></button>"
    );
  }

  function renderCorporateCard(item) {
    const eligBadge = item.eligibility === "1st-year"
      ? '<span class="badge badge-firstyear">1st-Yr Friendly</span>'
      : '<span class="badge">All Years</span>';
    return (
      '<article class="card card--hackathons card-clickable fade-in" data-action="open" data-section="corporate" data-id="' + escapeHtml(item.id) + '">' +
      '<div class="card-top"><div class="badge-row">' +
      '<span class="badge badge-hack">' + escapeHtml(item.format) + "</span>" +
      eligBadge +
      '<span class="badge badge-free">' + escapeHtml(item.feeLabel) + "</span>" +
      renderCountdownBadge(item.deadline) +
      "</div>" + renderBookmarkButton("corporate", item.id) + "</div>" +
      '<div class="card-kicker">' + escapeHtml(item.organizer) + "</div>" +
      '<h3 class="card-title">' + escapeHtml(item.title) + "</h3>" +
      '<p class="card-desc">' + escapeHtml(item.summary) + "</p>" +
      '<div class="card-tags">' + (item.perks || []).map(function (p) { return '<span class="tag">' + escapeHtml(p) + "</span>"; }).join("") + "</div>" +
      '<div class="card-facts">' +
      '<div class="fact"><span class="fact-label">Prize / PPO</span><span class="fact-value fact-value--accent">' + escapeHtml(item.prizeOrChance) + "</span></div>" +
      '<div class="fact"><span class="fact-label">Deadline</span><span class="fact-value">' + escapeHtml(item.deadline) + "</span></div>" +
      "</div>" +
      '<div class="card-footer">' +
      renderStatusButton(item.id, "corporate") +
      '<div style="display:flex;gap:6px;flex-wrap:wrap">' +
      renderCompareButton("corporate", item.id) +
      '<button type="button" class="btn btn-secondary btn-xs" data-action="event-ics" data-section="corporate" data-id="' + escapeHtml(item.id) + '"><i data-lucide="calendar-plus"></i>.ics</button>' +
      '<a class="btn btn-primary btn-xs" href="' + safeUrl(item.registerUrl) + '" target="_blank" rel="noopener noreferrer" data-stop-card="true"><i data-lucide="external-link"></i>Register</a>' +
      "</div></div>" +
      '<div class="platform-sub">via ' + escapeHtml(item.platform || "Official Portal") + "</div>" +
      "</article>"
    );
  }

  function renderPrivateCard(item) {
    const eligBadge = item.eligibility === "1st-year"
      ? '<span class="badge badge-firstyear">1st-Yr Friendly</span>'
      : '<span class="badge">All Years</span>';
    const feeBadge = item.isPaid
      ? '<span class="badge badge-paid">' + escapeHtml(item.feeLabel) + "</span>"
      : '<span class="badge badge-free">' + escapeHtml(item.feeLabel) + "</span>";
    return (
      '<article class="card card--fests card-clickable fade-in" data-action="open" data-section="privateFests" data-id="' + escapeHtml(item.id) + '">' +
      '<div class="card-top"><div class="badge-row">' +
      '<span class="badge badge-fest">' + escapeHtml(item.type) + "</span>" +
      eligBadge + feeBadge + renderCountdownBadge(item.deadline) +
      "</div>" + renderBookmarkButton("privateFests", item.id) + "</div>" +
      '<div class="card-kicker">' + escapeHtml(item.college) + " &middot; " + escapeHtml(item.city) + "</div>" +
      '<h3 class="card-title">' + escapeHtml(item.title) + "</h3>" +
      '<p class="card-desc">' + escapeHtml(item.summary) + "</p>" +
      '<div class="card-tags">' + (item.flagshipEvents || []).slice(0, 3).map(function (e) { return '<span class="tag">' + escapeHtml(e) + "</span>"; }).join("") + "</div>" +
      '<div class="card-facts">' +
      '<div class="fact"><span class="fact-label">Dates</span><span class="fact-value">' + escapeHtml(item.dates) + "</span></div>" +
      '<div class="fact"><span class="fact-label">Footfall</span><span class="fact-value">' + escapeHtml(item.footfall) + "</span></div>" +
      "</div>" +
      '<div class="card-footer">' +
      renderCompareButton("privateFests", item.id) +
      '<button type="button" class="btn btn-secondary btn-xs" data-action="event-ics" data-section="privateFests" data-id="' + escapeHtml(item.id) + '"><i data-lucide="calendar-plus"></i>.ics</button>' +
      '<a class="btn btn-primary btn-xs" href="' + safeUrl(item.registerUrl) + '" target="_blank" rel="noopener noreferrer" data-stop-card="true"><i data-lucide="external-link"></i>Register</a>' +
      "</div>" +
      '<div class="platform-sub">via ' + escapeHtml(item.platform || "Official Portal") + "</div>" +
      "</article>"
    );
  }

  function renderGovernmentCard(item) {
    const eligBadge = item.eligibility === "1st-year"
      ? '<span class="badge badge-firstyear">1st-Yr Friendly</span>'
      : '<span class="badge">UG / PG</span>';
    return (
      '<article class="card card--hackathons card-clickable fade-in" data-action="open" data-section="government" data-id="' + escapeHtml(item.id) + '">' +
      '<div class="card-top"><div class="badge-row">' +
      '<span class="badge badge-free">' + escapeHtml(item.feeLabel) + "</span>" +
      eligBadge + renderCountdownBadge(item.deadline) +
      "</div>" + renderBookmarkButton("government", item.id) + "</div>" +
      '<div class="card-kicker">' + escapeHtml(item.ministry) + "</div>" +
      '<h3 class="card-title">' + escapeHtml(item.title) + "</h3>" +
      '<p class="card-desc">' + escapeHtml(item.summary) + "</p>" +
      '<div class="card-tags">' + (item.perks || []).map(function (p) { return '<span class="tag">' + escapeHtml(p) + "</span>"; }).join("") + "</div>" +
      '<div class="card-facts">' +
      '<div class="fact"><span class="fact-label">Prize / Grant</span><span class="fact-value fact-value--accent">' + escapeHtml(item.prizeGrant) + "</span></div>" +
      '<div class="fact"><span class="fact-label">Team Size</span><span class="fact-value">' + escapeHtml(item.teamSize) + "</span></div>" +
      "</div>" +
      '<div class="card-footer">' +
      renderStatusButton(item.id, "government") +
      '<div style="display:flex;gap:6px;flex-wrap:wrap">' +
      renderCompareButton("government", item.id) +
      '<button type="button" class="btn btn-secondary btn-xs" data-action="event-ics" data-section="government" data-id="' + escapeHtml(item.id) + '"><i data-lucide="calendar-plus"></i>.ics</button>' +
      '<a class="btn btn-primary btn-xs" href="' + safeUrl(item.portalUrl) + '" target="_blank" rel="noopener noreferrer" data-stop-card="true"><i data-lucide="external-link"></i>Register</a>' +
      "</div></div>" +
      '<div class="platform-sub">via ' + escapeHtml(item.platform || "Official Portal") + "</div>" +
      "</article>"
    );
  }

  function renderFellowshipCard(item) {
    const compBadge = item.compensationStatus === "Paid"
      ? '<span class="badge badge-free">Paid</span>'
      : '<span class="badge">Unpaid</span>';
    const feeBadge = item.isPaid
      ? '<span class="badge badge-paid">' + escapeHtml(item.feeLabel) + "</span>"
      : '<span class="badge badge-free">' + escapeHtml(item.feeLabel) + "</span>";
    const syllabusTags = (item.syllabus || ["Not specified by organizer"])
      .map(function (s) { return '<span class="tag">' + escapeHtml(s) + "</span>"; })
      .join("");
    return (
      '<article class="card card--certifications card-clickable fade-in" data-action="open" data-section="fellowships" data-id="' + escapeHtml(item.id) + '">' +
      '<div class="card-top"><div class="badge-row">' +
      '<span class="badge badge-cert">' + escapeHtml(item.type) + "</span>" +
      compBadge + feeBadge +
      (item.eligibility === "1st-year" ? '<span class="badge badge-firstyear">1st-Yr Friendly</span>' : "") +
      "</div>" + renderBookmarkButton("fellowships", item.id) + "</div>" +
      '<div class="card-kicker">' + escapeHtml(item.organizer) + " &middot; " + escapeHtml(item.venueMode) + "</div>" +
      '<h3 class="card-title">' + escapeHtml(item.title) + "</h3>" +
      '<p class="card-desc">' + escapeHtml(item.summary) + "</p>" +
      '<div class="syllabus-box"><div class="syllabus-label">Syllabus / Topics</div><div class="card-tags" style="margin-top:0">' + syllabusTags + "</div></div>" +
      '<div class="card-facts">' +
      '<div class="fact"><span class="fact-label">Compensation</span><span class="fact-value fact-value--accent">' + escapeHtml(item.compensationLabel) + "</span></div>" +
      '<div class="fact"><span class="fact-label">Exam / Window</span><span class="fact-value">' + escapeHtml(item.examDate) + "</span></div>" +
      "</div>" +
      '<div class="card-footer">' +
      renderStatusButton(item.id, "fellowships") +
      '<div style="display:flex;gap:6px;flex-wrap:wrap">' +
      renderCompareButton("fellowships", item.id) +
      '<button type="button" class="btn btn-secondary btn-xs" data-action="event-ics" data-section="fellowships" data-id="' + escapeHtml(item.id) + '"><i data-lucide="calendar-plus"></i>.ics</button>' +
      '<a class="btn btn-primary btn-xs" href="' + safeUrl(item.portalUrl) + '" target="_blank" rel="noopener noreferrer" data-stop-card="true"><i data-lucide="external-link"></i>Apply</a>' +
      "</div></div>" +
      '<div class="platform-sub">via ' + escapeHtml(item.platform || "Official Portal") + "</div>" +
      "</article>"
    );
  }

  function renderCorporateView() {
    const f = state.corporate;
    const items = (DATA.corporate || []).filter(function (item) {
      if (f.firstYear && item.eligibility !== "1st-year") return false;
      if (f.freeOnly && item.isPaid) return false;
      if (f.format !== "All" && item.format !== f.format) return false;
      if (f.perk !== "All" && !(item.perks || []).includes(f.perk)) return false;
      if (!matchesSharedQuickFilters(item, "deadline")) return false;
      return matchesQuery([item.title, item.organizer, item.prizeOrChance, item.format, (item.perks || []).join(" "), item.summary], state.query);
    });

    dom.viewHero.innerHTML =
      '<div class="section-hero"><div><div class="eyebrow-row"><span class="eyebrow">Directory &middot; Corporate</span></div>' +
      '<h1 class="hero-title">Corporate &amp; Companies</h1>' +
      '<p class="hero-subtitle">Hackathons, coding challenges, and PPO pipelines hosted directly by Infosys, Wipro, TCS, Google, Microsoft, Flipkart, and Amazon.</p></div>' +
      '<div class="section-hero-meta"><span class="meta-pill"><i data-lucide="building-2"></i>' + (DATA.corporate || []).length + " Challenges</span></div></div>";

    dom.toolbar.hidden = false;
    dom.toolbar.innerHTML =
      '<div class="toolbar-row"><div class="filter-groups">' +
      '<button type="button" class="chip' + (f.firstYear ? " is-active" : "") + '" data-toggle-filter="corporate:firstYear">1st-Year Friendly</button>' +
      '<button type="button" class="chip' + (f.freeOnly ? " is-active" : "") + '" data-toggle-filter="corporate:freeOnly">Free Entry</button>' +
      renderSharedQuickPills() +
      '<span class="filter-divider"></span>' +
      renderChipGroup("corpFormat", ["All", "Online", "Hybrid"], f.format, "Format") +
      '<span class="filter-divider"></span>' +
      renderChipGroup("corpPerk", ["All", "PPO Chance", "Cash Prize", "Solo", "Team"], f.perk, "Perks") +
      '</div><div class="toolbar-right"><span class="result-counter">' + items.length + " shown</span></div></div>";

    dom.contentRoot.innerHTML = items.length
      ? '<div class="cards-grid">' + items.map(renderCorporateCard).join("") + "</div>"
      : renderEmptyState("No corporate challenges match", "Try clearing a filter pill or search query.", '<button type="button" class="btn btn-primary btn-sm" data-action="reset-filters">Reset Filters</button>');
  }

  function renderPrivateView() {
    const f = state.private;
    const items = (DATA.privateFests || []).filter(function (item) {
      if (f.firstYear && item.eligibility !== "1st-year") return false;
      if (f.freeOnly && item.isPaid) return false;
      if (f.type !== "All" && item.type !== f.type) return false;
      if (!matchesSharedQuickFilters(item, "deadline")) return false;
      return matchesQuery([item.title, item.college, item.city, item.type, (item.flagshipEvents || []).join(" "), item.summary], state.query);
    });

    dom.viewHero.innerHTML =
      '<div class="section-hero"><div><div class="eyebrow-row"><span class="eyebrow">Directory &middot; Private Campuses</span></div>' +
      '<h1 class="hero-title">Private Institutions</h1>' +
      '<p class="hero-subtitle">Flagship tech, cultural, and sports fests at BITS Pilani, VIT, MIT Manipal, SRM, RVCE, PES, Symbiosis, and Christ University.</p></div>' +
      '<div class="section-hero-meta"><span class="meta-pill"><i data-lucide="school"></i>' + (DATA.privateFests || []).length + " Fests</span></div></div>";

    dom.toolbar.hidden = false;
    dom.toolbar.innerHTML =
      '<div class="toolbar-row"><div class="filter-groups">' +
      '<button type="button" class="chip' + (f.firstYear ? " is-active" : "") + '" data-toggle-filter="private:firstYear">1st-Year Friendly</button>' +
      '<button type="button" class="chip' + (f.freeOnly ? " is-active" : "") + '" data-toggle-filter="private:freeOnly">Free Entry</button>' +
      renderSharedQuickPills() +
      '<span class="filter-divider"></span>' +
      renderChipGroup("privType", ["All", "Tech", "Cultural", "Sports"], f.type, "Fest Type") +
      '</div><div class="toolbar-right"><span class="result-counter">' + items.length + " shown</span></div></div>";

    dom.contentRoot.innerHTML = items.length
      ? '<div class="cards-grid">' + items.map(renderPrivateCard).join("") + "</div>"
      : renderEmptyState("No private institution fests match", "Try clearing a filter pill or search query.", '<button type="button" class="btn btn-primary btn-sm" data-action="reset-filters">Reset Filters</button>');
  }

  function renderGovernmentView() {
    const f = state.government;
    const items = (DATA.government || []).filter(function (item) {
      if (f.firstYear && item.eligibility !== "1st-year") return false;
      if (f.freeOnly && item.isPaid) return false;
      if (f.perk !== "All" && !(item.perks || []).includes(f.perk)) return false;
      if (!matchesSharedQuickFilters(item, "deadline")) return false;
      return matchesQuery([item.title, item.ministry, item.theme, item.prizeGrant, (item.perks || []).join(" "), item.summary], state.query);
    });

    dom.viewHero.innerHTML =
      '<div class="section-hero"><div><div class="eyebrow-row"><span class="eyebrow">Directory &middot; National</span></div>' +
      '<h1 class="hero-title">Government &amp; National</h1>' +
      '<p class="hero-subtitle">Ministry-backed hackathons, space &amp; defense challenges, and national innovation grants from SIH, MyGov, ISRO, DRDO, NITI Aayog, and AICTE.</p></div>' +
      '<div class="section-hero-meta"><span class="meta-pill"><i data-lucide="landmark"></i>' + (DATA.government || []).length + " Programs</span></div></div>";

    dom.toolbar.hidden = false;
    dom.toolbar.innerHTML =
      '<div class="toolbar-row"><div class="filter-groups">' +
      '<button type="button" class="chip' + (f.firstYear ? " is-active" : "") + '" data-toggle-filter="government:firstYear">1st-Year Friendly</button>' +
      '<button type="button" class="chip' + (f.freeOnly ? " is-active" : "") + '" data-toggle-filter="government:freeOnly">Free Entry</button>' +
      renderSharedQuickPills() +
      '<span class="filter-divider"></span>' +
      renderChipGroup("govPerk", ["All", "Travel Grant", "Cash Prize", "Certificate", "Team"], f.perk, "Perks") +
      '</div><div class="toolbar-right"><span class="result-counter">' + items.length + " shown</span></div></div>";

    dom.contentRoot.innerHTML = items.length
      ? '<div class="cards-grid">' + items.map(renderGovernmentCard).join("") + "</div>"
      : renderEmptyState("No national programs match", "Try clearing a filter pill or search query.", '<button type="button" class="btn btn-primary btn-sm" data-action="reset-filters">Reset Filters</button>');
  }

  function renderFellowshipsView() {
    const f = state.fellowships;
    const items = (DATA.fellowships || []).filter(function (item) {
      if (f.firstYear && item.eligibility !== "1st-year") return false;
      if (f.freeOnly && item.isPaid) return false;
      if (f.type !== "All" && item.type !== f.type) return false;
      if (f.comp !== "All" && item.compensationStatus !== f.comp) return false;
      if (!matchesSharedQuickFilters(item, "deadline")) return false;
      return matchesQuery([item.title, item.organizer, item.type, item.venueMode, (item.syllabus || []).join(" "), item.selectionStages, item.summary], state.query);
    });

    dom.viewHero.innerHTML =
      '<div class="section-hero"><div><div class="eyebrow-row"><span class="eyebrow">Directory &middot; Fellowships &amp; Exams</span></div>' +
      '<h1 class="hero-title">Fellowships &amp; Exams</h1>' +
      '<p class="hero-subtitle">National hiring exams, paid fellowships, and scholarships with official syllabi, selection stages, venue/mode, and stipend/CTC ranges.</p></div>' +
      '<div class="section-hero-meta"><span class="meta-pill"><i data-lucide="graduation-cap"></i>' + (DATA.fellowships || []).length + " Tracks</span></div></div>";

    dom.toolbar.hidden = false;
    dom.toolbar.innerHTML =
      '<div class="toolbar-row"><div class="filter-groups">' +
      '<button type="button" class="chip' + (f.firstYear ? " is-active" : "") + '" data-toggle-filter="fellowships:firstYear">1st-Year Friendly</button>' +
      '<button type="button" class="chip' + (f.freeOnly ? " is-active" : "") + '" data-toggle-filter="fellowships:freeOnly">Free Entry</button>' +
      renderSharedQuickPills() +
      '<span class="filter-divider"></span>' +
      renderChipGroup("felComp", ["All", "Paid", "Unpaid"], f.comp, "Compensation") +
      '<span class="filter-divider"></span>' +
      renderChipGroup("felType", ["All", "Hiring Exam", "Fellowship", "Scholarship"], f.type, "Type") +
      '</div><div class="toolbar-right"><span class="result-counter">' + items.length + " shown</span></div></div>";

    dom.contentRoot.innerHTML = items.length
      ? '<div class="cards-grid">' + items.map(renderFellowshipCard).join("") + "</div>"
      : renderEmptyState("No fellowships or exams match", "Try clearing a filter pill or search query.", '<button type="button" class="btn btn-primary btn-sm" data-action="reset-filters">Reset Filters</button>');
  }

  function renderExploreView() {
    const fests = getFilteredFests();
    const certs = getFilteredCerts();
    const allCertsMatched = DATA.certifications.filter(function (c) {
      return matchesQuery(
        [c.title, c.stack, c.provider, c.level, c.feeLabel, c.summary, (c.syllabus || []).join(" ")],
        state.query
      );
    });
    const hacks = getFilteredHackathons();
    const news = getFilteredNews();
    const isSearching = state.query.trim().length > 0;
    const totalMatches = fests.length + allCertsMatched.length + hacks.length + news.length;

    const featuredFest =
      DATA.fests.find(function (f) {
        return f.featured;
      }) || DATA.fests[0];
    const savedCount = countValidBookmarks();
    const firstYearCount = DATA.fests.filter(function (f) {
      return f.eligibility === "1st-year";
    }).length;
    const freeCertCount = DATA.certifications.filter(function (c) {
      return !c.isPaid;
    }).length;

    dom.viewHero.innerHTML =
      '<div class="eyebrow-row">' +
      '<span class="eyebrow-dot" aria-hidden="true"></span>' +
      '<span class="eyebrow">Student Radar &middot; ' + escapeHtml(DATA.lastUpdated) + "</span>" +
      '<span class="eyebrow-muted">Dark-Mode Static Edition</span>' +
      "</div>" +
      '<h1 class="hero-title">Fests, skills, survival guides &amp; <em>cheapest routes</em> in one place.</h1>' +
      '<p class="hero-subtitle">Curated for Indian college builders—with 1st-year eligibility tags, free vs. paid cert tracks, live GPS travel math, and your offline localStorage Fest Pass.</p>' +
      (isSearching
        ? ""
        : '<div class="bento-grid">' +
          '<div class="bento-featured">' +
          '<div class="bento-featured-inner">' +
          "<div>" +
          '<div class="badge-row">' +
          '<span class="badge badge-fest"><i data-lucide="flame"></i>Featured Flagship</span>' +
          renderCountdownBadge(featuredFest.deadline) +
          '<span class="badge badge-free">' + escapeHtml(featuredFest.feeLabel) + "</span>" +
          "</div>" +
          '<h2 class="bento-feat-title">' + escapeHtml(featuredFest.name) + " · " + escapeHtml(featuredFest.institute) + "</h2>" +
          '<p class="bento-feat-desc">' + escapeHtml(featuredFest.summary) + "</p>" +
          '<div class="bento-feat-meta">' +
          '<span><i data-lucide="map-pin"></i>' + escapeHtml(featuredFest.city) + "</span>" +
          '<span><i data-lucide="users"></i>' + escapeHtml(featuredFest.scale) + "</span>" +
          '<span><i data-lucide="calendar"></i>Closes ' + escapeHtml(featuredFest.deadline) + "</span>" +
          "</div>" +
          "</div>" +
          '<div class="bento-feat-actions">' +
          '<a class="btn btn-primary btn-sm" href="' + escapeHtml(featuredFest.registerUrl) + '" target="_blank" rel="noopener noreferrer"><i data-lucide="external-link"></i>Register for Fest</a>' +
          '<button type="button" class="btn btn-secondary btn-sm" data-action="open-guide" data-city="' + escapeHtml(featuredFest.cityKey) + '"><i data-lucide="backpack"></i>Mumbai Survival Guide</button>' +
          '<button type="button" class="btn btn-whatsapp btn-sm" data-action="whatsapp" data-id="' + escapeHtml(featuredFest.id) + '"><i data-lucide="message-circle"></i>WhatsApp</button>' +
          "</div>" +
          "</div>" +
          "</div>" +
          '<button type="button" class="bento-tile bento-tile--accent" data-nav="saved">' +
          '<div class="bento-tile-top"><span class="bento-icon"><i data-lucide="ticket"></i></span><i data-lucide="arrow-up-right" style="color:var(--text-faint)"></i></div>' +
          '<div><div class="bento-num">' + savedCount + '</div><div class="bento-title">My Fest Pass</div><div class="bento-sub">Saved events &amp; budget</div></div>' +
          "</button>" +
          '<button type="button" class="bento-tile bento-tile--sky" data-action="quick-gps">' +
          '<div class="bento-tile-top"><span class="bento-icon"><i data-lucide="locate-fixed"></i></span><i data-lucide="arrow-up-right" style="color:var(--text-faint)"></i></div>' +
          '<div><div class="bento-num">GPS</div><div class="bento-title">Quick GPS Route</div><div class="bento-sub">Train vs. Flight comparator</div></div>' +
          "</button>" +
          '<button type="button" class="bento-tile bento-tile--violet" data-action="first-year-picks">' +
          '<div class="bento-tile-top"><span class="bento-icon"><i data-lucide="graduation-cap"></i></span><i data-lucide="arrow-up-right" style="color:var(--text-faint)"></i></div>' +
          '<div><div class="bento-num">' + firstYearCount + '</div><div class="bento-title">1st-Year Picks</div><div class="bento-sub">Sem 1–2 eligible fests</div></div>' +
          "</button>" +
          '<button type="button" class="bento-tile" data-action="free-certs-jump">' +
          '<div class="bento-tile-top"><span class="bento-icon"><i data-lucide="award"></i></span><i data-lucide="arrow-up-right" style="color:var(--text-faint)"></i></div>' +
          '<div><div class="bento-num">' + freeCertCount + '</div><div class="bento-title">Free Certifications</div><div class="bento-sub">₹0 verified tracks</div></div>' +
          "</button>" +
          "</div>");

    dom.toolbar.hidden = !isSearching;
    if (isSearching) {
      dom.toolbar.innerHTML =
        '<div class="toolbar-row"><span class="result-counter">Showing ' +
        totalMatches +
        ' matching entries for "' +
        escapeHtml(state.query.trim()) +
        '"</span><button type="button" class="ghost-btn" data-action="reset-search">Clear search</button></div>';
    } else {
      dom.toolbar.innerHTML = "";
    }

    if (isSearching && totalMatches === 0) {
      dom.contentRoot.innerHTML = renderEmptyState(
        "No matching campus entries",
        'Nothing matched "' + state.query.trim() + '". Try searching for Rust, 1st year, Goa, Mood Indigo, or Scholarships.',
        '<button type="button" class="btn btn-primary btn-sm" data-action="reset-search">Clear search</button>'
      );
      return;
    }

    const parts = [];
    if (!isSearching) {
      parts.push(renderIndiaHubMap());
      parts.push(renderTacticalHologramStage());
    }

    const festSlice = isSearching ? fests : fests.slice(0, 3);
    const certSlice = isSearching ? allCertsMatched : certs.slice(0, 3);
    const hackSlice = isSearching ? hacks : hacks.slice(0, 3);
    const newsSlice = isSearching ? news : news.slice(0, 2);

    if (festSlice.length) {
      parts.push(
        "<section>" +
        '<div class="section-block-head"><div><h2 class="section-block-title">Closing Soon &amp; Flagship Fests</h2><p class="section-block-sub">Direct registration, stay booking, WhatsApp share, and city guides.</p></div>' +
        '<button type="button" class="see-all-btn" data-nav="fests">All ' + DATA.fests.length + ' Fests <i data-lucide="arrow-right"></i></button></div>' +
        '<div class="cards-grid">' + festSlice.map(renderFestCard).join("") + "</div></section>"
      );
    }

    if (certSlice.length) {
      parts.push(
        "<section>" +
        '<div class="section-block-head"><div><h2 class="section-block-title">Certifications Catalog</h2><p class="section-block-sub">Separate Free / Unpaid and Paid tracks across 8 computing stacks.</p></div>' +
        '<button type="button" class="see-all-btn" data-nav="certifications">All ' + DATA.certifications.length + ' Tracks <i data-lucide="arrow-right"></i></button></div>' +
        '<div class="cards-grid">' + certSlice.map(renderCertCard).join("") + "</div></section>"
      );
    }

    if (hackSlice.length) {
      parts.push(
        "<section>" +
        '<div class="section-block-head"><div><h2 class="section-block-title">Upcoming Hackathons</h2><p class="section-block-sub">Client-side countdowns with one-click .ics calendar invites.</p></div>' +
        '<button type="button" class="see-all-btn" data-nav="hackathons">All ' + DATA.hackathons.length + ' Hackathons <i data-lucide="arrow-right"></i></button></div>' +
        '<div class="cards-grid">' + hackSlice.map(renderHackCard).join("") + "</div></section>"
      );
    }

    if (newsSlice.length) {
      parts.push(
        "<section>" +
        '<div class="section-block-head"><div><h2 class="section-block-title">Student News Feed</h2><p class="section-block-sub">Internships, OSS stipends, exams &amp; campus engineering.</p></div>' +
        '<button type="button" class="see-all-btn" data-nav="news">All ' + DATA.news.length + ' Briefs <i data-lucide="arrow-right"></i></button></div>' +
        '<div class="cards-grid cards-grid-2">' + newsSlice.map(renderNewsCard).join("") + "</div></section>"
      );
    }

    dom.contentRoot.innerHTML = '<div class="explore-stack">' + parts.join("") + "</div>";
  }

  /* ---------- View 2: IIT Fests Directory ---------- */
  function renderFestsView() {
    const items = getFilteredFests();
    const activeCityName =
      state.fests.city !== "All" && DATA.cityGuides[state.fests.city]
        ? DATA.cityGuides[state.fests.city].cityName
        : null;

    dom.viewHero.innerHTML =
      '<div class="section-hero">' +
      "<div>" +
      '<div class="eyebrow-row"><span class="eyebrow">Directory &middot; Fests</span></div>' +
      '<h1 class="hero-title">IIT &amp; Campus Fests</h1>' +
      '<p class="hero-subtitle">Filter by year eligibility, entry fee, category, or city hub—with glowing Closing Soon alerts, stay booking links, .ics invites, and WhatsApp sharing.</p>' +
      "</div>" +
      '<div class="section-hero-meta"><span class="meta-pill"><i data-lucide="sparkles"></i>' + DATA.fests.length + " Total Fests</span></div>" +
      "</div>";

    dom.toolbar.hidden = false;
    dom.toolbar.innerHTML =
      '<div class="toolbar-row">' +
      '<div class="filter-groups">' +
      '<div class="filter-group" style="align-items:center">' +
      '<span class="filter-label">Year:</span>' +
      renderChipGroup(
        "festElig",
        [
          { value: "All", label: "All Years" },
          { value: "1st-year", label: "1st Year / Sem 1–2 Only" },
          { value: "all", label: "Open to All Semesters" }
        ],
        state.fests.eligibility,
        "Year eligibility"
      ) +
      "</div>" +
      '<span class="filter-divider" aria-hidden="true"></span>' +
      '<div class="filter-group" style="align-items:center">' +
      '<span class="filter-label">Fee:</span>' +
      renderChipGroup(
        "festFee",
        [
          { value: "All", label: "All" },
          { value: "free", label: "Free Entry" },
          { value: "paid", label: "Paid Pass / Workshop" }
        ],
        state.fests.fee,
        "Entry fee"
      ) +
      "</div>" +
      "</div>" +
      "</div>" +
      '<div class="toolbar-row">' +
      '<div class="filter-groups">' +
      '<span class="filter-label">Type:</span>' +
      renderChipGroup("festType", ["All", "Technical", "Cultural", "Management"], state.fests.type, "Fest category") +
      renderClosingSoonChip() +
      (activeCityName
        ? '<button type="button" class="chip chip-clear-city" data-action="clear-fest-city"><i data-lucide="map-pin"></i>City: ' +
          escapeHtml(activeCityName) +
          ' <i data-lucide="x"></i></button>'
        : "") +
      "</div>" +
      '<div class="toolbar-right">' +
      '<span class="result-counter">' + items.length + " shown</span>" +
      '<select class="sort-select" data-sort="fests" aria-label="Sort fests">' +
      '<option value="deadline"' + (state.fests.sort === "deadline" ? " selected" : "") + ">Soonest Deadline</option>" +
      '<option value="name"' + (state.fests.sort === "name" ? " selected" : "") + ">Name (A–Z)</option>" +
      '<option value="institute"' + (state.fests.sort === "institute" ? " selected" : "") + ">Institute (A–Z)</option>" +
      "</select>" +
      "</div>" +
      "</div>";

    if (!items.length) {
      dom.contentRoot.innerHTML = renderEmptyState(
        "No fests match these filters",
        "Try clearing the eligibility, fee, or city filter to see all campus fests.",
        '<button type="button" class="btn btn-primary btn-sm" data-action="reset-filters">Reset Filters</button>'
      );
      return;
    }

    dom.contentRoot.innerHTML = '<div class="cards-grid">' + items.map(renderFestCard).join("") + "</div>";
  }

  /* ---------- View 3: Certifications (Free / Unpaid vs Paid) ---------- */
  function renderCertificationsView() {
    const items = getFilteredCerts();
    const freeCount = DATA.certifications.filter(function (c) { return !c.isPaid; }).length;
    const paidCount = DATA.certifications.filter(function (c) { return c.isPaid; }).length;
    const stacks = ["All", "Python", "C/C++", "Java", "JS/TS", "Rust", "Go", "SQL", "Web/AI"];

    dom.viewHero.innerHTML =
      '<div class="section-hero">' +
      "<div>" +
      '<div class="eyebrow-row"><span class="eyebrow">Catalog &middot; Certifications</span></div>' +
      '<h1 class="hero-title">Computing Certifications</h1>' +
      '<p class="hero-subtitle">Cleanly separated Free / Unpaid vs. Paid tracks with clear fee badges, syllabus highlights, and direct enrollment links.</p>' +
      "</div>" +
      '<div class="segmented-toggle" role="group" aria-label="Toggle Free or Paid Certifications">' +
      '<button type="button" class="seg-btn' + (state.certifications.paidMode === "free" ? " is-active" : "") + '" data-cert-mode="free">' +
      '<i data-lucide="badge-check"></i>Free / Unpaid <span class="seg-count">(' + freeCount + ")</span></button>" +
      '<button type="button" class="seg-btn' + (state.certifications.paidMode === "paid" ? " is-active" : "") + '" data-cert-mode="paid">' +
      '<i data-lucide="credit-card"></i>Paid <span class="seg-count">(' + paidCount + ")</span></button>" +
      "</div>" +
      "</div>";

    dom.toolbar.hidden = false;
    dom.toolbar.innerHTML =
      '<div class="toolbar-row">' +
      '<div class="filter-groups">' +
      renderChipGroup(
        "certLevel",
        [{ value: "All", label: "All Levels" }, "Beginner", "Intermediate", "Advanced"],
        state.certifications.level,
        "Certification level"
      ) +
      "</div>" +
      '<div class="toolbar-right">' +
      '<span class="result-counter">' + items.length + " shown</span>" +
      '<select class="sort-select" data-sort="certStack" aria-label="Filter by stack">' +
      stacks
        .map(function (st) {
          const lbl = st === "All" ? "All Languages / Stacks" : st;
          return '<option value="' + escapeHtml(st) + '"' + (state.certifications.stack === st ? " selected" : "") + ">" + escapeHtml(lbl) + "</option>";
        })
        .join("") +
      "</select>" +
      "</div>" +
      "</div>";

    if (!items.length) {
      dom.contentRoot.innerHTML = renderEmptyState(
        "No tracks in this view",
        "Try switching between Free / Unpaid and Paid, or resetting your level/stack filters.",
        '<button type="button" class="btn btn-primary btn-sm" data-action="reset-filters">Reset Filters</button>'
      );
      return;
    }

    dom.contentRoot.innerHTML = '<div class="cards-grid">' + items.map(renderCertCard).join("") + "</div>";
  }

  /* ---------- View 4: Hackathons ---------- */
  function renderHackathonsView() {
    const items = getFilteredHackathons();

    dom.viewHero.innerHTML =
      '<div class="section-hero">' +
      "<div>" +
      '<div class="eyebrow-row"><span class="eyebrow">Hub &middot; Hackathons</span></div>' +
      '<h1 class="hero-title">Upcoming Hackathons</h1>' +
      '<p class="hero-subtitle">Live deadline countdowns calculated locally in your browser. Export RFC 5545 <code>.ics</code> invites for any deadline or event window.</p>' +
      "</div>" +
      '<div class="section-hero-meta"><span class="meta-pill"><i data-lucide="calendar-check"></i>Client-Side .ics</span></div>' +
      "</div>";

    dom.toolbar.hidden = false;
    dom.toolbar.innerHTML =
      '<div class="toolbar-row">' +
      '<div class="filter-groups">' +
      renderChipGroup("hackMode", ["All", "Online", "Hybrid", "In-Person"], state.hackathons.mode, "Hackathon mode") +
      renderTrackSelect() +
      renderClosingSoonChip() +
      "</div>" +
      '<div class="toolbar-right">' +
      '<span class="result-counter">' + items.length + " shown</span>" +
      '<select class="sort-select" data-sort="hackathons" aria-label="Sort hackathons">' +
      '<option value="deadline"' + (state.hackathons.sort === "deadline" ? " selected" : "") + ">Soonest Deadline</option>" +
      '<option value="prize"' + (state.hackathons.sort === "prize" ? " selected" : "") + ">Largest Prize Pool</option>" +
      '<option value="title"' + (state.hackathons.sort === "title" ? " selected" : "") + ">Name (A–Z)</option>" +
      "</select>" +
      "</div>" +
      "</div>";

    if (!items.length) {
      dom.contentRoot.innerHTML = renderEmptyState(
        "No hackathons match",
        "Try switching participation mode or clearing your search query.",
        '<button type="button" class="btn btn-primary btn-sm" data-action="reset-filters">Reset Filters</button>'
      );
      return;
    }

    dom.contentRoot.innerHTML = '<div class="cards-grid">' + items.map(renderHackCard).join("") + "</div>";
  }

  /* ---------- View 5: Fest Survival & Explore Guide ---------- */
  function renderSurvivalView() {
    const cityKey = DATA.cityGuides[state.survival.city] ? state.survival.city : "mumbai";
    state.survival.city = cityKey;
    const guide = DATA.cityGuides[cityKey];
    const cityFests = DATA.fests.filter(function (f) {
      return f.cityKey === cityKey;
    });

    const checklistTotal = DATA.survivalChecklist.length;
    const checkedCount = DATA.survivalChecklist.filter(function (it) {
      return Boolean(state.checklist[it.id]);
    }).length;
    const pct = checklistTotal ? Math.round((checkedCount / checklistTotal) * 100) : 0;
    const clFilter = state.survival.checklistFilter || "All";
    const visibleChecklist = DATA.survivalChecklist.filter(function (it) {
      return clFilter === "All" || it.category === clFilter;
    });

    const totals = computeBudgetTotals();

    dom.viewHero.innerHTML =
      '<div class="section-hero">' +
      "<div>" +
      '<div class="eyebrow-row"><span class="eyebrow">Field Manual &middot; Survival &amp; Explore</span></div>' +
      '<h1 class="hero-title">' + escapeHtml(guide.cityName) + " Survival Guide</h1>" +
      '<p class="hero-subtitle">' + escapeHtml(guide.instituteLabel) + " — budget stays, late-night food zones, persistent packing checklist, trip budget calculator, and places worth exploring.</p>" +
      "</div>" +
      '<div class="section-hero-meta">' +
      '<span class="meta-pill"><i data-lucide="train-front"></i>' + escapeHtml(guide.stationCode) + "</span>" +
      '<span class="meta-pill"><i data-lucide="plane"></i>' + escapeHtml(guide.airportCode) + "</span>" +
      "</div>" +
      "</div>";

    dom.toolbar.hidden = true;
    dom.toolbar.innerHTML = "";

    const cityOptions = Object.keys(DATA.cityGuides)
      .map(function (k) {
        const g = DATA.cityGuides[k];
        return (
          '<option value="' +
          escapeHtml(k) +
          '"' +
          (k === cityKey ? " selected" : "") +
          ">" +
          escapeHtml(g.cityName + " — " + g.instituteLabel) +
          "</option>"
        );
      })
      .join("");

    dom.contentRoot.innerHTML =
      '<div class="guide-shell fade-in">' +
      '<div class="guide-selector-card">' +
      '<div class="field-group" style="min-width:260px;flex:1">' +
      '<label class="field-label" for="guide-city-select">Select Fest City</label>' +
      '<select id="guide-city-select" class="field-select" data-action-select="guide-city">' +
      cityOptions +
      "</select>" +
      "</div>" +
      '<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center">' +
      '<button type="button" class="btn btn-secondary btn-sm" data-action="view-city-fests" data-city="' + escapeHtml(cityKey) + '"><i data-lucide="sparkles"></i>Show ' + cityFests.length + ' ' + escapeHtml(guide.cityName) + ' Fests</button>' +
      '<button type="button" class="btn btn-primary btn-sm" data-action="plan-route-to" data-city="' + escapeHtml(cityKey) + '"><i data-lucide="route"></i>Find Cheapest Route</button>' +
      "</div>" +
      "</div>" +
      '<div class="guide-grid-2">' +
      '<section class="panel-card">' +
      '<div class="panel-head"><h2 class="panel-title"><i data-lucide="bed-double"></i>Budget Stay Nearby</h2><span class="badge badge-fest">' + escapeHtml(guide.stayRange) + "</span></div>" +
      '<p style="margin:0;color:var(--text-secondary);font-size:0.88rem">' + escapeHtml(guide.stayNotes) + "</p>" +
      '<ul class="panel-list">' +
      guide.stayAreas.map(function (a) { return "<li>" + escapeHtml(a) + "</li>"; }).join("") +
      "</ul>" +
      '<div style="margin-top:auto"><a class="btn btn-primary btn-sm" href="' + escapeHtml(guide.staySearchUrl) + '" target="_blank" rel="noopener noreferrer"><i data-lucide="external-link"></i>Find Budget Stays</a></div>' +
      "</section>" +
      '<section class="panel-card">' +
      '<div class="panel-head"><h2 class="panel-title"><i data-lucide="utensils"></i>Proper Food Areas Nearby</h2></div>' +
      '<div class="field-label">On-Campus Canteens</div>' +
      '<ul class="panel-list">' +
      guide.foodCanteens.map(function (a) { return "<li>" + escapeHtml(a) + "</li>"; }).join("") +
      "</ul>" +
      '<div class="field-label" style="margin-top:4px">Budget Student Food Zones</div>' +
      '<ul class="panel-list">' +
      guide.foodZones.map(function (a) { return "<li>" + escapeHtml(a) + "</li>"; }).join("") +
      "</ul>" +
      '<div class="transit-note"><i data-lucide="tram-front"></i><span><strong>Local Transit Tip:</strong> ' + escapeHtml(guide.transitTip) + "</span></div>" +
      "</section>" +
      "</div>" +
      '<div class="guide-grid-2">' +
      '<section class="panel-card">' +
      '<div class="panel-head"><h2 class="panel-title"><i data-lucide="check-square"></i>Interactive Survival Checklist</h2>' +
      '<span class="badge badge-hack" id="checklist-progress-label">' + checkedCount + "/" + checklistTotal + " Packed</span></div>" +
      '<div class="filter-groups" style="margin-bottom:4px">' +
      renderChipGroup("checklistCat", ["All", "1st-Year", "Hackathon Squad", "Stay & Budget", "Docs & Gear"], clFilter, "Checklist category") +
      "</div>" +
      '<div class="progress-track"><div id="checklist-progress-fill" class="progress-fill" style="width:' + pct + '%"></div></div>' +
      '<div class="checklist-items">' +
      visibleChecklist
        .map(function (item) {
          const checked = Boolean(state.checklist[item.id]);
          return (
            '<label class="check-row' + (checked ? " is-checked" : "") + '">' +
            '<input type="checkbox" data-checklist-id="' + escapeHtml(item.id) + '"' + (checked ? " checked" : "") + " />" +
            '<span class="check-label">' + escapeHtml(item.label) + "</span>" +
            '<span class="badge" style="margin-left:auto">' + escapeHtml(item.category || "Gear") + "</span>" +
            "</label>"
          );
        })
        .join("") +
      "</div>" +
      '<div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:space-between;align-items:center">' +
      '<button type="button" class="btn btn-whatsapp btn-xs" data-action="copy-squad-brief" data-city="' + escapeHtml(cityKey) + '"><i data-lucide="copy"></i>Copy Squad Brief</button>' +
      '<button type="button" class="ghost-btn" data-action="reset-checklist">Reset Checklist</button></div>' +
      '<div class="transit-note" style="margin-top:4px"><i data-lucide="shield-alert"></i><span><strong>Verify Before Departure:</strong> Always confirm official fest gate timings, hostel check-in cutoffs, and campus ID rules on the organizer portal.</span></div>' +
      "</section>" +
      '<section class="panel-card">' +
      '<div class="panel-head"><h2 class="panel-title"><i data-lucide="calculator"></i>Trip Budget Estimator</h2>' +
      '<button type="button" class="ghost-btn" data-action="autofill-budget" data-city="' + escapeHtml(cityKey) + '">Use ' + escapeHtml(guide.cityName) + " Avg</button></div>" +
      '<div class="budget-form-grid">' +
      '<div class="field-group"><label class="field-label" for="bg-transport">Transport (Round Trip ₹)</label><input id="bg-transport" class="field-input" type="number" min="0" step="100" data-budget-field="transport" value="' + escapeHtml(state.budget.transport) + '" /></div>' +
      '<div class="field-group"><label class="field-label" for="bg-pass">Fest / Workshop Pass (₹)</label><input id="bg-pass" class="field-input" type="number" min="0" step="50" data-budget-field="passFee" value="' + escapeHtml(state.budget.passFee) + '" /></div>' +
      '<div class="field-group"><label class="field-label" for="bg-stay">Stay / Night (₹)</label><input id="bg-stay" class="field-input" type="number" min="0" step="50" data-budget-field="stayPerNight" value="' + escapeHtml(state.budget.stayPerNight) + '" /></div>' +
      '<div class="field-group"><label class="field-label" for="bg-nights">Nights</label><input id="bg-nights" class="field-input" type="number" min="0" max="30" step="1" data-budget-field="nights" value="' + escapeHtml(state.budget.nights) + '" /></div>' +
      '<div class="field-group"><label class="field-label" for="bg-food">Food / Day (₹)</label><input id="bg-food" class="field-input" type="number" min="0" step="50" data-budget-field="foodPerDay" value="' + escapeHtml(state.budget.foodPerDay) + '" /></div>' +
      '<div class="field-group"><label class="field-label" for="bg-days">Days</label><input id="bg-days" class="field-input" type="number" min="1" max="30" step="1" data-budget-field="days" value="' + escapeHtml(state.budget.days) + '" /></div>' +
      '<div class="field-group" style="grid-column:1/-1"><label class="field-label" for="bg-group">Group Size (Split Stay / Costs)</label><input id="bg-group" class="field-input" type="number" min="1" max="30" step="1" data-budget-field="groupSize" value="' + escapeHtml(state.budget.groupSize) + '" /></div>' +
      "</div>" +
      '<div class="budget-summary-box">' +
      '<div class="budget-kpi budget-kpi--primary"><div class="budget-kpi-label">Total Estimate</div><div class="budget-kpi-val" id="budget-total-val">' + escapeHtml(formatINR(totals.total)) + "</div></div>" +
      '<div class="budget-kpi"><div class="budget-kpi-label">Per Person (÷ ' + '<span id="budget-group-val">' + totals.groupSize + '</span>)</div><div class="budget-kpi-val" id="budget-person-val">' + escapeHtml(formatINR(totals.perPerson)) + "</div></div>" +
      "</div>" +
      '<span style="font-size:0.75rem;color:var(--text-faint)">Synced live with your <strong>My Fest Pass</strong> dashboard in the Saved tab.</span>' +
      "</section>" +
      "</div>" +
      "<section>" +
      '<div class="section-block-head"><div><h2 class="section-block-title">Famous Places to Explore in ' + escapeHtml(guide.cityName) + '</h2><p class="section-block-sub">Easy add-on stops before heading home from campus.</p></div></div>' +
      '<div class="cards-grid cards-grid-4">' +
      guide.places
        .map(function (pl) {
          return (
            '<div class="place-card">' +
            '<span class="place-vibe">' + escapeHtml(pl.vibe) + "</span>" +
            '<h3 class="place-name">' + escapeHtml(pl.name) + "</h3>" +
            '<p class="place-tip">' + escapeHtml(pl.tip) + "</p>" +
            "</div>"
          );
        })
        .join("") +
      "</div>" +
      "</section>" +
      (cityFests.length
        ? "<section>" +
          '<div class="section-block-head"><div><h2 class="section-block-title">Fests Hosted in ' + escapeHtml(guide.cityName) + "</h2></div></div>" +
          '<div class="cards-grid">' + cityFests.map(renderFestCard).join("") + "</div></section>"
        : "") +
      "</div>";
  }

  /* ---------- View 6: Cheapest Route Finder (GPS + Haversine) ---------- */
  function estimateTravelMetrics(origin, destGuide) {
    const airKm = haversineKm(origin.lat, origin.lon, destGuide.lat, destGuide.lon);
    const railKm = Math.round(airKm * 1.24);
    const sameCity = airKm < 55;

    // Train (Sleeper & 3AC approximate Indian Railways slab estimates)
    const trainHours = sameCity ? 0.8 : Math.max(2, railKm / 58);
    const slMin = sameCity ? 20 : Math.max(180, Math.round((120 + railKm * 0.42) / 10) * 10);
    const slMax = sameCity ? 60 : Math.round((slMin * 1.32) / 10) * 10;
    const ac3Min = sameCity ? 80 : Math.max(480, Math.round((310 + railKm * 1.18) / 10) * 10);
    const ac3Max = sameCity ? 180 : Math.round((ac3Min * 1.28) / 10) * 10;

    // Flight (Economy + typical booking window spread + 2.5h airport buffer)
    const flightAvailable = airKm >= 180;
    const flightAirHrs = Math.max(0.9, airKm / 710 + 0.35);
    const flightTotalHrs = flightAirHrs + 2.3;
    const flMin = flightAvailable ? Math.max(2600, Math.round((2100 + airKm * 2.55) / 100) * 100) : 0;
    const flMax = flightAvailable ? Math.round((flMin * 1.55) / 100) * 100 : 0;

    // Bus (practical for <= 900km)
    const busHours = sameCity ? 1.0 : Math.max(2.2, railKm / 48);
    const busMin = sameCity ? 30 : Math.max(220, Math.round((150 + railKm * 0.95) / 10) * 10);
    const busMax = sameCity ? 100 : Math.round((busMin * 1.45) / 10) * 10;

    return {
      airKm: Math.round(airKm),
      railKm: railKm,
      sameCity: sameCity,
      flightAvailable: flightAvailable,
      trainHours: trainHours,
      slMin: slMin,
      slMax: slMax,
      ac3Min: ac3Min,
      ac3Max: ac3Max,
      flightTotalHrs: flightTotalHrs,
      flightAirHrs: flightAirHrs,
      flMin: flMin,
      flMax: flMax,
      busHours: busHours,
      busMin: busMin,
      busMax: busMax
    };
  }

  function formatDurationHrs(hrs) {
    const whole = Math.floor(hrs);
    const mins = Math.round((hrs - whole) * 60);
    if (whole === 0) return mins + "m";
    return whole + "h " + (mins > 0 ? mins + "m" : "");
  }

  function renderTravelView() {
    const origin =
      DATA.originCities.find(function (c) { return c.key === state.travel.originKey; }) ||
      DATA.originCities[0];

    let destKey = state.travel.destValue;
    let destLabel = "";
    if (state.travel.destType === "fest") {
      const f = findItem("fests", state.travel.destValue);
      if (f && DATA.cityGuides[f.cityKey]) {
        destKey = f.cityKey;
        destLabel = f.name + " (" + f.institute + ")";
      } else {
        destKey = "mumbai";
      }
    }
    const destGuide = DATA.cityGuides[destKey] || DATA.cityGuides.mumbai;
    if (!destLabel) destLabel = destGuide.cityName + " (" + destGuide.instituteLabel + ")";

    const m = estimateTravelMetrics(origin, destGuide);
    const squad = clampNum(state.travel.squadSize, 1, 10, 2);
    const buf = clampNum(state.travel.bufferMins, 15, 120, 45);
    const modePref = state.travel.modePref || "Cheapest";
    const mapsDirUrl = safeUrl(
      "https://www.google.com/maps/dir/?api=1&origin=" +
      encodeURIComponent(origin.name + ", India") +
      "&destination=" +
      encodeURIComponent(destGuide.instituteLabel + ", " + destGuide.cityName)
    );
    const cheapestLabel = m.sameCity
      ? "Local Metro / Suburban Train"
      : "Train (Sleeper / 3AC)";
    const fastestLabel = m.sameCity
      ? "Metro / Local Cab"
      : m.flightAvailable && m.flightTotalHrs < m.trainHours
        ? "Flight (" + origin.airportCode + " → " + destGuide.airportCode + ")"
        : "Express Train (" + origin.stationCode + " → " + destGuide.stationCode + ")";

    const originOpts = DATA.originCities
      .map(function (c) {
        return (
          '<option value="' + escapeHtml(c.key) + '"' + (c.key === origin.key ? " selected" : "") + ">" +
          escapeHtml(c.name + " (" + c.stationCode + " / " + c.airportCode + ")") +
          "</option>"
        );
      })
      .join("");

    const destCityOpts = Object.keys(DATA.cityGuides)
      .map(function (k) {
        const g = DATA.cityGuides[k];
        const val = "city:" + k;
        const selected = state.travel.destType === "city" && state.travel.destValue === k;
        return '<option value="' + escapeHtml(val) + '"' + (selected ? " selected" : "") + ">" + escapeHtml(g.cityName + " — " + g.instituteLabel) + "</option>";
      })
      .join("");

    const destFestOpts = DATA.fests
      .map(function (f) {
        const val = "fest:" + f.id;
        const selected = state.travel.destType === "fest" && state.travel.destValue === f.id;
        return '<option value="' + escapeHtml(val) + '"' + (selected ? " selected" : "") + ">" + escapeHtml(f.name + " · " + f.institute) + "</option>";
      })
      .join("");

    const googleFlightsUrl =
      "https://www.google.com/travel/flights?q=" +
      encodeURIComponent("Flights from " + origin.airportCode + " to " + destGuide.airportCode);
    const redbusUrl =
      "https://www.redbus.in/bus-tickets/" +
      encodeURIComponent(origin.busSlug + "-to-" + (destGuide.busSlug || destKey));
    const irctcUrl = "https://www.irctc.co.in/nget/train-search";

    const gpsBanner = state.travel.gpsStatus
      ? '<div class="gps-status-bar ' +
        (state.travel.gpsStatus.tone === "ok" ? "gps-status-bar--ok" : "gps-status-bar--warn") +
        '"><i data-lucide="' +
        (state.travel.gpsStatus.tone === "ok" ? "check-circle-2" : "alert-circle") +
        '"></i><span>' +
        escapeHtml(state.travel.gpsStatus.message) +
        "</span></div>"
      : "";

    dom.viewHero.innerHTML =
      '<div class="section-hero">' +
      "<div>" +
      '<div class="eyebrow-row"><span class="eyebrow">Travel Lab &middot; Haversine Estimator</span></div>' +
      '<h1 class="hero-title">Cheapest Route Finder</h1>' +
      '<p class="hero-subtitle">Use browser GPS to auto-detect your nearest origin hub, compare Train (SL/3AC) vs. Economy Flight side by side, and jump straight to IRCTC, Google Flights, or RedBus.</p>' +
      "</div>" +
      '<div class="section-hero-meta"><span class="meta-pill"><i data-lucide="compass"></i>Client-Side GPS Math</span></div>' +
      "</div>";

    dom.toolbar.hidden = true;
    dom.toolbar.innerHTML = "";

    dom.contentRoot.innerHTML =
      '<div class="fade-in">' +
      '<div class="route-controls-card">' +
      '<div class="field-group">' +
      '<label class="field-label" for="route-origin-select">Origin City / Hub</label>' +
      '<select id="route-origin-select" class="field-select" data-action-select="route-origin">' + originOpts + "</select>" +
      "</div>" +
      '<div class="field-group">' +
      '<label class="field-label" for="route-dest-select">Destination Fest or City</label>' +
      '<select id="route-dest-select" class="field-select" data-action-select="route-dest">' +
      '<optgroup label="Fest Hub Cities">' + destCityOpts + "</optgroup>" +
      '<optgroup label="Specific Campus Fests">' + destFestOpts + "</optgroup>" +
      "</select>" +
      "</div>" +
      '<button type="button" class="btn btn-primary" data-action="detect-gps"' + (state.travel.gpsLoading ? " disabled" : "") + '>' +
      '<i data-lucide="locate-fixed"></i>' +
      (state.travel.gpsLoading ? "Detecting GPS…" : "Use My Current Location (GPS)") +
      "</button>" +
      "</div>" +
      gpsBanner +
      '<div class="route-highlight-strip">' +
      '<div class="drawer-stat"><span class="drawer-stat-label">Approx. Distance</span><span class="drawer-stat-value">' +
      (m.sameCity ? "Same City (<55 km)" : m.airKm.toLocaleString("en-IN") + " km air · ~" + m.railKm.toLocaleString("en-IN") + " km rail") +
      "</span></div>" +
      '<div class="drawer-stat" style="border-color:var(--border-accent);background:var(--accent-dim)"><span class="drawer-stat-label">Cheapest Way</span><span class="drawer-stat-value" style="color:var(--accent)">' +
      escapeHtml(cheapestLabel) +
      "</span></div>" +
      '<div class="drawer-stat" style="border-color:rgba(56,189,248,0.34);background:rgba(56,189,248,0.08)"><span class="drawer-stat-label">Fastest Way</span><span class="drawer-stat-value" style="color:var(--cert-fg)">' +
      escapeHtml(fastestLabel) +
      "</span></div>" +
      "</div>" +
      '<div class="route-compare-grid">' +
      '<article class="route-card route-card--winner">' +
      '<div class="card-top" style="margin-bottom:0">' +
      '<div class="badge-row"><span class="badge badge-hack"><i data-lucide="train-front"></i>Train</span><span class="badge badge-free">Best Value / Cheapest</span></div>' +
      '<span class="badge">' + escapeHtml(origin.stationCode + " → " + destGuide.stationCode) + "</span>" +
      "</div>" +
      "<div>" +
      '<div class="fact-label">Sleeper Estimated Range</div>' +
      '<div class="route-fare">' + escapeHtml(formatINR(m.slMin) + " – " + formatINR(m.slMax)) + "</div>" +
      "</div>" +
      '<div class="route-sub-fares">' +
      '<div class="route-mini-box"><div class="fact-label">3AC Est. Fare</div><div class="fact-value">' + escapeHtml(formatINR(m.ac3Min) + " – " + formatINR(m.ac3Max)) + "</div></div>" +
      '<div class="route-mini-box"><div class="fact-label">Approx. Duration</div><div class="fact-value">~' + escapeHtml(formatDurationHrs(m.trainHours)) + "</div></div>" +
      "</div>" +
      '<p style="margin:0;color:var(--text-muted);font-size:0.84rem">Destination hub: ' + escapeHtml(destGuide.stationName) + ". Book student concession / Tatkal windows early on IRCTC.</p>" +
      '<div style="margin-top:auto"><a class="btn btn-primary btn-sm" href="' + escapeHtml(irctcUrl) + '" target="_blank" rel="noopener noreferrer"><i data-lucide="external-link"></i>Check Live Trains on IRCTC</a></div>' +
      "</article>" +
      '<article class="route-card' + (m.flightAvailable && m.flightTotalHrs < m.trainHours ? " route-card--fastest" : "") + '">' +
      '<div class="card-top" style="margin-bottom:0">' +
      '<div class="badge-row"><span class="badge badge-cert"><i data-lucide="plane"></i>Flight (Economy)</span>' +
      (m.flightAvailable && m.flightTotalHrs < m.trainHours
        ? '<span class="badge badge-firstyear">Fastest Way</span>'
        : '<span class="badge">Short Route</span>') +
      "</div>" +
      '<span class="badge">' + escapeHtml(origin.airportCode + " → " + destGuide.airportCode) + "</span>" +
      "</div>" +
      (m.flightAvailable
        ? "<div>" +
          '<div class="fact-label">One-Way Economy Est.</div>' +
          '<div class="route-fare">' + escapeHtml(formatINR(m.flMin) + " – " + formatINR(m.flMax)) + "</div>" +
          "</div>" +
          '<div class="route-sub-fares">' +
          '<div class="route-mini-box"><div class="fact-label">Air Time</div><div class="fact-value">~' + escapeHtml(formatDurationHrs(m.flightAirHrs)) + "</div></div>" +
          '<div class="route-mini-box"><div class="fact-label">Door-to-Gate</div><div class="fact-value">~' + escapeHtml(formatDurationHrs(m.flightTotalHrs)) + "</div></div>" +
          "</div>"
        : '<div style="padding:14px 0;color:var(--text-secondary);font-size:0.9rem">Distance under 180 km — flying isn\'t practical here. Take an express train, metro, or intercity Volvo bus instead!</div>') +
      '<p style="margin:0;color:var(--text-muted);font-size:0.84rem">Nearest airport: ' + escapeHtml(destGuide.airportName) + ". Verify student baggage offers before booking.</p>" +
      '<div style="margin-top:auto"><a class="btn btn-secondary btn-sm" href="' + escapeHtml(googleFlightsUrl) + '" target="_blank" rel="noopener noreferrer"><i data-lucide="external-link"></i>Compare Flights on Google Flights</a></div>' +
      "</article>" +
      "</div>" +
      '<div class="panel-card" style="margin-top:16px;flex-direction:row;flex-wrap:wrap;align-items:center;justify-content:space-between">' +
      "<div>" +
      '<div class="fact-label">Alternative Overnight Option</div>' +
      '<div style="font-family:var(--font-display);font-weight:700;font-size:1.05rem;margin-top:2px">AC / Sleeper Bus: ' +
      escapeHtml(formatINR(m.busMin) + " – " + formatINR(m.busMax)) +
      " &middot; ~" + escapeHtml(formatDurationHrs(m.busHours)) +
      "</div>" +
      '<div style="font-size:0.8rem;color:var(--text-muted);margin-top:2px">Destination: ' + escapeHtml(destLabel) + " &middot; Estimates are indicative; always verify live fares.</div>" +
      "</div>" +
      '<div class="route-cta-bar" style="margin-top:0">' +
      '<button type="button" class="btn btn-primary btn-sm" data-action="pin-route" data-origin="' + escapeHtml(origin.name) + '" data-dest="' + escapeHtml(destLabel) + '" data-mode="' + escapeHtml(modePref) + '" data-fare="' + escapeHtml(formatINR(Math.round(m.slMin / squad))) + '"><i data-lucide="pin"></i>Pin Route to My Pass</button>' +
      '<a class="btn btn-secondary btn-sm" href="' + mapsDirUrl + '" target="_blank" rel="noopener noreferrer"><i data-lucide="map"></i>Google Maps</a>' +
      '<a class="btn btn-secondary btn-sm" href="' + safeUrl(redbusUrl) + '" target="_blank" rel="noopener noreferrer"><i data-lucide="bus"></i>RedBus</a>' +
      '<button type="button" class="btn btn-secondary btn-sm" data-action="open-guide" data-city="' + escapeHtml(destKey) + '"><i data-lucide="backpack"></i>' + escapeHtml(destGuide.cityName) + " Guide</button>" +
      "</div>" +
      "</div>" +
      '<div class="panel-card" style="margin-top:12px">' +
      '<div class="toolbar-row">' +
      '<div class="filter-groups">' +
      '<span class="filter-label">Mode:</span>' +
      renderChipGroup("routeModePref", ["Cheapest", "Fastest", "Balanced"], modePref, "Route priority") +
      "</div>" +
      '<div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center">' +
      '<label class="field-label" for="route-squad-input">Squad (÷' + squad + '):</label>' +
      '<input id="route-squad-input" class="field-input" style="width:68px;height:32px" type="number" min="1" max="10" data-route-calc="squadSize" value="' + squad + '" />' +
      '<label class="field-label" for="route-buf-input">Buffer (min):</label>' +
      '<input id="route-buf-input" class="field-input" style="width:74px;height:32px" type="number" min="15" max="120" step="15" data-route-calc="bufferMins" value="' + buf + '" />' +
      "</div></div>" +
      '<div style="font-size:0.82rem;color:var(--text-secondary)"><strong>' + escapeHtml(modePref) + ' Pick:</strong> ' +
      (modePref === "Fastest" ? escapeHtml(fastestLabel) : modePref === "Balanced" ? "3AC Train / Overnight Bus" : escapeHtml(cheapestLabel)) +
      " &middot; Est. Sleeper split: <strong>" + escapeHtml(formatINR(Math.round(m.slMin / squad))) + "–" + escapeHtml(formatINR(Math.round(m.slMax / squad))) + "</strong>/person &middot; Arrive <strong>" + buf + " min</strong> before gate cutoff.</div>" +
      "</div>" +
      "</div>";
  }

  function triggerGPSDetection() {
    if (!navigator.geolocation) {
      state.travel.gpsStatus = {
        tone: "warn",
        message: "Geolocation is not supported in this browser. Please select your origin city manually."
      };
      renderCurrentView();
      hydrateIcons();
      return;
    }

    state.travel.gpsLoading = true;
    state.travel.gpsStatus = { tone: "ok", message: "Requesting device location permission…" };
    renderCurrentView();
    hydrateIcons();

    navigator.geolocation.getCurrentPosition(
      function (pos) {
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;
        let nearest = DATA.originCities[0];
        let bestDist = Infinity;
        DATA.originCities.forEach(function (city) {
          const d = haversineKm(lat, lon, city.lat, city.lon);
          if (d < bestDist) {
            bestDist = d;
            nearest = city;
          }
        });
        state.travel.originKey = nearest.key;
        state.travel.gpsLoading = false;
        state.travel.gpsStatus = {
          tone: "ok",
          message:
            "GPS locked (" +
            lat.toFixed(2) +
            "°, " +
            lon.toFixed(2) +
            "°) — Nearest major hub auto-selected: " +
            nearest.name +
            " (~" +
            Math.round(bestDist) +
            " km away)."
        };
        renderCurrentView();
        hydrateIcons();
        showToast("Origin set to " + nearest.name);
      },
      function (err) {
        state.travel.gpsLoading = false;
        const reason =
          err && err.code === 1
            ? "Location permission denied."
            : err && err.code === 3
              ? "GPS lookup timed out."
              : "Unable to determine current coordinates.";
        state.travel.gpsStatus = {
          tone: "warn",
          message: reason + " You can pick any Indian origin city manually from the dropdown."
        };
        renderCurrentView();
        hydrateIcons();
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 }
    );
  }

  /* ---------- View 7: Student News ---------- */
  function renderNewsView() {
    const items = getFilteredNews();
    const topics = ["All", "Internships", "Scholarships", "Exams & Admissions", "Open Source", "Campus Tech"];

    dom.viewHero.innerHTML =
      '<div class="section-hero">' +
      "<div>" +
      '<div class="eyebrow-row"><span class="eyebrow">Briefings &middot; News</span></div>' +
      '<h1 class="hero-title">Student News Feed</h1>' +
      '<p class="hero-subtitle">Curated updates on rolling internships, scholarships, exams, open-source stipends, and campus engineering.</p>' +
      "</div>" +
      '<div class="section-hero-meta"><span class="meta-pill"><i data-lucide="newspaper"></i>' + DATA.news.length + " Briefs</span></div>" +
      "</div>";

    dom.toolbar.hidden = false;
    dom.toolbar.innerHTML =
      '<div class="toolbar-row">' +
      '<div class="filter-groups">' + renderChipGroup("newsTopic", topics, state.news.topic, "News topics") + "</div>" +
      '<div class="toolbar-right">' +
      '<span class="result-counter">' + items.length + " shown</span>" +
      '<select class="sort-select" data-sort="news" aria-label="Sort news">' +
      '<option value="latest"' + (state.news.sort === "latest" ? " selected" : "") + ">Latest First</option>" +
      '<option value="readtime"' + (state.news.sort === "readtime" ? " selected" : "") + ">Shortest Read</option>" +
      "</select>" +
      "</div>" +
      "</div>";

    if (!items.length) {
      dom.contentRoot.innerHTML = renderEmptyState(
        "No news briefs match",
        "Try another topic filter or clear your search query.",
        '<button type="button" class="btn btn-primary btn-sm" data-action="reset-filters">Reset Filters</button>'
      );
      return;
    }

    dom.contentRoot.innerHTML = '<div class="cards-grid cards-grid-2">' + items.map(renderNewsCard).join("") + "</div>";
  }

  /* ---------- View 8: "My Fest Pass" Digital Ticket Dashboard ---------- */
  function renderTicketCard(section, item) {
    const serial = makeSerialCode(section, item.id);
    const title = item.name || item.title;
    const sub =
      section === "fests"
        ? item.institute + " · " + item.city
        : section === "certifications"
          ? item.provider + " · " + item.stack
          : section === "hackathons"
            ? item.organizer + " · " + item.mode
            : section === "news"
              ? item.source + " · " + item.readTime
              : [item.organizer || item.college || item.ministry, item.city || item.format || item.venueMode].filter(Boolean).join(" · ");

    const sectionBadgeCls =
      section === "fests"
        ? "badge-fest"
        : section === "certifications"
          ? "badge-cert"
          : section === "news"
            ? "badge-news"
            : "badge-hack";
    const sectionLabel =
      section === "fests"
        ? "Fest Pass"
        : section === "certifications"
          ? "Cert Track"
          : section === "news"
            ? "Saved Brief"
            : SECTION_LABELS[section] || "Hackathon";

    let extraBadges = "";
    let primaryAction = "";

    if (section === "fests") {
      extraBadges +=
        (item.eligibility === "1st-year"
          ? '<span class="badge badge-firstyear">1st Yr Eligible</span>'
          : '<span class="badge">All Years</span>') +
        renderCountdownBadge(item.deadline);
      primaryAction =
        '<a class="btn btn-primary btn-xs" href="' + escapeHtml(item.registerUrl) + '" target="_blank" rel="noopener noreferrer"><i data-lucide="external-link"></i>Register</a>' +
        '<button type="button" class="btn btn-secondary btn-xs" data-action="fest-ics" data-id="' + escapeHtml(item.id) + '"><i data-lucide="calendar-plus"></i>.ics</button>';
    } else if (section === "hackathons") {
      extraBadges += renderCountdownBadge(item.registrationDeadline);
      primaryAction =
        '<button type="button" class="btn btn-primary btn-xs" data-action="hack-ics" data-id="' + escapeHtml(item.id) + '" data-ics-kind="deadline"><i data-lucide="calendar-plus"></i>.ics</button>';
    } else if (section === "certifications") {
      extraBadges += '<span class="badge ' + (item.isPaid ? "badge-paid" : "badge-free") + '">' + escapeHtml(item.feeLabel) + "</span>";
      primaryAction =
        '<a class="btn btn-primary btn-xs" href="' + escapeHtml(item.enrollUrl) + '" target="_blank" rel="noopener noreferrer"><i data-lucide="external-link"></i>Enroll</a>';
    } else if (SECTION_LABELS[section]) {
      extraBadges += renderCountdownBadge(item.deadline);
      primaryAction =
        '<a class="btn btn-primary btn-xs" href="' + escapeHtml(safeUrl(item.registerUrl || item.portalUrl)) + '" target="_blank" rel="noopener noreferrer"><i data-lucide="external-link"></i>Open Portal</a>' +
        '<button type="button" class="btn btn-secondary btn-xs" data-action="event-ics" data-section="' + escapeHtml(section) + '" data-id="' + escapeHtml(item.id) + '"><i data-lucide="calendar-plus"></i>.ics</button>';
    }

    const roles = ["Frontend", "Backend / AI", "UI / UX", "Pitch / Research"];
    const savedRoles = state.teamRoles[item.id] || [];
    const roleCheckboxes = roles
      .map(function (r) {
        const chk = savedRoles.includes(r);
        return (
          '<label class="team-role-opt">' +
          '<input type="checkbox" data-team-role-id="' + escapeHtml(item.id) + '" value="' + escapeHtml(r) + '"' + (chk ? " checked" : "") + " />" +
          "<span>" + escapeHtml(r) + "</span></label>"
        );
      })
      .join("");

    return (
      '<article class="fest-ticket fade-in">' +
      '<div class="ticket-main">' +
      '<div class="badge-row">' +
      '<span class="badge ' + sectionBadgeCls + '">' + escapeHtml(sectionLabel) + "</span>" +
      extraBadges +
      "</div>" +
      "<div>" +
      '<div class="card-kicker">' + escapeHtml(sub) + "</div>" +
      '<h3 class="card-title">' + escapeHtml(title) + "</h3>" +
      "</div>" +
      '<details class="team-roles-details">' +
      "<summary><span>Team Roles Needed (" + savedRoles.length + ')</span><i data-lucide="chevron-down"></i></summary>' +
      '<div class="team-roles-grid">' + roleCheckboxes + "</div>" +
      "</details>" +
      '<div class="ticket-actions">' +
      primaryAction +
      '<button type="button" class="btn btn-whatsapp btn-xs" data-action="copy-team-invite" data-section="' + escapeHtml(section) + '" data-id="' + escapeHtml(item.id) + '"><i data-lucide="users"></i>Copy Team Invite</button>' +
      '<button type="button" class="btn btn-secondary btn-xs" data-action="open" data-section="' + escapeHtml(section) + '" data-id="' + escapeHtml(item.id) + '">Details</button>' +
      '<button type="button" class="btn btn-secondary btn-xs" data-action="bookmark" data-section="' + escapeHtml(section) + '" data-id="' + escapeHtml(item.id) + '"><i data-lucide="trash-2"></i>Remove</button>' +
      "</div>" +
      "</div>" +
      '<div class="ticket-stub">' +
      '<div class="ticket-qr">' + renderTicketQR(serial + item.id) + "</div>" +
      '<span class="ticket-serial">' + escapeHtml(serial) + "</span>" +
      "</div>" +
      "</article>"
    );
  }

  /* ---------- Pass tools: clash detection, export, summary ---------- */
  function getAllSaved() {
    return state.bookmarks
      .map(function (key) {
        const parts = String(key).split(":");
        const item = findItem(parts[0], parts.slice(1).join(":"));
        return item ? { section: parts[0], item: item } : null;
      })
      .filter(Boolean);
  }

  // Only entries with eventStart (IIT fests and hackathons) can be compared.
  function findClashes(entries) {
    const dated = entries
      .filter(function (e) { return e.item.eventStart; })
      .map(function (e) {
        const from = String(e.item.eventStart).slice(0, 10);
        return { name: e.item.name || e.item.title, from: from, to: String(e.item.eventEnd || from).slice(0, 10) };
      })
      .sort(function (a, b) { return a.from.localeCompare(b.from); });
    const clashes = [];
    dated.forEach(function (a, i) {
      dated.slice(i + 1).forEach(function (b) {
        if (b.from <= a.to) {
          clashes.push({ a: a.name, b: b.name, from: b.from, to: a.to < b.to ? a.to : b.to });
        }
      });
    });
    return clashes;
  }

  function buildPassSummary() {
    const lines = ["My CampusPulse Pass"];
    getAllSaved().forEach(function (e) {
      const deadline = e.item.deadline || e.item.registrationDeadline;
      lines.push("• " + (e.item.name || e.item.title) + (deadline ? " — closes " + formatDateShort(deadline) : ""));
    });
    findClashes(getAllSaved()).forEach(function (c) {
      lines.push("! Date clash: " + c.a + " / " + c.b);
    });
    lines.push(window.location.origin + window.location.pathname);
    return lines.join("\n");
  }

  function renderPassTools(entries) {
    const clashes = findClashes(entries);
    const alerts = clashes.length
      ? '<div class="cp-clash" role="alert"><strong><i data-lucide="triangle-alert"></i>' + clashes.length + " date clash" + (clashes.length > 1 ? "es" : "") + "</strong><ul>" +
        clashes.map(function (c) {
          return "<li>" + escapeHtml(c.a + " ↔ " + c.b + " (" + formatDateShort(c.from) + (c.to !== c.from ? " – " + formatDateShort(c.to) : "") + ")") + "</li>";
        }).join("") +
        "</ul></div>"
      : "";
    return (
      alerts +
      '<div class="cp-pass-tools">' +
      '<button type="button" class="btn btn-primary btn-sm" data-action="pass-ics"><i data-lucide="calendar-plus"></i>Export All .ics</button>' +
      '<button type="button" class="btn btn-secondary btn-sm" data-action="pass-share"><i data-lucide="share-2"></i>Share Summary</button>' +
      "</div>"
    );
  }

  function renderSavedView() {
    const entries = getSavedEntries();
    const allValid = state.bookmarks
      .map(function (key) {
        const parts = String(key).split(":");
        const section = parts[0];
        const id = parts.slice(1).join(":");
        const item = findItem(section, id);
        return item ? { section: section, item: item } : null;
      })
      .filter(Boolean);

    const firstYearSaved = allValid.filter(function (e) {
      return e.section === "fests" && e.item.eligibility === "1st-year";
    }).length;

    const totals = computeBudgetTotals();
    const budgetCity = DATA.cityGuides[state.budget.cityKey]
      ? DATA.cityGuides[state.budget.cityKey].cityName
      : "Custom";

    dom.viewHero.innerHTML =
      '<div class="section-hero">' +
      "<div>" +
      '<div class="eyebrow-row"><span class="eyebrow">LocalStorage &middot; Digital Pass Dashboard</span></div>' +
      '<h1 class="hero-title">My Fest Pass</h1>' +
      '<p class="hero-subtitle">Your saved digital tickets, 1st-year eligible picks, and live trip budget pulled directly from the Survival Guide estimator.</p>' +
      "</div>" +
      '<div class="section-hero-meta"><span class="meta-pill"><i data-lucide="hard-drive"></i>Saved Strictly Locally</span></div>' +
      "</div>";

    dom.toolbar.hidden = allValid.length === 0;
    if (allValid.length > 0) {
      const clearControls = state.saved.confirmClear
        ? '<button type="button" class="ghost-danger-btn" data-action="confirm-clear-saved">Confirm Clear</button>' +
          '<button type="button" class="ghost-btn" data-action="cancel-clear-saved">Cancel</button>'
        : '<button type="button" class="ghost-danger-btn" data-action="ask-clear-saved">Clear All</button>';

      dom.toolbar.innerHTML =
        '<div class="toolbar-row">' +
        '<div class="filter-groups">' +
        renderChipGroup(
          "savedSection",
          [
            { value: "All", label: "All Passes" },
            { value: "fests", label: "Fests" },
            { value: "certifications", label: "Certifications" },
            { value: "hackathons", label: "Hackathons" },
            { value: "corporate", label: "Corporate" },
            { value: "privateFests", label: "Private" },
            { value: "government", label: "Government" },
            { value: "fellowships", label: "Fellowships" },
            { value: "news", label: "News" }
          ],
          state.saved.section,
          "Saved filter"
        ) +
        "</div>" +
        '<div class="toolbar-right">' +
        '<span class="result-counter">' + entries.length + " passes</span>" +
        clearControls +
        "</div>" +
        "</div>";
    } else {
      dom.toolbar.innerHTML = "";
    }

    const summaryStrip =
      '<div class="pass-summary-strip">' +
      '<div class="bento-tile bento-tile--accent">' +
      '<div class="bento-tile-top"><span class="bento-icon"><i data-lucide="ticket"></i></span><span class="badge badge-hack">Active</span></div>' +
      '<div><div class="bento-num">' + allValid.length + '</div><div class="bento-title">Saved Events</div><div class="bento-sub">Across fests, certs &amp; hackathons</div></div>' +
      "</div>" +
      '<div class="bento-tile bento-tile--sky">' +
      '<div class="bento-tile-top"><span class="bento-icon"><i data-lucide="graduation-cap"></i></span><span class="badge badge-firstyear">Sem 1–2</span></div>' +
      '<div><div class="bento-num">' + firstYearSaved + '</div><div class="bento-title">1st-Year Eligible</div><div class="bento-sub">Freshman-friendly saved fests</div></div>' +
      "</div>" +
      '<button type="button" class="bento-tile bento-tile--violet" data-nav="survival">' +
      '<div class="bento-tile-top"><span class="bento-icon"><i data-lucide="wallet"></i></span><span class="badge">' + escapeHtml(budgetCity) + "</span></div>" +
      '<div><div class="bento-num">' + escapeHtml(formatINR(totals.total)) + '</div><div class="bento-title">Est. Trip Budget</div><div class="bento-sub">' + escapeHtml(formatINR(totals.perPerson)) + " per person &middot; Edit in Survival</div></div>" +
      "</button>" +
      "</div>";

    if (allValid.length === 0) {
      dom.contentRoot.innerHTML =
        summaryStrip +
        renderEmptyState(
          "No passes issued yet",
          "Bookmark any fest, certification, hackathon, or news brief to generate a digital ticket here.",
          '<button type="button" class="btn btn-primary btn-sm" data-nav="fests">Explore IIT Fests</button>'
        );
      return;
    }

    if (!entries.length) {
      dom.contentRoot.innerHTML =
        summaryStrip +
        renderEmptyState(
          "No saved passes match this filter",
          "Switch back to All Passes or clear your search term.",
          '<button type="button" class="btn btn-primary btn-sm" data-action="reset-filters">Reset Filters</button>'
        );
      return;
    }

    dom.contentRoot.innerHTML =
      summaryStrip +
      renderPassTools(allValid) +
      (state.pinnedRoute
        ? '<div class="panel-card" style="margin-bottom:16px;flex-direction:row;flex-wrap:wrap;align-items:center;justify-content:space-between;border-color:var(--border-accent)">' +
          '<div><div class="fact-label">Pinned Route</div><div style="font-family:var(--font-display);font-weight:700">' +
          escapeHtml(state.pinnedRoute.origin + " → " + state.pinnedRoute.dest) +
          '</div><div style="font-size:0.8rem;color:var(--text-muted)">Mode: ' + escapeHtml(state.pinnedRoute.mode) + " &middot; Split: " + escapeHtml(state.pinnedRoute.fare) + "/person</div></div>" +
          '<button type="button" class="ghost-btn" data-action="unpin-route">Unpin</button></div>'
        : "") +
      '<div class="ticket-grid">' +
      entries.map(function (e) { return renderTicketCard(e.section, e.item); }).join("") +
      "</div>";
  }

  function updateCompareBar() {
    if (!dom.compareBar) return;
    const count = state.compareIds.length;
    if (count === 0) {
      dom.compareBar.hidden = true;
      return;
    }
    dom.compareBar.hidden = false;
    dom.compareBarText.textContent = count + "/2 selected";
    dom.compareNowBtn.disabled = count < 2;
  }

  function toggleCompareItem(section, id) {
    const idx = state.compareIds.findIndex(function (c) {
      return c.section === section && c.id === id;
    });
    if (idx !== -1) {
      state.compareIds.splice(idx, 1);
    } else {
      if (state.compareIds.length >= 2) {
        showToast("Max 2 events can be compared at once");
        return;
      }
      state.compareIds.push({ section: section, id: id });
    }
    saveJSONDebounced(STORAGE_COMPARE, state.compareIds, 150);
    updateCompareBar();
    renderCurrentView();
  }

  function openCompareModal() {
    if (state.compareIds.length < 2 || !dom.compareOverlay) return;
    const a = findItem(state.compareIds[0].section, state.compareIds[0].id);
    const b = findItem(state.compareIds[1].section, state.compareIds[1].id);
    if (!a || !b) return;

    function row(label, valA, valB) {
      return (
        "<tr><th>" + escapeHtml(label) + "</th><td>" + escapeHtml(valA || "—") + "</td><td>" + escapeHtml(valB || "—") + "</td></tr>"
      );
    }

    dom.compareBody.innerHTML =
      '<table class="compare-table">' +
      "<thead><tr><th>Field</th><th>" + escapeHtml(a.name || a.title) + "</th><th>" + escapeHtml(b.name || b.title) + "</th></tr></thead>" +
      "<tbody>" +
      row("Organizer", a.organizer || a.institute || a.college || a.ministry, b.organizer || b.institute || b.college || b.ministry) +
      row("Category", a.type || a.stack || a.theme, b.type || b.stack || b.theme) +
      row("Fee", a.feeLabel || (a.isPaid ? "Paid" : "Free"), b.feeLabel || (b.isPaid ? "Paid" : "Free")) +
      row("Prize / Compensation", a.prizeOrChance || a.prizeGrant || a.compensationLabel || a.prizePool || "—", b.prizeOrChance || b.prizeGrant || b.compensationLabel || b.prizePool || "—") +
      row("Eligibility / Difficulty", (a.eligibilityLabel || a.eligibility || "All") + " · " + (a.difficulty || "—"), (b.eligibilityLabel || b.eligibility || "All") + " · " + (b.difficulty || "—")) +
      row("City / Mode", a.city || a.mode || a.format || a.venueMode, b.city || b.mode || b.format || b.venueMode) +
      row("Deadline", a.deadline || a.registrationDeadline || "Upcoming", b.deadline || b.registrationDeadline || "Upcoming") +
      row("Platform", a.platform || "Official Portal", b.platform || "Official Portal") +
      row("Status", getItemStatus(a.id), getItemStatus(b.id)) +
      "</tbody></table>";

    dom.compareOverlay.classList.add("is-open");
    dom.compareOverlay.setAttribute("aria-hidden", "false");
    hydrateIcons();
    if (dom.compareModal) dom.compareModal.focus();
  }

  function closeCompareModal() {
    if (!dom.compareOverlay) return;
    dom.compareOverlay.classList.remove("is-open");
    dom.compareOverlay.setAttribute("aria-hidden", "true");
  }

  /* ---------- Render Router ---------- */
  function renderCurrentView() {
    dom.navTabs.forEach(function (tabEl) {
      const active = tabEl.getAttribute("data-tab") === state.tab;
      tabEl.classList.toggle("is-active", active);
      tabEl.setAttribute("aria-selected", String(active));
    });

    dom.mobileBtns.forEach(function (btnEl) {
      const active = btnEl.getAttribute("data-tab") === state.tab;
      btnEl.classList.toggle("is-active", active);
      btnEl.setAttribute("aria-current", active ? "page" : "false");
    });

    switch (state.tab) {
      case "fests":
        renderFestsView();
        break;
      case "corporate":
        renderCorporateView();
        break;
      case "private":
        renderPrivateView();
        break;
      case "government":
        renderGovernmentView();
        break;
      case "fellowships":
        renderFellowshipsView();
        break;
      case "certifications":
        renderCertificationsView();
        break;
      case "hackathons":
        renderHackathonsView();
        break;
      case "survival":
        renderSurvivalView();
        break;
      case "travel":
        renderTravelView();
        break;
      case "news":
        renderNewsView();
        break;
      case "saved":
        renderSavedView();
        break;
      default:
        renderExploreView();
        break;
    }

    renderTicker();
    renderThumbBar();
    hydrateIcons();
    observeReveals();
  }

  function goToMode(mode) {
    const url = new URL(window.location.href);
    url.searchParams.set("mode", mode);
    window.location.href = url.toString();
  }

  function renderTicker() {
    const el = document.getElementById("cp-ticker");
    if (!el) return;
    const open = DATA.fests
      .map(function (f) { return { section: "fests", id: f.id, name: f.name, cd: getCountdown(f.deadline) }; })
      .concat(DATA.hackathons.map(function (h) {
        return { section: "hackathons", id: h.id, name: h.title, cd: getCountdown(h.registrationDeadline) };
      }))
      .filter(function (x) { return x.cd.days >= 0 && x.cd.state !== "upcoming"; })
      .sort(function (a, b) { return a.cd.diffMs - b.cd.diffMs; });
    el.hidden = open.length === 0;
    if (!open.length) return;
    const next = open[0];
    const week = open.filter(function (x) { return x.cd.days <= 7; }).length;
    const clock = new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Asia/Kolkata" });
    const html =
      '<span class="cp-tick-clock">IST ' + escapeHtml(clock) + "</span>" +
      '<button type="button" class="cp-tick-next" data-action="open" data-section="' + next.section + '" data-id="' + escapeHtml(next.id) + '">NEXT: ' +
      escapeHtml(next.name) + " · " + escapeHtml(next.cd.label) + "</button>" +
      '<span class="cp-tick-week">' + week + " closing this week</span>";
    if (el.innerHTML !== html) el.innerHTML = html;
  }

  function renderThumbBar() {
    const bar = document.getElementById("cp-thumb-bar");
    if (!bar) return;
    const listTabs = ["fests", "corporate", "private", "government", "fellowships", "hackathons"];
    const show = document.documentElement.dataset.cpMode === "lite" && listTabs.includes(state.tab);
    bar.hidden = !show;
    document.body.classList.toggle("has-thumb-bar", show);
    if (!show) return;
    function btn(action, label, active) {
      return '<button type="button" class="chip' + (active ? " is-active" : "") + '" data-action="' + action + '">' + label + "</button>";
    }
    let firstYear = "";
    if (state.tab === "fests") firstYear = btn("thumb-first-year", "1st Year", state.fests.eligibility === "1st-year");
    else if (state.tab !== "hackathons") firstYear = btn("thumb-first-year", "1st Year", state[state.tab].firstYear);
    bar.innerHTML =
      btn("toggle-closing-soon", "Closing Soon", state.closingSoonOnly) +
      firstYear +
      btn("thumb-filters", "Filters", false) +
      btn("thumb-full-hud", "Full HUD", false);
  }

  function switchTab(nextTab, skipHash) {
    if (!VALID_TABS.includes(nextTab)) return;
    state.tab = nextTab;
    state.saved.confirmClear = false;
    if (!skipHash && window.location.hash !== "#" + nextTab) {
      window.history.replaceState(null, "", "#" + nextTab);
    }
    renderCurrentView();
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  /* ---------- Detail Drawer ---------- */
  function openDrawer(section, id, triggerEl) {
    const item = findItem(section, id);
    if (!item) return;

    state.drawerItem = { section: section, id: id };
    state.lastTriggerEl = triggerEl || document.activeElement;

    const saved = isBookmarked(section, id);
    dom.drawerBookmarkBtn.classList.toggle("is-saved", saved);
    dom.drawerBookmarkBtn.setAttribute("aria-pressed", String(saved));
    dom.drawerBookmarkLabel.textContent = saved ? "Saved" : "Save";

    let eyebrowHtml = "";
    let bodyHtml = "";
    let footerHtml = "";

    if (section === "fests") {
      eyebrowHtml =
        '<span class="badge badge-fest">' + escapeHtml(item.type) + "</span>" +
        '<span class="badge ' + (item.eligibility === "1st-year" ? "badge-firstyear" : "") + '">' +
        (item.eligibility === "1st-year" ? "1st Yr / Sem 1–2" : "All Semesters") + "</span>" +
        renderCountdownBadge(item.deadline);

      bodyHtml =
        '<h2 id="drawer-title" class="drawer-title">' + escapeHtml(item.name) + "</h2>" +
        '<p class="drawer-subtitle">' + escapeHtml(item.institute) + " &middot; " + escapeHtml(item.city) + "</p>" +
        '<p class="drawer-summary">' + escapeHtml(item.summary) + "</p>" +
        '<div class="drawer-stats-grid">' +
        '<div class="drawer-stat"><span class="drawer-stat-label">Entry Fee</span><span class="drawer-stat-value" style="color:' + (item.isPaid ? "var(--paid-fg)" : "var(--free-fg)") + '">' + escapeHtml(item.feeLabel) + "</span></div>" +
        '<div class="drawer-stat"><span class="drawer-stat-label">Deadline</span><span class="drawer-stat-value">' + escapeHtml(item.deadline) + "</span></div>" +
        '<div class="drawer-stat"><span class="drawer-stat-label">Scale</span><span class="drawer-stat-value">' + escapeHtml(item.scale) + "</span></div>" +
        '<div class="drawer-stat"><span class="drawer-stat-label">Format</span><span class="drawer-stat-value">' + escapeHtml(item.edition) + "</span></div>" +
        "</div>" +
        '<div class="drawer-section"><h3 class="drawer-section-title">Flagship Events</h3><ul class="drawer-list">' +
        (item.flagshipEvents || []).map(function (ev) { return "<li>" + escapeHtml(ev) + "</li>"; }).join("") +
        "</ul></div>" +
        '<div class="drawer-section"><h3 class="drawer-section-title">Good To Know</h3><ul class="drawer-list">' +
        (item.highlights || []).map(function (hl) { return "<li>" + escapeHtml(hl) + "</li>"; }).join("") +
        "</ul></div>" +
        '<div class="drawer-note">Sample dates &amp; fee estimates — always verify final deadlines directly on the official portal before booking travel.</div>';

      footerHtml =
        '<div class="drawer-footer-group">' +
        '<button type="button" class="btn btn-secondary btn-sm" data-action="open-guide" data-city="' + escapeHtml(item.cityKey) + '"><i data-lucide="backpack"></i>Guide</button>' +
        '<button type="button" class="btn btn-secondary btn-sm" data-action="fest-ics" data-id="' + escapeHtml(item.id) + '"><i data-lucide="calendar-plus"></i>.ics</button>' +
        '<button type="button" class="btn btn-whatsapp btn-sm" data-action="whatsapp" data-id="' + escapeHtml(item.id) + '"><i data-lucide="message-circle"></i>WhatsApp</button>' +
        "</div>" +
        '<div class="drawer-footer-group">' +
        '<a class="btn btn-secondary btn-sm" href="' + escapeHtml(item.stayUrl) + '" target="_blank" rel="noopener noreferrer"><i data-lucide="bed-double"></i>Book Stay</a>' +
        '<a class="btn btn-primary btn-sm" href="' + escapeHtml(item.registerUrl) + '" target="_blank" rel="noopener noreferrer"><i data-lucide="external-link"></i>Register</a>' +
        "</div>";
    } else if (section === "certifications") {
      eyebrowHtml =
        '<span class="badge badge-cert">' + escapeHtml(item.stack) + "</span>" +
        '<span class="badge ' + (item.isPaid ? "badge-paid" : "badge-free") + '">' + escapeHtml(item.feeLabel) + "</span>";

      bodyHtml =
        '<h2 id="drawer-title" class="drawer-title">' + escapeHtml(item.title) + "</h2>" +
        '<p class="drawer-subtitle">' + escapeHtml(item.provider) + "</p>" +
        '<p class="drawer-summary">' + escapeHtml(item.summary) + "</p>" +
        '<div class="drawer-stats-grid">' +
        '<div class="drawer-stat"><span class="drawer-stat-label">Level</span><span class="drawer-stat-value">' + escapeHtml(item.level) + "</span></div>" +
        '<div class="drawer-stat"><span class="drawer-stat-label">Format</span><span class="drawer-stat-value">' + escapeHtml(item.format) + "</span></div>" +
        '<div class="drawer-stat"><span class="drawer-stat-label">Duration</span><span class="drawer-stat-value">' + escapeHtml(item.duration) + "</span></div>" +
        '<div class="drawer-stat"><span class="drawer-stat-label">Fee</span><span class="drawer-stat-value">' + escapeHtml(item.feeLabel) + "</span></div>" +
        "</div>" +
        '<div class="drawer-section"><h3 class="drawer-section-title">Syllabus Highlights</h3><ul class="drawer-list">' +
        (item.syllabus || []).map(function (s) { return "<li>" + escapeHtml(s) + "</li>"; }).join("") +
        "</ul></div>" +
        '<div class="drawer-section"><h3 class="drawer-section-title">Prerequisites &amp; Credential</h3><ul class="drawer-list">' +
        "<li><strong>Prerequisites:</strong> " + escapeHtml(item.prerequisites) + "</li>" +
        "<li><strong>Certificate:</strong> " + escapeHtml(item.certificateNote) + "</li>" +
        "</ul></div>";

      footerHtml =
        '<button type="button" class="btn btn-secondary btn-sm" data-action="copy-summary"><i data-lucide="copy"></i>Copy Syllabus</button>' +
        '<a class="btn btn-primary btn-sm" href="' + escapeHtml(item.enrollUrl) + '" target="_blank" rel="noopener noreferrer"><i data-lucide="external-link"></i>Enroll / Register</a>';
    } else if (section === "hackathons") {
      eyebrowHtml =
        '<span class="badge">' + escapeHtml(item.mode) + "</span>" +
        renderCountdownBadge(item.registrationDeadline);

      bodyHtml =
        '<h2 id="drawer-title" class="drawer-title">' + escapeHtml(item.title) + "</h2>" +
        '<p class="drawer-subtitle">' + escapeHtml(item.organizer) + " &middot; " + escapeHtml(item.location) + "</p>" +
        '<p class="drawer-summary">' + escapeHtml(item.summary) + "</p>" +
        '<div class="drawer-stats-grid">' +
        '<div class="drawer-stat"><span class="drawer-stat-label">Prize Pool</span><span class="drawer-stat-value" style="color:var(--accent)">' + escapeHtml(item.prizePool) + "</span></div>" +
        '<div class="drawer-stat"><span class="drawer-stat-label">Team Size</span><span class="drawer-stat-value">' + escapeHtml(item.teamSize) + "</span></div>" +
        '<div class="drawer-stat"><span class="drawer-stat-label">Registration Closes</span><span class="drawer-stat-value">' + escapeHtml(formatDateTime(item.registrationDeadline)) + "</span></div>" +
        '<div class="drawer-stat"><span class="drawer-stat-label">Event Window</span><span class="drawer-stat-value">' + escapeHtml(formatDateShort(item.eventStart)) + " – " + escapeHtml(formatDateShort(item.eventEnd)) + "</span></div>" +
        "</div>" +
        '<div class="drawer-section"><h3 class="drawer-section-title">Tracks</h3><div class="card-tags" style="margin-top:0">' +
        (item.tracks || []).map(function (t) { return '<span class="tag">' + escapeHtml(t) + "</span>"; }).join("") +
        "</div></div>" +
        '<div class="drawer-section"><h3 class="drawer-section-title">Eligibility &amp; Highlights</h3><ul class="drawer-list">' +
        "<li><strong>Eligibility:</strong> " + escapeHtml(item.eligibility) + "</li>" +
        (item.highlights || []).map(function (hl) { return "<li>" + escapeHtml(hl) + "</li>"; }).join("") +
        "</ul></div>";

      footerHtml =
        '<div class="drawer-footer-group">' +
        '<button type="button" class="btn btn-primary btn-sm" data-action="hack-ics" data-id="' + escapeHtml(item.id) + '" data-ics-kind="deadline"><i data-lucide="calendar-plus"></i>Deadline .ics</button>' +
        '<button type="button" class="btn btn-secondary btn-sm" data-action="hack-ics" data-id="' + escapeHtml(item.id) + '" data-ics-kind="event"><i data-lucide="calendar"></i>Event .ics</button>' +
        "</div>" +
        '<a class="btn btn-secondary btn-sm" href="' + escapeHtml(item.officialUrl) + '" target="_blank" rel="noopener noreferrer"><i data-lucide="external-link"></i>Portal</a>';
    } else if (SECTION_LABELS[section]) {
      // Previously these four card types opened an empty drawer.
      eyebrowHtml =
        '<span class="badge badge-hack">' + escapeHtml(SECTION_LABELS[section]) + "</span>" +
        (item.deadline ? renderCountdownBadge(item.deadline) : "");
      const stats = [
        ["Deadline", item.deadline],
        ["Fee", item.feeLabel],
        ["Eligibility", item.eligibilityLabel || item.eligibility],
        ["Prize / Pay", item.prizeOrChance || item.prizeGrant || item.compensationLabel],
        ["Format", item.format || item.venueMode || item.city],
        ["Dates", item.dates || item.examDate]
      ].filter(function (s) { return s[1]; });
      bodyHtml =
        '<h2 id="drawer-title" class="drawer-title">' + escapeHtml(item.title || item.name) + "</h2>" +
        '<p class="drawer-subtitle">' + escapeHtml(item.organizer || item.college || item.ministry || "") + "</p>" +
        '<p class="drawer-summary">' + escapeHtml(item.summary) + "</p>" +
        '<div class="drawer-stats-grid">' +
        stats.map(function (s) {
          return '<div class="drawer-stat"><span class="drawer-stat-label">' + escapeHtml(s[0]) + '</span><span class="drawer-stat-value">' + escapeHtml(s[1]) + "</span></div>";
        }).join("") +
        "</div>";
      footerHtml =
        '<button type="button" class="btn btn-secondary btn-sm" data-action="event-ics" data-section="' + escapeHtml(section) + '" data-id="' + escapeHtml(item.id) + '"><i data-lucide="calendar-plus"></i>.ics</button>' +
        '<a class="btn btn-primary btn-sm" href="' + escapeHtml(safeUrl(item.registerUrl || item.portalUrl)) + '" target="_blank" rel="noopener noreferrer"><i data-lucide="external-link"></i>Open Portal</a>';
    } else if (section === "news") {
      eyebrowHtml =
        '<span class="badge badge-news">' + escapeHtml(item.topic) + "</span>" +
        '<span class="badge">' + escapeHtml(item.readTime) + "</span>";

      bodyHtml =
        '<h2 id="drawer-title" class="drawer-title">' + escapeHtml(item.title) + "</h2>" +
        '<p class="drawer-subtitle">' + escapeHtml(item.source) + " &middot; " + escapeHtml(formatDateShort(item.date)) + "</p>" +
        '<div class="drawer-section article-body" style="border-top:0;padding-top:14px">' +
        (item.body || [item.summary]).map(function (p) { return "<p>" + escapeHtml(p) + "</p>"; }).join("") +
        "</div>" +
        '<div class="drawer-section"><h3 class="drawer-section-title">Key Takeaways</h3><ul class="drawer-list">' +
        (item.takeaways || []).map(function (tk) { return "<li>" + escapeHtml(tk) + "</li>"; }).join("") +
        "</ul></div>";

      footerHtml =
        '<button type="button" class="btn btn-secondary btn-sm" data-action="copy-summary"><i data-lucide="copy"></i>Copy Takeaways</button>' +
        '<a class="btn btn-primary btn-sm" href="' + escapeHtml(item.officialUrl) + '" target="_blank" rel="noopener noreferrer"><i data-lucide="external-link"></i>Reference</a>';
    }

    dom.drawerEyebrow.innerHTML = eyebrowHtml;
    dom.drawerBody.innerHTML = bodyHtml;
    dom.drawerFooter.innerHTML = footerHtml;
    dom.drawerBody.scrollTop = 0;

    dom.drawerOverlay.classList.add("is-open");
    dom.drawerOverlay.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    hydrateIcons();
    dom.drawer.focus();
  }

  function closeDrawer() {
    if (!dom.drawerOverlay.classList.contains("is-open")) return;
    dom.drawerOverlay.classList.remove("is-open");
    dom.drawerOverlay.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    state.drawerItem = null;
    if (state.lastTriggerEl && typeof state.lastTriggerEl.focus === "function") {
      state.lastTriggerEl.focus();
    }
  }

  /* ---------- Creator Note Modal ("AA" Badge) ---------- */
  function openCreatorModal() {
    if (!dom.creatorOverlay) return;
    dom.creatorOverlay.classList.add("is-open");
    dom.creatorOverlay.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    hydrateIcons();
    if (dom.creatorModal) dom.creatorModal.focus();
  }

  function closeCreatorModal() {
    if (!dom.creatorOverlay || !dom.creatorOverlay.classList.contains("is-open")) return;
    dom.creatorOverlay.classList.remove("is-open");
    dom.creatorOverlay.setAttribute("aria-hidden", "true");
    if (!dom.drawerOverlay.classList.contains("is-open")) {
      document.body.style.overflow = "";
    }
    if (dom.creatorBadge) dom.creatorBadge.focus();
  }

  function copyDrawerSummary() {
    if (!state.drawerItem) return;
    const section = state.drawerItem.section;
    const item = findItem(section, state.drawerItem.id);
    if (!item) return;

    const lines = [(item.name || item.title) + " — CampusPulse", item.summary || ""];
    if (section === "certifications") {
      lines.push("Stack: " + item.stack + " | Fee: " + item.feeLabel + " | Enroll: " + item.enrollUrl);
      lines.push("Syllabus: " + (item.syllabus || []).join("; "));
    } else if (section === "news") {
      lines.push("Takeaways: " + (item.takeaways || []).join(" | "));
    }
    copyTextSafe(lines.join("\n"), "Copied to clipboard");
  }

  /* ---------- Event Delegation ---------- */
  function bindEvents() {
    dom.searchInput.setAttribute("maxlength", "120");
    let searchTimer = null;
    dom.searchInput.addEventListener("input", function (e) {
      const rawVal = String(e.target.value || "").slice(0, 120);
      state.query = rawVal;
      dom.searchClear.hidden = state.query.length === 0;
      if (searchTimer) window.clearTimeout(searchTimer);
      searchTimer = window.setTimeout(function () {
        searchTimer = null;
        if (state.tab === "survival" || state.tab === "travel") {
          switchTab("explore");
        } else {
          renderCurrentView();
        }
      }, 140);
    });

    dom.searchClear.addEventListener("click", function () {
      state.query = "";
      dom.searchInput.value = "";
      dom.searchClear.hidden = true;
      dom.searchInput.focus();
      renderCurrentView();
    });

    document.addEventListener("click", function (e) {
      // Tactical Hologram Command Center interactions
      const hudCat = e.target.closest("[data-hud-cat]");
      if (hudCat) {
        window.CP_HUD_STATE.activeCategory = hudCat.getAttribute("data-hud-cat");
        window.CP_HUD_STATE.viewLevel = "tier1";
        window.CP_HUD_STATE.selectedItemId = null;
        renderCurrentView();
        return;
      }
      const hudSel = e.target.closest("[data-hud-select]");
      if (hudSel) {
        window.CP_HUD_STATE.selectedItemId = hudSel.getAttribute("data-hud-select");
        window.CP_HUD_STATE.viewLevel = "tier2";
        renderCurrentView();
        return;
      }
      const hudTier = e.target.closest("[data-hud-tier]");
      if (hudTier) {
        window.CP_HUD_STATE.viewLevel = hudTier.getAttribute("data-hud-tier");
        renderCurrentView();
        return;
      }
      const hudAct = e.target.closest("[data-hud-action]");
      if (hudAct) {
        const a = hudAct.getAttribute("data-hud-action");
        const o = window.CP_HUD_STATE.orbit;
        if (a === "zoom-in") o.zoom = Math.min(1.4, o.zoom + 0.1);
        if (a === "zoom-out") o.zoom = Math.max(0.75, o.zoom - 0.1);
        if (a === "bottom-view") o.mode = o.mode === "bottom" ? "default" : "bottom";
        if (a === "reset") {
          o.yaw = 0;
          o.pitch = 18;
          o.zoom = 1;
          o.mode = "default";
        }
        if (a === "back") {
          window.CP_HUD_STATE.viewLevel = window.CP_HUD_STATE.viewLevel === "tier3" ? "tier2" : "tier1";
        }
        renderCurrentView();
        return;
      }

      // Allow external links inside clickable cards to open directly without triggering drawer
      if (e.target.closest("[data-stop-card]")) {
        e.stopPropagation();
        return;
      }

      const certModeBtn = e.target.closest("[data-cert-mode]");
      if (certModeBtn) {
        state.certifications.paidMode = certModeBtn.getAttribute("data-cert-mode");
        renderCurrentView();
        return;
      }

      const tabBtn = e.target.closest("[data-tab]");
      if (tabBtn) {
        switchTab(tabBtn.getAttribute("data-tab"));
        return;
      }

      const navBtn = e.target.closest("[data-nav]");
      if (navBtn) {
        e.preventDefault();
        switchTab(navBtn.getAttribute("data-nav"));
        return;
      }

      const toggleBtn = e.target.closest("[data-toggle-filter]");
      if (toggleBtn) {
        const parts = toggleBtn.getAttribute("data-toggle-filter").split(":");
        const sec = parts[0];
        const key = parts[1];
        if (state[sec] && typeof state[sec][key] === "boolean") {
          state[sec][key] = !state[sec][key];
          renderCurrentView();
        }
        return;
      }

      const chipBtn = e.target.closest("[data-filter-group]");
      if (chipBtn) {
        const group = chipBtn.getAttribute("data-filter-group");
        const val = chipBtn.getAttribute("data-filter-value");
        if (group === "checklistCat") state.survival.checklistFilter = val;
        if (group === "routeModePref") state.travel.modePref = val;
        if (group === "festElig") state.fests.eligibility = val;
        if (group === "festFee") state.fests.fee = val;
        if (group === "festType") state.fests.type = val;
        if (group === "corpFormat") state.corporate.format = val;
        if (group === "corpPerk") state.corporate.perk = val;
        if (group === "privType") state.private.type = val;
        if (group === "govPerk") state.government.perk = val;
        if (group === "felComp") state.fellowships.comp = val;
        if (group === "felType") state.fellowships.type = val;
        if (group === "certLevel") state.certifications.level = val;
        if (group === "hackMode") state.hackathons.mode = val;
        if (group === "newsTopic") state.news.topic = val;
        if (group === "savedSection") {
          state.saved.section = val;
          state.saved.confirmClear = false;
        }
        renderCurrentView();
        return;
      }

      const actionEl = e.target.closest("[data-action]");
      if (actionEl) {
        const action = actionEl.getAttribute("data-action");
        if (action === "bookmark") {
          e.stopPropagation();
          toggleBookmark(actionEl.getAttribute("data-section"), actionEl.getAttribute("data-id"));
          return;
        }
        if (action === "toggle-compare") {
          e.stopPropagation();
          toggleCompareItem(actionEl.getAttribute("data-section"), actionEl.getAttribute("data-id"));
          return;
        }
        if (action === "toggle-closing-soon") {
          state.closingSoonOnly = !state.closingSoonOnly;
          renderCurrentView();
          return;
        }
        if (action === "toggle-nocoding") {
          state.noCodingOnly = !state.noCodingOnly;
          renderCurrentView();
          return;
        }
        if (action === "copy-team-invite") {
          e.stopPropagation();
          const sec = actionEl.getAttribute("data-section");
          const item = findItem(sec, actionEl.getAttribute("data-id"));
          if (item) {
            const roles = state.teamRoles[item.id] || ["Any Role"];
            const msg = [
              "Team Invite: *" + (item.name || item.title) + "*",
              "Deadline: " + (item.deadline || item.registrationDeadline || "TBA"),
              "Needed Roles: " + roles.join(", "),
              "Register: " + (item.registerUrl || item.portalUrl || item.officialUrl || "")
            ].join("\n");
            copyTextSafe(msg, "Team invite copied for WhatsApp!");
          }
          return;
        }
        if (action === "pin-route") {
          state.pinnedRoute = {
            origin: actionEl.getAttribute("data-origin") || "",
            dest: actionEl.getAttribute("data-dest") || "",
            mode: actionEl.getAttribute("data-mode") || "Cheapest",
            fare: actionEl.getAttribute("data-fare") || "—"
          };
          saveJSONDebounced(STORAGE_PINNED_ROUTE, state.pinnedRoute, 150);
          showToast("Route pinned to My Pass!");
          return;
        }
        if (action === "unpin-route") {
          state.pinnedRoute = null;
          saveJSONDebounced(STORAGE_PINNED_ROUTE, null, 150);
          renderCurrentView();
          return;
        }
        if (action === "copy-squad-brief") {
          const city = actionEl.getAttribute("data-city") || state.survival.city;
          const g = DATA.cityGuides[city];
          const checkedItems = DATA.survivalChecklist
            .filter(function (it) { return Boolean(state.checklist[it.id]); })
            .map(function (it) { return "✓ " + it.label; });
          const brief = [
            "CampusPulse Squad Brief — " + (g ? g.cityName + " (" + g.instituteLabel + ")" : city),
            state.pinnedRoute ? "Route: " + state.pinnedRoute.origin + " → " + state.pinnedRoute.dest + " (" + state.pinnedRoute.mode + ")" : "Route: Not pinned yet",
            "Packed Checklist (" + checkedItems.length + "/" + DATA.survivalChecklist.length + "):",
            checkedItems.length ? checkedItems.join("\n") : "No items checked yet."
          ].join("\n");
          copyTextSafe(brief, "Squad Brief copied!");
          return;
        }
        if (action === "cycle-status") {
          e.stopPropagation();
          cycleItemStatus(actionEl.getAttribute("data-id"), actionEl.getAttribute("data-section"));
          return;
        }
        if (action === "event-ics") {
          e.stopPropagation();
          if (!e.isTrusted) return;
          const sec = actionEl.getAttribute("data-section");
          const item = findItem(sec, actionEl.getAttribute("data-id"));
          const ok = window.CampusICS && window.CampusICS.downloadEventICS(item, sec);
          if (ok) showToast("Calendar invite (.ics) downloaded");
          return;
        }
        if (action === "fest-ics") {
          e.stopPropagation();
          if (!e.isTrusted) return;
          const fest = findItem("fests", actionEl.getAttribute("data-id"));
          const ok = window.CampusICS && window.CampusICS.downloadFestICS(fest, "deadline");
          if (ok) showToast("Fest deadline invite (.ics) downloaded");
          return;
        }
        if (action === "hack-ics") {
          e.stopPropagation();
          if (!e.isTrusted) return;
          const hack = findItem("hackathons", actionEl.getAttribute("data-id"));
          const kind = actionEl.getAttribute("data-ics-kind") || "deadline";
          const ok = window.CampusICS && window.CampusICS.downloadHackathonICS(hack, kind);
          if (ok) showToast("Hackathon invite (.ics) downloaded");
          return;
        }
        if (action === "whatsapp") {
          e.stopPropagation();
          copyFestForWhatsApp(findItem("fests", actionEl.getAttribute("data-id")));
          return;
        }
        if (action === "open-guide") {
          e.stopPropagation();
          closeDrawer();
          const city = actionEl.getAttribute("data-city");
          if (city && DATA.cityGuides[city]) {
            state.survival.city = city;
            state.fests.city = city;
          }
          switchTab("survival");
          return;
        }
        if (action === "hub-city") {
          const city = actionEl.getAttribute("data-city");
          if (city && DATA.cityGuides[city]) {
            state.fests.city = city;
            state.survival.city = city;
            switchTab("survival");
            showToast("Filtered to " + DATA.cityGuides[city].cityName + " & opened Survival Guide");
          }
          return;
        }
        if (action === "view-city-fests") {
          state.fests.city = actionEl.getAttribute("data-city") || "All";
          switchTab("fests");
          return;
        }
        if (action === "clear-fest-city") {
          state.fests.city = "All";
          renderCurrentView();
          return;
        }
        if (action === "plan-route-to") {
          const city = actionEl.getAttribute("data-city") || "mumbai";
          state.travel.destType = "city";
          state.travel.destValue = city;
          switchTab("travel");
          return;
        }
        if (action === "quick-gps") {
          switchTab("travel");
          triggerGPSDetection();
          return;
        }
        if (action === "detect-gps") {
          triggerGPSDetection();
          return;
        }
        if (action === "first-year-picks") {
          state.fests.eligibility = "1st-year";
          state.fests.city = "All";
          switchTab("fests");
          return;
        }
        if (action === "free-certs-jump") {
          state.certifications.paidMode = "free";
          switchTab("certifications");
          return;
        }
        if (action === "autofill-budget") {
          const city = actionEl.getAttribute("data-city");
          const guide = DATA.cityGuides[city];
          if (guide && guide.avgBudget) {
            state.budget = {
              cityKey: city,
              transport: guide.avgBudget.transport,
              stayPerNight: guide.avgBudget.stayPerNight,
              nights: guide.avgBudget.nights,
              foodPerDay: guide.avgBudget.foodPerDay,
              days: guide.avgBudget.days,
              passFee: guide.avgBudget.passFee,
              groupSize: state.budget.groupSize || 1
            };
            saveJSON(STORAGE_BUDGET, state.budget);
            renderCurrentView();
            showToast("Loaded " + guide.cityName + " student budget average");
          }
          return;
        }
        if (action === "reset-checklist") {
          state.checklist = {};
          saveJSON(STORAGE_CHECKLIST, state.checklist);
          renderCurrentView();
          showToast("Survival checklist reset");
          return;
        }
        if (action === "open") {
          e.stopPropagation();
          openDrawer(actionEl.getAttribute("data-section"), actionEl.getAttribute("data-id"), actionEl);
          return;
        }
        if (action === "reset-search") {
          state.query = "";
          dom.searchInput.value = "";
          dom.searchClear.hidden = true;
          renderCurrentView();
          return;
        }
        if (action === "reset-filters") {
          state.query = "";
          dom.searchInput.value = "";
          dom.searchClear.hidden = true;
          state.fests = { type: "All", eligibility: "All", fee: "All", city: "All", sort: "deadline" };
          state.corporate = { firstYear: false, freeOnly: false, format: "All", perk: "All" };
          state.private = { firstYear: false, freeOnly: false, type: "All" };
          state.government = { firstYear: false, freeOnly: false, perk: "All" };
          state.fellowships = { firstYear: false, freeOnly: false, type: "All", comp: "All" };
          state.certifications.level = "All";
          state.certifications.stack = "All";
          state.hackathons = { mode: "All", track: "All", sort: "deadline" };
          state.closingSoonOnly = false;
          state.noCodingOnly = false;
          state.cityFilter = "All";
          saveJSON(STORAGE_CITY_FILTER, "All");
          state.news = { topic: "All", sort: "latest" };
          state.saved.section = "All";
          renderCurrentView();
          return;
        }
        if (action === "pass-ics") {
          if (!e.isTrusted) return;
          const ok = window.CampusICS && window.CampusICS.downloadPassICS(getAllSaved());
          showToast(ok ? "Pass calendar (.ics) downloaded" : "No upcoming dates to export");
          return;
        }
        if (action === "pass-share") {
          const text = buildPassSummary();
          if (navigator.share) {
            navigator.share({ text: text }).catch(function (err) {
              if (!err || err.name !== "AbortError") copyTextSafe(text, "Pass summary copied");
            });
          } else {
            copyTextSafe(text, "Pass summary copied");
          }
          return;
        }
        if (action === "thumb-first-year") {
          if (state.tab === "fests") {
            state.fests.eligibility = state.fests.eligibility === "1st-year" ? "All" : "1st-year";
          } else {
            const key = state.tab === "privateFests" ? "private" : state.tab;
            if (state[key]) state[key].firstYear = !state[key].firstYear;
          }
          renderCurrentView();
          return;
        }
        if (action === "thumb-filters") {
          dom.toolbar.scrollIntoView({ behavior: "smooth", block: "center" });
          return;
        }
        if (action === "thumb-full-hud") {
          goToMode("full");
          return;
        }
        if (action === "ask-clear-saved") {
          state.saved.confirmClear = true;
          renderCurrentView();
          return;
        }
        if (action === "cancel-clear-saved") {
          state.saved.confirmClear = false;
          renderCurrentView();
          return;
        }
        if (action === "confirm-clear-saved") {
          state.bookmarks = [];
          state.saved.confirmClear = false;
          saveJSON(STORAGE_BOOKMARKS, state.bookmarks);
          updateCounts();
          showToast("All passes cleared");
          renderCurrentView();
          return;
        }
        if (action === "copy-summary") {
          copyDrawerSummary();
          return;
        }
      }
    });

    // Live budget inputs + route calc + inline validation + checklist persistence
    document.addEventListener("input", function (e) {
      const bf = e.target.closest("[data-budget-field]");
      if (!bf) return;
      const field = bf.getAttribute("data-budget-field");
      const minVal = field === "days" || field === "groupSize" ? 1 : 0;
      const maxVal = field === "days" || field === "groupSize" ? 30 : 100000;
      const rawNum = Number(bf.value);
      const isValid = bf.value !== "" && Number.isFinite(rawNum) && rawNum >= minVal && rawNum <= maxVal;
      bf.classList.toggle("is-invalid", !isValid);
      bf.setAttribute("aria-invalid", String(!isValid));

      state.budget[field] = clampNum(bf.value, minVal, maxVal, minVal);
      state.budget.cityKey = state.survival.city;
      saveJSONDebounced(STORAGE_BUDGET, state.budget, 150);

      const totals = computeBudgetTotals();
      const totalEl = document.getElementById("budget-total-val");
      const personEl = document.getElementById("budget-person-val");
      const grpEl = document.getElementById("budget-group-val");
      if (totalEl) totalEl.textContent = formatINR(totals.total);
      if (personEl) personEl.textContent = formatINR(totals.perPerson);
      if (grpEl) grpEl.textContent = String(totals.groupSize);
    });

    document.addEventListener("change", function (e) {
      const rc = e.target.closest("[data-route-calc]");
      if (rc) {
        const k = rc.getAttribute("data-route-calc");
        state.travel[k] = clampNum(rc.value, k === "squadSize" ? 1 : 15, k === "squadSize" ? 10 : 120, k === "squadSize" ? 2 : 45);
        renderCurrentView();
        return;
      }

      const roleChk = e.target.closest("[data-team-role-id]");
      if (roleChk) {
        const id = roleChk.getAttribute("data-team-role-id");
        const role = roleChk.value;
        const cur = Array.isArray(state.teamRoles[id]) ? state.teamRoles[id].slice() : [];
        if (roleChk.checked && !cur.includes(role)) cur.push(role);
        if (!roleChk.checked) {
          const i = cur.indexOf(role);
          if (i !== -1) cur.splice(i, 1);
        }
        state.teamRoles[id] = cur;
        saveJSONDebounced(STORAGE_TEAM_ROLES, state.teamRoles, 150);
        const summarySpan = roleChk.closest(".team-roles-details").querySelector("summary span");
        if (summarySpan) summarySpan.textContent = "Team Roles Needed (" + cur.length + ")";
        return;
      }

      const chk = e.target.closest("[data-checklist-id]");
      if (chk) {
        const id = chk.getAttribute("data-checklist-id");
        state.checklist[id] = Boolean(chk.checked);
        saveJSONDebounced(STORAGE_CHECKLIST, state.checklist, 150);
        const row = chk.closest(".check-row");
        if (row) row.classList.toggle("is-checked", Boolean(chk.checked));
        const total = DATA.survivalChecklist.length;
        const done = DATA.survivalChecklist.filter(function (it) { return Boolean(state.checklist[it.id]); }).length;
        const lbl = document.getElementById("checklist-progress-label");
        const fill = document.getElementById("checklist-progress-fill");
        if (lbl) lbl.textContent = done + "/" + total + " Packed";
        if (fill) fill.style.width = (total ? Math.round((done / total) * 100) : 0) + "%";
        return;
      }

      const sortSel = e.target.closest("[data-sort]");
      if (sortSel) {
        const key = sortSel.getAttribute("data-sort");
        if (key === "fests") state.fests.sort = sortSel.value;
        if (key === "certStack") state.certifications.stack = sortSel.value;
        if (key === "hackathons") state.hackathons.sort = sortSel.value;
        if (key === "hackTrack") state.hackathons.track = sortSel.value;
        if (key === "news") state.news.sort = sortSel.value;
        renderCurrentView();
        return;
      }

      const actSel = e.target.closest("[data-action-select]");
      if (actSel) {
        const kind = actSel.getAttribute("data-action-select");
        if (kind === "city-filter") {
          state.cityFilter = actSel.value;
          saveJSONDebounced(STORAGE_CITY_FILTER, state.cityFilter, 150);
          renderCurrentView();
          return;
        }
        if (kind === "guide-city") {
          state.survival.city = actSel.value;
          state.fests.city = actSel.value;
          renderCurrentView();
          return;
        }
        if (kind === "route-origin") {
          state.travel.originKey = actSel.value;
          renderCurrentView();
          return;
        }
        if (kind === "route-dest") {
          const parts = actSel.value.split(":");
          state.travel.destType = parts[0] === "fest" ? "fest" : "city";
          state.travel.destValue = parts.slice(1).join(":");
          renderCurrentView();
          return;
        }
      }
    });

    // Drawer controls
    dom.drawerCloseBtn.addEventListener("click", closeDrawer);
    dom.drawerBookmarkBtn.addEventListener("click", function () {
      if (!state.drawerItem) return;
      toggleBookmark(state.drawerItem.section, state.drawerItem.id);
    });
    dom.drawerOverlay.addEventListener("click", function (e) {
      if (e.target === dom.drawerOverlay) closeDrawer();
    });

    // Creator badge ("AA") & creator_note.txt modal controls
    if (dom.creatorBadge) {
      dom.creatorBadge.addEventListener("click", openCreatorModal);
    }
    if (dom.creatorClose) {
      dom.creatorClose.addEventListener("click", closeCreatorModal);
    }
    if (dom.creatorDone) {
      dom.creatorDone.addEventListener("click", closeCreatorModal);
    }
    if (dom.creatorOverlay) {
      dom.creatorOverlay.addEventListener("click", function (e) {
        if (e.target === dom.creatorOverlay) closeCreatorModal();
      });
    }
    if (dom.creatorCopy && dom.creatorNoteText) {
      dom.creatorCopy.addEventListener("click", function () {
        copyTextSafe(dom.creatorNoteText.textContent.trim(), "creator_note.txt copied!");
      });
    }

    if (dom.compareNowBtn) dom.compareNowBtn.addEventListener("click", openCompareModal);
    if (dom.compareClearBtn) {
      dom.compareClearBtn.addEventListener("click", function () {
        state.compareIds = [];
        saveJSONDebounced(STORAGE_COMPARE, state.compareIds, 150);
        updateCompareBar();
        renderCurrentView();
      });
    }
    if (dom.compareClose) dom.compareClose.addEventListener("click", closeCompareModal);
    if (dom.compareOverlay) {
      dom.compareOverlay.addEventListener("click", function (e) {
        if (e.target === dom.compareOverlay) closeCompareModal();
      });
    }

    // Tactical 3D mouse drag orbit
    let draggingOrbit = false;
    let dragStartX = 0;
    let dragStartY = 0;
    document.addEventListener("mousedown", function (e) {
      if (!e.target.closest("#tactical-viewport")) return;
      draggingOrbit = true;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
    });
    document.addEventListener("mousemove", function (e) {
      if (!draggingOrbit) return;
      const o = window.CP_HUD_STATE.orbit;
      o.yaw = Math.max(-28, Math.min(28, o.yaw + (e.clientX - dragStartX) * 0.18));
      o.pitch = Math.max(-25, Math.min(35, o.pitch - (e.clientY - dragStartY) * 0.15));
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      const plane = document.getElementById("tactical-3d-plane");
      if (plane) {
        const pitch = o.mode === "bottom" ? -65 : o.pitch;
        plane.style.transform = "rotateX(" + pitch + "deg) rotateY(" + o.yaw + "deg) scale(" + o.zoom.toFixed(2) + ")";
      }
    });
    document.addEventListener("mouseup", function () {
      draggingOrbit = false;
    });

    // Keyboard shortcuts + Enter/Space on SVG map hub pins
    document.addEventListener("keydown", function (e) {
      // The boot intro owns the keyboard while it is on screen.
      const boot = document.getElementById("boot-intro");
      if (boot && !boot.hidden) return;

      if (e.key === "Escape") {
        if (dom.compareOverlay && dom.compareOverlay.classList.contains("is-open")) {
          closeCompareModal();
          return;
        }
        if (dom.creatorOverlay && dom.creatorOverlay.classList.contains("is-open")) {
          closeCreatorModal();
          return;
        }
        if (dom.drawerOverlay.classList.contains("is-open")) {
          closeDrawer();
          return;
        }
        const stage = document.getElementById("jarvis-stage-overlay");
        if (stage && !stage.hidden) {
          stage.hidden = true;
          return;
        }
        const brief = document.getElementById("brief-drawer");
        if (brief && !brief.hidden) {
          document.getElementById("brief-close-btn").click();
          return;
        }
        if (state.query) {
          dom.searchClear.click();
          dom.searchInput.blur();
          return;
        }
      }

      if ((e.key === "Enter" || e.key === " ") && e.target && e.target.matches && e.target.matches(".map-hub-node")) {
        e.preventDefault();
        const city = e.target.getAttribute("data-city");
        if (city && DATA.cityGuides[city]) {
          state.fests.city = city;
          state.survival.city = city;
          switchTab("survival");
          showToast("Filtered to " + DATA.cityGuides[city].cityName + " & opened Survival Guide");
        }
        return;
      }

      const tag = (document.activeElement && document.activeElement.tagName) || "";
      const typing = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
      const plain = !typing && !e.ctrlKey && !e.metaKey && !e.altKey;
      const overlayOpen = document.querySelector(".drawer-overlay.is-open, .creator-modal-overlay.is-open");
      if (plain && !overlayOpen && (e.key === "[" || e.key === "]")) {
        const step = e.key === "]" ? 1 : -1;
        switchTab(VALID_TABS[(VALID_TABS.indexOf(state.tab) + step + VALID_TABS.length) % VALID_TABS.length]);
        return;
      }
      if (plain && e.key === "?") {
        showToast("/ search · [ ] tabs · Esc close · B orbit view");
        return;
      }
      if ((e.key === "b" || e.key === "B") && plain) {
        const o = window.CP_HUD_STATE.orbit;
        o.mode = o.mode === "bottom" ? "default" : "bottom";
        renderCurrentView();
        return;
      }

      if ((e.key === "/" && !typing) || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k")) {
        e.preventDefault();
        dom.searchInput.focus();
        dom.searchInput.select();
      }
    });

    window.addEventListener("hashchange", function () {
      const next = readInitialTab();
      if (next !== state.tab) switchTab(next, true);
    });
  }

  /* ---------- Live Countdown Refresh ---------- */
  function refreshCountdowns() {
    document.querySelectorAll("[data-countdown]").forEach(function (el) {
      const iso = el.getAttribute("data-countdown");
      const cd = getCountdown(iso);
      el.classList.remove("badge-urgent-red", "badge-urgent-amber", "badge-open-green", "badge-closed");
      el.classList.add(countdownClass(cd));
      const span = el.querySelector("span");
      if (span) span.textContent = cd.label;
    });
  }

  /* ---------- Motion Enhancements (Preloader, Reveals, Parallax, Cursor) ---------- */
  let revealObserver = null;

  function observeReveals() {
    const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const targets = document.querySelectorAll(".card, .bento-tile, .panel-card, .fest-ticket, .section-block-head");
    if (reduced || !("IntersectionObserver" in window)) {
      targets.forEach(function (el) {
        el.classList.add("is-revealed");
      });
      return;
    }

    if (!revealObserver) {
      revealObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-revealed");
              revealObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.06, rootMargin: "0px 0px -24px 0px" }
      );
    }

    let idx = 0;
    targets.forEach(function (el) {
      if (el.classList.contains("is-revealed")) return;
      el.classList.add("reveal-target");
      el.style.transitionDelay = Math.min(idx * 35, 210) + "ms";
      idx += 1;
      revealObserver.observe(el);
    });
  }

  function initMotionEffects() {
    // 1. 3-Phase HUD Feature Boot Preloader (once per session, max ~1.75s, skippable)
    const preloader = document.getElementById("cp-preloader");
    const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const forceBoot = new URLSearchParams(window.location.search).get("boot") === "1";
    let alreadyBooted = false;
    try {
      alreadyBooted = !forceBoot && window.sessionStorage.getItem("campuspulse_booted_v1") === "1";
    } catch (e) {}

    window.replayCampusPulseBoot = function () {
      try {
        window.sessionStorage.removeItem("campuspulse_booted_v1");
      } catch (e) {}
      window.location.reload();
    };

    if (preloader) {
      if (reduced || alreadyBooted || document.documentElement.dataset.cpMode === "lite") {
        if (preloader.parentNode) preloader.parentNode.removeChild(preloader);
      } else {
        const skipBtn = document.getElementById("cp-preloader-skip");
        const bar = document.getElementById("cp-boot-bar");
        const pctEl = document.getElementById("cp-boot-pct");
        const telemetry = document.getElementById("cp-hud-telemetry");
        const steps = Array.from(document.querySelectorAll("[data-boot-step]"));
        let dismissed = false;

        function dismissBoot() {
          if (dismissed) return;
          dismissed = true;
          try {
            window.sessionStorage.setItem("campuspulse_booted_v1", "1");
          } catch (e) {}
          preloader.classList.add("is-done");
          window.setTimeout(function () {
            if (preloader.parentNode) preloader.parentNode.removeChild(preloader);
          }, 230);
        }

        if (skipBtn) skipBtn.addEventListener("click", dismissBoot);

        // Phase 1 (0.0s - 0.8s): Fast-scrolling module lines
        steps.forEach(function (el, idx) {
          const delay = idx === steps.length - 1 ? 820 : idx * 145 + 60;
          window.setTimeout(function () {
            if (!dismissed) el.classList.add("is-active");
          }, delay);
        });

        // Phase 2 (0.8s - 1.35s): HUD telemetry readout
        window.setTimeout(function () {
          if (!dismissed && telemetry) telemetry.classList.add("is-active");
        }, 920);

        // Phase 3 (1.35s - 1.75s): POWER LEVEL 0.0% -> 100.0%
        window.setTimeout(function () {
          if (dismissed) return;
          const start = performance.now();
          const dur = 380;
          function tickPower(now) {
            if (dismissed) return;
            const t = Math.min(1, (now - start) / dur);
            const pct = (t * 100).toFixed(1);
            if (bar) bar.style.transform = "scaleX(" + t + ")";
            if (pctEl) pctEl.textContent = pct + "%";
            if (t < 1) {
              window.requestAnimationFrame(tickPower);
            } else {
              if (bar) bar.style.transform = "scaleX(1)";
              if (pctEl) pctEl.textContent = "100.0%";
              window.setTimeout(dismissBoot, 140);
            }
          }
          window.requestAnimationFrame(tickPower);
        }, 1320);
      }
    }

    const finePointer = window.matchMedia && window.matchMedia("(pointer: fine)").matches;
    if (reduced || !finePointer) return;

    // 2. Subtle scroll-linked parallax on ambient backdrop only
    const backdrop = document.querySelector(".ambient-backdrop");
    if (backdrop) {
      let scrollTicking = false;
      window.addEventListener(
        "scroll",
        function () {
          if (scrollTicking) return;
          scrollTicking = true;
          window.requestAnimationFrame(function () {
            const y = Math.min(window.scrollY * 0.08, 48);
            backdrop.style.transform = "translate3d(0, " + (-y).toFixed(1) + "px, 0)";
            scrollTicking = false;
          });
        },
        { passive: true }
      );
    }

    // 3. Desktop-only interactive cursor spotlight
    const glow = document.getElementById("cp-cursor-glow");
    if (glow) {
      let targetX = -999;
      let targetY = -999;
      let curX = -999;
      let curY = -999;
      let rafId = null;

      function tickGlow() {
        curX += (targetX - curX) * 0.18;
        curY += (targetY - curY) * 0.18;
        glow.style.transform = "translate3d(" + (curX - 170).toFixed(1) + "px, " + (curY - 170).toFixed(1) + "px, 0)";
        if (Math.abs(targetX - curX) > 0.5 || Math.abs(targetY - curY) > 0.5) {
          rafId = window.requestAnimationFrame(tickGlow);
        } else {
          rafId = null;
        }
      }

      document.addEventListener(
        "mousemove",
        function (e) {
          targetX = e.clientX;
          targetY = e.clientY;
          glow.classList.add("is-active");
          if (!rafId) rafId = window.requestAnimationFrame(tickGlow);
        },
        { passive: true }
      );

      document.addEventListener("mouseleave", function () {
        glow.classList.remove("is-active");
      });
    }
  }

  /* ---------- Campus Brief Audio & HUD Drawer ---------- */
  function initCampusBrief() {
    const badge = document.getElementById("brief-badge");
    const drawer = document.getElementById("brief-drawer");
    const playBtn = document.getElementById("brief-play-btn");
    const muteBtn = document.getElementById("brief-mute-btn");
    const closeBtn = document.getElementById("brief-close-btn");
    const bar = document.getElementById("brief-progress-bar");
    const statusEl = document.getElementById("brief-status");
    const steps = Array.from(document.querySelectorAll("[data-brief-idx]"));
    if (!badge || !drawer) return;

    let audio = null;
    let isPlaying = false;
    let isMuted = false;
    let analyser = null;
    let audioCtx = null;
    let freqData = null;
    let pulseRaf = null;
    const reactorEl = document.getElementById("brief-arc-reactor");

    function tickReactor() {
      if (!isPlaying) {
        pulseRaf = null;
        return;
      }
      if (analyser && freqData && reactorEl) {
        analyser.getByteFrequencyData(freqData);
        let sum = 0;
        for (let i = 0; i < 12; i++) sum += freqData[i];
        const level = Math.min(1, sum / (12 * 200));
        window.CP_HUD_STATE.audio.level = level;
        reactorEl.style.transform = "scale(" + (1 + level * 0.28).toFixed(2) + ")";
      }
      pulseRaf = window.requestAnimationFrame(tickReactor);
    }

    function setActiveStep(idx) {
      steps.forEach(function (el, i) {
        el.classList.toggle("is-active", i === idx);
      });
    }

    function onTimeUpdate() {
      if (!audio || !audio.duration || !Number.isFinite(audio.duration)) return;
      const ratio = Math.min(1, audio.currentTime / audio.duration);
      if (bar) bar.style.transform = "scaleX(" + ratio + ")";
      const stepIdx = Math.min(steps.length - 1, Math.floor(ratio * steps.length));
      setActiveStep(stepIdx);
    }

    function logAudioState(evt) {
      if (!audio) return;
      console.info("[CampusBrief]", evt, {
        error: audio.error ? audio.error.code : null,
        duration: audio.duration,
        muted: audio.muted,
        volume: audio.volume,
        readyState: audio.readyState
      });
    }

    function onEnded() {
      logAudioState("ended");
      if (!audio || (audio.currentTime <= 0 && !(Number.isFinite(audio.duration) && audio.duration > 0))) {
        return;
      }
      isPlaying = false;
      badge.classList.remove("is-playing");
      drawer.classList.remove("is-playing");
      if (playBtn) playBtn.textContent = "Play";
      if (statusEl) statusEl.textContent = "Briefing complete";
      setActiveStep(steps.length - 1);
    }

    function onAudioError() {
      logAudioState("error");
      isPlaying = false;
      badge.classList.remove("is-playing");
      drawer.classList.remove("is-playing");
      if (playBtn) playBtn.textContent = "Play";
      if (statusEl) statusEl.textContent = "Audio unavailable — browse features below";
    }

    function ensureAudio() {
      if (audio) return audio;
      audio = new Audio("./assets/briefing/brief.mp3");
      audio.preload = "auto";
      audio.muted = isMuted;
      audio.volume = 1;
      audio.addEventListener("loadedmetadata", function () {
        logAudioState("loadedmetadata");
      });
      audio.addEventListener("timeupdate", onTimeUpdate);
      audio.addEventListener("ended", onEnded);
      audio.addEventListener("error", onAudioError);
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC && !audioCtx) {
          audioCtx = new AC();
          const srcNode = audioCtx.createMediaElementSource(audio);
          analyser = audioCtx.createAnalyser();
          analyser.fftSize = 64;
          freqData = new Uint8Array(analyser.frequencyBinCount);
          srcNode.connect(analyser);
          analyser.connect(audioCtx.destination);
        }
      } catch (e) {
        analyser = null;
      }
      return audio;
    }

    function playAudio() {
      if (window.CP_INTRO_PLAYING) return;
      const a = ensureAudio();
      if (a.ended || (Number.isFinite(a.duration) && a.duration > 0 && a.currentTime >= a.duration)) {
        a.currentTime = 0;
      }
      a.muted = isMuted;
      a.volume = 1;
      logAudioState("play");
      const p = a.play();
      if (audioCtx && audioCtx.state === "suspended") {
        audioCtx.resume().catch(function () {});
      }
      isPlaying = true;
      window.CP_HUD_STATE.audio.playing = true;
      if (!pulseRaf) pulseRaf = window.requestAnimationFrame(tickReactor);
      badge.classList.add("is-playing");
      drawer.classList.add("is-playing");
      if (playBtn) playBtn.textContent = "Pause";
      if (statusEl) statusEl.textContent = "Playing briefing…";
      setActiveStep(0);
      if (p && typeof p.catch === "function") {
        p.catch(function (err) {
          if (!err || err.name !== "AbortError") onAudioError();
        });
      }
    }

    function pauseAudio() {
      if (audio) audio.pause();
      isPlaying = false;
      badge.classList.remove("is-playing");
      drawer.classList.remove("is-playing");
      if (playBtn) playBtn.textContent = "Play";
      if (statusEl) statusEl.textContent = "Paused";
    }

    function closeDrawerBrief() {
      if (audio) {
        audio.pause();
        // Keep the element: it stays wired to the analyser for the next open.
        audio.currentTime = 0;
      }
      isPlaying = false;
      badge.classList.remove("is-playing");
      badge.setAttribute("aria-expanded", "false");
      drawer.classList.remove("is-playing");
      drawer.hidden = true;
      if (bar) bar.style.transform = "scaleX(0)";
      if (playBtn) playBtn.textContent = "Play";
      setActiveStep(-1);
    }

    const spiderBadge = document.getElementById("spider-badge");
    const bootOverlay = document.getElementById("jarvis-boot-overlay");
    const bootSkip = document.getElementById("jarvis-boot-skip");
    const stageOverlay = document.getElementById("jarvis-stage-overlay");
    const stageClose = document.getElementById("jarvis-stage-close");
    const stageGrid = document.getElementById("jarvis-stage-grid");
    const stageViewToggle = document.getElementById("jarvis-view-toggle");
    const stageDotsWrap = document.getElementById("jarvis-stage-dots");
    const stagePods = Array.from(document.querySelectorAll("[data-stage-pod]"));
    const podBtns = Array.from(document.querySelectorAll("[data-pod-tab]"));
    let jarvisBooted = false;

    if (stageViewToggle && stageGrid) {
      stageViewToggle.addEventListener("click", function () {
        const isCar = stageGrid.classList.toggle("is-carousel");
        stageViewToggle.textContent = isCar ? "Grid View" : "Focus View";
      });
    }

    if (stageDotsWrap && stagePods.length) {
      stageDotsWrap.innerHTML = stagePods.map(function (_, i) {
        return '<button type="button" class="jarvis-stage-dot' + (i === 0 ? " is-active" : "") + '" data-stage-dot="' + i + '" aria-label="Pod ' + (i + 1) + '"></button>';
      }).join("");
      stageDotsWrap.addEventListener("click", function (ev) {
        const d = ev.target.closest("[data-stage-dot]");
        if (!d) return;
        const idx = Number(d.getAttribute("data-stage-dot")) || 0;
        stagePods.forEach(function (p, i) {
          p.classList.toggle("is-focused", i === idx);
          p.classList.toggle("is-ghost-prev", i === (idx - 1 + stagePods.length) % stagePods.length);
          p.classList.toggle("is-ghost-next", i === (idx + 1) % stagePods.length);
        });
        Array.from(stageDotsWrap.children).forEach(function (dot, i) {
          dot.classList.toggle("is-active", i === idx);
        });
      });
    }

    podBtns.forEach(function (pb) {
      pb.addEventListener("click", function () {
        switchTab(pb.getAttribute("data-pod-tab"));
      });
    });

    stagePods.forEach(function (sp) {
      sp.addEventListener("click", function () {
        if (stageOverlay) stageOverlay.hidden = true;
        switchTab(sp.getAttribute("data-stage-pod"));
      });
    });

    if (stageClose && stageOverlay) {
      stageClose.addEventListener("click", function () {
        stageOverlay.hidden = true;
      });
    }

    function toggleDeck() {
      const opening = drawer.hidden;
      drawer.hidden = !opening;
      badge.setAttribute("aria-expanded", String(opening));
    }

    function runJarvisBoot(onDone) {
      const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (jarvisBooted || reduced || !bootOverlay) {
        jarvisBooted = true;
        onDone();
        return;
      }
      jarvisBooted = true;
      bootOverlay.hidden = false;
      let finished = false;
      function finish() {
        if (finished) return;
        finished = true;
        document.removeEventListener("keydown", onEsc);
        bootOverlay.classList.add("is-done");
        window.setTimeout(function () {
          bootOverlay.hidden = true;
          bootOverlay.classList.remove("is-done");
          onDone();
        }, 260);
      }
      function onEsc(ev) {
        if (ev.key === "Escape") finish();
      }
      document.addEventListener("keydown", onEsc);
      if (bootSkip) bootSkip.addEventListener("click", finish, { once: true });
      bootOverlay.addEventListener("click", finish, { once: true });
      window.setTimeout(finish, 1400);
    }

    if (spiderBadge) {
      spiderBadge.addEventListener("click", function (ev) {
        if (ev.shiftKey) {
          const hs = document.getElementById("hand-sensor-btn");
          if (hs) hs.click();
          return;
        }
        if (stageOverlay && !stageOverlay.hidden) {
          stageOverlay.hidden = true;
          return;
        }
        runJarvisBoot(function () {
          if (stageOverlay) stageOverlay.hidden = false;
        });
      });
      spiderBadge.addEventListener("contextmenu", function (ev) {
        ev.preventDefault();
        const hs = document.getElementById("hand-sensor-btn");
        if (hs) hs.click();
      });
    }

    badge.addEventListener("click", function () {
      const opening = drawer.hidden;
      drawer.hidden = false;
      badge.setAttribute("aria-expanded", "true");
      if (opening || !isPlaying) playAudio();
      else pauseAudio();
    });

    if (playBtn) {
      playBtn.addEventListener("click", function () {
        if (isPlaying) pauseAudio();
        else playAudio();
      });
    }

    if (muteBtn) {
      muteBtn.addEventListener("click", function () {
        isMuted = !isMuted;
        if (audio) audio.muted = isMuted;
        muteBtn.textContent = isMuted ? "Unmute" : "Mute";
      });
    }

    if (closeBtn) {
      closeBtn.addEventListener("click", closeDrawerBrief);
    }
  }

  function initBgVideo() {
    const bgVid = document.getElementById("cp-bg-video");
    if (!bgVid) return;
    const isLite = document.documentElement.dataset.cpMode === "lite";
    const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (isLite || reduced) {
      bgVid.pause();
      bgVid.style.display = "none";
      return;
    }
    // src is attached here so lite / reduced-motion never fetch the 9 MB loop.
    bgVid.src = bgVid.getAttribute("data-src");
    function tryPlay() {
      const p = bgVid.play();
      if (p && typeof p.catch === "function") {
        p.catch(function () {});
      }
    }
    bgVid.addEventListener("loadeddata", tryPlay);
    bgVid.addEventListener("canplay", tryPlay);
    bgVid.addEventListener("error", function () {
      console.warn("[CampusPulse] Background video error:", bgVid.error ? bgVid.error.code : null, "readyState:", bgVid.readyState);
      bgVid.style.display = "none";
    });
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) bgVid.pause();
      else tryPlay();
    });
    tryPlay();
  }

  /* ---------- Lazy Hand-Gesture Controller (MediaPipe Hands) ---------- */
  function initHandSensor() {
    const btn = document.getElementById("hand-sensor-btn");
    const stopBtn = document.getElementById("hand-stop-btn");
    const pod = document.getElementById("hand-pod");
    const camVideo = document.getElementById("hand-cam-video");
    const camSelect = document.getElementById("hand-cam-select");
    const canvas = document.getElementById("hand-skeleton-canvas");
    const labelEl = document.getElementById("hand-gesture-label");
    const telemetryPill = document.getElementById("hand-telemetry-pill");
    const pauseOnModalChk = document.getElementById("hand-pause-modal");
    const coolDot = document.getElementById("hand-cooldown-dot");
    const briefBadge = document.getElementById("brief-badge");
    if (!btn || !pod || !camVideo || !canvas) return;

    const ctx = canvas.getContext("2d");
    let stream = null;
    let hands = null;
    let running = false;
    let inFlight = false;
    let lastInfer = 0;
    let lastSwipeAt = 0;
    let lastActionAt = 0;
    let lastActionLabel = "READY";
    let fpsEst = 0;
    let prevWristX = null;
    let emaX = 0.5;
    let emaY = 0.5;
    let stableState = "IDLE";
    let pendingState = "IDLE";
    let stateFrames = 0;
    let pinchActive = false;
    let pinchHoldStart = 0;
    let fistHoldStart = 0;
    let stagePodIdx = 0;
    let stageCardIdx = 0;
    const stageOverlay = document.getElementById("jarvis-stage-overlay");
    const stagePods = Array.from(document.querySelectorAll("[data-stage-pod]"));
    const reticleEl = document.getElementById("jarvis-reticle");

    function highlightStagePod(idx) {
      const prevIdx = (idx - 1 + stagePods.length) % stagePods.length;
      const nextIdx = (idx + 1) % stagePods.length;
      stagePods.forEach(function (p, i) {
        p.classList.toggle("is-focused", i === idx);
        p.classList.toggle("is-ghost-prev", i === prevIdx);
        p.classList.toggle("is-ghost-next", i === nextIdx);
      });
      const dots = document.querySelectorAll("[data-stage-dot]");
      dots.forEach(function (d, i) { d.classList.toggle("is-active", i === idx); });
    }
    if (stagePods.length) highlightStagePod(0);

    function getStageSelectables() {
      let scope = "#content-root .card, #content-root .btn:not([data-action$='-ics']), #toolbar .chip";
      if (dom.drawerOverlay && dom.drawerOverlay.classList.contains("is-open")) {
        scope = "#detail-drawer .btn:not([data-action$='-ics']), #detail-drawer .icon-action-btn, #detail-drawer .icon-close-btn";
      } else if (dom.compareOverlay && dom.compareOverlay.classList.contains("is-open")) {
        scope = "#compare-modal .icon-close-btn";
      }
      const els = Array.from(document.querySelectorAll(scope));
      els.forEach(function (el) { el.setAttribute("data-hud-selectable", "1"); });
      return els;
    }

    function highlightStageCard(idx) {
      const cards = getStageSelectables();
      cards.forEach(function (c, i) {
        c.classList.toggle("is-reticle-focus", i === idx);
      });
      const target = cards[idx];
      if (target && reticleEl) {
        const r = target.getBoundingClientRect();
        reticleEl.hidden = false;
        reticleEl.style.left = Math.round(r.left + r.width / 2) + "px";
        reticleEl.style.top = Math.round(r.top + Math.min(28, r.height / 2)) + "px";
        target.scrollIntoView({ block: "nearest", behavior: "smooth" });
      }
      return cards;
    }

    function setCooling(cooling) {
      if (coolDot) coolDot.classList.toggle("is-cooling", cooling);
    }

    function canFireSwipe() {
      const now = performance.now();
      if (now - lastSwipeAt < 550) return false;
      lastSwipeAt = now;
      setCooling(true);
      window.setTimeout(function () { setCooling(false); }, 550);
      return true;
    }

    function canFireGesture() {
      const now = performance.now();
      if (now - lastActionAt < 900) return false;
      lastActionAt = now;
      setCooling(true);
      window.setTimeout(function () { setCooling(false); }, 900);
      return true;
    }

    function stopSensor() {
      running = false;
      window.CP_HUD_STATE.sensor.armed = false;
      pod.hidden = true;
      btn.textContent = "Hand Sensor";
      if (briefBadge) briefBadge.classList.remove("is-armed");
      if (stream) {
        stream.getTracks().forEach(function (t) { t.stop(); });
        stream = null;
      }
      prevWristX = null;
    }

    function drawSkeleton(landmarksList) {
      if (pod.hidden) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      landmarksList.forEach(function (lm) {
        ctx.fillStyle = "#38bdf8";
        lm.forEach(function (pt) {
          ctx.beginPath();
          ctx.arc(pt.x * canvas.width, pt.y * canvas.height, 2.2, 0, Math.PI * 2);
          ctx.fill();
        });
      });
    }

    function handleResults(res) {
      const lms = (res && res.multiHandLandmarks) || [];
      drawSkeleton(lms);
      if (telemetryPill) {
        const lockState = pinchHoldStart ? "PINCH" : fistHoldStart ? "FIST" : "NONE";
        telemetryPill.textContent = "CAM:ON · FPS:" + fpsEst + " · LOCK:" + lockState + " · LAST:" + lastActionLabel;
      }
      if (!lms.length) {
        if (labelEl) labelEl.textContent = "No hand";
        prevWristX = null;
        pinchHoldStart = 0;
        fistHoldStart = 0;
        return;
      }

      const lm = lms[0];
      const wrist = lm[0];
      const thumbTip = lm[4];
      const indexTip = lm[8];
      const middleTip = lm[12];
      const ringTip = lm[16];
      const pinkyTip = lm[20];
      const now = performance.now();

      // 1. Swipe Left / Right -> Stage 1: move pod focus; Stage 2: move card highlight
      if (prevWristX !== null) {
        const dx = wrist.x - prevWristX;
        if (Math.abs(dx) > 0.10 && canFireSwipe()) {
          const inStage1 = stageOverlay && !stageOverlay.hidden;
          if (inStage1 && stagePods.length) {
            stagePodIdx = dx > 0 ? (stagePodIdx + 1) % stagePods.length : (stagePodIdx - 1 + stagePods.length) % stagePods.length;
            highlightStagePod(stagePodIdx);
            if (labelEl) labelEl.textContent = "Pod " + (stagePodIdx + 1) + "/" + stagePods.length;
          } else {
            const cards = getStageSelectables();
            if (cards.length) {
              stageCardIdx = dx > 0 ? (stageCardIdx + 1) % cards.length : (stageCardIdx - 1 + cards.length) % cards.length;
              highlightStageCard(stageCardIdx);
              if (labelEl) labelEl.textContent = "Item " + (stageCardIdx + 1) + "/" + cards.length;
            }
          }
          prevWristX = wrist.x;
          return;
        }
      }
      prevWristX = wrist.x;

      // 2. Pinch & Hold (~350ms) -> Stage 1: enter pod; Stage 2: open focused card
      const pinchDist = Math.hypot(thumbTip.x - indexTip.x, thumbTip.y - indexTip.y);
      if (pinchDist < 0.055) {
        if (!pinchHoldStart) pinchHoldStart = now;
        if (reticleEl) reticleEl.classList.add("is-locking");
        if (now - pinchHoldStart >= 220 && canFireGesture()) {
          lastActionLabel = "OPEN";
          pinchHoldStart = 0;
          if (reticleEl) reticleEl.classList.remove("is-locking");
          const inStage1 = stageOverlay && !stageOverlay.hidden;
          if (inStage1 && stagePods[stagePodIdx]) {
            if (labelEl) labelEl.textContent = "Enter Pod";
            stagePods[stagePodIdx].click();
            stageCardIdx = 0;
            window.setTimeout(function () { highlightStageCard(0); }, 120);
          } else {
            const cards = getStageSelectables();
            if (cards[stageCardIdx]) {
              if (labelEl) labelEl.textContent = "Open Item";
              cards[stageCardIdx].click();
            }
          }
          return;
        }
      } else {
        pinchHoldStart = 0;
        if (reticleEl) reticleEl.classList.remove("is-locking");
      }

      // 3. Fist & Hold (~450ms) -> Step back (Stage 2 -> Stage 1 -> Base HUD)
      const isFist =
        indexTip.y > lm[6].y &&
        middleTip.y > lm[10].y &&
        ringTip.y > lm[14].y &&
        pinkyTip.y > lm[18].y;
      if (isFist) {
        if (!fistHoldStart) fistHoldStart = now;
        if (now - fistHoldStart >= 300 && canFireGesture()) {
          lastActionLabel = "BACK";
          fistHoldStart = 0;
          if (labelEl) labelEl.textContent = "Fist: Back";
          if (stageOverlay && stageOverlay.hidden) {
            if (reticleEl) reticleEl.hidden = true;
            stageOverlay.hidden = false;
          } else if (stageOverlay) {
            stageOverlay.hidden = true;
          }
          return;
        }
      } else {
        fistHoldStart = 0;
      }

      // 4. Open Palm -> Gentle 3D orbit/yaw + smooth vertical scroll in Stage 2
      if (labelEl) labelEl.textContent = "Palm: Orbit";
      if (stageOverlay && stageOverlay.hidden) {
        if (wrist.y < 0.34) window.scrollBy(0, -14);
        else if (wrist.y > 0.66) window.scrollBy(0, 14);
      }
      const o = window.CP_HUD_STATE.orbit;
      const targetYaw = (0.5 - wrist.x) * 44;
      const targetPitch = (0.5 - wrist.y) * 38;
      o.yaw += (targetYaw - o.yaw) * 0.2;
      o.pitch += (targetPitch - o.pitch) * 0.2;
      const plane = document.getElementById("tactical-3d-plane");
      if (plane) {
        const pitch = o.mode === "bottom" ? -65 : o.pitch;
        plane.style.transform = "rotateX(" + pitch.toFixed(1) + "deg) rotateY(" + o.yaw.toFixed(1) + "deg) scale(" + o.zoom.toFixed(2) + ")";
      }
    }

    function loadMediaPipeHands() {
      if (window.Hands) return Promise.resolve();
      return new Promise(function (resolve, reject) {
        const s = document.createElement("script");
        s.src = "https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4.1675469240/hands.js";
        s.async = true;
        s.onload = resolve;
        s.onerror = reject;
        document.head.appendChild(s);
      });
    }

    async function inferLoop(now) {
      if (!running) return;
      const modalOpen =
        (dom.drawerOverlay && dom.drawerOverlay.classList.contains("is-open")) ||
        (dom.compareOverlay && dom.compareOverlay.classList.contains("is-open"));
      const pausedByModal = Boolean(pauseOnModalChk && pauseOnModalChk.checked && modalOpen);
      if (!document.hidden && !pausedByModal && !inFlight && hands && camVideo.readyState >= 2 && now - lastInfer >= 66) {
        const dt = now - lastInfer;
        if (dt > 0) fpsEst = Math.round(1000 / dt);
        lastInfer = now;
        inFlight = true;
        try {
          await hands.send({ image: camVideo });
        } catch (e) {}
        inFlight = false;
      }
      window.requestAnimationFrame(inferLoop);
    }

    const CAM_STORAGE_KEY = "campuspulse_hand_cam_v1";

    function scoreCameraLabel(label) {
      const s = String(label || "").toLowerCase();
      let score = 0;
      ["integrated", "webcam", "front", "builtin", "built-in", "fhd", "hd"].forEach(function (kw) {
        if (s.includes(kw)) score += 10;
      });
      ["v2336", "virtual", "phone", "mobile", "link", "droidcam", "iriun", "obs", "continuity"].forEach(function (kw) {
        if (s.includes(kw)) score -= 50;
      });
      return score;
    }

    async function openCameraStream(explicitId) {
      let targetId = explicitId || loadJSON(CAM_STORAGE_KEY, "");
      if (!targetId && navigator.mediaDevices.enumerateDevices) {
        try {
          const tempStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
          tempStream.getTracks().forEach(function (t) { t.stop(); });
          const devices = (await navigator.mediaDevices.enumerateDevices()).filter(function (d) {
            return d.kind === "videoinput";
          });
          if (devices.length) {
            const sorted = devices.slice().sort(function (a, b) {
              return scoreCameraLabel(b.label) - scoreCameraLabel(a.label);
            });
            targetId = sorted[0].deviceId;
            saveJSON(CAM_STORAGE_KEY, targetId);
            if (camSelect) {
              camSelect.innerHTML = devices.map(function (d, i) {
                const lbl = d.label || "Camera " + (i + 1);
                return '<option value="' + escapeHtml(d.deviceId) + '"' + (d.deviceId === targetId ? " selected" : "") + ">" + escapeHtml(lbl) + "</option>";
              }).join("");
            }
          }
        } catch (e) {}
      }

      if (targetId) {
        try {
          return await navigator.mediaDevices.getUserMedia({
            video: { deviceId: { exact: targetId }, width: { ideal: 480 }, height: { ideal: 360 } },
            audio: false
          });
        } catch (e) {}
      }
      return await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
    }

    async function startSensor(explicitId) {
      if (running && !explicitId) {
        stopSensor();
        return;
      }
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        showToast("Camera unavailable in this browser");
        return;
      }
      if (stream) {
        stream.getTracks().forEach(function (t) { t.stop(); });
        stream = null;
      }
      btn.textContent = "Arming…";
      try {
        await loadMediaPipeHands();
        stream = await openCameraStream(typeof explicitId === "string" ? explicitId : "");
        camVideo.srcObject = stream;
        await camVideo.play();
        if (!hands && window.Hands) {
          hands = new window.Hands({
            locateFile: function (file) {
              return "https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4.1675469240/" + file;
            }
          });
          hands.setOptions({ maxNumHands: 2, modelComplexity: 0, minDetectionConfidence: 0.6, minTrackingConfidence: 0.55 });
          hands.onResults(handleResults);
        }
        running = true;
        window.CP_HUD_STATE.sensor.armed = true;
        pod.hidden = false;
        btn.textContent = "Sensor On";
        if (briefBadge) briefBadge.classList.add("is-armed");
        if (labelEl) labelEl.textContent = "Ready";
        window.requestAnimationFrame(inferLoop);
      } catch (err) {
        stopSensor();
        showToast("Hand Sensor unavailable (camera/CDN blocked)");
      }
    }

    if (camSelect) {
      camSelect.addEventListener("change", function () {
        if (!camSelect.value) return;
        saveJSON(CAM_STORAGE_KEY, camSelect.value);
        startSensor(camSelect.value);
      });
    }
    btn.addEventListener("click", function () { startSensor(); });
    if (stopBtn) stopBtn.addEventListener("click", stopSensor);
    document.querySelectorAll("[data-hud-test]").forEach(function (tb) {
      tb.addEventListener("click", function () {
        const act = tb.getAttribute("data-hud-test");
        if (act === "next") {
          stagePodIdx = (stagePodIdx + 1) % stagePods.length;
          highlightStagePod(stagePodIdx);
        } else if (act === "pinch" && stagePods[stagePodIdx]) {
          stagePods[stagePodIdx].click();
        } else if (act === "back" && stageOverlay) {
          stageOverlay.hidden = false;
        }
      });
    });
  }

  /* ---------- Cinematic Clap-to-Start Boot Intro (#boot-intro) ---------- */
  const INTRO_VOICE_SRC = "./assets/briefing/intro-voice.mp3?v=46";
  const introAudio = new Audio();
  // Lite mode never plays the intro, so it must not download it.
  if (document.documentElement.dataset.cpMode !== "lite") introAudio.src = INTRO_VOICE_SRC;
  introAudio.preload = "auto";
  introAudio.volume = 1.0;
  introAudio.muted = false;

  ["error", "loadedmetadata", "canplaythrough", "ended"].forEach(function (evName) {
    introAudio.addEventListener(evName, function () {
      console.info("[boot-audio]", evName, {
        src: introAudio.src,
        duration: introAudio.duration,
        networkState: introAudio.networkState,
        readyState: introAudio.readyState,
        error: introAudio.error ? introAudio.error.code : null
      });
    });
  });

  function initBootIntro() {
    const overlay = document.getElementById("boot-intro");
    const canvas = document.getElementById("boot-canvas");
    const reticle = document.getElementById("boot-reticle");
    const captionEl = document.getElementById("boot-caption");
    const controlsEl = document.getElementById("boot-controls");
    const armBtn = document.getElementById("boot-arm-mic");
    const tapBtn = document.getElementById("boot-tap-start");
    const muteBtn = document.getElementById("boot-mute-btn");
    const skipBtn = document.getElementById("boot-skip-btn");
    if (!overlay || !canvas) return;

    const isLite = document.documentElement.dataset.cpMode === "lite";
    const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const forceBoot = new URLSearchParams(window.location.search).get("boot") === "1";
    let seen = false;
    try {
      seen = !forceBoot && window.sessionStorage.getItem("cp_boot_seen") === "1";
    } catch (e) {}

    if (isLite || reduced || seen) {
      if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
      return;
    }

    overlay.hidden = false;
    const ctx = canvas.getContext("2d");
    let micStream = null;
    let micCtx = null;
    let micRaf = null;
    let animRaf = null;
    let voiceTimer = null;
    let safetyTimer = null;
    let fallbackCtx = null;
    let fallbackSource = null;
    let voiceMuted = false;
    let launched = false;
    let skipped = false;

    function pauseDashboardAudio() {
      document.querySelectorAll("audio").forEach(function (el) {
        if (el !== introAudio) {
          try { el.pause(); } catch (e) {}
        }
      });
    }

    function playFallbackBuffer() {
      if (skipped) return;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      try {
        fallbackCtx = new AC();
        fetch(INTRO_VOICE_SRC)
          .then(function (r) { return r.arrayBuffer(); })
          .then(function (buf) { return fallbackCtx.decodeAudioData(buf); })
          .then(function (decoded) {
            if (skipped || !fallbackCtx) return;
            if (voiceMuted) fallbackCtx.suspend();
            fallbackSource = fallbackCtx.createBufferSource();
            fallbackSource.buffer = decoded;
            fallbackSource.connect(fallbackCtx.destination);
            fallbackSource.onended = function () {
              window.CP_INTRO_PLAYING = false;
              finishBoot();
            };
            fallbackSource.start(0);
          })
          .catch(function (err) {
            console.error("[boot-audio] fallback decode failed:", err);
            window.CP_INTRO_PLAYING = false;
          });
      } catch (e) {
        window.CP_INTRO_PLAYING = false;
      }
    }

    if (muteBtn) {
      muteBtn.addEventListener("click", function () {
        voiceMuted = !voiceMuted;
        introAudio.muted = voiceMuted;
        if (fallbackCtx) {
          if (voiceMuted) fallbackCtx.suspend();
          else fallbackCtx.resume();
        }
        muteBtn.textContent = voiceMuted ? "MUTED" : "SOUND: ON";
      });
    }

    function resizeCanvas() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    function stopMic() {
      if (micRaf) {
        window.cancelAnimationFrame(micRaf);
        micRaf = null;
      }
      if (micStream) {
        micStream.getTracks().forEach(function (t) { t.stop(); });
        micStream = null;
      }
      if (micCtx) {
        try { micCtx.close(); } catch (e) {}
        micCtx = null;
      }
    }

    function finishBoot() {
      if (skipped) return;
      skipped = true;
      stopMic();
      if (voiceTimer) {
        window.clearTimeout(voiceTimer);
        voiceTimer = null;
      }
      if (safetyTimer) {
        window.clearTimeout(safetyTimer);
        safetyTimer = null;
      }
      try {
        introAudio.pause();
        introAudio.currentTime = 0;
      } catch (e) {}
      if (fallbackSource) {
        try { fallbackSource.stop(); } catch (e) {}
        fallbackSource = null;
      }
      if (fallbackCtx) {
        try { fallbackCtx.close(); } catch (e) {}
        fallbackCtx = null;
      }
      window.CP_INTRO_PLAYING = false;
      if (animRaf) {
        window.cancelAnimationFrame(animRaf);
        animRaf = null;
      }
      window.removeEventListener("resize", resizeCanvas);
      document.removeEventListener("keydown", onKey);
      try {
        window.sessionStorage.setItem("cp_boot_seen", "1");
      } catch (e) {}
      overlay.classList.add("is-revealing");
      window.setTimeout(function () {
        if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
      }, 560);
    }

    function startBootSequence() {
      if (launched || skipped) return;
      launched = true;
      pauseDashboardAudio();
      window.CP_INTRO_PLAYING = true;
      if (introAudio.readyState === 0) {
        try { introAudio.load(); } catch (e) {}
      }
      introAudio.muted = voiceMuted;
      introAudio.volume = 1.0;

      stopMic();
      try {
        window.sessionStorage.setItem("cp_boot_seen", "1");
      } catch (e) {}
      if (controlsEl) controlsEl.hidden = true;
      const start = performance.now();
      const durationMs = Number.isFinite(introAudio.duration) && introAudio.duration > 0 ? introAudio.duration * 1000 : 8000;
      const totalMs = Math.max(9500, durationMs + 1500);

      introAudio.addEventListener("ended", function onIntroDone() {
        window.CP_INTRO_PLAYING = false;
        window.setTimeout(finishBoot, 400);
      }, { once: true });

      voiceTimer = window.setTimeout(function () {
        // Muted playback still runs, so unmuting mid-intro works.
        if (skipped) {
          window.CP_INTRO_PLAYING = false;
          return;
        }
        try {
          introAudio.currentTime = 0;
          const p = introAudio.play();
          if (p && typeof p.catch === "function") {
            p.catch(function (err) {
              console.error("[boot-audio] play rejected:", err);
              playFallbackBuffer();
            });
          }
        } catch (e) {
          playFallbackBuffer();
        }
      }, 250);

      safetyTimer = window.setTimeout(finishBoot, totalMs);

      // Pre-generate star-field particles
      const stars = [];
      for (let i = 0; i < 64; i++) {
        stars.push({
          angle: Math.random() * Math.PI * 2,
          dist: 0.1 + Math.random() * 0.9,
          speed: 0.3 + Math.random() * 0.8
        });
      }

      function drawFrame(now) {
        if (skipped) return;
        const elapsed = now - start;
        const t = Math.min(1, elapsed / totalMs);
        const w = canvas.width;
        const h = canvas.height;
        const cx = w / 2;
        const cy = h / 2;

        ctx.fillStyle = "#02060c";
        ctx.fillRect(0, 0, w, h);

        // Phase captions (0.0s - 10.0s)
        if (captionEl) {
          if (elapsed < 1200) captionEl.textContent = "CALIBRATING REACTOR // RADAR";
          else if (elapsed < 3200) captionEl.textContent = "WARP TUNNEL // HUD LOCK";
          else if (elapsed < 6000) captionEl.textContent = "ORBITAL CORE // ONLINE";
          else if (elapsed < 8500) captionEl.textContent = "REACTOR ALIGNMENT // 100%";
          else captionEl.textContent = "CAMPUSPULSE // READY";
        }

        // 1.2s - 3.2s: Radial cyan speed-lines
        if (elapsed >= 1200 && elapsed < 3600) {
          ctx.strokeStyle = "rgba(0, 240, 255, 0.38)";
          ctx.lineWidth = 1.2;
          stars.forEach(function (s) {
            const r1 = ((elapsed - 1200) * 0.24 * s.speed) % (Math.max(w, h) * 0.6);
            const r2 = r1 + 26 * s.speed;
            ctx.beginPath();
            ctx.moveTo(cx + Math.cos(s.angle) * r1, cy + Math.sin(s.angle) * r1);
            ctx.lineTo(cx + Math.cos(s.angle) * r2, cy + Math.sin(s.angle) * r2);
            ctx.stroke();
          });
        }

        // 3.2s - 8.5s: Wireframe orbital globe + concentric reactor rings
        if (elapsed >= 3200 && elapsed < 8600) {
          const radius = Math.min(w, h) * 0.16;
          ctx.strokeStyle = "rgba(0, 240, 255, 0.45)";
          ctx.lineWidth = 1.1;
          for (let i = 0; i < 4; i++) {
            const rx = radius * Math.max(0.25, Math.abs(Math.cos(elapsed * 0.002 + i * 0.7)));
            ctx.beginPath();
            ctx.ellipse(cx, cy, rx, radius, 0, 0, Math.PI * 2);
            ctx.stroke();
          }
        }

        if (elapsed < totalMs) {
          animRaf = window.requestAnimationFrame(drawFrame);
        } else {
          finishBoot();
        }
      }
      animRaf = window.requestAnimationFrame(drawFrame);
    }

    let arming = false;

    async function armClapMic() {
      if (arming || micStream || launched || skipped) return;
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        if (captionEl) captionEl.textContent = "MIC UNAVAILABLE // LAUNCHING WITH AUDIO";
        startBootSequence();
        return;
      }
      if (armBtn) armBtn.textContent = "ARMING MIC…";
      try {
        arming = true;
        const granted = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
        arming = false;
        // Tap/Skip may have happened while the permission prompt was open.
        if (launched || skipped) {
          granted.getTracks().forEach(function (t) { t.stop(); });
          return;
        }
        micStream = granted;
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) {
          stopMic();
          if (captionEl) captionEl.textContent = "MIC UNAVAILABLE // LAUNCHING WITH AUDIO";
          startBootSequence();
          return;
        }
        micCtx = new AC();
        if (micCtx.state === "suspended") micCtx.resume().catch(function () {});
        const armedAt = performance.now();
        const src = micCtx.createMediaStreamSource(micStream);
        const analyser = micCtx.createAnalyser();
        analyser.fftSize = 512;
        src.connect(analyser);
        const buf = new Uint8Array(analyser.fftSize);
        let noiseFloor = 0.015;
        if (armBtn) armBtn.textContent = "CLAP TO START (ARMED)";
        if (captionEl) captionEl.textContent = "LISTENING // CLAP HANDS OR TAP";

        function listenTick() {
          if (launched || skipped || !micStream) return;
          analyser.getByteTimeDomainData(buf);
          let sumSq = 0;
          let peak = 0;
          for (let i = 0; i < buf.length; i++) {
            const v = (buf[i] - 128) / 128;
            const av = Math.abs(v);
            if (av > peak) peak = av;
            sumSq += v * v;
          }
          const rms = Math.sqrt(sumSq / buf.length);
          noiseFloor = noiseFloor * 0.94 + rms * 0.06;

          if (reticle) {
            reticle.style.transform = "scale(" + (1 + Math.min(0.2, rms * 1.4)).toFixed(3) + ")";
          }

          // 400ms warm-up: ignores the pop some mics emit when they open.
          if (performance.now() - armedAt > 400 && rms > noiseFloor * 3.2 && peak > 0.18) {
            startBootSequence();
            return;
          }
          micRaf = window.requestAnimationFrame(listenTick);
        }
        micRaf = window.requestAnimationFrame(listenTick);
      } catch (err) {
        arming = false;
        if (launched || skipped) return;
        stopMic();
        if (armBtn) armBtn.textContent = "ENABLE MIC & ARM CLAP";
        if (captionEl) captionEl.textContent = "MIC UNAVAILABLE // LAUNCHING WITH AUDIO";
        startBootSequence();
      }
    }

    function onKey(e) {
      if (e.key === "Escape") {
        finishBoot();
      } else if (e.key === "Enter" || e.key === " ") {
        // Let a focused button (Skip, Mute, Arm) handle its own key press.
        if (e.target && e.target.closest && e.target.closest("button")) return;
        e.preventDefault();
        startBootSequence();
      }
    }

    if (armBtn) armBtn.addEventListener("click", armClapMic);
    if (tapBtn) tapBtn.addEventListener("click", startBootSequence);
    if (skipBtn) skipBtn.addEventListener("click", finishBoot);
    document.addEventListener("keydown", onKey);
  }

  /* ---------- Bootstrap ---------- */
  function init() {
    const fullHudBtn = document.getElementById("full-hud-btn");
    const isLite = document.documentElement.dataset.cpMode === "lite";
    const isTouch = window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
    // Phones that opted in to Full HUD get a way back.
    if (fullHudBtn && (isLite || isTouch)) {
      fullHudBtn.hidden = false;
      fullHudBtn.textContent = isLite ? "Full HUD" : "Lite";
      fullHudBtn.addEventListener("click", function () {
        goToMode(isLite ? "full" : "lite");
      });
    }
    initBootIntro();
    dom.searchClear.hidden = dom.searchInput.value.length === 0;
    updateCounts();
    updateCompareBar();
    bindEvents();
    renderCurrentView();
    initMotionEffects();
    initBgVideo();
    initCampusBrief();
    initHandSensor();
    window.setInterval(function () {
      refreshCountdowns();
      renderTicker();
    }, 60 * 1000);
  }

  init();
})();
