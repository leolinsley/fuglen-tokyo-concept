/* FUGLEN TOKYO — concept redesign. Vanilla JS, no build step. */

/* =========================================================
   YOUR OWN PHOTOS GO HERE
   The pages currently load stand-in photography from Unsplash.
   1. Drop a file into /images (e.g. images/home-hero.jpg)
   2. Add a line below:   "home-hero": "images/home-hero.jpg",
   It replaces that photo everywhere the name is used. Then update
   the alt text and caption in the HTML. See images/README.md.
   ========================================================= */
const PHOTOS = {
  // "home-hero": "images/home-hero.jpg",
};

/* Night mode runs from this hour until DAY_STARTS (visitor's local time).
   The same two numbers are in the small script in each page's <head>. */
const NIGHT_STARTS = 18;
const DAY_STARTS = 6;

(function () {
  "use strict";
  const root = document.documentElement;
  const isJa = root.lang === "ja";
  const words = isJa
    ? { day: "昼", night: "夜", menu: "メニュー", close: "閉じる" }
    : { day: "Day", night: "Night", menu: "Menu", close: "Close" };
  /* Japanese pages live in /ja, one level below the images */
  const base = isJa ? "../" : "";

  /* ---------- Photos ---------- */
  document.querySelectorAll("img[data-photo]").forEach((img) => {
    const src = PHOTOS[img.dataset.photo];
    if (!src) return;
    const fallback = { src: img.getAttribute("src"), srcset: img.getAttribute("srcset") };
    img.addEventListener("error", () => {
      img.srcset = fallback.srcset;
      img.src = fallback.src;
    }, { once: true });
    img.removeAttribute("srcset");
    img.src = base + src;
  });

  /* ---------- Day / night ---------- */
  const toggle = document.querySelector(".theme-toggle");

  function timeTheme() {
    const h = new Date().getHours();
    return h >= NIGHT_STARTS || h < DAY_STARTS ? "night" : "day";
  }

  function applyTheme(theme) {
    root.dataset.theme = theme;
    const night = theme === "night";
    if (toggle) {
      toggle.setAttribute("aria-pressed", String(night));
      toggle.querySelector(".theme-label").textContent = night ? words.night : words.day;
    }
    document.querySelectorAll("[data-set-theme]").forEach((b) => {
      b.setAttribute("aria-pressed", String(b.dataset.setTheme === theme));
    });
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = night ? "#0d1c22" : "#ffffff";
  }

  /* A manual choice lasts for the browsing session; next visit follows the clock again. */
  function chooseTheme(theme) {
    try { sessionStorage.setItem("fuglen-theme", theme); } catch (e) { /* private mode */ }
    applyTheme(theme);
  }

  applyTheme(root.dataset.theme || timeTheme());
  if (toggle) {
    toggle.addEventListener("click", () => {
      chooseTheme(root.dataset.theme === "night" ? "day" : "night");
    });
  }
  document.querySelectorAll("[data-set-theme]").forEach((b) => {
    b.addEventListener("click", () => chooseTheme(b.dataset.setTheme));
  });

  /* ---------- Mobile menu ---------- */
  const menuButton = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".site-nav");
  if (menuButton && nav) {
    const setOpen = (open) => {
      nav.classList.toggle("is-open", open);
      menuButton.setAttribute("aria-expanded", String(open));
      menuButton.querySelector(".menu-label-text").textContent = open ? words.close : words.menu;
    };
    menuButton.addEventListener("click", () => {
      setOpen(menuButton.getAttribute("aria-expanded") !== "true");
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && nav.classList.contains("is-open")) {
        setOpen(false);
        menuButton.focus();
      }
    });
    window.matchMedia("(min-width: 62rem)").addEventListener("change", (e) => {
      if (e.matches) setOpen(false);
    });
  }

  /* ---------- Dummy actions (concept only, nothing is sent) ---------- */
  document.querySelectorAll("[data-demo-message]").forEach((el) => {
    const type = el.tagName === "FORM" ? "submit" : "click";
    el.addEventListener(type, (e) => {
      e.preventDefault();
      const status = document.getElementById(el.dataset.statusTarget);
      if (status) status.textContent = el.dataset.demoMessage;
    });
  });

  /* ---------- Fade / slide in on scroll ---------- */
  const items = document.querySelectorAll(".reveal");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduce && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0 });
    items.forEach((el) => observer.observe(el));
    root.classList.add("reveal-ready");
  }
})();
