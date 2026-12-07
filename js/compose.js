/* ============================================================
   compose.js — floating compose window (New Message)
   ============================================================ */
(function () {
  "use strict";
  var App, $;
  var win = null; // current compose window element

  function isOpen() { return !!win && document.body.contains(win); }

  function open(opts) {
    opts = opts || {};
    if (isOpen()) { focusBody(); return; }
    win = document.createElement("div");
    win.className = "compose-window";
    win.setAttribute("role", "dialog");
    win.setAttribute("aria-label", "New message");
    win.innerHTML =
      '<div class="compose-head"><span>New Message</span><span class="spacer"></span>' +
        '<button class="icon-btn" data-c="min" aria-label="Minimize"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 12h14"/></svg></button>' +
        '<button class="icon-btn" data-c="close" aria-label="Close"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' +
      "</div>" +
      '<div class="compose-fields">' +
        '<div class="compose-field-row"><input id="cmp-to" type="text" placeholder="To" value="' + App.esc(opts.to || "") + '" aria-label="To">' +
          '<span class="cc-bcc"><button data-c="cc">Cc</button><button data-c="bcc">Bcc</button></span></div>' +
        '<div class="compose-field-row hidden" id="cmp-cc-row"><input id="cmp-cc" type="text" placeholder="Cc" aria-label="Cc"></div>' +
        '<div class="compose-field-row hidden" id="cmp-bcc-row"><input id="cmp-bcc" type="text" placeholder="Bcc" aria-label="Bcc"></div>' +
        '<div class="compose-field-row"><input id="cmp-subject" type="text" placeholder="Subject" value="' + App.esc(opts.subject || "") + '" aria-label="Subject"></div>' +
      "</div>" +
      '<div class="compose-body" id="cmp-body" contenteditable="true" data-placeholder="" aria-label="Message body"></div>' +
      '<div class="format-bar hidden" id="cmp-format">' +
        '<button class="icon-btn fmt-b" data-f="bold" title="Bold" aria-label="Bold">B</button>' +
        '<button class="icon-btn fmt-i" data-f="italic" title="Italic" aria-label="Italic">I</button>' +
        '<button class="icon-btn fmt-u" data-f="underline" title="Underline" aria-label="Underline">U</button>' +
      "</div>" +
      '<div class="compose-footer">' +
        '<button class="btn-primary send-btn" data-c="send">Send</button>' +
        '<button class="icon-btn" data-c="format" title="Formatting options" aria-label="Formatting options"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 6V4h14v2M12 4v16M9 20h6"/></svg></button>' +
        '<button class="icon-btn" data-c="attach" title="Attach files" aria-label="Attach files">' + App.Icons.attach() + "</button>" +
        '<button class="icon-btn" data-c="drive" title="Insert from Drive" aria-label="Insert from Drive">' + App.Icons.drive() + "</button>" +
        '<button class="icon-btn" data-c="photo" title="Insert photo" aria-label="Insert photo">' + App.Icons.image() + "</button>" +
        '<button class="icon-btn" data-c="emoji" title="Insert emoji" aria-label="Insert emoji">' + App.Icons.emoji() + "</button>" +
      "</div>";

    $("compose-root").appendChild(win);

    win.addEventListener("click", function (e) {
      var b = e.target.closest("[data-c]");
      var f = e.target.closest("[data-f]");
      if (f) {
        e.preventDefault();
        document.execCommand(f.dataset.f, false, null);
        f.classList.toggle("active");
        focusBody();
        return;
      }
      if (!b) return;
      var c = b.dataset.c;
      if (c === "close") close(false);
      else if (c === "min") win.classList.toggle("minimized");
      else if (c === "send") send();
      else if (c === "cc") $("cmp-cc-row").classList.remove("hidden");
      else if (c === "bcc") $("cmp-bcc-row").classList.remove("hidden");
      else if (c === "format") $("cmp-format").classList.toggle("hidden");
      else if (c === "emoji") { insertAtCaret("😊 "); focusBody(); }
      else App.toast("That insert option is decorative in this replica.");
    });

    focusBody();
  }

  function focusBody() {
    var b = $("cmp-body");
    if (b) b.focus();
  }

  function insertAtCaret(text) {
    var sel = window.getSelection();
    if (!sel || !sel.rangeCount) return;
    sel.deleteFromDocument();
    sel.getRangeAt(0).insertNode(document.createTextNode(text));
    sel.collapseToEnd();
  }

  function hasContent() {
    if (!isOpen()) return false;
    return $("cmp-to").value.trim() !== "" ||
      $("cmp-subject").value.trim() !== "" ||
      $("cmp-body").textContent.trim() !== "";
  }

  function send() {
    var to = $("cmp-to").value.trim();
    var subject = $("cmp-subject").value.trim();
    var body = $("cmp-body").innerText.trim();
    if (!to) {
      App.toast("Please specify at least one recipient.");
      $("cmp-to").focus();
      return;
    }
    App.state.emails.unshift({
      id: "m" + Date.now(),
      tab: "primary",
      from: App.state.user.name,
      fromEmail: App.state.user.email || "demo.user@gmail.com",
      subject: subject || "(no subject)",
      body: body || "",
      date: "Just now",
      ts: Date.now(),
      unread: false,
      starred: false,
      labels: [],
      attach: false,
      sent: true
    });
    close(true);
    App.toast("Message sent.");
    if (App.state.folder === "sent") App.rerender();
    else Sidebar.render();
  }

  // silent=true skips the "discarded" toast (used after send)
  function close(silent) {
    if (!isOpen()) return;
    var dirty = hasContent();
    win.remove();
    win = null;
    if (dirty && !silent) App.toast("Draft discarded.");
  }

  function init() {
    App = window.App; $ = App.$;
  }

  window.Compose = { init: init, open: open, close: close, isOpen: isOpen };
})();
