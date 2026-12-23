/* HPF® Digital Hub — in-app module switcher (inlined into each app at build time) */
(() => {
  "use strict";
  if (customElements.get("hpf-hub-switcher")) return;

  const MODULES = [
    { slug: "home", label: "Hub Home", path: "", num: "00" },
    { slug: "poster", label: "Product Microsite", path: "poster/", num: "01" },
    { slug: "studio", label: "Social Studio", path: "studio/", num: "02" },
    { slug: "brand", label: "Living Brand Kit", path: "brand/", num: "03" },
    { slug: "film/30", label: "30s Film Studio", path: "film/30/", num: "04" },
    { slug: "film/60", label: "60s Film Studio", path: "film/60/", num: "05" },
  ];

  /**
   * Resolve the hub deploy root from the current URL so links work at any depth
   * (e.g. /studio/, /film/30/, /site/film/30/, or a GitHub Pages base path).
   */
  const resolveBase = (slug) => {
    const pathname = location.pathname;
    const token = slug ? "/" + slug + "/" : "";
    const idx = token ? pathname.lastIndexOf(token) : -1;
    let root = idx >= 0 ? pathname.slice(0, idx + 1) : "/";
    if (!root.endsWith("/")) root += "/";
    const home = /\/site\/$/.test(root) ? root.slice(0, -"site/".length) : root;
    return { root, home };
  };

  const STYLE = `
    :host {
      position: fixed;
      top: 50%;
      right: 0;
      z-index: 2147483000;
      transform: translateY(-50%);
      font-family: Inter, system-ui, -apple-system, "Segoe UI", Arial, sans-serif;
      color: #f5f5f7;
      -webkit-font-smoothing: antialiased;
    }
    :host([hidden]) { display: none !important; }
    * { box-sizing: border-box; }
    button, a { font: inherit; color: inherit; text-decoration: none; }
    .tab {
      display: flex;
      align-items: center;
      gap: 7px;
      height: 112px;
      padding: 12px 8px 12px 9px;
      border: 1px solid rgba(255, 255, 255, 0.16);
      border-right: 0;
      border-radius: 12px 0 0 12px;
      background: rgba(9, 9, 12, 0.82);
      color: #f5f5f7;
      cursor: pointer;
      backdrop-filter: blur(14px);
      -webkit-backdrop-filter: blur(14px);
      box-shadow: 0 12px 34px -14px rgba(0, 0, 0, 0.9);
      transition: background 0.2s, border-color 0.2s, padding 0.2s;
    }
    .tab:hover, .tab:focus-visible {
      background: rgba(16, 16, 21, 0.96);
      border-color: rgba(237, 24, 53, 0.7);
      padding-right: 11px;
      outline: none;
    }
    .tab:focus-visible { box-shadow: 0 0 0 2px #ff3350; }
    .tab svg { width: 13px; height: 13px; flex-shrink: 0; fill: none; stroke: #ff3350; stroke-width: 1.8; }
    .tab span {
      writing-mode: vertical-rl;
      text-orientation: mixed;
      font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      font-size: 9.5px;
      font-weight: 600;
      letter-spacing: 0.16em;
      text-transform: uppercase;
      white-space: nowrap;
    }
    .panel {
      position: fixed;
      top: 50%;
      right: 14px;
      width: 252px;
      max-height: calc(100vh - 28px);
      overflow: auto;
      padding: 10px;
      border: 1px solid rgba(255, 255, 255, 0.14);
      border-radius: 18px;
      background: rgba(11, 11, 15, 0.97);
      box-shadow: 0 30px 80px -20px rgba(0, 0, 0, 0.95), 0 0 0 1px rgba(237, 24, 53, 0.12);
      transform: translateY(-50%) translateX(12px) scale(0.98);
      opacity: 0;
      visibility: hidden;
      transition: opacity 0.2s cubic-bezier(0.2, 0.7, 0.2, 1), transform 0.2s cubic-bezier(0.2, 0.7, 0.2, 1), visibility 0.2s;
    }
    .panel.open {
      opacity: 1;
      visibility: visible;
      transform: translateY(-50%) scale(1);
    }
    .panel-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 6px 6px 10px 8px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.09);
      margin-bottom: 6px;
    }
    .panel-title {
      display: flex;
      align-items: center;
      gap: 8px;
      font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      font-size: 9.5px;
      letter-spacing: 0.16em;
      text-transform: uppercase;
      color: #c9cad3;
    }
    .panel-title i {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: #ff3350;
      box-shadow: 0 0 0 3px rgba(237, 24, 53, 0.2);
    }
    .close {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 26px;
      height: 26px;
      padding: 0;
      border: 1px solid rgba(255, 255, 255, 0.12);
      border-radius: 8px;
      background: transparent;
      color: #c9cad3;
      cursor: pointer;
      transition: background 0.2s, color 0.2s;
    }
    .close:hover { background: rgba(255, 255, 255, 0.08); color: #fff; }
    .close svg { width: 13px; height: 13px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; }
    .list { display: flex; flex-direction: column; gap: 2px; }
    .item {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 9px 10px;
      border-radius: 10px;
      font-size: 13px;
      font-weight: 500;
      color: #d6d7df;
      transition: background 0.18s, color 0.18s;
    }
    .item:hover { background: rgba(255, 255, 255, 0.07); color: #fff; }
    .item:focus-visible { outline: 2px solid #ff3350; outline-offset: -2px; }
    .item .num {
      font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      font-size: 9px;
      letter-spacing: 0.1em;
      color: #747683;
      min-width: 18px;
    }
    .item .label { flex: 1; }
    .item .here {
      width: 5px;
      height: 5px;
      border-radius: 50%;
      background: #ff3350;
      flex-shrink: 0;
    }
    .item.current { background: rgba(237, 24, 53, 0.14); color: #fff; }
    .item.current .num { color: #ff3350; }
    .panel-foot {
      margin-top: 8px;
      padding: 9px 8px 4px;
      border-top: 1px solid rgba(255, 255, 255, 0.09);
      font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      font-size: 8.5px;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: #747683;
    }
    @media (max-width: 640px) {
      :host {
        top: auto;
        bottom: 20px;
        transform: none;
      }
      .tab {
        height: 44px;
        width: 36px;
        padding: 0;
        justify-content: center;
        border-radius: 10px 0 0 10px;
      }
      .tab span { display: none; }
      .tab:hover, .tab:focus-visible { padding-right: 0; }
      .panel {
        top: auto;
        bottom: 72px;
        max-height: calc(100vh - 96px);
        transform: translateX(12px) scale(0.98);
      }
      .panel.open {
        transform: scale(1);
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .tab, .panel, .close, .item { transition: none; }
    }
  `;

  class HpfHubSwitcher extends HTMLElement {
    connectedCallback() {
      if (this._mounted) return;
      this._mounted = true;

      const slug = (this.getAttribute("data-slug") || "").replace(/^\/+|\/+$/g, "");
      const base = resolveBase(slug);
      const root = this.attachShadow({ mode: "open" });

      const style = document.createElement("style");
      style.textContent = STYLE;

      const tab = document.createElement("button");
      tab.type = "button";
      tab.className = "tab";
      tab.setAttribute("aria-label", "Open HPF Digital Hub module switcher");
      tab.setAttribute("aria-expanded", "false");
      tab.setAttribute("aria-controls", "hpf-hub-panel");
      tab.innerHTML =
        '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/></svg><span>HPF Hub</span>';

      const panel = document.createElement("div");
      panel.className = "panel";
      panel.id = "hpf-hub-panel";
      panel.setAttribute("role", "dialog");
      panel.setAttribute("aria-label", "HPF Digital Hub modules");

      const head = document.createElement("div");
      head.className = "panel-head";
      head.innerHTML = '<span class="panel-title"><i></i>HPF Digital Hub</span>';
      const close = document.createElement("button");
      close.type = "button";
      close.className = "close";
      close.setAttribute("aria-label", "Close module switcher");
      close.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>';
      head.appendChild(close);

      const list = document.createElement("nav");
      list.className = "list";
      list.setAttribute("aria-label", "Modules");
      for (const mod of MODULES) {
        const a = document.createElement("a");
        a.className = "item" + (mod.slug === slug ? " current" : "");
        a.href = mod.slug === "home" ? base.home : base.root + mod.path;
        if (mod.slug === slug) a.setAttribute("aria-current", "page");
        a.innerHTML =
          '<span class="num">' + mod.num + '</span><span class="label">' + mod.label + "</span>" + (mod.slug === slug ? '<span class="here" aria-hidden="true"></span>' : "");
        list.appendChild(a);
      }

      const foot = document.createElement("div");
      foot.className = "panel-foot";
      foot.textContent = "Brighter Together";

      panel.append(head, list, foot);
      root.append(style, tab, panel);

      const isOpen = () => panel.classList.contains("open");

      const setOpen = (open) => {
        panel.classList.toggle("open", open);
        tab.setAttribute("aria-expanded", String(open));
        if (open) {
          const first = list.querySelector("a");
          if (first) first.focus({ preventScroll: true });
        }
      };

      const syncVisibility = () => {
        const clean =
          !!document.fullscreenElement ||
          !!document.querySelector("main.clean, main.player.clean, .studio.capture, dialog[open], [aria-modal='true']");
        if (clean) {
          if (isOpen()) setOpen(false);
          this.hidden = true;
        } else {
          this.hidden = false;
        }
      };

      tab.addEventListener("click", () => setOpen(!isOpen()));
      close.addEventListener("click", () => {
        setOpen(false);
        tab.focus({ preventScroll: true });
      });

      this._onKey = (event) => {
        if (event.key === "Escape" && isOpen()) {
          event.stopPropagation();
          setOpen(false);
          tab.focus({ preventScroll: true });
        }
      };
      this._onPointer = (event) => {
        if (!isOpen()) return;
        const path = event.composedPath ? event.composedPath() : [];
        if (path.includes(panel) || path.includes(tab)) return;
        setOpen(false);
      };
      this._onFs = () => syncVisibility();

      document.addEventListener("keydown", this._onKey, true);
      document.addEventListener("pointerdown", this._onPointer, true);
      document.addEventListener("fullscreenchange", this._onFs);

      let scheduled = false;
      const schedule = () => {
        if (scheduled) return;
        scheduled = true;
        requestAnimationFrame(() => {
          scheduled = false;
          syncVisibility();
        });
      };
      this._observer = new MutationObserver(schedule);
      this._observer.observe(document.documentElement, {
        subtree: true,
        childList: true,
        attributes: true,
        attributeFilter: ["class", "open", "aria-modal"],
      });

      syncVisibility();
    }

    disconnectedCallback() {
      if (this._observer) this._observer.disconnect();
      if (this._onKey) document.removeEventListener("keydown", this._onKey, true);
      if (this._onPointer) document.removeEventListener("pointerdown", this._onPointer, true);
      if (this._onFs) document.removeEventListener("fullscreenchange", this._onFs);
      this._mounted = false;
    }
  }

  customElements.define("hpf-hub-switcher", HpfHubSwitcher);

  // Auto-mount if the build script only injected the script (no explicit tag).
  if (!document.querySelector("hpf-hub-switcher")) {
    const mount = () => {
      const el = document.createElement("hpf-hub-switcher");
      const path = location.pathname;
      const match = path.match(/\/site\/(film\/30|film\/60|studio|brand|poster)\//) || path.match(/\/(film\/30|film\/60|studio|brand|poster)\//);
      if (match) el.setAttribute("data-slug", match[1]);
      document.body.appendChild(el);
    };
    if (document.body) mount();
    else document.addEventListener("DOMContentLoaded", mount, { once: true });
  }
})();
