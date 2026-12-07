/* ============================================================
   emailList.js — renders rows, hover actions, star/selection
   ============================================================ */
(function () {
  "use strict";
  var App, $;

  function snippetOf(e) {
    var s = e.body.replace(/\s+/g, " ").trim();
    return s.length > 90 ? s.slice(0, 90) + "…" : s;
  }

  function rowHtml(e) {
    var sel = !!App.state.selected[e.id];
    var cls = "row" + (e.unread ? " unread" : " read") + (sel ? " selected" : "");
    return '<div class="' + cls + '" role="listitem" data-id="' + e.id + '" tabindex="0">' +
      '<button class="check" role="checkbox" aria-checked="' + sel + '" aria-label="Select conversation" data-act="select"></button>' +
      '<button class="row-star' + (e.starred ? " starred" : "") + '" data-act="star" aria-label="Star" aria-pressed="' + e.starred + '">' +
        '<svg viewBox="0 0 24 24" width="20" height="20" fill="' + (e.starred ? "currentColor" : "none") + '" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9L3.5 9.7l5.9-.9z"/></svg>' +
      "</button>" +
      '<span class="row-sender">' + App.esc(e.from) + "</span>" +
      '<span class="row-subject"><span class="subj">' + App.esc(e.subject) + "</span>" +
        ' <span class="snip">&ndash; ' + App.esc(snippetOf(e)) + "</span></span>" +
      (e.attach ? '<span class="row-attach" title="Has attachment">' + App.Icons.attach() + "</span>" : "") +
      '<span class="row-date">' + App.esc(e.date) + "</span>" +
      '<span class="row-hover-actions">' +
        '<button class="icon-btn" data-act="archive" title="Archive" aria-label="Archive">' + App.Icons.archive() + "</button>" +
        '<button class="icon-btn" data-act="spam" title="Report spam" aria-label="Report spam">' + App.Icons.spam() + "</button>" +
        '<button class="icon-btn" data-act="delete" title="Delete" aria-label="Delete">' + App.Icons.trash() + "</button>" +
        '<button class="icon-btn" data-act="snooze" title="Snooze" aria-label="Snooze">' + App.Icons.snooze() + "</button>" +
      "</span>" +
    "</div>";
  }

  function render() {
    var list = App.getVisibleEmails();
    var el = $("email-list");
    $("email-view").classList.add("hidden");
    el.classList.remove("hidden");

    if (!list.length) {
      el.innerHTML = "";
      var empty = $("empty-state");
      empty.classList.remove("hidden");
      var s = App.state;
      $("empty-text").textContent =
        s.query ? "No messages matched your search." :
        s.folder === "starred" ? "No starred messages." :
        s.folder === "snoozed" ? "No snoozed messages." :
        s.folder === "spam" ? "Hooray, no spam here!" :
        s.folder === "trash" ? "No conversations in Trash." :
        "You're all caught up.";
      return;
    }
    $("empty-state").classList.add("hidden");
    el.innerHTML = list.map(rowHtml).join("");
  }

  function quickAction(act, e) {
    switch (act) {
      case "archive": e.archived = true; e.snoozed = false; App.toast("Conversation archived."); break;
      case "spam": e.spam = true; App.toast("Reported as spam."); break;
      case "delete":
        e.trashed = true;
        App.toast("Conversation moved to Trash.", "Undo", function () { e.trashed = false; App.rerender(); });
        break;
      case "snooze": e.snoozed = true; App.toast("Snoozed until tomorrow."); break;
    }
    App.rerender();
  }

  function init() {
    App = window.App; $ = App.$;
    var el = $("email-list");

    el.addEventListener("click", function (e) {
      var row = e.target.closest(".row");
      if (!row) return;
      var id = row.dataset.id;
      var em = App.findEmail(id);
      if (!em) return;
      var actBtn = e.target.closest("[data-act]");
      if (actBtn) {
        e.stopPropagation();
        var act = actBtn.dataset.act;
        if (act === "select") {
          if (App.state.selected[id]) delete App.state.selected[id];
          else App.state.selected[id] = true;
          App.rerender();
        } else if (act === "star") {
          em.starred = !em.starred;
          App.rerender();
        } else {
          quickAction(act, em);
        }
        return;
      }
      EmailView.open(id);
    });

    // Keyboard: Enter opens the focused row
    el.addEventListener("keydown", function (e) {
      if (e.key === "Enter") {
        var row = e.target.closest(".row");
        if (row && !e.target.closest("[data-act]")) EmailView.open(row.dataset.id);
      }
    });
  }

  window.EmailList = { init: init, render: render };
})();
