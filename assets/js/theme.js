(function () {
  "use strict";

  var STORAGE_KEY = "msf-theme";
  var root = document.documentElement;

  function getStoredTheme() {
    try {
      var stored = localStorage.getItem(STORAGE_KEY);
      if (stored === "light" || stored === "dark" || stored === "system") return stored;
    } catch (e) {}
    return "system";
  }

  function setTheme(theme) {
    root.setAttribute("data-theme", theme);
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch (e) {}
    each("[data-theme-option]", function (el) {
      var active = el.getAttribute("data-theme-option") === theme;
      el.classList.toggle("is-active", active);
      el.setAttribute("aria-pressed", active ? "true" : "false");
    });
  }

  function each(selector, fn, scope) {
    Array.prototype.forEach.call((scope || document).querySelectorAll(selector), fn);
  }

  function initNav() {
    var navbar = document.querySelector(".msf-navbar");
    var toggle = document.querySelector(".msf-navbar__toggle");
    if (navbar && toggle) {
      toggle.addEventListener("click", function () {
        var open = navbar.classList.toggle("is-open");
        toggle.setAttribute("aria-expanded", open ? "true" : "false");
      });
    }

    // The <details> dropdowns (More, Language) close on an outside click or Escape.
    document.addEventListener("click", function (e) {
      each(".msf-menu[open]", function (menu) {
        if (!menu.contains(e.target)) menu.removeAttribute("open");
      });
    });
    document.addEventListener("keydown", function (e) {
      if (e.key !== "Escape") return;
      each(".msf-menu[open]", function (menu) {
        menu.removeAttribute("open");
        menu.querySelector("summary").focus();
      });
    });
  }

  // Without JavaScript every panel is shown, one under the other.
  function initTabs() {
    each("[data-tabs]", function (box) {
      var tabs = box.querySelectorAll("[role=tab]");
      var panels = box.querySelectorAll("[role=tabpanel]");

      function select(index) {
        for (var i = 0; i < tabs.length; i++) {
          var on = i === index;
          tabs[i].setAttribute("aria-selected", on ? "true" : "false");
          tabs[i].tabIndex = on ? 0 : -1;
          panels[i].hidden = !on;
        }
      }

      Array.prototype.forEach.call(tabs, function (tab, index) {
        tab.addEventListener("click", function () { select(index); });
        tab.addEventListener("keydown", function (e) {
          var step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
          if (!step) return;
          var next = (index + step + tabs.length) % tabs.length;
          select(next);
          tabs[next].focus();
          e.preventDefault();
        });
      });

      box.classList.add("is-tabbed");
      select(0);
    });
  }

  function initZoom() {
    var dialog = document.querySelector(".msf-lightbox");
    if (!dialog || !dialog.showModal) return;
    var image = dialog.querySelector("img");

    each("[data-zoom] img", function (img) {
      img.addEventListener("click", function () {
        image.src = img.currentSrc || img.src;
        image.alt = img.alt;
        dialog.showModal();
      });
    });
    dialog.addEventListener("click", function () { dialog.close(); });
  }

  function initCopy() {
    var label = document.body.getAttribute("data-copy-label") || "Copy";
    var done = document.body.getAttribute("data-copied-label") || "Copied";

    each(".msf-prose pre, .msf-code-block pre", function (pre) {
      if (!navigator.clipboard) return;
      var wrap = document.createElement("div");
      wrap.className = "msf-copy-wrap";
      pre.parentNode.insertBefore(wrap, pre);
      wrap.appendChild(pre);

      var button = document.createElement("button");
      button.type = "button";
      button.className = "msf-copy";
      button.textContent = label;
      button.addEventListener("click", function () {
        navigator.clipboard.writeText(pre.textContent).then(function () {
          button.textContent = done;
          setTimeout(function () { button.textContent = label; }, 1500);
        });
      });
      wrap.appendChild(button);
    });
  }

  // "On this page", built from the article's own headings.
  function initToc() {
    var toc = document.querySelector(".msf-toc");
    if (!toc) return;
    var headings = document.querySelectorAll(".msf-prose h2[id]");
    if (headings.length < 3) return;

    var list = toc.querySelector("ul");
    var links = [];
    Array.prototype.forEach.call(headings, function (h) {
      var item = document.createElement("li");
      var link = document.createElement("a");
      link.href = "#" + h.id;
      link.textContent = h.textContent;
      item.appendChild(link);
      list.appendChild(item);
      links.push(link);
    });
    toc.hidden = false;

    function mark() {
      var current = 0;
      for (var i = 0; i < headings.length; i++) {
        if (headings[i].getBoundingClientRect().top < 120) current = i;
      }
      links.forEach(function (a, i) { a.classList.toggle("is-active", i === current); });
    }
    window.addEventListener("scroll", mark, { passive: true });
    mark();
  }

  // Applied again on DOMContentLoaded (a blocking inline script in <head>
  // already set data-theme before first paint to avoid a flash).
  document.addEventListener("DOMContentLoaded", function () {
    setTheme(getStoredTheme());
    each("[data-theme-option]", function (el) {
      el.addEventListener("click", function () {
        setTheme(el.getAttribute("data-theme-option"));
      });
    });
    initNav();
    initTabs();
    initZoom();
    initCopy();
    initToc();
  });
})();
