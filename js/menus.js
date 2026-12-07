/* ============================================================
   menus.js — apps launcher, account menu, help popover, rail
   ============================================================ */
(function () {
  "use strict";
  var App, $;

  function closePops() {
    var changed = false;
    ["apps-pop", "account-pop"].forEach(function (id) {
      var el = $(id);
      if (!el.classList.contains("hidden")) { el.classList.add("hidden"); changed = true; }
    });
    $("btn-apps").setAttribute("aria-expanded", "false");
    $("btn-avatar").setAttribute("aria-expanded", "false");
    return changed;
  }

  function togglePop(id, btn) {
    var el = $(id);
    var willOpen = el.classList.contains("hidden");
    closePops();
    el.classList.toggle("hidden", !willOpen);
    btn.setAttribute("aria-expanded", String(willOpen));
  }

  function renderApps() {
    $("apps-pop").innerHTML =
      '<div class="apps-grid">' +
      Data.APPS.map(function (a) {
        return '<button class="app-tile" data-app="' + App.esc(a.name) + '">' +
          '<span class="tile-icon" style="background:' + a.color + '">' + a.letter + "</span>" +
          "<span>" + App.esc(a.name) + "</span></button>";
      }).join("") + "</div>";
  }

  function renderAccount() {
    var u = App.state.user;
    $("account-pop").innerHTML =
      '<div class="account-head">' +
        '<div class="avatar-big">' + App.esc(u.initial) + "</div>" +
        '<div class="account-name">' + App.esc(u.name) + "</div>" +
        '<div class="account-email">' + App.esc(u.email) + "</div>" +
        '<button class="text-btn" data-act="manage">Manage your Google Account</button>' +
      "</div>" +
      '<div class="account-body">' +
        '<button class="account-row" data-act="add">' +
          '<span class="avatar-sm">+</span><span>Add another account</span></button>' +
        '<button class="account-row" data-act="signout">' +
          '<span class="avatar-sm" style="background:#5f6368">' +
            '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/></svg>' +
          "</span><span>Sign out</span></button>" +
      "</div>";
  }

  function signOut() {
    closePops();
    ReadAloud.stop();
    App.state.openId = null;
    App.clearSelection();
    App.state.query = "";
    $("search-input").value = "";
    App.state.folder = "inbox";
    App.state.tab = "primary";
    App.showView("signin");
    $("signin-email").value = "";
  }

  function init() {
    App = window.App; $ = App.$;
    renderApps();
    renderAccount();

    $("btn-apps").addEventListener("click", function (e) { e.stopPropagation(); togglePop("apps-pop", $("btn-apps")); });
    $("btn-avatar").addEventListener("click", function (e) { e.stopPropagation(); renderAccount(); togglePop("account-pop", $("btn-avatar")); });
    $("btn-help").addEventListener("click", function () {
      App.toast("Help is not part of this replica.");
    });

    document.addEventListener("click", function (e) {
      if (!e.target.closest(".popover") && !e.target.closest("#btn-apps") && !e.target.closest("#btn-avatar")) closePops();
    });

    $("apps-pop").addEventListener("click", function (e) {
      var tile = e.target.closest(".app-tile");
      if (!tile) return;
      closePops();
      App.toast(tile.dataset.app + " is not part of this replica.");
    });

    $("account-pop").addEventListener("click", function (e) {
      var row = e.target.closest("[data-act]");
      if (!row) return;
      var act = row.dataset.act;
      if (act === "signout") signOut();
      else App.toast("This is a visual replica — that action is unavailable.");
    });

    // Brand returns to inbox home
    $("brand").addEventListener("click", function (e) {
      e.preventDefault();
      EmailView.close();
      App.state.folder = "inbox";
      App.state.tab = "primary";
      App.state.query = "";
      $("search-input").value = "";
      App.clearSelection();
      App.rerender();
    });

    // Right rail app shortcuts
    document.querySelectorAll(".rail-btn").forEach(function (b) {
      b.addEventListener("click", function () {
        App.toast(b.dataset.app + " panel is not part of this replica.");
      });
    });
  }

  window.Menus = { init: init, closeAny: closePops, signOut: signOut };
})();
