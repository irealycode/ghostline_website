// Generated from src/signin-art.ts by website/build-graph.mjs.
var GhostlineGraph = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // <stdin>
  var stdin_exports = {};
  __export(stdin_exports, {
    mountArt: () => mountArt
  });

  // src/signin-art.ts
  var PLACES = {
    s: { x: 220, y: 262 },
    a: { x: 120, y: 166, side: "people", from: "s", most: 12 },
    b: { x: 322, y: 160, side: "people", from: "s", most: 12 },
    c: { x: 72, y: 262, side: "money", from: "s", most: 9 },
    d: { x: 368, y: 262, side: "state", from: "s", most: 9 },
    e: { x: 316, y: 368, side: "business", from: "s", most: 12 },
    f: { x: 124, y: 364, side: "business", from: "s", most: 12 },
    g: { x: 348, y: 84, side: "people", from: "b", most: 12, ring: 2 },
    h: { x: 98, y: 90, side: "people", from: "a", most: 12, ring: 2 },
    i: { x: 344, y: 450, side: "business", from: "e", most: 12, ring: 2 },
    j: { x: 104, y: 454, side: "business", from: "f", most: 12, ring: 2 }
  };
  var STORIES = [
    {
      type: "Company",
      name: "Halden Group",
      mirror: false,
      names: { a: "Sarah Kemp", b: "Tomas Reyes", c: "Northbank", d: "FCA", e: "Kestrel Port", f: "Halden Fleet", g: "Reyes & Co", h: "Ardent Trust", i: "Leith Docks", j: "Marlow Lease" },
      cross: ["c", "f"],
      lead: ["h", "g"],
      flag: { at: "b", kind: "sanctions" },
      news: "i",
      lit: ["b", "director of", "owns"]
    },
    {
      type: "Person",
      name: "Daniel Okafor",
      mirror: true,
      names: { a: "Amara Okafor", b: "Leon Marsh", c: "Arlo Bank", d: "HM Courts", e: "Okafor Build", f: "Tamsin Homes", g: "Marsh Ltd", h: "Ivy Lane Ltd", i: "Okafor Plant", j: "Brook Estate" },
      cross: ["c", "f"],
      lead: ["h", "g"],
      flag: { at: "b", kind: "pep" },
      news: "e",
      lit: ["e", "director of", "same address"]
    },
    {
      type: "Company",
      name: "Vantor Cargo",
      mirror: false,
      names: { a: "Mila Novak", b: "Peter Laine", c: "Orsa Bank", d: "Revenue", e: "Vantor Air", f: "Kite Leasing", g: "Laine Trust", h: "Novak Invest", i: "Skyhold SA", j: "Kite Fuel" },
      cross: ["f", "e"],
      lead: ["j", "i"],
      flag: { at: "g", kind: "sanctions" },
      news: "j",
      lit: ["b", "director of", "owns"]
    }
  ];
  var SIDE_COLOR = { money: "#e0a01b", people: "#4f7cf0", state: "#1fa37a", business: "#9a6cf0" };
  function pillSize(name, ring) {
    if (ring === 0) return { w: Math.min(290, Math.max(170, name.length * 9.8 + 44)), h: 50 };
    return { w: Math.min(210, Math.max(72, name.length * (ring === 2 ? 6.7 : 7.5) + 38)), h: ring === 2 ? 28 : 34 };
  }
  function wire(a, b) {
    const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1, bow = Math.min(40, len * 0.08);
    const cx = mx - dy / len * bow, cy = my + dx / len * bow;
    return { d: `M${a.x},${a.y} Q${cx.toFixed(1)},${cy.toFixed(1)} ${b.x},${b.y}`, lx: (mx + cx) / 2, ly: (my + cy) / 2 };
  }
  var NS = "http://www.w3.org/2000/svg";
  function s(tag, attrs = {}, text) {
    const node = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
    if (text !== void 0) node.textContent = text;
    return node;
  }
  var T = { subject: 150, ring1: 750, ring1Step: 420, ring2Step: 380, lit: 7200, out: 9900, next: 10700 };
  function drawStory(story) {
    const at = (p) => ({ x: story.mirror ? 440 - PLACES[p].x : PLACES[p].x, y: PLACES[p].y });
    const scene = s("g", { class: "gl-scene" });
    const leads = s("g"), edges = s("g"), words = s("g"), nodes = s("g");
    scene.append(leads, edges, words, nodes);
    const delay = (el, ms) => el.style.setProperty("--d", `${Math.round(ms)}ms`);
    const litEdges = /* @__PURE__ */ new Set([`s-${story.lit[0]}`, `${story.lit[0]}-${Object.entries(PLACES).find(([, p]) => "from" in p && p.from === story.lit[0])?.[0] ?? ""}`]);
    const litNodes = /* @__PURE__ */ new Set(["s", ...[...litEdges].map((k) => k.split("-")[1])]);
    const order = ["a", "b", "d", "e", "f", "c", "g", "h", "i", "j"];
    const when = /* @__PURE__ */ new Map([["s", T.subject]]);
    let t = T.ring1;
    for (const p of order) {
      const ring2 = "ring" in PLACES[p];
      if (ring2 && !order.slice(0, order.indexOf(p)).some((q) => "ring" in PLACES[q])) t += 250;
      when.set(p, t);
      t += ring2 ? T.ring2Step : T.ring1Step;
    }
    const afterRings = t;
    const pill = (p) => {
      const subject = p === "s";
      const place = PLACES[p];
      const name = subject ? story.name : story.names[p];
      const ring = subject ? 0 : "ring" in place ? 2 : 1;
      const side = subject ? "subject" : place.side;
      const { w, h } = pillSize(name, ring);
      const { x, y } = at(p);
      const g = s("g", { class: `gl-n ${side}${ring === 2 ? " ring2" : ""}${litNodes.has(p) ? " on" : ""}`, transform: `translate(${x},${y})` });
      const body = s("g", { class: "body" });
      delay(body, (when.get(p) ?? 0) + (subject ? 0 : 330));
      body.append(s("rect", { x: -w / 2, y: -h / 2, width: w, height: h, rx: h / 2 }));
      if (subject) {
        body.append(s("text", { class: "type", x: 0, y: -7, "text-anchor": "middle" }, story.type), s("text", { x: 0, y: 12, "text-anchor": "middle" }, name));
      } else {
        body.append(s("circle", { class: "dot", cx: -w / 2 + 14, cy: 0, r: ring === 2 ? 3 : 3.8, fill: SIDE_COLOR[side] }), s("text", { x: -w / 2 + 24, y: 4 }, name));
      }
      if (story.flag.at === p) {
        const mark = s("g", { class: `gl-badge flag ${story.flag.kind}` });
        delay(mark, afterRings + 700);
        if (story.flag.kind === "sanctions") {
          g.classList.add("flagged");
          g.style.setProperty("--fd", `${afterRings + 700}ms`);
        }
        mark.append(s("circle", { cx: w / 2 - 3, cy: -h / 2 + 1, r: 7 }), s("text", { x: w / 2 - 3, y: -h / 2 + 4.4, "text-anchor": "middle" }, story.flag.kind === "sanctions" ? "!" : "P"));
        body.append(mark);
      }
      if (story.news === p) {
        const dot = s("circle", { class: "gl-badge news", cx: -w / 2 + 5, cy: -h / 2 + 3, r: 4.5 });
        delay(dot, afterRings + 950);
        body.append(dot);
      }
      g.append(body);
      nodes.append(g);
    };
    const line = (from, to, start, key, label) => {
      const geo = wire(at(from), at(to));
      const path = s("path", { class: `gl-e${litEdges.has(key) ? " on" : ""}`, d: geo.d, pathLength: 1 });
      delay(path, start);
      edges.append(path);
      if (label) words.append(s("text", { class: "gl-word", x: geo.lx.toFixed(1), y: (geo.ly + 4).toFixed(1), "text-anchor": "middle" }, label));
    };
    pill("s");
    for (const p of order) {
      const from = PLACES[p].from;
      const key = `${from}-${p}`;
      const label = key === `s-${story.lit[0]}` ? story.lit[1] : litEdges.has(key) ? story.lit[2] : void 0;
      line(from, p, when.get(p), key, label);
      pill(p);
    }
    line(story.cross[0], story.cross[1], afterRings + 100, "cross");
    const lead = wire(at(story.lead[0]), at(story.lead[1]));
    const leadPath = s("path", { class: "gl-lead", d: lead.d });
    delay(leadPath, afterRings + 450);
    leads.append(leadPath);
    return scene;
  }
  function mountArt(host) {
    const svg = s("svg", { class: "gl-graph", viewBox: "0 0 440 560", preserveAspectRatio: "xMidYMid meet", "aria-hidden": "true" });
    const defs = s("defs");
    const gloss = s("radialGradient", { id: "gl-gloss", cx: "50%", cy: "38%", r: "90%" });
    gloss.append(s("stop", { offset: "0", "stop-color": "#ff8748" }), s("stop", { offset: "0.52", "stop-color": "#f26120" }), s("stop", { offset: "1", "stop-color": "#d9480f" }));
    defs.append(gloss);
    svg.append(defs);
    const caption = document.createElement("p");
    caption.className = "gl-art-caption";
    caption.textContent = "Who owns it, who runs it, where the money goes, and what changed.";
    host.append(svg, caption);
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    let timers = [];
    let next = 0;
    let playing = false;
    const later = (ms, f) => timers.push(window.setTimeout(f, ms));
    const clear = () => {
      for (const t of timers) clearTimeout(t);
      timers = [];
      svg.querySelectorAll(".gl-scene").forEach((g) => g.remove());
    };
    const loop = () => {
      if (!playing) return;
      clear();
      const scene = drawStory(STORIES[next]);
      next = (next + 1) % STORIES.length;
      svg.append(scene);
      if (calm.matches) {
        scene.classList.add("still", "lit");
        return;
      }
      later(T.lit, () => scene.classList.add("lit"));
      later(T.out, () => scene.classList.add("out"));
      later(T.next, loop);
    };
    return {
      start: () => {
        if (playing) return;
        playing = true;
        loop();
      },
      stop: () => {
        playing = false;
        clear();
      }
    };
  }
  return __toCommonJS(stdin_exports);
})();
