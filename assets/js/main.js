/* ==========================================================================
   Northstar — Site behaviour
   Vanilla JS, no dependencies, no build step. Loaded with `defer`.
   ========================================================================== */
(function () {
  "use strict";

  var CFG = window.NORTHSTAR || {};

  /* ------------------------------------------------------------------
     0. Flag that JS is alive (CSS uses .no-js as a reveal-animation
        fallback so content is never invisible if this file fails).
     ------------------------------------------------------------------ */
  document.documentElement.classList.remove("no-js");

  /* ------------------------------------------------------------------
     1. Inject config values
        data-ns="email"      -> text + mailto href
        data-ns="store"      -> download link href
        data-ns="year"       -> current year
     ------------------------------------------------------------------ */
  function applyConfig() {
    document.querySelectorAll('[data-ns="email"]').forEach(function (el) {
      if (el.tagName === "A") {
        var subject = el.getAttribute("data-subject");
        el.href = "mailto:" + CFG.email + (subject ? "?subject=" + encodeURIComponent(subject) : "");
      }
      if (!el.hasAttribute("data-keep-text")) el.textContent = CFG.email;
    });

    document.querySelectorAll('[data-ns="store"]').forEach(function (el) {
      var url = el.getAttribute("data-store") === "ios" ? CFG.appStoreUrl : CFG.playStoreUrl;
      if (url && url !== "#") {
        el.href = url;
        el.setAttribute("rel", "noopener");
      } else {
        el.href = "#";
        el.setAttribute("data-soon", "true");
      }
    });

    document.querySelectorAll('[data-ns="year"]').forEach(function (el) {
      el.textContent = new Date().getFullYear();
    });

    document.querySelectorAll('[data-ns="company"]').forEach(function (el) {
      el.textContent = CFG.companyName;
    });
  }

  /* Download buttons with no store URL yet: explain instead of 404-ing */
  function guardComingSoon() {
    document.addEventListener("click", function (e) {
      var link = e.target.closest('[data-soon="true"]');
      if (!link) return;
      e.preventDefault();
      var original = link.getAttribute("data-original") || link.innerHTML;
      link.setAttribute("data-original", original);
      link.innerHTML = "Launching soon — stay tuned";
      setTimeout(function () { link.innerHTML = original; }, 2200);
    });
  }

  /* ------------------------------------------------------------------
     2. Mark the current page in both navs
     ------------------------------------------------------------------ */
  function markCurrentPage() {
    var here = location.pathname.split("/").pop() || "index.html";
    document.querySelectorAll(".nav-links a, .mobile-menu a").forEach(function (a) {
      var href = a.getAttribute("href") || "";
      // In-page anchors (index.html#features) are not "the current page"
      if (href.indexOf("#") !== -1) return;
      if (href.split("/").pop() === here) a.setAttribute("aria-current", "page");
    });
  }

  /* ------------------------------------------------------------------
     3. Mobile menu
     ------------------------------------------------------------------ */
  function initMenu() {
    var toggle = document.querySelector(".nav-toggle");
    var menu = document.getElementById("mobile-menu");
    if (!toggle || !menu) return;

    function close() {
      menu.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
    }

    toggle.addEventListener("click", function () {
      var open = menu.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });

    menu.addEventListener("click", function (e) {
      if (e.target.closest("a")) close();
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") close();
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth >= 900) close();
    });
  }

  /* ------------------------------------------------------------------
     4. Sticky header shadow
     ------------------------------------------------------------------ */
  function initHeader() {
    var header = document.querySelector(".site-header");
    if (!header) return;
    var ticking = false;

    function update() {
      header.classList.toggle("is-stuck", window.scrollY > 8);
      ticking = false;
    }
    window.addEventListener("scroll", function () {
      if (!ticking) { window.requestAnimationFrame(update); ticking = true; }
    }, { passive: true });
    update();
  }

  /* ------------------------------------------------------------------
     5. Scroll reveal
     ------------------------------------------------------------------ */
  function initReveal() {
    var items = document.querySelectorAll(".reveal");
    if (!items.length) return;

    if (!("IntersectionObserver" in window)) {
      items.forEach(function (el) { el.classList.add("is-in"); });
      return;
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });

    items.forEach(function (el) { io.observe(el); });
  }

  /* ------------------------------------------------------------------
     6. Copy-to-clipboard buttons
     ------------------------------------------------------------------ */
  function initCopy() {
    document.querySelectorAll(".copy-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var value = btn.getAttribute("data-copy") || CFG.email;
        var done = function () {
          var label = btn.textContent;
          btn.textContent = "Copied";
          setTimeout(function () { btn.textContent = label; }, 1600);
        };

        if (navigator.clipboard && window.isSecureContext) {
          navigator.clipboard.writeText(value).then(done).catch(fallback);
        } else {
          fallback();
        }

        function fallback() {
          var ta = document.createElement("textarea");
          ta.value = value;
          ta.setAttribute("readonly", "");
          ta.style.position = "fixed";
          ta.style.opacity = "0";
          document.body.appendChild(ta);
          ta.select();
          try { document.execCommand("copy"); done(); } catch (err) { /* no-op */ }
          document.body.removeChild(ta);
        }
      });
    });
  }

  /* ------------------------------------------------------------------
     7. Front-end contact form
        No backend: composes a pre-filled email in the user's mail client.
        Swap the submit handler for a fetch() to Formspree/Web3Forms later.
     ------------------------------------------------------------------ */
  function initForms() {
    document.querySelectorAll("form[data-mailto]").forEach(function (form) {
      var status = form.querySelector(".form-status");

      form.addEventListener("submit", function (e) {
        e.preventDefault();

        var data = new FormData(form);
        var name = (data.get("name") || "").toString().trim();
        var from = (data.get("email") || "").toString().trim();
        var topic = (data.get("topic") || "").toString().trim();
        var message = (data.get("message") || "").toString().trim();

        if (!name || !from || !message) {
          return say("err", "Please fill in your name, email and message.");
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(from)) {
          return say("err", "That email address doesn’t look right.");
        }

        var subject = form.getAttribute("data-subject") || (topic ? topic + " — Northstar" : "Northstar support request");
        var body =
          "Name: " + name + "\n" +
          "Email: " + from + "\n" +
          (topic ? "Topic: " + topic + "\n" : "") +
          "\n" + message + "\n";

        window.location.href =
          "mailto:" + CFG.email +
          "?subject=" + encodeURIComponent(subject) +
          "&body=" + encodeURIComponent(body);

        say("ok", "Opening your email app… If nothing happens, email us directly at " + CFG.email + ".");
        form.reset();
      });

      function say(kind, text) {
        if (!status) return;
        status.textContent = text;
        status.className = "form-status is-visible " + kind;
      }
    });
  }

  /* ------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------ */
  function init() {
    applyConfig();
    guardComingSoon();
    markCurrentPage();
    initMenu();
    initHeader();
    initReveal();
    initCopy();
    initForms();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
