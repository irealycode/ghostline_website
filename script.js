"use strict";

const $ = (sel, from = document) => from.querySelector(sel);
const $$ = (sel, from = document) => [...from.querySelectorAll(sel)];

// --- the head ---

const head = $(".site-head");
const burger = $(".burger");
const onScroll = () => {
  if (scrollY > 88) head.setAttribute("data-floating", "");
  else if (scrollY < 32) head.removeAttribute("data-floating");
};
addEventListener("scroll", onScroll, { passive: true });
requestAnimationFrame(onScroll);
function menu(open) {
  head.toggleAttribute("data-open", open);
  burger.setAttribute("aria-expanded", String(open));
  burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
}
burger.addEventListener("click", () => menu(!head.hasAttribute("data-open")));
$("#nav").addEventListener("click", (e) => { if (e.target.closest("a")) menu(false); });
document.addEventListener("pointerdown", (e) => { if (!head.contains(e.target)) menu(false); });
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape" || !head.hasAttribute("data-open")) return;
  menu(false);
  burger.focus();
});

// --- the desk: a line of the report, and where it came from ---

const desk = $("[data-desk]");
if (desk) {
  const source = $(".source", desk);
  let at = "psc";
  const choose = (key) => {
    at = key;
    for (const li of $$("[data-line]", desk)) $(".line", li).setAttribute("aria-pressed", String(li.dataset.line === key));
    for (const s of $$("[data-source]", desk)) s.hidden = s.dataset.source !== key;
    source.removeAttribute("data-sweep");
    void source.offsetWidth;
    source.setAttribute("data-sweep", "");
  };
  for (const li of $$("[data-line]", desk)) $(".line", li).addEventListener("click", () => choose(li.dataset.line));
  for (const b of $$("[data-judge]", desk)) b.addEventListener("click", () => {
    const li = $(`[data-line="${at}"]`, desk);
    const yes = b.dataset.judge === "yes";
    li.dataset.done = b.dataset.judge;
    $(".state", li).textContent = yes ? "Confirmed by you" : "Rejected by you, left out of the report";
    // On to the next one not judged yet.
    const next = $$("[data-line]", desk).find((x) => !x.dataset.done);
    const buttons = $$("[data-judge]", desk);
    for (const x of buttons) x.disabled = true;
    setTimeout(() => {
      for (const x of buttons) x.disabled = false;
      if (next) choose(next.dataset.line);
      b.focus({ preventScroll: true });
    }, 650);
  });
  source.setAttribute("data-sweep", "");
}

// --- what the records stage costs ---

const calc = $("[data-calc]");
if (calc) {
  const pounds = (n) => `£${Math.round(n).toLocaleString("en-GB")}`;
  const work = () => {
    const v = Object.fromEntries(new FormData(calc).entries());
    for (const name of ["cases", "hours", "day"]) {
      const input = calc.elements[name];
      input.parentElement.querySelector("output").textContent = name === "day" ? pounds(v.day) : v[name];
    }
    const hours = v.cases * v.hours * 12;
    const days = hours / 7.5;
    $('[data-out="hours"]', calc).textContent = `${hours.toLocaleString("en-GB")} hours`;
    $('[data-out="days"]', calc).textContent = `${Math.round(days).toLocaleString("en-GB")} analyst days`;
    $('[data-out="worth"]', calc).textContent = pounds(Math.round((days * v.day) / 100) * 100);
  };
  calc.addEventListener("input", work);
  calc.addEventListener("submit", (e) => e.preventDefault());
  work();
}

// --- the film: playing in the hero, and whole in its own window ---

