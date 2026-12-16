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

// --- the Case Challenge request: three steps, and the brief they write as they go ---

const cc = $("[data-challenge]");
if (cc) {
  const conf = window.GHOSTLINE || {};
  const steps = $$("[data-step]", cc);
  const tabs = $$("[data-go]", cc);
  const back = $("[data-back]", cc);
  const next = $("[data-next]", cc);
  const send = $("[data-send]", cc);
  const msg = $(".cc-msg", cc);
  const stamp = $("[data-stamp]", cc);
  const scope = $(".cc-scope", cc);
  const areas = $$('input[name="scope"]', cc);
  const f = cc.elements;
  const v = (name) => (f[name] ? String(f[name].value || "").trim() : "");
  const say = (text, bad = false) => {
    msg.textContent = text;
    msg.toggleAttribute("data-bad", bad);
  };
  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  };
  const b = (key) => $(`[data-b="${key}"]`, cc);

  // The brief on the right: what they have chosen so far, in the words of the form.
  const brief = () => {
    const company = v("company");
    b("company").replaceChildren(company ? el("mark", "", company) : el("span", "cc-tbc", "To be agreed together"));
    const picked = areas.filter((a) => a.checked);
    b("scope").replaceChildren(...(picked.length
      ? picked.map((a) => { const li = el("li", "", a.value); li.append(el("small", "", a.dataset.src)); return li; })
      : [el("li", "cc-tbc", "Nothing chosen yet")]));
    const note = v("note");
    $('[data-b-row="note"]', cc).hidden = !note;
    b("note").textContent = note;
    const firm = v("firm");
    b("firm").replaceChildren(firm ? `${firm}, ${v("cases")} UK reports a month` : el("span", "cc-tbc", "Your firm"));
  };

  const emailOk = (s) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
  const good = (input) => (input.type === "email" ? emailOk(input.value.trim()) : input.value.trim().length > 1);
  const missing = (n) => (n.type === "email" ? "Enter a work email we can reply to." : `Fill in “${$("span", n.closest("label")).textContent.trim()}” first.`);
  const check = (i) => {
    if (i === 1) {
      const ok = areas.some((a) => a.checked);
      if (ok) scope.removeAttribute("aria-invalid");
      else {
        scope.setAttribute("aria-invalid", "true");
        say("Choose at least one area for the research to cover.", true);
        areas[0].focus();
      }
      return ok;
    }
    if (i === 2) {
      const needed = $$("[required]", steps[2]);
      const bad = needed.filter((n) => !good(n));
      for (const n of needed) n.toggleAttribute("aria-invalid", false);
      for (const n of bad) n.setAttribute("aria-invalid", "true");
      if (bad.length) {
        say(missing(bad[0]), true);
        bad[0].focus();
        return false;
      }
    }
    return true;
  };

  let at = 0;
  const show = (i, focus = true) => {
    at = i;
    steps.forEach((s, n) => s.toggleAttribute("data-on", n === i));
    tabs.forEach((t, n) => {
      if (n === i) t.setAttribute("aria-current", "step");
      else t.removeAttribute("aria-current");
      t.toggleAttribute("data-done", n < i);
    });
    back.hidden = i === 0;
    next.hidden = i === steps.length - 1;
    send.hidden = i !== steps.length - 1;
    say("");
    if (!focus) return;
    if (cc.getBoundingClientRect().top < 0) cc.scrollIntoView({ block: "start" });
    $("legend", steps[i]).focus({ preventScroll: true });
  };
  const forward = (to) => {
    for (let n = at; n < to; n++) if (!check(n)) return show(n, false), check(n);
    show(to);
  };

  next.addEventListener("click", () => forward(at + 1));
  back.addEventListener("click", () => show(at - 1));
  for (const t of tabs) t.addEventListener("click", () => {
    const to = Number(t.dataset.go);
    if (to < at) show(to);
    else if (to > at) forward(to);
  });
  // An error goes as soon as nothing is wrong any more.
  const settle = () => {
    if (!msg.hasAttribute("data-bad")) return;
    const left = $('[aria-invalid="true"]', cc);
    if (!left) say("");
    else if (left.matches("input")) say(missing(left), true);
  };
  cc.addEventListener("input", (e) => {
    if (e.target.getAttribute("aria-invalid") === "true" && good(e.target)) e.target.removeAttribute("aria-invalid");
    brief();
    settle();
  });
  cc.addEventListener("change", () => {
    if (areas.some((a) => a.checked)) scope.removeAttribute("aria-invalid");
    brief();
    settle();
  });

  const payload = () => ({
    name: v("name"), email: v("email"), firm: v("firm"), cases: v("cases"), company: v("company"),
    scope: areas.filter((a) => a.checked).map((a) => a.value).join("; "), note: v("note"), website: v("website"),
  });
  const draft = (d) => `mailto:${conf.email}?subject=${encodeURIComponent(`Case Challenge: ${d.firm}`)}&body=${encodeURIComponent(
    `Name: ${d.name}\nFirm: ${d.firm}\nEmail: ${d.email}\nUK reports a month: ${d.cases}\nCompany: ${d.company || "to be agreed together"}\nScope: ${d.scope}\nAlso look for: ${d.note || "nothing added"}\n`)}`;

  cc.addEventListener("submit", async (e) => {
    e.preventDefault();
    // Enter in a field moves on a step until the last one.
    if (at < steps.length - 1) return forward(at + 1);
    for (let n = 0; n < steps.length; n++) if (!check(n)) { if (n !== at) show(n, false), check(n); return; }
    const d = payload();
    send.disabled = true;
    say("Sending…");
    try {
      const r = await fetch(conf.endpoint, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(d) });
      if (!r.ok) throw new Error(String(r.status));
      cc.setAttribute("data-sent", "");
      stamp.textContent = "Sent";
      stamp.setAttribute("data-sent", "");
      $(".cc-brief", cc).setAttribute("aria-label", "Your challenge brief, sent");
      say(`Brief sent. I will reply to ${d.email} to confirm the challenge suits your work, and to agree the company and scope with you before anything runs.`);
    } catch {
      // Their own email does the job when the server does not answer.
      say("The brief could not be sent from here. ", true);
      const a = el("a", "", "Send it from your email instead.");
      a.href = draft(d);
      msg.append(a);
      send.disabled = false;
    }
  });

  cc.setAttribute("data-stepped", "");
  $("[data-tabs]", cc).hidden = false;
  show(0, false);
  brief();
}
