"use strict";

document.documentElement.classList.add("js");

const header = document.querySelector(".site-header");
const menu = document.querySelector(".menu-button");
const nav = document.querySelector("#site-nav");
const compact = matchMedia("(max-width: 800px)");

function syncHeader() {
  const floating = header.hasAttribute("data-floating");
  if (scrollY > 88) header.setAttribute("data-floating", "");
  else if (scrollY < 32 && floating) header.removeAttribute("data-floating");
}

window.addEventListener("scroll", syncHeader, { passive: true });
window.addEventListener("pageshow", syncHeader);
syncHeader();

function setMenu(open) {
  header.toggleAttribute("data-open", open);
  menu.setAttribute("aria-expanded", String(open));
  menu.setAttribute("aria-label", open ? "Close menu" : "Open menu");
}

menu.addEventListener("click", () => {
  const open = !header.hasAttribute("data-open");
  setMenu(open);
  if (open) nav.querySelector("a").focus();
});
nav.addEventListener("click", (event) => {
  if (!event.target.closest("a") || !header.hasAttribute("data-open")) return;
  setMenu(false);
  const section = document.querySelector(event.target.closest("a").hash);
  section.setAttribute("tabindex", "-1");
  section.focus({ preventScroll: true });
});
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape" || !header.hasAttribute("data-open")) return;
  setMenu(false);
  menu.focus();
});
document.addEventListener("pointerdown", (event) => {
  if (!header.contains(event.target)) setMenu(false);
});
compact.addEventListener("change", () => setMenu(false));

const graph = document.querySelector("[data-graph]");
const graphFigure = graph.closest(".graph-figure");
const motionButton = document.querySelector(".motion-control");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const dialog = document.querySelector(".film-dialog");
const video = dialog.querySelector("video");
const heroVideo = document.querySelector(".hero-video");
const hero = heroVideo.closest(".hero");
const heroToggle = document.querySelector("[data-hero-toggle]");
const filmToggle = document.querySelector("[data-film-toggle]");
const soundToggle = document.querySelector("[data-sound-toggle]");
const filmError = dialog.querySelector(".film-error");
let lastFilmLink = null;
let graphVisible = false;
let playing = false;
let paused = false;
let syncGraph = () => {};
let heroVideoVisible = true;
let heroVideoPausedByUser = false;

heroVideo.muted = true;
video.muted = true;

function syncHeroVideo() {
  const shouldPlay = heroVideoVisible && !document.hidden && !dialog.open && !reducedMotion.matches && !heroVideoPausedByUser;
  heroVideo.autoplay = shouldPlay;
  hero.toggleAttribute("data-ambient-motion", shouldPlay);
  if (shouldPlay) {
    heroVideo.play().catch(() => { heroToggle.textContent = "Play video"; });
  } else if (!heroVideo.paused) {
    heroVideo.pause();
  }
  if (!shouldPlay) heroToggle.textContent = "Play video";
}

heroVideo.addEventListener("pause", () => {
  hero.removeAttribute("data-ambient-motion");
  heroToggle.textContent = "Play video";
  if (heroVideoVisible && !document.hidden && !dialog.open && !reducedMotion.matches) {
    heroVideoPausedByUser = true;
  }
});
heroVideo.addEventListener("play", () => {
  hero.toggleAttribute("data-ambient-motion", !reducedMotion.matches && !document.hidden && !dialog.open);
  heroVideoPausedByUser = false;
  heroToggle.textContent = "Pause video";
});
heroToggle.addEventListener("click", () => {
  if (heroVideo.paused) heroVideo.play().catch(() => {});
  else heroVideo.pause();
});
filmToggle.addEventListener("click", () => {
  if (video.paused) video.play().catch(() => {});
  else video.pause();
});
video.addEventListener("play", () => { filmToggle.textContent = "Pause video"; });
video.addEventListener("pause", () => { filmToggle.textContent = "Play video"; });
soundToggle.addEventListener("click", () => {
  video.muted = !video.muted;
  soundToggle.setAttribute("aria-pressed", String(!video.muted));
  soundToggle.textContent = video.muted ? "Enable sound" : "Mute sound";
});
new IntersectionObserver(([entry]) => {
  heroVideoVisible = entry.isIntersecting;
  syncHeroVideo();
}).observe(heroVideo);
document.addEventListener("visibilitychange", syncHeroVideo);
reducedMotion.addEventListener("change", syncHeroVideo);
syncHeroVideo();

