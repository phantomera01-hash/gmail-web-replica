/* ============================================================
   toolbar.js — select-all, bulk actions, category tabs
   ============================================================ */
(function () {
  "use strict";
  var App, $;

  /* Bulk actions applied to the current selection */
  var ACTIONS = [
    { id: "archive", icon: "archive", label: "Archive" },
    { id: "spam", icon: "spam", label: "Report spam" },
    { id: "delete", icon: "trash", label: "Delete" },
    { id: "read", icon: "read", label: "Mark as read" },
    { id: "snooze", icon: "snooze", label: "Snooze" },
    { id: "move", icon: "move", label: "Move to" },
    { id: "label", icon: "label", label: "Label as" }
  ];

  function selectedEmails() {
    return App.selectedIds().map(App.findEmail).filter(Boolean);
  }

  function doAction(id) {
    var list = selectedEmails();
    if (!list.length) { App.toast("Select at least one conversation first."); return; }
    switch (id) {
      case "archive":
        list.forEach(function (e) { e.archived = true; e.snoozed = false; });
        App.toast(list.length + " conversation(s) archived.");
        break;
      case "spam":
        list.forEach(function (e) { e.spam = true; });
        App.toast("Reported as spam.");
        break;
      case "delete":
        list.forEach(function (e) { e.trashed = true; });
        App.toast("Conversation(s) moved to Trash.", "Undo", function () {
          list.forEach(function (e) { e.trashed = false; });
          App.rerender();
        });
        break;
      case "read":
        var anyUnread = list.some(function (e) { return e.unread; });
        list.forEach(function (e) { e.unread = !anyUnread ? true : false; });
        App.toast(anyUnread ? "Marked as read." : "Marked as unread.");
        break;
      case "snooze":
        list.forEach(function (e) { e.snoozed = true; });
        App.toast("Snoozed until tomorrow.");
        break;
      case "move":
        openMoveMenu(list);
        return; // keep selection until a destination is picked
      case "label":
        openLabelMenu(list);
        return;
    }
    App.clearSelection();
    App.rerender();
  }

  /* Small floating menu anchored to the toolbar for Move/Label */
  function floatingMenu(items, onPick) {
    closeFloating();
    var m = document.createElement("div");
    m.className = "menu";
    m.id = "toolbar-float-menu";
    m.style.cssText = "position:absolute;top:44px;left:120px;z-index:210;";
    m.innerHTML = items.map(function (it) {
      return '<button class="menu-item" data-v="' + App.esc(it.v) + '">' + App.esc(it.t) + "</button>";
    }).join("");
    m.addEventListener("click", function (e) {
      var b = e.target.closest("[data-v]");
      if (b) { onPick(b.dataset.v); closeFloating(); }
    });
    $("toolbar").appendChild(m);
    setTimeout(function () {
      document.addEventListener("click", closeFloating, { once: true });
    }, 0);
  }
  function closeFloating() {
    var m = $("toolbar-float-menu");
    if (m) m.remove();
  }

  function openMoveMenu(list) {
    var items = [{ v: "inbox", t: "Inbox" }].concat(
      Data.MORE_FOLDERS.filter(function (f) { return f.id !== "allmail"; })
        .map(function (f) { return { v: f.id, t: f.name }; })
    );
    floatingMenu(items, function (v) {
      list.forEach(function (e) {
        e.archived = false; e.spam = false; e.trashed = false; e.snoozed = false;
        e.sent = false; e.draft = false;
        if (v === "spam") e.spam = true;
        else if (v === "trash") e.trashed = true;
        else if (v !== "inbox") e.archived = true;
      });
      App.toast("Moved.");
      App.clearSelection();
      App.rerender();
    });
  }

  function openLabelMenu(list) {
    floatingMenu(Data.LABELS.map(function (l) { return { v: l.name, t: l.name }; }), function (v) {
      list.forEach(function (e) {
        e.labels = e.labels || [];
        if (e.labels.indexOf(v) === -1) e.labels.push(v);
      });
      App.toast("Label applied.");
      App.clearSelection();
      App.rerender();
    });
  }

  /* Select-all checkbox: tri-state across visible rows */
  function updateSelectAll() {
    var visible = App.getVisibleEmails();
    var sel = App.selectedIds().length;
    var box = $("select-all");
    var state = sel === 0 ? "false" : (sel >= visible.length && visible.length > 0 ? "true" : "mixed");
    box.setAttribute("aria-checked", state);
  }

  function renderTabs() {
    var s = App.state;
    $("category-tabs").innerHTML = Data.TABS.map(function (t) {
      var n = App.tabUnread(t.id);
      return '<button class="tab' + (s.tab === t.id ? " active" : "") + '" role="tab" ' +
        'aria-selected="' + (s.tab === t.id) + '" data-tab="' + t.id + '">' +
        App.Icons[t.icon]() +
        "<span>" + App.esc(t.name) + "</span>" +
        (n > 0 ? '<span class="tab-count">' + n + " new</span>" : "") +
        "</button>";
    }).join("");
  }

  function render() {
    renderTabs();

    // Action buttons
    $("toolbar-actions").innerHTML = ACTIONS.map(function (a, i) {
      var sep = (i === 3 || i === 5) ? '<span class="toolbar-divider"></span>' : "";
      return sep + '<button class="icon-btn" data-action="' + a.id + '" title="' + a.label + '" aria-label="' + a.label + '">' +
        App.Icons[a.icon]() + "</button>";
    }).join("");

    var n = App.selectedIds().length;
    var lbl = $("selection-label");
    lbl.classList.toggle("hidden", n === 0);
    lbl.textContent = n > 0 ? n + " selected" : "";
    updateSelectAll();
  }

  function selectMenuOptions() {
    return [
      { v: "all", t: "All" }, { v: "none", t: "None" },
      { v: "read", t: "Read" }, { v: "unread", t: "Unread" },
      { v: "starred", t: "Starred" }, { v: "unstarred", t: "Unstarred" }
    ];
  }

  function init() {
    App = window.App; $ = App.$;

    $("category-tabs").addEventListener("click", function (e) {
      var t = e.target.closest("[data-tab]");
      if (!t) return;
      App.state.tab = t.dataset.tab;
      App.state.openId = null;
      App.clearSelection();
      App.rerender();
    });

    $("select-all").addEventListener("click", function () {
      var visible = App.getVisibleEmails();
      var all = visible.every(function (e) { return App.state.selected[e.id]; }) && visible.length > 0;
      App.clearSelection();
      if (!all) visible.forEach(function (e) { App.state.selected[e.id] = true; });
      App.rerender();
    });

    // Select dropdown
    var caret = $("select-caret"), menu = $("select-menu");
    menu.innerHTML = selectMenuOptions().map(function (o) {
      return '<button class="menu-item" data-v="' + o.v + '">' + o.t + "</button>";
    }).join("");
    caret.addEventListener("click", function (e) {
      e.stopPropagation();
      var open = menu.classList.contains("hidden");
      menu.classList.toggle("hidden", !open);
      caret.setAttribute("aria-expanded", String(open));
    });
    document.addEventListener("click", function () { menu.classList.add("hidden"); });
    menu.addEventListener("click", function (e) {
      var b = e.target.closest("[data-v]");
      if (!b) return;
      var v = b.dataset.v;
      App.clearSelection();
      App.getVisibleEmails().forEach(function (em) {
        var hit = v === "all" ||
          (v === "read" && !em.unread) || (v === "unread" && em.unread) ||
          (v === "starred" && em.starred) || (v === "unstarred" && !em.starred);
        if (hit) App.state.selected[em.id] = true;
      });
      App.rerender();
    });

    $("toolbar-actions").addEventListener("click", function (e) {
      var b = e.target.closest("[data-action]");
      if (b) doAction(b.dataset.action);
    });
  }

  window.Toolbar = { init: init, render: render, doAction: doAction };
})();
