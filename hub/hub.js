/* HPF® Digital Hub — landing page interactions (no dependencies) */
(() => {
  "use strict";

  const doc = document;
  const root = doc.documentElement;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Header state on scroll ------------------------------------------------ */
  const head = doc.querySelector(".site-head");
  const syncHead = () => {
    if (head) head.classList.toggle("scrolled", window.scrollY > 8);
  };
  syncHead();
  window.addEventListener("scroll", syncHead, { passive: true });

  /* Mobile navigation ----------------------------------------------------- */
  const menuBtn = doc.querySelector(".menu-btn");
  const nav = doc.getElementById("primary-nav");

  const setMenu = (open) => {
    if (!menuBtn || !nav) return;
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
    nav.classList.toggle("open", open);
  };

  if (menuBtn && nav) {
    menuBtn.addEventListener("click", () => {
      setMenu(menuBtn.getAttribute("aria-expanded") !== "true");
    });

    nav.addEventListener("click", (event) => {
      if (event.target instanceof Element && event.target.closest("a")) setMenu(false);
    });

    doc.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && menuBtn.getAttribute("aria-expanded") === "true") {
        setMenu(false);
        menuBtn.focus();
      }
    });

    doc.addEventListener("pointerdown", (event) => {
      if (menuBtn.getAttribute("aria-expanded") !== "true") return;
      if (!(event.target instanceof Node)) return;
      if (nav.contains(event.target) || menuBtn.contains(event.target)) return;
      setMenu(false);
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 860) setMenu(false);
    });
  }

  /* Reveal on scroll ------------------------------------------------------ */
  const revealItems = [...doc.querySelectorAll(".reveal")];

  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealItems.forEach((el) => el.classList.add("in"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("in");
          revealObserver.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );
    revealItems.forEach((el) => revealObserver.observe(el));
  }

  /* Active section highlight --------------------------------------------- */
  const navLinks = [...doc.querySelectorAll(".nav [data-nav]")];
  const sections = navLinks
    .map((link) => doc.getElementById(link.dataset.nav))
    .filter((section) => section !== null);

  if (sections.length && "IntersectionObserver" in window) {
    const setActive = (id) => {
      navLinks.forEach((link) => {
        if (link.dataset.nav === id) link.setAttribute("aria-current", "true");
        else link.removeAttribute("aria-current");
      });
    };

    const sectionObserver = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setActive(visible.target.id);
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: [0, 0.1, 0.4] },
    );

    sections.forEach((section) => sectionObserver.observe(section));

    window.addEventListener(
      "scroll",
      () => {
        if (window.scrollY < 120) setActive("");
      },
      { passive: true },
    );
  }

  /* Footer year ----------------------------------------------------------- */
  const year = new Date().getFullYear();
  doc.querySelectorAll("[data-year]").forEach((el) => {
    el.textContent = String(year);
  });
})();
