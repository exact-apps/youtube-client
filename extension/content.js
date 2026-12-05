(() => {
  if (window.__tubePlusInjected) return;
  window.__tubePlusInjected = true;
  const defaults = { theme: "dark", confirmShorts: true, accent: "#ff3030" };
  const state = { ...defaults };
  const save = (patch) => {
    Object.assign(state, patch);
    chrome.storage.sync.set(patch);
    applyTheme();
  };
  chrome.storage.sync.get(defaults, data => { Object.assign(state, data); applyTheme(); });
  const host = document.createElement("div");
  host.id = "tubeplus-host";
  host.innerHTML = `
    <button id="tp-launch" title="TubePlus settings" aria-label="TubePlus settings">TP</button>
    <section id="tp-panel" hidden>
      <header><strong>TubePlus</strong><button id="tp-close" aria-label="Close">×</button></header>
      <label>Appearance<select id="tp-theme"><option value="dark">Dark</option><option value="amoled">AMOLED</option><option value="light">Light</option></select></label>
      <label class="tp-check"><input id="tp-confirm" type="checkbox"> Confirm before opening Shorts</label>
      <label>Accent colour<input id="tp-accent" type="color"></label>
      <p class="tp-note">Runs on YouTube's own page and uses its native video player.</p>
      <p class="tp-version">TubePlus injector · 0.1.0</p>
    </section>`;
  document.documentElement.append(host);
  const $ = s => host.querySelector(s);
  $("#tp-launch").addEventListener("click", () => { $("#tp-panel").hidden = !$("#tp-panel").hidden; });
  $("#tp-close").addEventListener("click", () => { $("#tp-panel").hidden = true; });
  $("#tp-theme").addEventListener("change", e => save({theme:e.target.value}));
  $("#tp-confirm").addEventListener("change", e => save({confirmShorts:e.target.checked}));
  $("#tp-accent").addEventListener("input", e => save({accent:e.target.value}));
  function applyTheme() {
    document.documentElement.dataset.tubeplusTheme = state.theme;
    document.documentElement.style.setProperty("--tp-accent", state.accent);
    if ($("#tp-theme")) $("#tp-theme").value = state.theme;
    if ($("#tp-confirm")) $("#tp-confirm").checked = !!state.confirmShorts;
    if ($("#tp-accent")) $("#tp-accent").value = state.accent;
  }
  // Capture Shorts link clicks before YouTube's own router handles them.
  document.addEventListener("click", event => {
    if (!state.confirmShorts || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest && event.target.closest('a[href*="/shorts/"]');
    if (!link || !link.href || new URL(link.href, location.href).pathname === location.pathname) return;
    if (!window.confirm("Open YouTube Shorts?")) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  }, true);
})();