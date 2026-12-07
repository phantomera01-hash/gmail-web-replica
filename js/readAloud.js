/* ============================================================
   readAloud.js — Web Speech API wrapper for reading emails.
   Speaks subject + sender + body sentence-by-sentence so the
   reading view can highlight each sentence as it is spoken.
   ============================================================ */
(function () {
  "use strict";
  var App, $;

  var synth = null;          // window.speechSynthesis
  var speaking = false;
  var paused = false;
  var queue = [];            // [{text, idx}]
  var qpos = 0;
  var emailId = null;
  var voices = [];
  var playerEl = null;

  function isSupported() {
    return "speechSynthesis" in window && typeof SpeechSynthesisUtterance !== "undefined";
  }

  function loadVoices() {
    if (!isSupported()) return;
    voices = synth.getVoices();
    renderVoiceOptions();
  }

  function pickVoice() {
    var uri = App.state.settings.readAloud.voiceURI;
    if (uri) {
      var v = voices.filter(function (x) { return x.voiceURI === uri; })[0];
      if (v) return v;
    }
    // Prefer an English voice when no explicit choice was saved
    var en = voices.filter(function (x) { return /^en([-_])/i.test(x.lang); })[0];
    return en || voices[0] || null;
  }

  function renderVoiceOptions() {
    var sel = document.getElementById("ra-voice");
    if (!sel) return;
    var cur = App.state.settings.readAloud.voiceURI;
    sel.innerHTML = voices.map(function (v) {
      return '<option value="' + App.esc(v.voiceURI) + '"' + (v.voiceURI === cur ? " selected" : "") + ">" +
        App.esc(v.name + " — " + v.lang) + "</option>";
    }).join("") || '<option value="">Default voice</option>';
  }

  function clearHighlight() {
    var prev = document.querySelector(".ev-text .sent.speaking");
    if (prev) prev.classList.remove("speaking");
  }

  function highlight(idx) {
    clearHighlight();
    var el = document.querySelector('.ev-text .sent[data-sent="' + idx + '"]');
    if (el) {
      el.classList.add("speaking");
      el.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }
  }

  function buildPlayer(email) {
    destroyPlayer();
    var slot = $("readaloud-slot");
    if (!slot) return;
    playerEl = document.createElement("div");
    playerEl.className = "readaloud-player";
    playerEl.innerHTML =
      '<button class="icon-btn" data-ra="toggle" aria-label="Pause or resume">' + App.Icons.pause() + "</button>" +
      '<button class="icon-btn" data-ra="stop" aria-label="Stop">' + App.Icons.stop() + "</button>" +
      '<span class="player-status">' + App.esc(email.subject) + "</span>" +
      '<button class="player-rate" data-ra="rate" title="Speaking rate">' +
        App.state.settings.readAloud.rate.toFixed(2).replace(/0$/, "") + "×</button>";
    playerEl.addEventListener("click", function (e) {
      var b = e.target.closest("[data-ra]");
      if (!b) return;
      var a = b.dataset.ra;
      if (a === "toggle") togglePause();
      else if (a === "stop") stop();
      else if (a === "rate") cycleRate();
    });
    slot.appendChild(playerEl);
    syncPlayerUI();
  }

  function destroyPlayer() {
    if (playerEl && playerEl.parentNode) playerEl.parentNode.removeChild(playerEl);
    playerEl = null;
  }

  function syncPlayerUI() {
    var btn = $("readaloud-open-btn");
    if (btn) {
      btn.classList.toggle("playing", speaking && !paused);
      btn.querySelector("span").textContent = speaking && !paused ? "Reading…" : "Read aloud";
    }
    if (playerEl) {
      var t = playerEl.querySelector('[data-ra="toggle"]');
      if (t) {
        t.innerHTML = paused ? App.Icons.play() : App.Icons.pause();
        t.setAttribute("aria-label", paused ? "Resume" : "Pause");
      }
    }
  }

  function cycleRate() {
    var steps = [0.75, 1, 1.25, 1.5, 1.75, 2];
    var cur = App.state.settings.readAloud.rate;
    var i = steps.indexOf(cur);
    var next = steps[(i + 1) % steps.length];
    App.state.settings.readAloud.rate = next;
    App.saveSettings();
    if (playerEl) playerEl.querySelector(".player-rate").textContent = next.toFixed(2).replace(/0$/, "") + "×";
    // Restart current sentence at the new rate
    if (speaking && !paused) { restartCurrent(); }
  }

  function speakSentence() {
    if (!speaking || qpos >= queue.length) { finish(); return; }
    var item = queue[qpos];
    var u = new SpeechSynthesisUtterance(item.text);
    var v = pickVoice();
    if (v) u.voice = v;
    u.rate = App.state.settings.readAloud.rate;
    u.onstart = function () { highlight(item.idx); };
    u.onend = function () {
      if (!speaking) return;
      qpos++;
      speakSentence();
    };
    u.onerror = function () { finish(); };
    synth.speak(u);
  }

  function restartCurrent() {
    synth.cancel();
    setTimeout(function () { if (speaking && !paused) speakSentence(); }, 60);
  }

  function finish() {
    speaking = false;
    paused = false;
    clearHighlight();
    destroyPlayer();
    syncPlayerUI();
  }

  function speak(email) {
    if (!isSupported()) { showFallback(); return; }
    stop(true);
    var ra = App.state.settings.readAloud;
    if (!ra.enabled) return;

    var intro = email.subject + ". From " + email.from + ". ";
    var sentences = EmailView.sentencesOf(email.body);
    queue = [{ text: intro, idx: -1 }];
    sentences.forEach(function (s, i) { queue.push({ text: s, idx: i }); });
    qpos = 0;
    emailId = email.id;
    speaking = true;
    paused = false;
    buildPlayer(email);
    speakSentence();
    syncPlayerUI();
  }

  function togglePause() {
    if (!speaking) return;
    if (paused) { paused = false; synth.resume(); }
    else { paused = true; synth.pause(); }
    syncPlayerUI();
  }

  function toggle(email) {
    if (!isSupported()) { showFallback(); return; }
    if (speaking && emailId === email.id) {
      // Button acts as stop when this email is already reading
      stop();
    } else {
      speak(email);
    }
  }

  function showFallback() {
    var slot = $("readaloud-slot");
    if (slot && !slot.querySelector(".readaloud-fallback")) {
      var d = document.createElement("div");
      d.className = "readaloud-fallback";
      d.textContent = "Read aloud isn't supported in this browser. Try a recent version of Chrome, Edge, or Safari.";
      slot.appendChild(d);
    } else {
      App.toast("Read aloud isn't supported in this browser.");
    }
  }

  function stop(silent) {
    if (isSupported()) synth.cancel();
    var was = speaking;
    speaking = false;
    paused = false;
    clearHighlight();
    destroyPlayer();
    syncPlayerUI();
    emailId = null;
    return was && !silent;
  }

  function init() {
    App = window.App; $ = App.$;
    if (isSupported()) {
      synth = window.speechSynthesis;
      loadVoices();
      if (typeof speechSynthesis !== "undefined") {
        speechSynthesis.onvoiceschanged = loadVoices;
      }
      // Chrome quirk: keep the queue alive on long texts
      setInterval(function () { if (speaking && !paused) { synth.resume(); } }, 10000);
    }
    // Stop playback if the page is hidden/closed
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) stop(true);
    });
  }

  window.ReadAloud = {
    init: init,
    speak: speak,
    toggle: toggle,
    stop: stop,
    isSupported: isSupported,
    getVoices: function () { return voices; },
    renderVoiceOptions: renderVoiceOptions
  };
})();
