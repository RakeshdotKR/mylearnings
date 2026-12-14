(function () {
  "use strict";

  var USERS = { rakeshkr369: "rakibi@369" };
  var AUTH_KEY = "ml_auth";
  var SUBJECT_KEY = "ml_subject";
  var SESSION_TTL = 12 * 60 * 60 * 1000;

  var $ = function (id) { return document.getElementById(id); };
  var loginScreen = $("loginScreen");
  var appScreen = $("appScreen");
  var loginForm = $("loginForm");
  var loginError = $("loginError");
  var usernameInput = $("username");
  var passwordInput = $("password");
  var subjectSelect = $("subjectSelect");
  var content = $("content");
  var welcome = $("welcome");
  var tocList = $("tocList");
  var navFilter = $("navFilter");
  var navSubject = $("navSubject");
  var sidenav = $("sidenav");
  var scrim = $("scrim");
  var topBtn = $("topBtn");

  var subjects = Array.isArray(window.SUBJECTS) ? window.SUBJECTS : [];
  var currentId = null;
  var tocHeadings = [];
  var scrollQueued = false;

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function readSession() {
    try {
      var raw = sessionStorage.getItem(AUTH_KEY);
      if (!raw) return null;
      var s = JSON.parse(raw);
      if (!s || !s.u || Date.now() - s.t > SESSION_TTL) {
        sessionStorage.removeItem(AUTH_KEY);
        return null;
      }
      return s;
    } catch (e) {
      return null;
    }
  }

  function openApp(user) {
    $("who").textContent = user;
    loginScreen.hidden = true;
    appScreen.hidden = false;
    var saved = null;
    try { saved = sessionStorage.getItem(SUBJECT_KEY); } catch (e) {}
    if (saved && subjects.some(function (s) { return s.id === saved; })) {
      subjectSelect.value = saved;
      loadSubject(saved);
    } else {
      showWelcome();
    }
  }

  function showWelcome() {
    currentId = null;
    content.hidden = true;
    content.innerHTML = "";
    welcome.hidden = false;
    tocList.innerHTML = "";
    tocHeadings = [];
    navSubject.textContent = "Contents";
    document.title = "My Learning";
    var msg = $("welcomeMsg");
    if (msg) {
      msg.innerHTML = subjects.length
        ? 'Pick a subject from the <span class="kbd">Subject</span> dropdown above to load its notes.'
        : "No subjects found &mdash; add <code>.md</code> files to the <code>subjects/</code> folder and run <code>build-subjects.ps1</code>.";
    }
  }

  function logout() {
    try {
      sessionStorage.removeItem(AUTH_KEY);
      sessionStorage.removeItem(SUBJECT_KEY);
    } catch (e) {}
    showWelcome();
    subjectSelect.value = "";
    passwordInput.value = "";
    usernameInput.value = "";
    loginError.hidden = true;
    appScreen.hidden = true;
    loginScreen.hidden = false;
    usernameInput.focus();
  }

  loginForm.addEventListener("submit", function (e) {
    e.preventDefault();
    var u = usernameInput.value.trim();
    var p = passwordInput.value;
    if (!u || USERS[u] !== p) {
      loginError.hidden = false;
      passwordInput.value = "";
      passwordInput.focus();
      return;
    }
    loginError.hidden = true;
    try { sessionStorage.setItem(AUTH_KEY, JSON.stringify({ u: u, t: Date.now() })); } catch (err) {}
    usernameInput.value = "";
    passwordInput.value = "";
    openApp(u);
  });

  $("logoutBtn").addEventListener("click", logout);

  subjects.forEach(function (s) {
    var opt = document.createElement("option");
    opt.value = s.id;
    opt.textContent = s.name;
    subjectSelect.appendChild(opt);
  });

  subjectSelect.addEventListener("change", function () {
    var id = subjectSelect.value;
    if (!id) {
      try { sessionStorage.removeItem(SUBJECT_KEY); } catch (e) {}
      showWelcome();
      return;
    }
    try { sessionStorage.setItem(SUBJECT_KEY, id); } catch (e) {}
    loadSubject(id);
  });

  function loadSubject(id) {
    var s = subjects.find(function (x) { return x.id === id; });
    if (!s) return;
    currentId = id;
    navSubject.textContent = s.name;
    navFilter.value = "";
    tocList.innerHTML = "";
    tocHeadings = [];
    welcome.hidden = true;
    content.hidden = false;
    content.className = "content";
    content.innerHTML = '<div class="state">Loading notes&hellip;</div>';
    closeNav();
    window.scrollTo(0, 0);

    fetch(encodeURI(s.file), { cache: "no-cache" })
      .then(function (res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.text();
      })
      .then(function (md) {
        if (currentId !== id) return;
        render(md, s);
      })
      .catch(function () {
        if (currentId !== id) return;
        tocList.innerHTML = "";
        tocHeadings = [];
        var url = new URL(encodeURI(s.file), location.href).href;
        content.className = "content state err";
        content.innerHTML = 'Could not load <code>' + escapeHtml(s.file) +
          "</code> (requested " + escapeHtml(url) +
          "). Check that the file exists in the repository and the site is published. " +
          'If it exists, do a hard refresh (Ctrl+F5) to clear a cached copy.';
      });
  }

  function render(md, s) {
    if (!window.marked || typeof marked.parse !== "function") {
      content.className = "content state err";
      content.innerHTML = "Markdown renderer failed to load.";
      return;
    }
    content.className = "content";
    content.innerHTML = marked.parse(md);

    var ti = 0, si = 0;
    tocHeadings = [];
    content.querySelectorAll("h1").forEach(function (h, i) {
      if (i === 0) h.id = "top";
    });
    content.querySelectorAll("h2,h3").forEach(function (h) {
      if (h.tagName === "H2") {
        ti++; si = 0;
        h.id = "t" + ti;
        tocHeadings.push({ level: 2, id: h.id, text: h.textContent.trim() });
      } else {
        si++;
        h.id = "t" + ti + "s" + si;
        tocHeadings.push({ level: 3, id: h.id, text: h.textContent.trim() });
      }
    });

    tocList.innerHTML = tocHeadings.map(function (it) {
      return '<a class="navlink' + (it.level === 3 ? " lvl2" : "") +
        '" href="#' + it.id + '">' + escapeHtml(it.text) + "</a>";
    }).join("");

    addCopyButtons();
    document.title = s.name + " — My Learning";

    if (location.hash) {
      scrollToHash();
    } else {
      updateActive();
    }
  }

  function addCopyButtons() {
    content.querySelectorAll("pre").forEach(function (pre) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "copy-btn";
      btn.textContent = "Copy";
      btn.addEventListener("click", function () {
        var done = function () {
          btn.textContent = "Copied";
          setTimeout(function () { btn.textContent = "Copy"; }, 1500);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(pre.innerText).then(done, function () {});
        }
      });
      pre.appendChild(btn);
    });
  }

  function scrollToHash() {
    var id = decodeURIComponent(location.hash.slice(1));
    if (!id) return;
    var el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
      updateActive();
    }
  }

  window.addEventListener("hashchange", scrollToHash);

  tocList.addEventListener("click", function (e) {
    if (e.target.closest("a")) closeNav();
  });

  navFilter.addEventListener("input", function () {
    var q = navFilter.value.trim().toLowerCase();
    tocList.querySelectorAll(".navlink").forEach(function (a) {
      a.hidden = q !== "" && a.textContent.toLowerCase().indexOf(q) === -1;
    });
  });

  function updateActive() {
    if (!tocHeadings.length) return;
    var active = null;
    for (var i = 0; i < tocHeadings.length; i++) {
      var el = document.getElementById(tocHeadings[i].id);
      if (!el) continue;
      if (el.getBoundingClientRect().top <= 110) active = tocHeadings[i].id;
    }
    tocList.querySelectorAll(".navlink").forEach(function (a) {
      a.classList.toggle("active", a.getAttribute("href") === "#" + active);
    });
  }

  window.addEventListener("scroll", function () {
    topBtn.classList.toggle("show", window.scrollY > 500);
    if (scrollQueued) return;
    scrollQueued = true;
    requestAnimationFrame(function () {
      scrollQueued = false;
      updateActive();
    });
  }, { passive: true });

  topBtn.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  function openNav() {
    sidenav.classList.add("open");
    scrim.classList.add("show");
  }

  function closeNav() {
    sidenav.classList.remove("open");
    scrim.classList.remove("show");
  }

  $("menuBtn").addEventListener("click", openNav);
  scrim.addEventListener("click", closeNav);

  var session = readSession();
  if (session) {
    openApp(session.u);
  } else {
    usernameInput.focus();
  }
})();
