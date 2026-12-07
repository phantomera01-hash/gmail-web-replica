/* ============================================================
   emailView.js — full reading view with Read aloud entry point
   ============================================================ */
(function () {
  "use strict";
  var App, $;

  /* Split body into sentences and wrap each for highlighting */
  function bodyHtml(body) {
    var paras = body.split(/\n\s*\n/);
    return paras.map(function (p) {
      var text = App.esc(p.trim()).replace(/\n/g, "<br>");
      // Wrap sentences in spans so ReadAloud can highlight them
      var parts = text.split(/([.!?…]+["”'’)\]]?\s+)/);
      var out = "", idx = 0;
      for (var i = 0; i < parts.length; i += 2) {
        var sent = (parts[i] || "") + (parts[i + 1] || "");
        if (sent.trim()) { out += '<span class="sent" data-sent="' + (idx++) + '">' + sent + "</span>"; }
      }
      return "<p>" + (out || text) + "</p>";
    }).join("");
  }

  function render() {
    var e = App.findEmail(App.state.openId);
    var view = $("email-view");
    if (!e) { view.classList.add("hidden"); return; }

    if (e.unread) { e.unread = false; Sidebar.render(); }

    var ra = App.state.settings.readAloud;
    var labels = (e.labels || []).map(function (l) {
      return '<span class="ev-label-chip">' + App.esc(l) + "</span>";
    }).join("");

    view.innerHTML =
      '<div class="ev-toolbar">' +
        '<button class="icon-btn" data-ev="back" title="Back to list" aria-label="Back">' + App.Icons.back() + "</button>" +
        '<button class="icon-btn" data-ev="archive" title="Archive" aria-label="Archive">' + App.Icons.archive() + "</button>" +
        '<button class="icon-btn" data-ev="spam" title="Report spam" aria-label="Report spam">' + App.Icons.spam() + "</button>" +
        '<button class="icon-btn" data-ev="delete" title="Delete" aria-label="Delete">' + App.Icons.trash() + "</button>" +
        '<span class="toolbar-divider"></span>' +
        '<button class="icon-btn" data-ev="unread" title="Mark as unread" aria-label="Mark as unread">' + App.Icons.unread() + "</button>" +
        '<button class="icon-btn" data-ev="snooze" title="Snooze" aria-label="Snooze">' + App.Icons.snooze() + "</button>" +
        '<span class="spacer"></span>' +
        (ra.enabled
          ? '<button class="readaloud-btn" id="readaloud-open-btn" aria-label="Read this email aloud">' +
            App.Icons.volume() + "<span>Read aloud</span></button>"
          : "") +
        '<button class="icon-btn" data-ev="print" title="Print" aria-label="Print">' + App.Icons.print() + "</button>" +
      "</div>" +
      '<div class="ev-body">' +
        '<h1 class="ev-subject">' + App.esc(e.subject) + "</h1>" +
        '<div class="ev-head">' +
          '<span class="ev-avatar" style="background:' + Data.avatarColor(e.from) + '">' + App.esc(e.from.charAt(0)) + "</span>" +
          '<div class="ev-meta">' +
            '<div class="ev-from">' + App.esc(e.from) + ' <span class="ev-to">&lt;' + App.esc(e.fromEmail) + "&gt;</span></div>" +
            '<div class="ev-to">to me</div>' +
          "</div>" +
          '<span class="ev-date">' + App.esc(e.date) + "</span>" +
          '<button class="row-star' + (e.starred ? " starred" : "") + '" data-ev="star" aria-label="Star" aria-pressed="' + e.starred + '">' +
            '<svg viewBox="0 0 24 24" width="20" height="20" fill="' + (e.starred ? "currentColor" : "none") + '" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9L3.5 9.7l5.9-.9z"/></svg>' +
          "</button>" +
          '<button class="icon-btn" data-ev="reply" title="Reply" aria-label="Reply">' + App.Icons.reply() + "</button>" +
          '<button class="icon-btn" data-ev="more" title="More" aria-label="More options">' + App.Icons.more() + "</button>" +
        "</div>" +
        (labels ? '<div class="ev-labels">' + labels + "</div>" : "") +
        '<div class="ev-text" id="ev-text">' + bodyHtml(e.body) + "</div>" +
        (e.attach
          ? '<div class="ev-attachments">' +
            '<button class="ev-attach" data-dead><span class="att-thumb">PDF</span><span>attachment.pdf<br><small>248 KB</small></span></button>' +
            "</div>"
          : "") +
        '<div id="readaloud-slot"></div>' +
      "</div>";

    $("email-list").classList.add("hidden");
    $("empty-state").classList.add("hidden");
    view.classList.remove("hidden");
    view.scrollTop = 0;
    Search.renderContext(); // hides tabs while reading

    var raBtn = $("readaloud-open-btn");
    if (raBtn) raBtn.addEventListener("click", function () { ReadAloud.toggle(e); });

    // Auto-read if enabled in settings
    if (ra.enabled && ra.autoRead && ReadAloud.isSupported()) {
      setTimeout(function () {
        if (App.state.openId === e.id) ReadAloud.speak(e);
      }, 350);
    }
  }

  function open(id) {
    ReadAloud.stop();
    App.state.openId = id;
    App.clearSelection();
    App.rerender();
  }

  function close() {
    ReadAloud.stop();
    App.state.openId = null;
    App.rerender();
  }

  function init() {
    App = window.App; $ = App.$;

    $("email-view").addEventListener("click", function (e) {
      var b = e.target.closest("[data-ev]");
      if (!b) return;
      var act = b.dataset.ev;
      var em = App.findEmail(App.state.openId);
      if (act === "back") { close(); return; }
      if (!em) return;
      switch (act) {
        case "star": em.starred = !em.starred; render(); break;
        case "archive": em.archived = true; em.snoozed = false; App.toast("Conversation archived."); close(); break;
        case "spam": em.spam = true; App.toast("Reported as spam."); close(); break;
        case "delete":
          em.trashed = true;
          App.toast("Conversation moved to Trash.", "Undo", function () { em.trashed = false; App.rerender(); });
          close();
          break;
        case "unread": em.unread = true; App.toast("Marked as unread."); close(); break;
        case "snooze": em.snoozed = true; App.toast("Snoozed until tomorrow."); close(); break;
        case "reply": Compose.open({ to: em.fromEmail, subject: "Re: " + em.subject }); break;
        case "print": window.print(); break;
        case "more": App.toast("More options are not part of this replica."); break;
      }
    });
  }

  // Expose sentence extraction for ReadAloud
  function sentencesOf(body) {
    var out = [];
    body.split(/\n\s*\n/).forEach(function (p) {
      var m = p.match(/[^.!?…]+[.!?…]+["”'’)\]]?|.+$/g);
      (m || [p]).forEach(function (s) { if (s.trim()) out.push(s.trim()); });
    });
    return out;
  }

  window.EmailView = { init: init, open: open, close: close, render: render, sentencesOf: sentencesOf };
})();
