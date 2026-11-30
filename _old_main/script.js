"use strict";

const header = document.querySelector(".site-nav");
const navigation = document.getElementById("site-links");
const menuButton = document.querySelector(".menu-toggle");
const menuLayout = matchMedia("(max-width: 760px)");

function setMenu(open) {
  header.toggleAttribute("data-open", open);
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.setAttribute("aria-label", open ? "Close menu" : "Open menu");
}

menuButton.addEventListener("click", () => {
  const open = !header.hasAttribute("data-open");
  setMenu(open);
  if (open) navigation.querySelector("a").focus({ preventScroll: true });
});
navigation.addEventListener("click", (event) => {
  if (event.target.closest("a")) setMenu(false);
});
document.addEventListener("pointerdown", (event) => {
  if (header.hasAttribute("data-open") && !header.contains(event.target)) setMenu(false);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && header.hasAttribute("data-open")) {
    setMenu(false);
    menuButton.focus();
  }
});
menuLayout.addEventListener("change", () => setMenu(false));

const navLinks = [...navigation.querySelectorAll("a")];
const sections = [
  document.querySelector(".hero"),
  ...navLinks.map((link) => document.querySelector(link.hash)),
  document.getElementById("waitlist"),
];
const sectionVisibility = new Map();
const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => sectionVisibility.set(entry.target, entry.intersectionRect.height));
  const current = sections.reduce((mostVisible, section) => {
    return (sectionVisibility.get(section) || 0) > (sectionVisibility.get(mostVisible) || 0)
      ? section
      : mostVisible;
  }, sections[0]);

  for (const link of navLinks) {
    if (link.hash === "#" + current.id) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  }
}, { rootMargin: "-90px 0px 0px", threshold: [0, 0.2, 0.4, 0.6, 0.8, 1] });

sections.forEach((section) => sectionObserver.observe(section));

const hero = document.querySelector(".hero");
const graph = document.querySelector("[data-graph]");
const pause = document.querySelector(".motion-toggle");
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const appArt = GhostlineGraph.mountArt(graph);
const svg = graph.querySelector(".gl-graph");
svg.setAttribute("viewBox", "-14 56 468 430");

let userPaused = false;
const heroBounds = hero.getBoundingClientRect();
let heroVisible = heroBounds.bottom > 0 && heroBounds.top < innerHeight;
let graphPlaying = false;
const visibleFragments = new Set();

function freezeGraph() {
  const scene = svg.querySelector(".gl-scene")?.cloneNode(true);
  appArt.stop();
  if (scene) {
    scene.classList.remove("out", "lit");
    scene.classList.add("still");
    svg.append(scene);
  }
  graphPlaying = false;
}

function syncMotion() {
  const paused = userPaused || calm.matches;
  const heroMoving = heroVisible && !paused && !document.hidden;
  document.documentElement.toggleAttribute("data-motion-paused", paused);
  hero.toggleAttribute("data-motion-visible", heroMoving);

  if (heroMoving && !graphPlaying) {
    appArt.start();
    graphPlaying = true;
  } else if (!heroMoving && graphPlaying) {
    freezeGraph();
  }

  if (!paused && !document.hidden) {
    visibleFragments.forEach((fragment) => fragment.setAttribute("data-playing", ""));
  }
  pause.hidden = calm.matches;
  pause.textContent = userPaused ? "Resume motion" : "Pause motion";
}

// Keep a complete graph in reduced motion and when opening the page below the hero.
if (!heroVisible || calm.matches || document.hidden) {
  appArt.start();
  freezeGraph();
}

new IntersectionObserver(([entry]) => {
  heroVisible = entry.isIntersecting;
  syncMotion();
}).observe(hero);

const fragmentObserver = new IntersectionObserver((entries) => {
  for (const { target, isIntersecting } of entries) {
    if (isIntersecting) visibleFragments.add(target);
    else visibleFragments.delete(target);
  }
  syncMotion();
}, { threshold: 0.23 });

document.querySelectorAll("[data-fragment]").forEach((fragment) => fragmentObserver.observe(fragment));
pause.addEventListener("click", () => {
  userPaused = !userPaused;
  syncMotion();
});
calm.addEventListener("change", syncMotion);
document.addEventListener("visibilitychange", syncMotion);
syncMotion();
