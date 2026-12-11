"use strict";

// Keep the chosen EXE/MSI link current even when GitHub has refreshed the release in the background.
(() => {
  const dialog = document.querySelector(".install-dialog");
  if (!dialog || typeof dialog.showModal !== "function") return;
  const download = dialog.querySelector("[data-windows-download]");
  const steps = [...dialog.querySelectorAll("[data-install-step]")];
  const back = dialog.querySelector("[data-install-back]");
  const next = dialog.querySelector("[data-install-next]");
  let current = 0;
  const showStep = (step) => {
    current = Math.max(0, Math.min(steps.length - 1, step));
    for (const button of steps) {
      if (Number(button.dataset.installStep) === current) button.setAttribute("aria-current", "step");
      else button.removeAttribute("aria-current");
    }
    for (const panel of dialog.querySelectorAll("[data-install-panel]")) panel.hidden = Number(panel.dataset.installPanel) !== current;
    back.disabled = current === 0;
    next.disabled = current === steps.length - 1;
    dialog.querySelector("[data-install-count]").textContent = `Step ${current + 1} of ${steps.length}`;
    // Keep keyboard focus in the walkthrough when a navigation button becomes disabled.
    if ((back.disabled && document.activeElement === back) || (next.disabled && document.activeElement === next)) steps[current].focus({ preventScroll: true });
  };
  for (const button of steps) button.addEventListener("click", () => showStep(Number(button.dataset.installStep)));
  back.addEventListener("click", () => showStep(current - 1));
  next.addEventListener("click", () => showStep(current + 1));
  for (const link of document.querySelectorAll('[data-asset="exe"], [data-asset="msi"]')) {
    link.setAttribute("aria-haspopup", "dialog");
    link.addEventListener("click", (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const kind = link.dataset.asset === "msi" ? ".msi" : ".exe";
      download.href = link.href;
      const filename = decodeURIComponent(new URL(link.href).pathname.split("/").pop());
      for (const name of dialog.querySelectorAll("[data-installer-name]")) name.textContent = filename;
      dialog.querySelector("[data-installer-format]").textContent = `${kind} · Windows 10 and 11`;
      showStep(0);
      dialog.showModal();
      dialog.scrollTop = 0;
    });
  }
  // The native dialog handles Escape, focus trapping and returning focus to the download link.
  dialog.addEventListener("click", (event) => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
  });
})();

// The latest release, from GitHub: its version, date, file sizes and download links. Without an answer the page keeps
// the links it was written with (a release that is still there), and the app updates itself once installed.
(async () => {
  const REPO = "irealycode/ghostline_releases";
  const FILES = { exe: /_x64-setup\.exe$/, msi: /_x64_en-US\.msi$/, dmg: /_universal\.dmg$/ };
  const mb = (n) => `${Math.max(1, Math.round(n / 1048576))} MB`;
  let r;
  try {
    const res = await fetch(`https://api.github.com/repos/${REPO}/releases/latest`, { headers: { Accept: "application/vnd.github+json" } });
    if (!res.ok) return;
    r = await res.json();
  } catch {
    return;
  }
  const version = String(r.tag_name || "").replace(/^v/, "");
  if (!/^\d+\.\d+\.\d+$/.test(version) || !Array.isArray(r.assets)) return;
  for (const [key, test] of Object.entries(FILES)) {
    const asset = r.assets.find((a) => test.test(a.name));
    if (!asset) continue;
    for (const a of document.querySelectorAll(`[data-asset="${key}"]`)) a.href = asset.browser_download_url;
    for (const s of document.querySelectorAll(`[data-size="${key}"]`)) s.textContent = mb(asset.size);
  }
  const v = document.querySelector("[data-version]");
  if (v) v.textContent = version;
  const when = new Date(r.published_at);
  const t = document.querySelector("[data-date]");
  if (t && !Number.isNaN(when.getTime())) {
    t.dateTime = when.toISOString().slice(0, 10);
    t.textContent = when.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  }
  const notes = document.querySelector("[data-notes]");
  if (notes && r.html_url) notes.href = r.html_url;
})();
