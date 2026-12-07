(() => {
  const appearances = [
    { name: "corp", label: "Corp", stylesheet: "corp.css", color: "#181714" },
    { name: "workspace", label: "Workspace", stylesheet: "style.css?v=appearance", color: "#17171c" },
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
    // Storage can be unavailable even when the slider itself works.
  }

  function applyAppearance(appearance) {
    if (stylesheet.getAttribute("href") !== appearance.stylesheet) {
      stylesheet.href = appearance.stylesheet;
    }
    document.documentElement.dataset.appearance = appearance.name;
    themeColor.content = appearance.color;
  }

  applyAppearance(selected);

  document.addEventListener("DOMContentLoaded", () => {
    const slider = document.getElementById("appearance-level");
    slider.value = appearances.indexOf(selected);
    slider.setAttribute("aria-valuetext", selected.label);
    slider.closest(".appearance").hidden = false;

    slider.addEventListener("input", () => {
      const appearance = appearances[slider.valueAsNumber];
      applyAppearance(appearance);
      slider.setAttribute("aria-valuetext", appearance.label);

      try {
        localStorage.setItem(preferenceKey, appearance.name);
      } catch {
        // Keep the selected appearance for this page.
      }
    });
  });
})();
