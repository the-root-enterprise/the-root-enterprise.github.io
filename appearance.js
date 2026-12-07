(() => {
  const appearances = [
    { name: "corp", glyph: "日", label: "Corp", stylesheet: "corp.css", color: "#181714" },
    { name: "workspace", glyph: "明", label: "Workspace", stylesheet: "style.css", color: "#211d23" },
    { name: "dev", glyph: "月", label: "Dev", stylesheet: "dev.css", color: "#131317" },
    { name: "yue", glyph: "曰", label: "Yue", stylesheet: "yue.css", color: "#130820" },
  ];
  const rebuses = new Map([
    ["book", "書"], ["books", "書👞"], ["kid", "孩"], ["kids", "孩"],
    ["we", "咱們"], ["go", "狗"], ["new", "女"], ["root", "根"], ["you", "油"],
    ["code", "碼"], ["water", "水"], ["fire", "火"], ["god", "神"],
    ["word", "言"], ["people", "人"], ["name", "名"],
  ]);
  const digraphs = { er: "ɚ", ng: "ŋ", sh: "ʃ" };
  const originalText = new Map();
  const preferenceKey = "root-enterprise-appearance";
  const stylesheet = document.getElementById("appearance-style");
  const themeColor = document.querySelector('meta[name="theme-color"]');

  function savedAppearance() {
    try {
      const saved = localStorage.getItem(preferenceKey);
      return appearances.find(({ name }) => name === saved);
    } catch {
      return undefined;
    }
  }

  let selected = savedAppearance() ?? appearances[0];

  function applyAppearance(appearance) {
    const href = `${appearance.stylesheet}?v=han`;
    if (stylesheet.getAttribute("href") !== href) {
      stylesheet.href = href;
    }
    document.documentElement.dataset.appearance = appearance.name;
    themeColor.content = appearance.color;
  }

  function setZanmen(enabled) {
    if (!enabled) {
      for (const [node, value] of originalText) node.data = value;
      originalText.clear();
      return;
    }

    // The copy editor works with source wording and its own editable spans.
    if (document.getElementById("changes-data") || originalText.size) return;
    const walker = document.createTreeWalker(document.querySelector("main"), NodeFilter.SHOW_TEXT);
    const skip = ".root-section, script, style, code, pre, [hidden], [aria-hidden='true'], [contenteditable], a[href^='mailto:']";
    const tokens = /https?:\/\/[^\s<>]+|[a-z\d._%+-]+@[a-z\d.-]+\.[a-z]{2,}|(?:[a-z\d-]+\.)+[a-z]{2,}(?:\/[^\s<>]*)?|\b[a-z]+\b/gi;
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if (node.parentElement.closest(skip)) continue;
      const updated = node.data.replace(tokens, (token) => {
        if (!/^[a-z]+$/i.test(token)) return token;
        return rebuses.get(token.toLowerCase()) ?? token.replace(/er|ng|sh/gi, (pair) => digraphs[pair.toLowerCase()]);
      });
      if (updated === node.data) continue;
      originalText.set(node, node.data);
      node.data = updated;
    }
  }

  applyAppearance(selected);

  document.addEventListener("DOMContentLoaded", () => {
    const toggle = document.getElementById("appearance-toggle");
    const icon = toggle.querySelector(".appearance-icon");

    function nextAppearance() {
      return appearances[(appearances.indexOf(selected) + 1) % appearances.length];
    }

    function render() {
      applyAppearance(selected);
      setZanmen(selected.name === "yue");
      icon.textContent = selected.glyph;
      const label = `Switch appearance from ${selected.label} to ${nextAppearance().label}`;
      toggle.setAttribute("aria-label", label);
      toggle.title = label;
    }

    render();
    toggle.hidden = false;

    toggle.addEventListener("click", () => {
      selected = nextAppearance();
      render();

      try {
        localStorage.setItem(preferenceKey, selected.name);
      } catch {
        // Keep the selected appearance for this page.
      }
    });

    window.addEventListener("pageshow", ({ persisted }) => {
      if (!persisted) return;
      const saved = savedAppearance();
      if (!saved || saved === selected) return;
      selected = saved;
      render();
    });
  });
})();
