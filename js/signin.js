/* ============================================================
   signin.js — Google sign-in page + "Find your email" recovery
   ============================================================ */
(function () {
  "use strict";
  var App, $;

  function setInvalid(input, errEl, bad) {
    input.classList.toggle("invalid", bad);
    errEl.hidden = !bad;
    return !bad;
  }

  function showRecovery(show) {
    $("signin-card").classList.toggle("hidden", show);
    $("recovery-card").classList.toggle("hidden", !show);
    if (show) $("recovery-input").focus();
  }

  function doSignin() {
    var input = $("signin-email");
    if (!setInvalid(input, $("signin-error"), input.value.trim() === "")) {
      input.focus();
      return;
    }
    var btn = $("signin-next");
    btn.disabled = true;
    btn.textContent = "Signing in…";
    // Simulate the account lookup, then enter the app
    setTimeout(function () {
      btn.disabled = false;
      btn.textContent = "Next";
      var v = input.value.trim();
      var name = v.indexOf("@") > 0 ? v.split("@")[0] : v;
      name = name.replace(/[._-]+/g, " ").replace(/\b\w/g, function (c) { return c.toUpperCase(); });
      App.state.user.name = name || "Demo User";
      App.state.user.email = v.indexOf("@") > 0 ? v : "demo.user@gmail.com";
      App.state.user.initial = (App.state.user.name.charAt(0) || "D").toUpperCase();
      App.showView("app");
    }, 600);
  }

  function init() {
    App = window.App; $ = App.$;

    $("signin-next").addEventListener("click", doSignin);
    $("signin-email").addEventListener("keydown", function (e) {
      if (e.key === "Enter") doSignin();
      setInvalid($("signin-email"), $("signin-error"), false);
    });

    // Create account dropdown
    var caBtn = $("create-account-btn"), caMenu = $("create-account-menu");
    caBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      var open = caMenu.hidden;
      caMenu.hidden = !open;
      caBtn.setAttribute("aria-expanded", String(open));
    });
    document.addEventListener("click", function () {
      caMenu.hidden = true;
      caBtn.setAttribute("aria-expanded", "false");
    });
    caMenu.addEventListener("click", function (e) {
      var item = e.target.closest(".menu-item");
      if (!item) return;
      App.toast("Account creation is not part of this replica.");
    });

    // Forgot email -> recovery view
    $("forgot-email-link").addEventListener("click", function () { showRecovery(true); });
    $("recovery-back").addEventListener("click", function () { showRecovery(false); });
    $("recovery-next").addEventListener("click", function () {
      var input = $("recovery-input");
      if (!setInvalid(input, $("recovery-error"), input.value.trim() === "")) { input.focus(); return; }
      App.toast("If an account matches, recovery instructions would be sent there.");
      showRecovery(false);
    });
    $("recovery-input").addEventListener("keydown", function (e) {
      if (e.key === "Enter") $("recovery-next").click();
      setInvalid($("recovery-input"), $("recovery-error"), false);
    });

    $("lang-btn").addEventListener("click", function () {
      App.toast("Language options are not part of this replica.");
    });
  }

  window.Signin = { init: init };
})();
