(() => {
  const dialog = document.getElementById("search-dialog");
  if (!dialog) return;

  const input = document.getElementById("search-input");
  const resultsEl = document.getElementById("search-results");
  const indexUrl = dialog.dataset.searchIndex;

  let indexPromise = null;
  let activeIndex = -1;

  // Fallback light-dismiss for browsers without <dialog closedby="any"> (e.g. Safari)
  if (!("closedBy" in HTMLDialogElement.prototype)) {
    const isOutside = (event, el) => {
      const rect = el.getBoundingClientRect();
      return (
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom
      );
    };

    let pressedOutside = false;
    dialog.addEventListener("pointerdown", (event) => {
      pressedOutside = isOutside(event, dialog);
    });
    dialog.addEventListener("pointerup", (event) => {
      if (pressedOutside && isOutside(event, dialog)) {
        dialog.close();
      }
      pressedOutside = false;
    });
  }

  dialog.addEventListener("close", () => {
    dialog.returnValue = "";
    activeIndex = -1;
  });

  function loadIndex() {
    if (!indexPromise) {
      indexPromise = fetch(indexUrl)
        .then((res) => {
          if (!res.ok) throw new Error(`Failed to load search index (${res.status})`);
          return res.json();
        })
        .then((data) => (Array.isArray(data) ? data : []))
        .catch(() => {
          indexPromise = null;
          return [];
        });
    }
    return indexPromise;
  }

  function openSearch() {
    if (dialog.open) return;
    dialog.showModal();
    input.select();
    loadIndex().then(() => {
      if (input.value.trim()) {
        renderResults(input.value.trim());
      }
    });
  }

  document.querySelectorAll("[data-search-open]").forEach((btn) => {
    btn.addEventListener("click", openSearch);
  });

  document.addEventListener("keydown", (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      if (dialog.open) {
        dialog.close();
      } else {
        openSearch();
      }
      return;
    }

    if (event.key === "/" && !dialog.open) {
      const target = event.target;
      const isEditable =
        target instanceof HTMLElement &&
        (target.isContentEditable ||
          target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT");
      if (!isEditable) {
        event.preventDefault();
        openSearch();
      }
    }
  });

  function escapeRegExp(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  function appendHighlighted(parent, text, tokens) {
    if (!text) return;
    if (tokens.length === 0) {
      parent.textContent = text;
      return;
    }

    const pattern = new RegExp(`(${tokens.map(escapeRegExp).join("|")})`, "gi");
    let lastIndex = 0;
    let match;

    while ((match = pattern.exec(text)) !== null) {
      if (match.index > lastIndex) {
        parent.appendChild(document.createTextNode(text.slice(lastIndex, match.index)));
      }
      const mark = document.createElement("mark");
      mark.textContent = match[0];
      parent.appendChild(mark);
      lastIndex = pattern.lastIndex;
      if (match[0].length === 0) break;
    }

    if (lastIndex < text.length) {
      parent.appendChild(document.createTextNode(text.slice(lastIndex)));
    }
  }

  function extractSnippet(doc, tokens) {
    const raw = (doc.description || doc.body || doc.content || "").replace(/\s+/g, " ").trim();
    if (!raw) return "";
    if (raw.length <= 160) return raw;

    const lower = raw.toLowerCase();
    let firstHit = -1;
    for (const token of tokens) {
      const idx = lower.indexOf(token);
      if (idx !== -1 && (firstHit === -1 || idx < firstHit)) {
        firstHit = idx;
      }
    }

    if (firstHit === -1 || firstHit < 60) {
      return `${raw.slice(0, 160).trimEnd()}…`;
    }

    const start = Math.max(0, firstHit - 50);
    const end = Math.min(raw.length, start + 160);
    const prefix = start > 0 ? "…" : "";
    const suffix = end < raw.length ? "…" : "";
    return `${prefix}${raw.slice(start, end).trim()}${suffix}`;
  }

  function setStatus(message) {
    resultsEl.textContent = "";
    const p = document.createElement("p");
    p.className = "search-dialog__status";
    p.textContent = message;
    resultsEl.appendChild(p);
  }

  function getResultLinks() {
    return Array.from(resultsEl.querySelectorAll(".search-dialog__result-link"));
  }

  function updateActive(newIndex) {
    const links = getResultLinks();
    if (links.length === 0) {
      activeIndex = -1;
      return;
    }
    activeIndex = (newIndex + links.length) % links.length;
    links.forEach((link, idx) => {
      link.setAttribute("aria-selected", idx === activeIndex ? "true" : "false");
    });
    links[activeIndex].scrollIntoView({ block: "nearest" });
  }

  async function renderResults(query) {
    const docs = await loadIndex();
    const tokens = query
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean);

    if (tokens.length === 0) {
      activeIndex = -1;
      setStatus("Type to search the site.");
      return;
    }

    const scored = [];
    for (const doc of docs) {
      const url = doc.url || doc.permalink || "";
      if (!url) continue;
      const title = doc.title || url;
      const description = doc.description || "";
      const body = doc.body || doc.content || "";

      const titleLower = title.toLowerCase();
      const descLower = description.toLowerCase();
      const bodyLower = body.toLowerCase();

      let score = 0;
      let matchedAll = true;
      for (const token of tokens) {
        let tokenScore = 0;
        if (titleLower.includes(token)) tokenScore += 10;
        if (descLower.includes(token)) tokenScore += 5;
        if (bodyLower.includes(token)) tokenScore += 1;
        if (tokenScore === 0) {
          matchedAll = false;
          break;
        }
        score += tokenScore;
      }

      if (matchedAll) {
        scored.push({ doc, url, title, score });
      }
    }

    scored.sort((a, b) => b.score - a.score);
    const top = scored.slice(0, 12);

    if (top.length === 0) {
      activeIndex = -1;
      setStatus(`No results found for “${query}”.`);
      return;
    }

    resultsEl.textContent = "";
    const list = document.createElement("ul");
    list.className = "search-dialog__list";
    list.setAttribute("role", "listbox");

    for (const item of top) {
      const li = document.createElement("li");
      const link = document.createElement("a");
      link.className = "search-dialog__result-link";
      link.href = item.url;
      link.setAttribute("role", "option");
      link.setAttribute("aria-selected", "false");

      const titleSpan = document.createElement("span");
      titleSpan.className = "search-dialog__result-title";
      appendHighlighted(titleSpan, item.title, tokens);
      link.appendChild(titleSpan);

      const snippetText = extractSnippet(item.doc, tokens);
      if (snippetText) {
        const snippetSpan = document.createElement("span");
        snippetSpan.className = "search-dialog__result-snippet";
        appendHighlighted(snippetSpan, snippetText, tokens);
        link.appendChild(snippetSpan);
      }

      li.appendChild(link);
      list.appendChild(li);
    }

    resultsEl.appendChild(list);
    updateActive(0);
  }

  input.addEventListener("input", () => {
    renderResults(input.value.trim());
  });

  input.addEventListener("keydown", (event) => {
    const links = getResultLinks();
    if (event.key === "ArrowDown" && links.length > 0) {
      event.preventDefault();
      updateActive(activeIndex + 1);
    } else if (event.key === "ArrowUp" && links.length > 0) {
      event.preventDefault();
      updateActive(activeIndex - 1);
    } else if (event.key === "Enter" && activeIndex >= 0 && links[activeIndex]) {
      event.preventDefault();
      links[activeIndex].click();
    }
  });
})();
