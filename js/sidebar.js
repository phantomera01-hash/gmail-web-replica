/* ============================================================
   sidebar.js — folders, More expansion, labels, drawer (mobile)
   ============================================================ */
(function () {
  "use strict";
  var App, $;

  function navItem(f, activeId) {
    var count = f.id === "inbox" ? App.unreadCount("inbox") : 0;
    return '<button class="nav-item' + (f.id === activeId ? " active" : "") + '" data-folder="' + f.id + '">' +
      '<span class="nav-icon">' + App.Icons[f.icon]() + "</span>" +
      "<span>" + App.esc(f.name) + "</span>" +
      (count > 0 ? '<span class="nav-count">' + count + "</span>" : "") +
      "</button>";
  }

  function render() {
    var s = App.state;
    var html = Data.FOLDERS.map(function (f) { return navItem(f, s.folder); }).join("");

    // "More" expander
    html += '<button class="nav-item" id="nav-more-btn" aria-expanded="' + s.moreOpen + '">' +
      '<span class="nav-icon">' + App.Icons.chev() + "</span>" +
      "<span>More</span></button>";
    if (s.moreOpen) {
      html += '<div id="nav-more-items">' +
        Data.MORE_FOLDERS.map(function (f) { return navItem(f, s.folder); }).join("") + "</div>";
    }
    $("nav-list").innerHTML = html;

    var mb = $("nav-more-btn");
    if (mb) mb.querySelector(".nav-icon").style.transform = s.moreOpen ? "rotate(180deg)" : "";

    // Labels
    $("labels-toggle").setAttribute("aria-expanded", String(s.labelsOpen));
    $("labels-list").innerHTML = s.labelsOpen
      ? Data.LABELS.map(function (l) {
          var fid = "label:" + l.id;
          return '<button class="nav-item' + (s.folder === fid ? " active" : "") + '" data-folder="' + fid + '">' +
            '<span class="label-dot" style="background:' + l.color + '"></span>' +
            "<span>" + App.esc(l.name) + "</span></button>";
        }).join("")
      : "";
  }

  function goFolder(fid) {
    App.state.folder = fid;
    App.state.openId = null;
    App.clearSelection();
    App.state.query = "";
    var si = $("search-input");
    if (si) si.value = "";
    App.rerender();
    closeDrawer();
  }

  function openDrawer() { document.body.classList.add("sidebar-open"); $("sidebar-scrim").classList.remove("hidden"); }
  function closeDrawer() { document.body.classList.remove("sidebar-open"); $("sidebar-scrim").classList.add("hidden"); }

  function init() {
    App = window.App; $ = App.$;

    $("nav-list").addEventListener("click", function (e) {
      var more = e.target.closest("#nav-more-btn");
      if (more) { App.state.moreOpen = !App.state.moreOpen; render(); return; }
      var item = e.target.closest("[data-folder]");
      if (item) goFolder(item.dataset.folder);
    });

    $("labels-list").addEventListener("click", function (e) {
      var item = e.target.closest("[data-folder]");
      if (item) goFolder(item.dataset.folder);
    });

    $("labels-toggle").addEventListener("click", function () {
      App.state.labelsOpen = !App.state.labelsOpen;
      render();
    });

    $("btn-compose").addEventListener("click", function () { Compose.open(); });

    // Hamburger: desktop collapses nav, mobile opens drawer
    $("btn-menu").addEventListener("click", function () {
      if (window.innerWidth < 768) {
        document.body.classList.contains("sidebar-open") ? closeDrawer() : openDrawer();
      } else {
        document.body.classList.toggle("nav-collapsed");
      }
    });
    $("sidebar-scrim").addEventListener("click", closeDrawer);
    window.addEventListener("resize", function () {
      if (window.innerWidth >= 768) closeDrawer();
    });
  }

  window.Sidebar = { init: init, render: render, goFolder: goFolder, openDrawer: openDrawer, closeDrawer: closeDrawer };
})();