const player = $(".player");
if (player) {
  const hero = $(".hero-video");
  const toggle = $("[data-hero-toggle]");
  const video = $("video", player);
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  let seen = false;
  let ready = false;
  let stopped = false;
  // Not on its own for someone whose browser is set to save data.
  const lean = () => navigator.connection?.saveData === true;
  hero.muted = true;
  const sync = () => {
    const play = ready && seen && !document.hidden && !player.open && !still.matches && !stopped && !lean();
    if (play) hero.play().catch(() => {});
    else if (!hero.paused) hero.pause();
  };
  hero.addEventListener("play", () => { toggle.textContent = "Pause video"; });
  hero.addEventListener("pause", () => { toggle.textContent = "Play video"; });
  toggle.addEventListener("click", () => {
    stopped = !hero.paused;
    if (hero.paused) hero.play().catch(() => {});
    else hero.pause();
  });
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; sync(); }).observe(hero);
  document.addEventListener("visibilitychange", sync);
  still.addEventListener("change", sync);
  // After the page is up, so the film never holds it back.
  const begin = () => setTimeout(() => { ready = true; sync(); }, 900);
  if (document.readyState === "complete") begin();
  else addEventListener("load", begin, { once: true });
  // The film in its own window, from the start or from a second in it: the links in the page, and #film or #film-t77 (the chapters in the page's markup).
  const openFilm = (src, at = 0) => {
    if (!video.src) video.src = src;
    if (at) {
      const seek = () => { video.currentTime = at; };
      if (video.readyState >= 1) seek();
      else video.addEventListener("loadedmetadata", seek, { once: true });
    }
    if (!player.open) player.showModal();
    sync();
    video.play().catch(() => {});
  };
  for (const link of $$("[data-film]")) link.addEventListener("click", (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    openFilm(link.href);
  });
  const fromHash = () => {
    const m = /^#film(?:-t(\d+))?$/.exec(location.hash);
    const link = $("[data-film]");
    if (m && link) openFilm(link.href, Number(m[1] || 0));
  };
  fromHash();
  addEventListener("hashchange", fromHash);
  player.addEventListener("close", () => {
    video.pause();
    sync();
    if (/^#film/.test(location.hash)) history.replaceState(null, "", location.pathname + location.search);
  });
  player.addEventListener("click", (e) => { if (e.target === player) player.close(); });
}

// --- the sample file request ---

const form = $("[data-form]");
if (form) {
  const conf = window.GHOSTLINE || {};
  const msg = $(".form-msg", form);
  const button = $('button[type="submit"]', form);
  const say = (text, bad = false) => {
    msg.textContent = text;
    msg.toggleAttribute("data-bad", bad);
  };
  const good = (el) => (el.type === "email" ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value.trim()) : el.value.trim().length > 1);
  const needed = $$("[required]", form);
  for (const el of needed) el.addEventListener("input", () => { if (el.getAttribute("aria-invalid") === "true" && good(el)) el.removeAttribute("aria-invalid"); });
  const draft = (d) => `mailto:${conf.email}?subject=${encodeURIComponent("Sample file")}&body=${encodeURIComponent(`Name: ${d.name}\nFirm: ${d.firm}\nEmail: ${d.email}\nUK reports a month: ${d.cases}\n`)}`;
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const bad = needed.filter((el) => !good(el));
    for (const el of needed) el.toggleAttribute("aria-invalid", false);
    for (const el of bad) el.setAttribute("aria-invalid", "true");
    if (bad.length) {
      say(bad[0].type === "email" ? "Enter a work email we can send the sample file to." : `Fill in “${bad[0].closest("label").firstChild.textContent.trim()}” first.`, true);
      bad[0].focus();
      return;
    }
    const d = Object.fromEntries(new FormData(form).entries());
    button.disabled = true;
    say("Sending…");
    try {
      const r = await fetch(conf.endpoint, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(d) });
      if (!r.ok) throw new Error(String(r.status));
      form.setAttribute("data-sent", "");
      say(`Thank you. I will email the sample file to ${d.email} within 48 hours.`);
    } catch {
      // Their own email does the job when the server does not answer.
      say("This could not be sent from here. ", true);
      const a = document.createElement("a");
      a.href = draft(d);
      a.textContent = "Send it from your email instead.";
      msg.append(a);
      button.disabled = false;
    }
  });
}