const featureButtons = [...document.querySelectorAll("[data-tab]")];
const featurePanels = [...document.querySelectorAll("[data-panel]")];
const featureViewport = document.querySelector(".feature-viewport");
const featureTrack = document.querySelector(".feature-track");
const previousFeature = document.querySelector(".slider-previous");
const nextFeature = document.querySelector(".slider-next");
const featurePosition = document.querySelector(".feature-position");
const featureIndicator = document.querySelector(".feature-indicator");
const connectionMap = document.querySelector(".mini-map");
let activeFeature = 0;
let connectionMapVisible = false;

function syncConnections() {
  connectionMap.toggleAttribute("data-connecting", connectionMapVisible && activeFeature === 0 && !paused && !document.hidden && !reducedMotion.matches);
}

new IntersectionObserver(([entry]) => {
  connectionMapVisible = entry.isIntersecting;
  syncConnections();
}, { threshold: 0.25 }).observe(connectionMap);
document.addEventListener("visibilitychange", syncConnections);
reducedMotion.addEventListener("change", syncConnections);

const sourceGroup = document.querySelector(".source-group");
const sourceCopy = sourceGroup.cloneNode(true);
sourceCopy.setAttribute("aria-hidden", "true");
sourceCopy.inert = true;
sourceGroup.after(sourceCopy);

function positionFeature() {
  featureTrack.style.transform = "translate3d(-" + featurePanels[activeFeature].offsetLeft + "px,0,0)";
}

function chooseFeature(button) {
  activeFeature = featureButtons.indexOf(button);
  for (const featureButton of featureButtons) {
    featureButton.setAttribute("aria-pressed", String(featureButton === button));
  }
  for (const panel of featurePanels) {
    const selected = panel.dataset.panel === button.dataset.tab;
    panel.setAttribute("aria-hidden", String(!selected));
    panel.inert = !selected;
    if (selected) {
      const fragment = panel.querySelector("[data-fragment]");
      fragment.removeAttribute("data-play");
      if (!reducedMotion.matches && !paused && !featureViewport.hasAttribute("data-instant")) {
        requestAnimationFrame(() => fragment.setAttribute("data-play", ""));
      }
    }
  }
  previousFeature.disabled = activeFeature === 0;
  nextFeature.disabled = activeFeature === featurePanels.length - 1;
  featurePosition.textContent = (activeFeature + 1) + " / " + featurePanels.length;
  featureIndicator.classList.toggle("instant", featureViewport.hasAttribute("data-instant"));
  featureIndicator.style.transform = "translateX(" + activeFeature * 100 + "%)";
  syncConnections();
  button.parentElement.scrollLeft = button.offsetLeft - featureButtons[0].offsetLeft;
  positionFeature();
}

for (const button of featureButtons) {
  button.setAttribute("aria-controls", "feature-" + button.dataset.tab);
  button.addEventListener("click", () => chooseFeature(button));
}
previousFeature.addEventListener("click", () => chooseFeature(featureButtons[activeFeature - 1]));
nextFeature.addEventListener("click", () => chooseFeature(featureButtons[activeFeature + 1]));
featureViewport.addEventListener("keydown", (event) => {
  if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
  const direction = event.key === "ArrowRight" ? 1 : -1;
  const next = Math.max(0, Math.min(featureButtons.length - 1, activeFeature + direction));
  event.preventDefault();
  featureViewport.setAttribute("data-instant", "");
  chooseFeature(featureButtons[next]);
});
featureViewport.addEventListener("pointerdown", () => featureViewport.removeAttribute("data-instant"));
document.querySelector(".feature-toolbar").addEventListener("pointerdown", () => featureViewport.removeAttribute("data-instant"));
new ResizeObserver(positionFeature).observe(featureViewport);

