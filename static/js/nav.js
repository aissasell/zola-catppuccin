(() => {
  const menu = document.getElementById("site-menu");
  const toggle = document.querySelector('[popovertarget="site-menu"]');
  if (!menu || !toggle) return;

  if (!Object.hasOwn(HTMLElement.prototype, "popover")) {
    import("https://unpkg.com/@oddbird/popover-polyfill@latest/dist/popover.min.js").catch(() => {});
  }

  const wideQuery = window.matchMedia("(min-width: 800px)");

  function syncLayout(isWide) {
    if (isWide) {
      if (menu.matches(":popover-open")) {
        menu.hidePopover?.();
      }
      menu.removeAttribute("popover");
      toggle.setAttribute("aria-expanded", "false");
    } else {
      menu.setAttribute("popover", "auto");
    }
  }

  menu.addEventListener("toggle", (event) => {
    toggle.setAttribute("aria-expanded", event.newState === "open" ? "true" : "false");
  });

  menu.addEventListener("click", (event) => {
    const link = event.target instanceof Element ? event.target.closest("a[href]") : null;
    if (link && menu.matches(":popover-open")) {
      menu.hidePopover?.();
    }
  });

  syncLayout(wideQuery.matches);
  wideQuery.addEventListener("change", (event) => syncLayout(event.matches));
})();
