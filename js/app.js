/* ============================================================
   app.js — shared state, icon library, helpers, boot & routing
   Load order: data.js … feature modules … app.js, then App.boot()
   ============================================================ */
(function () {
  "use strict";

  /* ---------- Icon library (hand-drawn SVG recreations) ---------- */
  function ic(paths, vb) {
    return '<svg viewBox="' + (vb || "0 0 24 24") + '" width="20" height="20" fill="none" ' +
      'stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      paths + "</svg>";
  }
  var P = {
    inbox: '<path d="M3 13l2.5-8h13L21 13v6H3z"/><path d="M3 13h6l1.5 2.5h3L15 13h6"/>',
    star: '<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9L3.5 9.7l5.9-.9z"/>',
    snooze: '<circle cx="12" cy="13" r="7.5"/><path d="M12 9.5V13l2.5 1.5M9.5 2.5h5M12 2.5V6"/>',
    sent: '<path d="M3.5 11.5L20.5 3.5l-2.5 17-6-6.5z"/><path d="M12 14.5l8.5-11"/>',
    draft: '<path d="M5 3h14v18H5z"/><path d="M9 8h6M9 12h6M9 16h4"/>',
    allmail: '<path d="M3 6h18v12H3z"/><path d="M3.5 7l8.5 6 8.5-6"/>',
    spam: '<path d="M12 3l9.5 17h-19z"/><path d="M12 10v4.5"/><circle cx="12" cy="17.2" r=".5" fill="currentColor"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6.5 7l1 13h9l1-13"/>',
    tag: '<path d="M3.5 3.5H11L20.5 13a1.4 1.4 0 0 1 0 2l-5.5 5.5a1.4 1.4 0 0 1-2 0L3.5 11z"/><circle cx="8.5" cy="8.5" r="1.4"/>',
    people: '<circle cx="9" cy="8" r="3.2"/><path d="M3.5 19c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5"/><circle cx="17" cy="9" r="2.6"/><path d="M15.5 14.2c2.9.2 4.5 1.9 5 4.8"/>',
    archive: '<path d="M4 4h16v4H4z"/><path d="M6 8v12h12V8"/><path d="M10 12h4"/>',
    check: '<path d="M4.5 12.5l5 5 10-11"/>',
    reply: '<path d="M9 14l-5-5 5-5"/><path d="M4 9h9a7 7 0 0 1 0 14h-3"/>',
    play: '<path d="M8 5.5v13l11-6.5z" fill="currentColor" stroke="none"/>',
    pause: '<path d="M8 5.5v13M16 5.5v13" stroke-width="3.2"/>',
    stop: '<rect x="7" y="7" width="10" height="10" fill="currentColor" stroke="none"/>',
    volume: '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>',
    back: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    print: '<path d="M7 8V3.5h10V8"/><rect x="4" y="8" width="16" height="9" rx="2"/><path d="M7 14.5h10v6H7z"/>',
    attach: '<path d="M8 12.5l6.5-6.5a2.3 2.3 0 0 1 3.2 3.2l-7.8 7.8a3.8 3.8 0 0 1-5.4-5.4l7-7"/>',
    image: '<rect x="3.5" y="5" width="17" height="14" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="M4.5 17.5l4.5-4.5 3 3 3.5-3.5 4 4"/>',
    emoji: '<circle cx="12" cy="12" r="8.5"/><path d="M8.5 14.5c1 1.2 2.2 1.8 3.5 1.8s2.5-.6 3.5-1.8"/><circle cx="9" cy="9.5" r=".6" fill="currentColor"/><circle cx="15" cy="9.5" r=".6" fill="currentColor"/>',
    drive: '<path d="M8 3.5h8l8 14H8z"/><path d="M8 3.5L3 12l5 8.5M16 3.5L11 12l5 8.5" opacity="0"/><path d="M3 12h13l-5 8.5"/>',
    more: '<circle cx="12" cy="5.5" r="1.4" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none"/><circle cx="12" cy="18.5" r="1.4" fill="currentColor" stroke="none"/>',
    label: '<path d="M3.5 3.5H11L20.5 13a1.4 1.4 0 0 1 0 2l-5.5 5.5a1.4 1.4 0 0 1-2 0L3.5 11z"/>',
    move: '<path d="M12 3.5V12M12 12l-3.5-3.5M12 12l3.5-3.5"/><path d="M4 15.5V20.5h16v-5"/>',
    unread: '<rect x="3.5" y="6" width="17" height="12" rx="2"/><path d="M4 7.5l8 5.5 8-5.5"/><path d="M4 7.5l8 5.5 8-5.5" opacity="0"/><circle cx="12" cy="12" r="1" fill="currentColor"/>',
    read: '<path d="M3.5 7l8.5 6 8.5-6"/><rect x="3.5" y="5" width="17" height="14" rx="2"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    chev: '<path d="M6 9l6 6 6-6"/>'
  };
  var Icons = {};
  Object.keys(P).forEach(function (k) { Icons[k] = function () { return ic(P[k]); }; });

  /* ---------- State ---------- */
  function defaultSettings() {
    return {
      density: "default",          // default | comfortable | compact
      inboxType: "default",        // default | unread | starred
      readAloud: { enabled: true, voiceURI: "", rate: 1, autoRead: false }
    };
  }

  var state = {
    user: { name: "Demo User", email: "demo.user@gmail.com", initial: "D" },
    emails: JSON.parse(JSON.stringify(Data.EMAILS)), // deep copy of sample data
    view: "signin",               // signin | app
    folder: "inbox",
    tab: "primary",
    query: "",
    selected: {},
    openId: null,
    moreOpen: false,
    labelsOpen: true,
    settings: loadSettings()
  };

  function loadSettings() {
    try {
      var raw = localStorage.getItem("gmail-replica-settings");
      if (raw) {
        var s = JSON.parse(raw);
        var d = defaultSettings();
        d.density = s.density || d.density;
        d.inboxType = s.inboxType || d.inboxType;
        if (s.readAloud) {
          d.readAloud.enabled = s.readAloud.enabled !== false;
          d.readAloud.voiceURI = s.readAloud.voiceURI || "";
          d.readAloud.rate = s.readAloud.rate || 1;
          d.readAloud.autoRead = !!s.readAloud.autoRead;
        }
        return d;
      }
    } catch (e) { /* storage unavailable — use defaults */ }
    return defaultSettings();
  }
  function saveSettings() {
    try { localStorage.setItem("gmail-replica-settings", JSON.stringify(state.settings)); }
    catch (e) { /* ignore */ }
  }

  /* ---------- Helpers ---------- */
  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function toast(msg, actionLabel, actionFn) {
    var root = $("toast-root");
    var el = document.createElement("div");
    el.className = "toast";
    el.innerHTML = "<span>" + esc(msg) + "</span>";
    if (actionLabel) {
      var b = document.createElement("button");
      b.textContent = actionLabel;
      b.onclick = function () { actionFn && actionFn(); dismiss(); };
      el.appendChild(b);
    }
    root.appendChild(el);
    var t = setTimeout(dismiss, 5000);
    function dismiss() { clearTimeout(t); el.classList.add("out"); setTimeout(function () { el.remove(); }, 220); }
  }
  function findEmail(id) {
    for (var i = 0; i < state.emails.length; i++) if (state.emails[i].id === id) return state.emails[i];
    return null;
  }
  function selectedIds() { return Object.keys(state.selected).filter(function (k) { return state.selected[k]; }); }
  function clearSelection() { state.selected = {}; }

  /* Folder matching */
  function inFolder(e, folder) {
    if (e.spam) return folder === "spam";
    if (e.trashed) return folder === "trash";
    switch (folder) {
      case "inbox":    return !e.sent && !e.draft && !e.archived && !e.snoozed;
      case "starred":  return e.starred && !e.sent && !e.draft && !e.archived;
      case "snoozed":  return !!e.snoozed && !e.archived;
      case "sent":     return !!e.sent;
      case "drafts":   return !!e.draft;
      case "allmail":  return true;
      default:
        if (folder.indexOf("label:") === 0) {
          var lid = folder.slice(6);
          var label = Data.LABELS.filter(function (l) { return l.id === lid; })[0];
          return !!label && e.labels && e.labels.indexOf(label.name) !== -1 && !e.sent && !e.draft;
        }
        return false;
    }
  }

  function getVisibleEmails() {
    var q = state.query.trim().toLowerCase();
    var list = state.emails.filter(function (e) {
      if (!inFolder(e, state.folder)) return false;
      if (state.folder === "inbox" && !q && e.tab !== state.tab) return false;
      if (q) {
        var hay = (e.from + " " + e.fromEmail + " " + e.subject + " " + e.body).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });
    list.sort(function (a, b) { return b.ts - a.ts; });
    if (state.settings.inboxType === "unread") {
      list.sort(function (a, b) { return (b.unread ? 1 : 0) - (a.unread ? 1 : 0) || b.ts - a.ts; });
    } else if (state.settings.inboxType === "starred") {
      list.sort(function (a, b) { return (b.starred ? 1 : 0) - (a.starred ? 1 : 0) || b.ts - a.ts; });
    }
    return list;
  }

  function unreadCount(folder) {
    return state.emails.filter(function (e) { return e.unread && inFolder(e, folder); }).length;
  }
  function tabUnread(tab) {
    return state.emails.filter(function (e) {
      return e.unread && inFolder(e, "inbox") && e.tab === tab;
    }).length;
  }

  /* ---------- View routing ---------- */
  function showView(which) {
    state.view = which;
    $("view-signin").classList.toggle("hidden", which !== "signin");
    $("view-app").classList.toggle("hidden", which !== "app");
    if (which === "app") { rerender(); }
  }

  function rerender() {
    Sidebar.render();
    Toolbar.render();
    Search.renderContext();
    if (state.openId) EmailView.render(); else EmailList.render();
    applyDensity();
  }

  function applyDensity() {
    var h = { compact: "36px", default: "48px", comfortable: "60px" }[state.settings.density] || "48px";
    document.documentElement.style.setProperty("--row-h", h);
  }

  /* Close the topmost open layer on Escape */
  function closeTopLayer() {
    if (Compose.isOpen()) { Compose.close(true); return true; }
    if (!$("settings-panel").classList.contains("hidden")) { Settings.close(); return true; }
    if (Menus.closeAny()) return true;
    if (document.body.classList.contains("sidebar-open")) { Sidebar.closeDrawer(); return true; }
    if (state.openId) { EmailView.close(); return true; }
    return false;
  }

  /* ---------- Boot ---------- */
  function boot() {
    Signin.init();
    Menus.init();
    Search.init();
    Sidebar.init();
    Toolbar.init();
    EmailList.init();
    EmailView.init();
    ReadAloud.init();
    Compose.init();
    Settings.init();

    document.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape") { if (closeTopLayer()) ev.preventDefault(); }
    });

    // Dead links: prevent navigation, show a gentle note
    document.addEventListener("click", function (ev) {
      var t = ev.target.closest("[data-dead]");
      if (t) { ev.preventDefault(); toast("This is a visual replica — that link goes nowhere."); }
    });

    applyDensity();
    showView("signin");
  }

  window.App = {
    state: state,
    Icons: Icons,
    $: $, esc: esc, toast: toast,
    findEmail: findEmail, selectedIds: selectedIds, clearSelection: clearSelection,
    getVisibleEmails: getVisibleEmails, unreadCount: unreadCount, tabUnread: tabUnread,
    inFolder: inFolder, showView: showView, rerender: rerender,
    saveSettings: saveSettings, applyDensity: applyDensity,
    boot: boot
  };
})();