let swipeStart = null;
featureViewport.addEventListener("touchcancel", () => { swipeStart = null; }, { passive: true });
featureViewport.addEventListener("touchstart", (event) => {
  const touch = event.changedTouches[0];
  swipeStart = { x: touch.clientX, y: touch.clientY };
}, { passive: true });
featureViewport.addEventListener("touchend", (event) => {
  if (!swipeStart) return;
  const touch = event.changedTouches[0];
  const horizontal = touch.clientX - swipeStart.x;
  const vertical = touch.clientY - swipeStart.y;
  swipeStart = null;
  if (Math.abs(horizontal) < 55 || Math.abs(horizontal) < Math.abs(vertical) * 1.5) return;
  const next = Math.max(0, Math.min(featureButtons.length - 1, activeFeature + (horizontal < 0 ? 1 : -1)));
  featureViewport.removeAttribute("data-instant");
  chooseFeature(featureButtons[next]);
}, { passive: true });

if (window.GhostlineGraph) {
  const animation = window.GhostlineGraph.mountArt(graph);
  const svg = graph.querySelector("svg");
  svg.setAttribute("viewBox", "-12 53 464 433");
  graph.querySelector("[data-graph-fallback]").remove();

  function showStillGraph() {
    const scene = svg.querySelector(".gl-scene").cloneNode(true);
    animation.stop();
    scene.classList.remove("out", "lit");
    scene.classList.add("still");
    svg.append(scene);
  }

  syncGraph = () => {
    const shouldPlay = graphVisible && !paused && !reducedMotion.matches && !document.hidden && !dialog.open;
    if (shouldPlay && !playing) animation.start();
    if (!shouldPlay && playing) showStillGraph();
    playing = shouldPlay;
    graphFigure.toggleAttribute("data-moving", playing);
    document.documentElement.toggleAttribute("data-motion-paused", paused || document.hidden);
    syncConnections();
    motionButton.hidden = reducedMotion.matches;
    motionButton.textContent = paused ? "Resume motion" : "Pause motion";
  };

  function setGraphVisibility(visible) {
    graphVisible = visible;
    syncGraph();
  }

  const bounds = graph.getBoundingClientRect();
  setGraphVisibility(bounds.top < innerHeight && bounds.bottom > 0);
  if (!playing) {
    animation.start();
    showStillGraph();
  }

  new IntersectionObserver(([entry]) => {
    setGraphVisibility(entry.isIntersecting);
  }).observe(graph);

  motionButton.addEventListener("click", () => {
    paused = !paused;
    syncGraph();
  });
  reducedMotion.addEventListener("change", syncGraph);
  document.addEventListener("visibilitychange", syncGraph);

  const fragmentObserver = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting || document.hidden || dialog.open) continue;
      if (!paused && !reducedMotion.matches) entry.target.setAttribute("data-play", "");
      fragmentObserver.unobserve(entry.target);
    }
  }, { threshold: 0.25 });
  document.querySelectorAll("[data-fragment]").forEach((fragment) => fragmentObserver.observe(fragment));
}

if (typeof dialog.showModal === "function") {
  for (const link of document.querySelectorAll("[data-film]")) {
    link.addEventListener("click", (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      lastFilmLink = link;
      filmError.hidden = true;
      dialog.showModal();
      syncHeroVideo();
      syncGraph();
      if (!video.hasAttribute("src")) video.src = link.href;
      video.play().catch(() => {
        if (video.error) filmError.hidden = false;
      });
    });
  }
  video.addEventListener("error", () => {
    filmError.hidden = false;
  });
  dialog.addEventListener("close", () => {
    video.pause();
    syncHeroVideo();
    syncGraph();
    lastFilmLink?.focus({ preventScroll: true });
  });
}
