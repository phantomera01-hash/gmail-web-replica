/* ============================================================
   data.js — fictional sample data only. No real user data.
   ============================================================ */
(function () {
  "use strict";

  // Avatar background palette (cycled by sender)
  var AVATAR_COLORS = ["#0b57d0", "#7b1fa2", "#c5221f", "#0d652d", "#b06000", "#00696b", "#a142f4"];

  function avatarColor(name) {
    var h = 0;
    for (var i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0;
    return AVATAR_COLORS[h % AVATAR_COLORS.length];
  }

  // tabs: primary | promotions | social
  var EMAILS = [
    {
      id: "m01", tab: "primary", from: "Priya Sharma", fromEmail: "priya.sharma@example.com",
      subject: "Q3 launch plan — feedback needed by Friday",
      body: "Hi team,\n\nI've attached the draft launch plan for Q3. Please review the timeline on page two and let me know if the milestones look realistic.\n\nThe main open question is whether we can move the beta up by two weeks. Engineering thinks it is possible if we freeze the scope this Friday.\n\nThanks,\nPriya",
      date: "9:41 AM", ts: 202610020941, unread: true, starred: false,
      labels: ["Work"], attach: true
    },
    {
      id: "m02", tab: "primary", from: "Danish Ali", fromEmail: "danish.ali@example.com",
      subject: "Weekend hiking trip — who's in?",
      body: "Hey!\n\nA few of us are planning a day hike to the Margalla Hills this Sunday. We will meet at Trail 3 parking at 7 AM sharp.\n\nBring water, snacks, and comfortable shoes. Reply here if you want to join so I can arrange transport.\n\nCheers,\nDanish",
      date: "8:15 AM", ts: 202610020815, unread: true, starred: true,
      labels: ["Friends"], attach: false
    },
    {
      id: "m03", tab: "promotions", from: "TechDeals", fromEmail: "deals@techdeals.example.com",
      subject: "Flash sale: up to 60% off laptops ends tonight",
      body: "This weekend only — save up to 60% on top-rated laptops, monitors, and accessories.\n\nUse code SAVE60 at checkout. Free shipping on orders over $50. Offer ends tonight at midnight.\n\nShop now and upgrade your setup for less.",
      date: "7:02 AM", ts: 202610020702, unread: true, starred: false,
      labels: [], attach: false
    },
    {
      id: "m04", tab: "primary", from: "Ayesha Khan", fromEmail: "ayesha.khan@example.com",
      subject: "Re: Design review notes",
      body: "Thanks for walking us through the mockups yesterday. A few notes from my side:\n\n1. The onboarding flow feels much smoother now.\n2. Let's keep the primary CTA above the fold on mobile.\n3. The empty states still need illustrations — I can help with those next week.\n\nLet's sync Thursday to lock the final version.\n\nBest,\nAyesha",
      date: "Yesterday", ts: 202610011700, unread: false, starred: false,
      labels: ["Work"], attach: false
    },
    {
      id: "m05", tab: "social", from: "PhotoShare", fromEmail: "notify@photoshare.example.com",
      subject: "Danish and 4 others liked your photo",
      body: "Your recent photo from the food festival is getting attention!\n\nDanish Ali, Sara Malik, and 3 others liked your photo. See what they said and reply to their comments.",
      date: "Yesterday", ts: 202610011530, unread: true, starred: false,
      labels: [], attach: false
    },
    {
      id: "m06", tab: "primary", from: "Bilal Ahmed", fromEmail: "bilal.ahmed@example.com",
      subject: "Invoice #INV-2026-1847 is ready",
      body: "Hello,\n\nYour invoice INV-2026-1847 for September services is now ready. The total amount due is $1,240.00, payable by October 15.\n\nYou can download a PDF copy from the attachment. Let me know if you have any questions.\n\nRegards,\nBilal",
      date: "Yesterday", ts: 202610011120, unread: false, starred: false,
      labels: ["Finance"], attach: true
    },
    {
      id: "m07", tab: "promotions", from: "WanderLust Travel", fromEmail: "offers@wanderlust.example.com",
      subject: "Your dream getaway: 40% off autumn flights",
      body: "Autumn is the perfect time to travel. Book now and save 40% on selected flights to Istanbul, Dubai, and Kuala Lumpur.\n\nMembers earn double points on every booking this month. Sale ends October 10.",
      date: "Sep 30", ts: 202609301800, unread: false, starred: false,
      labels: [], attach: false
    },
    {
      id: "m08", tab: "primary", from: "Sara Malik", fromEmail: "sara.malik@example.com",
      subject: "Book club: October pick",
      body: "Hi everyone,\n\nFor October we voted on 'The Midnight Library'. Let's aim to finish it by the 28th and meet on the 30th at the usual cafe.\n\nI found a great discussion guide — link inside. Happy reading!\n\nSara",
      date: "Sep 30", ts: 202609301410, unread: false, starred: true,
      labels: ["Friends"], attach: false
    },
    {
      id: "m09", tab: "social", from: "DevForum", fromEmail: "digest@devforum.example.com",
      subject: "Weekly digest: 12 new replies in threads you follow",
      body: "Here's what you missed this week:\n\n- 'Optimizing React renders' got 34 new replies\n- 'CSS container queries deep dive' was marked as a top answer\n- 3 new job postings match your interests\n\nCatch up on the discussions you care about.",
      date: "Sep 29", ts: 202609290900, unread: false, starred: false,
      labels: [], attach: false
    },
    {
      id: "m10", tab: "primary", from: "Imran Farooq", fromEmail: "imran.farooq@example.com",
      subject: "Snoozed: follow up on the vendor contract",
      body: "Just a reminder to follow up with the vendor about the renewed contract terms. They were supposed to send the revised SLA by last week.\n\nIf we don't hear back by Monday, let's escalate to their account manager.",
      date: "Sep 28", ts: 202609281600, unread: false, starred: false,
      labels: ["Work"], attach: false, snoozed: true
    },
    {
      id: "m11", tab: "primary", from: "Nadia Hussain", fromEmail: "nadia.hussain@example.com",
      subject: "Dinner on Saturday?",
      body: "Hi!\n\nAre you free for dinner this Saturday? I found a new place downtown that does amazing desi fusion. Let me know and I'll book a table for 7:30.\n\nHope to see you!\nNadia",
      date: "Sep 27", ts: 202609271930, unread: false, starred: false,
      labels: ["Friends"], attach: false
    },
    {
      id: "m12", tab: "promotions", from: "FreshMart", fromEmail: "hello@freshmart.example.com",
      subject: "Get $15 off your first grocery order",
      body: "Welcome to FreshMart! Use code FRESH15 to get $15 off your first order of $60 or more.\n\nSame-day delivery is now available in your area. Fresh produce, pantry staples, and more — delivered in under two hours.",
      date: "Sep 26", ts: 202609261100, unread: false, starred: false,
      labels: [], attach: false
    },
    {
      id: "m13", tab: "primary", from: "Usman Tariq", fromEmail: "usman.tariq@example.com",
      subject: "Slides for Monday's presentation",
      body: "Hi,\n\nHere are the slides for Monday's presentation. I reworked the agenda section and added the metrics from last quarter.\n\nCould you review slides 8–12? I want to make sure the numbers are accurate before we present to leadership.\n\nThanks,\nUsman",
      date: "Sep 25", ts: 202609251540, unread: false, starred: false,
      labels: ["Work"], attach: true
    },
    {
      id: "m14", tab: "social", from: "ConnectPro", fromEmail: "updates@connectpro.example.com",
      subject: "You appeared in 8 searches this week",
      body: "Your profile is getting noticed! You appeared in 8 searches this week, up 60% from last week.\n\nSee who's been viewing your profile and discover new opportunities matched to your skills.",
      date: "Sep 24", ts: 202609240830, unread: false, starred: false,
      labels: [], attach: false
    },
    {
      id: "m15", tab: "primary", from: "Fatima Raza", fromEmail: "fatima.raza@example.com",
      subject: "Happy birthday! 🎉",
      body: "Happy birthday!! Hope you have the most wonderful day filled with cake, laughter, and everything you love.\n\nLet's celebrate properly this weekend — my treat!\n\nLots of love,\nFatima",
      date: "Sep 22", ts: 202609221200, unread: false, starred: true,
      labels: ["Friends"], attach: false
    },
    {
      id: "m16", tab: "primary", from: "Hassan Javed", fromEmail: "hassan.javed@example.com",
      subject: "Archived: old project thread",
      body: "This is the old project thread from last quarter, kept here for reference. The final deliverables were approved and the project is closed.",
      date: "Sep 20", ts: 202609201000, unread: false, starred: false,
      labels: [], attach: false, archived: true
    },
    {
      id: "m17", tab: "primary", from: "Spammy Sender", fromEmail: "noreply@spammy.example.com",
      subject: "YOU WON!!! Claim your prize now",
      body: "Congratulations! You have been selected as our lucky winner. Click here to claim your prize before it expires!!!",
      date: "Sep 18", ts: 202609181000, unread: true, starred: false,
      labels: [], attach: false, spam: true
    },
    {
      id: "m18", tab: "primary", from: "Old Newsletter", fromEmail: "news@oldnews.example.com",
      subject: "Daily digest — September 10",
      body: "Your daily digest from last month. This message was deleted and lives in the trash for reference.",
      date: "Sep 10", ts: 202609101000, unread: false, starred: false,
      labels: [], attach: false, trashed: true
    },
    {
      id: "m19", tab: "primary", from: "Demo User", fromEmail: "demo.user@gmail.com",
      subject: "Project kickoff meeting notes",
      body: "Hi all,\n\nSharing the notes from today's kickoff. Action items are assigned and the next check-in is scheduled for next Wednesday.\n\nBest,\nDemo",
      date: "Sep 15", ts: 202609151100, unread: false, starred: false,
      labels: [], attach: false, sent: true
    },
    {
      id: "m20", tab: "primary", from: "Demo User", fromEmail: "demo.user@gmail.com",
      subject: "Draft: birthday gift ideas",
      body: "Ideas so far:\n\n- Noise-cancelling headphones\n- A weekend trip\n- That cookbook she mentioned\n\nStill deciding...",
      date: "Sep 12", ts: 202609121400, unread: false, starred: false,
      labels: [], attach: false, draft: true
    },
    {
      id: "m21", tab: "primary", from: "Demo User", fromEmail: "demo.user@gmail.com",
      subject: "Draft: Q4 budget proposal",
      body: "Rough outline for the Q4 budget proposal. Need to fill in the marketing numbers before sending to finance.",
      date: "Sep 8", ts: 202609081100, unread: false, starred: false,
      labels: [], attach: false, draft: true
    },
    {
      id: "m22", tab: "promotions", from: "BookHaven", fromEmail: "deals@bookhaven.example.com",
      subject: "Readers' week: buy 2 get 1 free",
      body: "Readers' week is here! Buy any two books and get a third free — mix and match across fiction, history, and sci-fi.\n\nPlus, members get an extra 10% off. Happy reading!",
      date: "Sep 28", ts: 202609281200, unread: true, starred: false,
      labels: [], attach: false
    }
  ];

  var LABELS = [
    { id: "work", name: "Work", color: "#0b57d0" },
    { id: "friends", name: "Friends", color: "#0d652d" },
    { id: "finance", name: "Finance", color: "#b06000" }
  ];

  // Map display label names on emails to label ids
  var LABEL_NAME_TO_ID = { Work: "work", Friends: "friends", Finance: "finance" };

  var FOLDERS = [
    { id: "inbox", name: "Inbox", icon: "inbox" },
    { id: "starred", name: "Starred", icon: "star" },
    { id: "snoozed", name: "Snoozed", icon: "snooze" },
    { id: "sent", name: "Sent", icon: "sent" },
    { id: "drafts", name: "Drafts", icon: "draft" }
  ];

  var MORE_FOLDERS = [
    { id: "allmail", name: "All Mail", icon: "allmail" },
    { id: "spam", name: "Spam", icon: "spam" },
    { id: "trash", name: "Trash", icon: "trash" }
  ];

  var TABS = [
    { id: "primary", name: "Primary", icon: "inbox" },
    { id: "promotions", name: "Promotions", icon: "tag" },
    { id: "social", name: "Social", icon: "people" }
  ];

  var APPS = [
    { name: "Drive", color: "#0d652d", letter: "D" },
    { name: "Docs", color: "#0b57d0", letter: "D" },
    { name: "Sheets", color: "#0d652d", letter: "S" },
    { name: "Slides", color: "#c5221f", letter: "S" },
    { name: "Calendar", color: "#0b57d0", letter: "C" },
    { name: "Keep", color: "#b06000", letter: "K" },
    { name: "Photos", color: "#a142f4", letter: "P" },
    { name: "Maps", color: "#0d652d", letter: "M" },
    { name: "Meet", color: "#0d652d", letter: "M" }
  ];

  window.Data = {
    AVATAR_COLORS: AVATAR_COLORS,
    avatarColor: avatarColor,
    EMAILS: EMAILS,
    LABELS: LABELS,
    LABEL_NAME_TO_ID: LABEL_NAME_TO_ID,
    FOLDERS: FOLDERS,
    MORE_FOLDERS: MORE_FOLDERS,
    TABS: TABS,
    APPS: APPS
  };
})();
