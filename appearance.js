(() => {
  const appearances = [
    { name: "corp", label: "Corp", stylesheet: "corp.css", color: "#181714" },
    { name: "workspace", label: "Workspace", stylesheet: "style.css", color: "#17171c" },
    { name: "dev", label: "Dev", stylesheet: "dev.css", color: "#131317" },
  ];
  const preferenceKey = "root-enterprise-appearance";
  const stylesheet = document.getElementById("appearance-style");
  const themeColor = document.querySelector('meta[name="theme-color"]');
  let selected = appearances[1];

  try {
    const saved = localStorage.getItem(preferenceKey);
    selected = appearances.find(({ name }) => name === saved) ?? selected;
  } catch {
    // Storage can be unavailable even when appearance switching works.
  }

  function applyAppearance(appearance) {
    const href = `${appearance.stylesheet}?v=button`;
    if (stylesheet.getAttribute("href") !== href) {
      stylesheet.href = href;
    }
    document.documentElement.dataset.appearance = appearance.name;
    themeColor.content = appearance.color;
  }

  applyAppearance(selected);

  document.addEventListener("DOMContentLoaded", () => {
    const toggle = document.getElementById("appearance-toggle");

    function nextAppearance() {
      return appearances[(appearances.indexOf(selected) + 1) % appearances.length];
    }

    function labelToggle() {
      const label = `Switch appearance from ${selected.label} to ${nextAppearance().label}`;
      toggle.setAttribute("aria-label", label);
      toggle.title = label;
    }

    labelToggle();
    toggle.hidden = false;

    toggle.addEventListener("click", () => {
      selected = nextAppearance();
      applyAppearance(selected);
      labelToggle();

      try {
        localStorage.setItem(preferenceKey, selected.name);
      } catch {
        // Keep the selected appearance for this page.
      }
    });
  });
})();
