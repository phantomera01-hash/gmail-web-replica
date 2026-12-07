/* ============================================================
   search.js — live filtering of mail over the sample data
   ============================================================ */
(function () {
  "use strict";
  var App, $, timer = null;

  function apply(v) {
    App.state.query = v;
    App.state.openId = null;
    App.clearSelection();
    App.rerender();
    $("search-clear").classList.toggle("hidden", v.trim() === "");
  }

  function renderContext() {
    var q = App.state.query.trim();
    var ctx = $("search-context");
    ctx.classList.toggle("hidden", q === "");
    if (q) $("search-context-text").innerHTML = "Results for <strong>" + App.esc(q) + "</strong>";
    $("category-tabs").classList.toggle("hidden", q !== "" || !!App.state.openId);
  }

  function init() {
    App = window.App; $ = App.$;
    var input = $("search-input");

    input.addEventListener("input", function () {
      clearTimeout(timer);
      timer = setTimeout(function () { apply(input.value); }, 180);
    });
    input.addEventListener("keydown", function (e) {
      if (e.key === "Enter") { clearTimeout(timer); apply(input.value); }
      if (e.key === "Escape") { input.value = ""; apply(""); input.blur(); }
    });
    $("search-clear").addEventListener("click", function () {
      input.value = "";
      apply("");
      input.focus();
    });
    $("search-context-clear").addEventListener("click", function () {
      input.value = "";
      apply("");
    });
    $("search-icon-btn").addEventListener("click", function () { input.focus(); });
    $("search-filter-btn").addEventListener("click", function () {
      App.toast("Advanced search options are not part of this replica.");
    });
  }

  window.Search = { init: init, renderContext: renderContext };
})();
