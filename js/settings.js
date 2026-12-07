/* ============================================================
   settings.js — Quick settings panel: density, inbox type,
   and the Read aloud section (toggle, voice, rate, auto-read)
   ============================================================ */
(function () {
  "use strict";
  var App, $;

  function open() {
    render();
    $("settings-panel").classList.remove("hidden");
    $("btn-settings").setAttribute("aria-expanded", "true");
  }
  function close() {
    $("settings-panel").classList.add("hidden");
    $("btn-settings").setAttribute("aria-expanded", "false");
  }
  function isOpen() { return !$("settings-panel").classList.contains("hidden"); }

  function render() {
    var s = App.state.settings;
    var ra = s.readAloud;
    var body = $("settings-body");

    body.innerHTML =
      '<div class="settings-section"><h3>Density</h3>' +
        densityRadio("default", "Default") +
        densityRadio("comfortable", "Comfortable") +
        densityRadio("compact", "Compact") +
      "</div>" +
      '<div class="settings-section"><h3>Inbox type</h3>' +
        '<select class="settings-select" id="set-inbox-type" aria-label="Inbox type">' +
          '<option value="default"' + (s.inboxType === "default" ? " selected" : "") + ">Default</option>" +
          '<option value="unread"' + (s.inboxType === "unread" ? " selected" : "") + ">Unread first</option>" +
          '<option value="starred"' + (s.inboxType === "starred" ? " selected" : "") + ">Starred first</option>" +
        "</select>" +
      "</div>" +
      '<div class="settings-section"><h3>Read aloud</h3>' +
        '<div class="switch-row"><span>Enable read aloud</span>' +
          '<span class="switch"><input type="checkbox" id="ra-enabled"' + (ra.enabled ? " checked" : "") + ' aria-label="Enable read aloud"><span class="track"></span><span class="thumb"></span></span></div>' +
        '<div class="check-row"><input type="checkbox" id="ra-autoread"' + (ra.autoRead ? " checked" : "") + '><span>Auto-read emails when opened</span></div>' +
        '<h3 style="margin-top:10px">Voice</h3>' +
        '<select class="settings-select" id="ra-voice" aria-label="Read aloud voice"><option value="">Default voice</option></select>' +
        '<div class="range-row"><span>Rate</span>' +
          '<input type="range" id="ra-rate" min="0.5" max="2" step="0.25" value="' + ra.rate + '" aria-label="Speaking rate">' +
          '<span class="range-val" id="ra-rate-val">' + ra.rate.toFixed(2).replace(/0$/, "") + "×</span></div>" +
        (ReadAloud.isSupported() ? "" : '<p style="font-size:12px;color:var(--text-3);margin-top:6px">Speech synthesis is not supported in this browser.</p>') +
      "</div>" +
      '<div class="settings-section"><button class="text-btn" id="set-all">See all settings</button></div>';

    function densityRadio(v, label) {
      return '<label class="radio-row"><input type="radio" name="density" value="' + v + '"' +
        (s.density === v ? " checked" : "") + "><span>" + label + "</span></label>";
    }

    // Populate voices (async on some browsers)
    ReadAloud.renderVoiceOptions();

    body.querySelectorAll('input[name="density"]').forEach(function (r) {
      r.addEventListener("change", function () {
        App.state.settings.density = r.value;
        App.saveSettings();
        App.applyDensity();
      });
    });
    $("set-inbox-type").addEventListener("change", function (e) {
      App.state.settings.inboxType = e.target.value;
      App.saveSettings();
      App.rerender();
    });
    $("ra-enabled").addEventListener("change", function (e) {
      App.state.settings.readAloud.enabled = e.target.checked;
      App.saveSettings();
      if (!e.target.checked) ReadAloud.stop(true);
      App.rerender(); // reading view hides/shows the Read aloud button
    });
    $("ra-autoread").addEventListener("change", function (e) {
      App.state.settings.readAloud.autoRead = e.target.checked;
      App.saveSettings();
    });
    $("ra-voice").addEventListener("change", function (e) {
      App.state.settings.readAloud.voiceURI = e.target.value;
      App.saveSettings();
    });
    $("ra-rate").addEventListener("input", function (e) {
      var v = parseFloat(e.target.value);
      App.state.settings.readAloud.rate = v;
      App.saveSettings();
      $("ra-rate-val").textContent = v.toFixed(2).replace(/0$/, "") + "×";
    });
    $("set-all").addEventListener("click", function () {
      App.toast("Full settings are not part of this replica.");
    });
  }

  function init() {
    App = window.App; $ = App.$;
    $("btn-settings").addEventListener("click", function (e) {
      e.stopPropagation();
      isOpen() ? close() : open();
    });
    $("settings-close").addEventListener("click", close);
    $("settings-panel").addEventListener("click", function (e) { e.stopPropagation(); });
    document.addEventListener("click", function (e) {
      if (isOpen() && !e.target.closest("#settings-panel")) close();
    });
  }

  window.Settings = { init: init, open: open, close: close, isOpen: isOpen, render: render };
})();
