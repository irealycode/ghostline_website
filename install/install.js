"use strict";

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
