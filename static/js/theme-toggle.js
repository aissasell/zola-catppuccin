(() => {
  const STORAGE_KEY = "color-scheme";
  const meta = document.querySelector('meta[name="color-scheme"]');
  if (!meta) return;

  const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");

  function getStoredScheme() {
    try {
      const value = localStorage.getItem(STORAGE_KEY);
      return value === "light" || value === "dark" ? value : null;
    } catch {
      return null;
    }
  }

  function getSystemScheme() {
    return mediaQuery.matches ? "dark" : "light";
  }

  function applyMeta(value) {
    meta.content = value === "light" || value === "dark" ? value : "light dark";
  }

  function toggleScheme() {
    const stored = getStoredScheme();
    const metaValue = meta.content === "light" || meta.content === "dark" ? meta.content : null;
    const rendered = stored ?? metaValue ?? getSystemScheme();
    const target = rendered === "dark" ? "light" : "dark";
    const system = getSystemScheme();

    if (target !== system) {
      try {
        localStorage.setItem(STORAGE_KEY, target);
      } catch {
        // Ignore storage errors (e.g. private browsing restrictions)
      }
      applyMeta(target);
    } else {
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch {
        // Ignore storage errors
      }
      applyMeta("light dark");
    }
  }

  document.querySelectorAll("[data-theme-toggle]").forEach((button) => {
    button.addEventListener("click", toggleScheme);
  });

  // Sync override across tabs without retroactively clearing on OS theme changes
  window.addEventListener("storage", (event) => {
    if (event.key !== STORAGE_KEY) return;
    applyMeta(event.newValue);
  });
})();
