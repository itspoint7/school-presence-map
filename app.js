const SVGNS = "http://www.w3.org/2000/svg";

const ZONES = {
  V0: { name: "Вестибюль", short: "Вестибюль", floor: 1, area: 30, k: 100, basis: "0,3 м²/чел · СП 251, п. 7.2.15.1" },
  R1: { name: "Рекреация, 1 этаж", short: "Рекреация", floor: 1, area: 24, k: 40, basis: "0,6 м²/чел · коридор, СП 251, п. 7.2.14.3" },
  C101: { name: "Кабинет 101", short: "Кабинет", floor: 1, area: 45, k: 18, basis: "2,5 м²/чел · СП 2.4.2.4283-26, п. 27" },
  C102: { name: "Кабинет 102", short: "Кабинет", floor: 1, area: 45, k: 18, basis: "2,5 м²/чел · СП 2.4.2.4283-26, п. 27" },
  R2: { name: "Рекреация, 2 этаж", short: "Рекреация", floor: 2, area: 60, k: 30, basis: "2 м²/чел · зальная, СП 251, п. 7.2.14.2" },
  C201: { name: "Кабинет 201", short: "Кабинет", floor: 2, area: 45, k: 18, basis: "2,5 м²/чел · СП 2.4.2.4283-26, п. 27" },
  C202: { name: "Кабинет 202", short: "Кабинет", floor: 2, area: 45, k: 18, basis: "2,5 м²/чел · СП 2.4.2.4283-26, п. 27" },
};

const ORDER = ["V0", "R1", "C101", "C102", "R2", "C201", "C202"];
const M = 28;
const OX = 18;
const OY = 34;
const DOOR_Q = 83;
const STAIR_Q = 59;

const FLOORS = {
  1: {
    title: "1 этаж",
    caption: "V0 · R1 · C101 · C102",
    view: "0 0 600 360",
    rooms: {
      V0: { x: 0, y: 0, w: 5, h: 6 },
      R1: { x: 5, y: 0, w: 12, h: 2 },
      C101: { x: 5, y: 2, w: 6, h: 7.5 },
      C102: { x: 11, y: 2, w: 6, h: 7.5 },
    },
    walls: [
      [0, 0, 20, 0],
      [20, 0, 20, 6],
      [20, 6, 17, 6],
      [17, 6, 17, 9.5],
      [17, 9.5, 5, 9.5],
      [5, 9.5, 5, 6],
      [5, 6, 0, 6],
      [0, 6, 0, 0],
      [5, 1.2, 5, 6],
      [5, 2, 7.4, 2],
      [8.6, 2, 13.4, 2],
      [14.6, 2, 17, 2],
      [11, 2, 11, 9.5],
      [17, 1.2, 17, 9.5],
    ],
    doors: [
      { x: 5, y: 0, w: 0, h: 1.2, edge: "V0|R1", vertical: true },
      { x: 7.4, y: 2, w: 1.2, h: 0, edge: "R1|C101", vertical: false },
      { x: 13.4, y: 2, w: 1.2, h: 0, edge: "R1|C102", vertical: false },
      { x: 17, y: 0, w: 0, h: 1.2, edge: "R1|R2", vertical: true },
    ],
    stair: { x: 17, y: 0, w: 3, h: 6, dir: "вверх", up: true },
    scale: true,
  },
  2: {
    title: "2 этаж",
    caption: "R2 · C201 · C202",
    view: "0 0 600 420",
    rooms: {
      R2: { x: 0, y: 0, w: 12, h: 5 },
      C201: { x: 0, y: 5, w: 6, h: 7.5 },
      C202: { x: 6, y: 5, w: 6, h: 7.5 },
    },
    walls: [
      [0, 0, 15, 0],
      [15, 0, 15, 6],
      [15, 6, 12, 6],
      [12, 6, 12, 12.5],
      [12, 12.5, 0, 12.5],
      [0, 12.5, 0, 0],
      [0, 5, 2.4, 5],
      [3.6, 5, 8.4, 5],
      [9.6, 5, 12, 5],
      [6, 5, 6, 12.5],
      [12, 1.2, 12, 12.5],
    ],
    doors: [
      { x: 2.4, y: 5, w: 1.2, h: 0, edge: "R2|C201", vertical: false },
      { x: 8.4, y: 5, w: 1.2, h: 0, edge: "R2|C202", vertical: false },
      { x: 12, y: 0, w: 0, h: 1.2, edge: "R1|R2", vertical: true },
    ],
    stair: { x: 12, y: 0, w: 3, h: 6, dir: "вниз", up: false },
    scale: false,
  },
};

const EDGES = [
  { a: "V0", b: "R1", cap: DOOR_Q },
  { a: "R1", b: "C101", cap: DOOR_Q },
  { a: "R1", b: "C102", cap: DOOR_Q },
  { a: "R1", b: "R2", cap: STAIR_Q },
  { a: "R2", b: "C201", cap: DOOR_Q },
  { a: "R2", b: "C202", cap: DOOR_Q },
];

const ADJ = {};
for (const id of ORDER) ADJ[id] = [];
for (const e of EDGES) {
  ADJ[e.a].push(e.b);
  ADJ[e.b].push(e.a);
}

const ENTRANCE = {
  "V0>R1": { nx: 0.92, ny: 0.1 },
  "R1>V0": { nx: 0.04, ny: 0.35 },
  "C101>R1": { nx: 0.5, ny: 0.05 },
  "R1>C101": { nx: 0.25, ny: 0.82 },
  "C102>R1": { nx: 0.5, ny: 0.05 },
  "R1>C102": { nx: 0.75, ny: 0.82 },
  "R1>R2": { nx: 0.96, ny: 0.35 },
  "R2>R1": { nx: 0.96, ny: 0.12 },
  "C201>R2": { nx: 0.5, ny: 0.04 },
  "R2>C201": { nx: 0.25, ny: 0.9 },
  "C202>R2": { nx: 0.5, ny: 0.04 },
  "R2>C202": { nx: 0.75, ny: 0.9 },
};

const GPOS = {
  C101: [118, 26],
  C201: [206, 26],
  V0: [36, 78],
  R1: [118, 78],
  R2: [206, 78],
  C102: [118, 130],
  C202: [206, 130],
};

const CLASSES = ["C101", "C102", "C201", "C202"];
const RECEIVERS = ["C101", "C102"];
const HEAR_FLOOR = -92;
const LESSON_MINUTES = 40;
const BREAK_MIN = 5;
const BREAK_MAX = 10;
const LEAVE_LESSON = 0.02;
const LEAVE_BREAK = 0.45;
const RETURN_LESSON = 0.5;
const WANDER_BREAK = 0.35;
const SPEEDS = [1, 4, 10, 30];

let rng = 1;
let breakMinutes = BREAK_MIN;
let people = [];
let t = 0;
let running = false;
let speed = 1;
let selectedId = null;
let selectedZone = null;
let query = "";
let uiDirty = true;
let acc = 0;
let lastFrame = 0;
let linkOk = false;
let linkError = "";
let session = 0;
let lastSeq = 0;
let clientEpoch = 0;
let publishing = false;
let pendingBatch = null;

const sim = {
  turn: {},
  flows: {},
  peak: {},
  waitingIn: {},
};

const plansEl = document.getElementById("plans");
const rosterEl = document.getElementById("roster");
const detailEl = document.getElementById("detail");
const alertsEl = document.getElementById("alerts");
const statsEl = document.getElementById("stats");
const asideEl = document.getElementById("aside");

function nextId(n) {
  return `A-${String(n).padStart(3, "0")}`;
}

function hash(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function anchorNorm(id) {
  const h = hash(id);
  return {
    nx: 0.16 + ((h % 1000) / 1000) * 0.68,
    ny: 0.2 + (((h >>> 10) % 1000) / 1000) * 0.62,
  };
}

function makePerson(id, home) {
  const a = anchorNorm(id);
  return {
    id,
    home,
    zone: home,
    dest: null,
    history: [{ zone: home, t: 0 }],
    shown: null,
    fix: null,
    shownHistory: [],
    waiting: false,
    nx: a.nx,
    ny: a.ny,
    tnx: a.nx,
    tny: a.ny,
  };
}

function buildPeople() {
  const list = [];
  let n = 1;
  for (const room of CLASSES) {
    for (let i = 0; i < 12; i++) list.push(makePerson(nextId(n++), room));
  }
  return list;
}

function counts() {
  const c = {};
  for (const id of ORDER) c[id] = 0;
  for (const p of people) if (p.shown) c[p.shown] += 1;
  return c;
}

function zoneState(n, k) {
  if (n <= 0) return "empty";
  const u = n / k;
  if (u < 0.8) return "ok";
  if (u <= 1) return "warn";
  return "over";
}

function stateLabel(state) {
  if (state === "empty") return "Пусто";
  if (state === "ok") return "Норма";
  if (state === "warn") return "Близко к порогу";
  return "Перегрузка";
}

function clock(min) {
  return `${String(min).padStart(2, "0")} мин`;
}

function endMinute() {
  return LESSON_MINUTES + breakMinutes;
}

function phaseAt(minute) {
  return minute < LESSON_MINUTES ? "lesson" : "break";
}

function phaseLabel(minute) {
  if (minute >= endMinute()) return "Конец";
  return phaseAt(minute) === "lesson" ? "Урок" : "Перемена";
}

function rand() {
  rng = (Math.imul(rng, 1664525) + 1013904223) >>> 0;
  return rng / 4294967296;
}

function nextHop(from, to) {
  if (!to || from === to) return null;
  const prev = { [from]: null };
  const queue = [from];
  while (queue.length) {
    const cur = queue.shift();
    for (const next of ADJ[cur]) {
      if (Object.prototype.hasOwnProperty.call(prev, next)) continue;
      prev[next] = cur;
      if (next === to) {
        let step = to;
        while (prev[step] !== from) step = prev[step];
        return step;
      }
      queue.push(next);
    }
  }
  return null;
}

function pickOuting(person, phase) {
  const floor1 = person.home === "C101" || person.home === "C102";
  if (phase === "lesson") return floor1 ? (rand() < 0.8 ? "R1" : "V0") : "R2";
  const bag = floor1
    ? ["R1", "R1", "V0", "C201", "C202", "R2"]
    : ["R2", "R2", "C101", "C102", "R1", "V0"];
  const dest = bag[Math.floor(rand() * bag.length)];
  return dest === person.zone ? (floor1 ? "R1" : "R2") : dest;
}

function decide(person) {
  const phase = phaseAt(t);
  if (person.dest && person.dest !== person.zone) return;
  person.dest = null;
  const inOwnClass = person.zone === person.home;
  if (inOwnClass) {
    const chance = phase === "lesson" ? LEAVE_LESSON : LEAVE_BREAK;
    if (rand() < chance) person.dest = pickOuting(person, phase);
    return;
  }
  if (phase === "lesson") {
    if (rand() < RETURN_LESSON) person.dest = person.home;
    return;
  }
  if (rand() < WANDER_BREAK) person.dest = pickOuting(person, phase);
}

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }[c]));
}

function resetRun(autoplay) {
  rng = 0x5eed;
  breakMinutes = BREAK_MIN + Math.floor(rand() * (BREAK_MAX - BREAK_MIN + 1));
  people = buildPeople();
  t = 0;
  acc = 0;
  sim.turn = {};
  sim.flows = {};
  sim.peak = {};
  sim.waitingIn = {};
  sim.stairFlow = 0;
  sim.stairPeak = 0;
  for (const z of ORDER) sim.peak[z] = 0;
  notePeaks();
  selectedId = null;
  selectedZone = null;
  running = Boolean(autoplay);
  uiDirty = true;
  buildDots();
  beginSession();
}

function notePeaks() {
  const c = counts();
  for (const z of ORDER) sim.peak[z] = Math.max(sim.peak[z] || 0, c[z]);
}

function step() {
  if (t >= endMinute()) {
    running = false;
    return;
  }
  t += 1;
  for (const p of people) p.waiting = false;

  const requests = [];
  for (const p of people) {
    decide(p);
    const hop = nextHop(p.zone, p.dest);
    if (!hop) continue;
    p.hop = hop;
    requests.push(p);
  }

  const admitted = new Set();
  const flows = {};

  const take = (list, cap, from, to) => {
    const n = Math.min(cap, list.length);
    for (let i = 0; i < n; i++) {
      const p = list[i];
      admitted.add(p);
      p.zone = to;
      if (p.zone === p.dest) p.dest = null;
      p.history.push({ zone: to, t });
      const door = ENTRANCE[`${from}>${to}`];
      if (door) {
        p.nx = door.nx;
        p.ny = door.ny;
      }
      const a = anchorNorm(p.id);
      p.tnx = a.nx;
      p.tny = a.ny;
      const key = `${from}→${to}`;
      flows[key] = (flows[key] || 0) + 1;
    }
  };

  for (const edge of EDGES) {
    const forward = requests
      .filter((p) => !admitted.has(p) && p.zone === edge.a && p.hop === edge.b)
      .sort((a, b) => (a.id < b.id ? -1 : 1));
    const back = requests
      .filter((p) => !admitted.has(p) && p.zone === edge.b && p.hop === edge.a)
      .sort((a, b) => (a.id < b.id ? -1 : 1));
    let fCap = 0;
    let bCap = 0;
    const key = `${edge.a}|${edge.b}`;
    if (forward.length && back.length) {
      if ((sim.turn[key] || 0) % 2 === 0) fCap = edge.cap;
      else bCap = edge.cap;
      sim.turn[key] = (sim.turn[key] || 0) + 1;
    } else if (forward.length) fCap = edge.cap;
    else bCap = edge.cap;
    take(forward, fCap, edge.a, edge.b);
    take(back, bCap, edge.b, edge.a);
  }

  const waitingIn = {};
  for (const z of ORDER) waitingIn[z] = 0;
  for (const p of requests) {
    if (!admitted.has(p)) {
      p.waiting = true;
      waitingIn[p.zone] += 1;
    }
  }
  sim.waitingIn = waitingIn;
  sim.flows = flows;
  const stairFlow = (flows["R1→R2"] || 0) + (flows["R2→R1"] || 0);
  sim.stairFlow = stairFlow;
  sim.stairPeak = Math.max(sim.stairPeak || 0, stairFlow);
  notePeaks();
  if (t >= endMinute()) running = false;
  uiDirty = true;
  schedulePublish();
}

function svgEl(name, attrs, parent) {
  const node = document.createElementNS(SVGNS, name);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  if (parent) parent.appendChild(node);
  return node;
}

function px(meters) {
  return meters * M;
}

function roomBox(rect) {
  return {
    x: OX + px(rect.x),
    y: OY + px(rect.y),
    w: px(rect.w),
    h: px(rect.h),
  };
}

function drawArrow(svg, x, y, up) {
  const tip = up ? y - 16 : y + 16;
  const sign = up ? 1 : -1;
  svgEl("line", {
    x1: x, y1: y, x2: x, y2: tip,
    stroke: "#160C0D", "stroke-width": "1.4", "pointer-events": "none",
  }, svg);
  svgEl("polyline", {
    points: `${x - 4},${tip + sign * 6} ${x},${tip} ${x + 4},${tip + sign * 6}`,
    fill: "none", stroke: "#160C0D", "stroke-width": "1.4", "pointer-events": "none",
  }, svg);
}

function drawStair(svg, stair) {
  const box = roomBox(stair);
  const cap = svgEl("text", {
    class: "stair-cap",
    x: box.x + box.w / 2,
    y: box.y - 10,
    "text-anchor": "middle",
  }, svg);
  cap.textContent = "Лестница · марш 1,2 м";
  const label = svgEl("text", { class: "stair-dir", x: box.x + 8, y: box.y + 16 }, svg);
  label.textContent = stair.dir;

  const inset = 14;
  const ix = box.x + inset;
  const iy = box.y + 26;
  const iw = box.w - inset * 2;
  const ih = box.h - 40;
  const gap = 10;
  const fw = (iw - gap) / 2;
  const flights = [[ix, iy, fw, ih], [ix + fw + gap, iy, fw, ih]];
  for (const [x, y, w, h] of flights) {
    svgEl("rect", {
      x, y, width: w, height: h,
      fill: "none", stroke: "#160C0D", "stroke-width": "1.3", "pointer-events": "none",
    }, svg);
    for (let i = 1; i <= 7; i++) {
      const yy = y + (h * i) / 8;
      svgEl("line", {
        x1: x, x2: x + w, y1: yy, y2: yy,
        stroke: "#160C0D", "stroke-width": "1.1", "pointer-events": "none",
      }, svg);
    }
  }
  drawArrow(svg, ix + fw + gap / 2, iy + ih * 0.62, stair.up);
  drawArrow(svg, ix + fw + gap / 2, iy + ih * 0.38, stair.up);
}

function buildPlans() {
  plansEl.innerHTML = "";
  for (const floor of [1, 2]) {
    const spec = FLOORS[floor];
    const card = document.createElement("article");
    card.className = "floor-card";
    card.innerHTML = `<div class="floor-head"><h2>${spec.title}</h2><p>${spec.caption}</p></div>`;
    const sheet = document.createElement("div");
    sheet.className = "sheet";
    const svg = svgEl("svg", { viewBox: spec.view, id: `floor-${floor}`, role: "img" }, sheet);
    svg.setAttribute("aria-label", `План, ${spec.title}`);
    const defs = svgEl("defs", {}, svg);
    const blur = svgEl("filter", { id: `blob-${floor}`, x: "-50%", y: "-50%", width: "200%", height: "200%" }, defs);
    svgEl("feGaussianBlur", { stdDeviation: "7" }, blur);

    for (const [id, rect] of Object.entries(spec.rooms)) {
      const box = roomBox(rect);
      svgEl("rect", {
        "data-zone": id,
        class: "zone",
        x: box.x,
        y: box.y,
        width: box.w,
        height: box.h,
      }, svg);
      svgEl("rect", {
        "data-stroke": id,
        class: "zone-stroke",
        x: box.x + 4,
        y: box.y + 4,
        width: Math.max(0, box.w - 8),
        height: Math.max(0, box.h - 8),
      }, svg);
    }

    for (const wall of spec.walls) {
      const [x1, y1, x2, y2] = wall;
      svgEl("line", {
        class: "wall",
        x1: OX + px(x1),
        y1: OY + px(y1),
        x2: OX + px(x2),
        y2: OY + px(y2),
      }, svg);
    }

    for (const door of spec.doors) {
      const thick = 8;
      const x = door.vertical ? OX + px(door.x) - thick / 2 : OX + px(door.x);
      const y = door.vertical ? OY + px(door.y) : OY + px(door.y) - thick / 2;
      const w = door.vertical ? thick : px(door.w);
      const h = door.vertical ? px(door.h) : thick;
      svgEl("rect", {
        "data-flow": door.edge,
        x, y, width: w, height: h,
        fill: "#fffdf9", stroke: "none", "pointer-events": "none",
      }, svg);
    }

    drawStair(svg, spec.stair);

    for (const [id, rect] of Object.entries(spec.rooms)) {
      const box = roomBox(rect);
      const zone = ZONES[id];
      const label = svgEl("text", { class: "zid", x: box.x + 8, y: box.y + 16 }, svg);
      label.textContent = `${id}  ${zone.area} м²`;
      if (RECEIVERS.includes(id)) {
        const mark = svgEl("text", {
          class: "recv",
          x: box.x + box.w - 8,
          y: box.y + 16,
          "text-anchor": "end",
        }, svg);
        mark.textContent = "приём";
      }
    }

    if (spec.scale) {
      const x = OX;
      const y = OY + px(9.5) + 26;
      svgEl("line", {
        x1: x, x2: x + px(5), y1: y, y2: y,
        stroke: "#160C0D", "stroke-width": "1.4", "pointer-events": "none",
      }, svg);
      for (const tick of [0, 5]) {
        const tx = x + px(tick);
        svgEl("line", {
          x1: tx, x2: tx, y1: y - 5, y2: y + 5,
          stroke: "#160C0D", "stroke-width": "1.4", "pointer-events": "none",
        }, svg);
      }
      const a = svgEl("text", { class: "scale-label", x, y: y + 16 }, svg);
      a.textContent = "0";
      const b = svgEl("text", { class: "scale-label", x: x + px(5), y: y + 16, "text-anchor": "end" }, svg);
      b.textContent = "5 м";
    }

    svgEl("g", { id: `spots-${floor}` }, svg);
    const peopleLayer = svgEl("g", { id: `people-${floor}` }, svg);
    sheet.appendChild(svg);
    card.appendChild(sheet);
    plansEl.appendChild(card);
    svg.addEventListener("click", onPlanClick);
    peopleLayer.dataset.floor = String(floor);
  }
}

function onPlanClick(event) {
  const person = event.target.closest("[data-person]");
  if (person) {
    selectPerson(person.dataset.person);
    return;
  }
  const zone = event.target.closest("[data-zone]");
  if (zone) selectZone(zone.dataset.zone);
}

function floorsOf(zone) {
  return [ZONES[zone].floor];
}

function personPoint(person) {
  const rect = roomBox(FLOORS[ZONES[person.shown].floor].rooms[person.shown]);
  const padX = 12;
  const padTop = rect.h < 70 ? 24 : 28;
  const padBot = 10;
  return {
    x: rect.x + padX + person.nx * (rect.w - padX * 2),
    y: rect.y + padTop + person.ny * (rect.h - padTop - padBot),
  };
}

function buildDots() {
  for (const floor of [1, 2]) {
    const layer = document.getElementById(`people-${floor}`);
    layer.innerHTML = "";
  }
  for (const p of people) {
    if (!p.shown) continue;
    for (const floor of floorsOf(p.shown)) {
      const layer = document.getElementById(`people-${floor}`);
      const g = svgEl("g", { "data-person": p.id, "data-floor": String(floor) }, layer);
      svgEl("circle", { class: "tag", r: "7", cx: "0", cy: "0" }, g);
      const title = svgEl("title", {}, g);
      title.textContent = p.id;
    }
  }
}

function renderDots() {
  const c = counts();
  for (const floor of [1, 2]) {
    const svg = document.getElementById(`floor-${floor}`);
    const focusPerson = selectedId ? people.find((p) => p.id === selectedId) : null;
    const focus = focusPerson ? focusPerson.shown : selectedZone;
    for (const id of Object.keys(FLOORS[floor].rooms)) {
      const rect = svg.querySelector(`rect[data-zone="${id}"]`);
      const stroke = svg.querySelector(`[data-stroke="${id}"]`);
      const state = zoneState(c[id], ZONES[id].k);
      rect.setAttribute("class", `zone ${state}`);
      stroke.setAttribute("class", `zone-stroke ${state}${focus === id ? " focus" : ""}`);
    }
    svg.querySelectorAll("[data-flow]").forEach((mark) => {
      const [a, b] = mark.dataset.flow.split("|");
      const flow = (sim.flows[`${a}→${b}`] || 0) + (sim.flows[`${b}→${a}`] || 0);
      const edge = EDGES.find((item) => (item.a === a && item.b === b) || (item.a === b && item.b === a));
      mark.setAttribute("stroke", edge && flow > edge.cap ? "#DA6263" : "none");
      mark.setAttribute("stroke-width", "3");
    });

    const spots = document.getElementById(`spots-${floor}`);
    spots.innerHTML = "";
    for (const p of people) {
      if (!p.shown || ZONES[p.shown].floor !== floor) continue;
      const state = zoneState(c[p.shown], ZONES[p.shown].k);
      if (state !== "warn" && state !== "over") continue;
      const point = personPoint(p);
      svgEl("circle", {
        cx: point.x.toFixed(1),
        cy: point.y.toFixed(1),
        r: "14",
        fill: state === "over" ? "#DA6263" : "#F4D654",
        opacity: "0.7",
        filter: `url(#blob-${floor})`,
      }, spots);
    }
  }

  for (const p of people) {
    if (!p.shown) continue;
    for (const floor of [1, 2]) {
      const layer = document.getElementById(`people-${floor}`);
      const g = layer.querySelector(`[data-person="${p.id}"]`);
      if (!g) continue;
      const show = floorsOf(p.shown).includes(floor);
      g.style.display = show ? "" : "none";
      if (!show) continue;
      const point = personPoint(p);
      const circle = g.querySelector("circle");
      circle.setAttribute("cx", point.x.toFixed(1));
      circle.setAttribute("cy", point.y.toFixed(1));
      const selected = p.id === selectedId;
      circle.setAttribute("r", selected ? "6.5" : "4.2");
      circle.setAttribute("fill", "#160C0D");
      circle.setAttribute("class", `tag${selected ? " sel" : ""}${p.waiting ? " wait" : ""}`);
    }
  }
}

function renderGraph(c) {
  const wrap = document.getElementById("graphWrap");
  const focusPerson = selectedId ? people.find((p) => p.id === selectedId) : null;
  const focus = focusPerson ? focusPerson.shown : selectedZone;
  const lines = EDGES.map((e) => {
    const [x1, y1] = GPOS[e.a];
    const [x2, y2] = GPOS[e.b];
    return `<line class="gedge" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"></line>`;
  }).join("");
  const nodes = ORDER.map((id) => {
    const [x, y] = GPOS[id];
    const state = zoneState(c[id], ZONES[id].k);
    const fill = state === "empty" ? "#D0D0D0" : "#EDEBEE";
    const stroke = focus === id ? "#0f6e73" : state === "empty" ? "#666666" : state === "warn" ? "#F4D654" : state === "over" ? "#DA6263" : "#160C0D";
    const dash = state === "empty" || state === "warn" ? "5 3" : "none";
    const width = focus === id ? 2.4 : state === "ok" ? 1.2 : 2;
    return `<rect class="gnode" x="${x - 26}" y="${y - 14}" width="52" height="28" rx="4" fill="${fill}" stroke="${stroke}" stroke-width="${width}" stroke-dasharray="${dash}" data-zone="${id}"></rect>
      <text class="gtext" x="${x}" y="${y + 4}">${id}</text>`;
  }).join("");
  wrap.innerHTML = `<h3>Связи</h3><svg viewBox="0 0 250 160">${lines}${nodes}</svg>`;
}

function renderRoster(c) {
  const q = query.trim().toLowerCase();
  let html = "";
  for (const id of ORDER) {
    const list = people.filter((p) => {
      if (p.shown !== id) return false;
      if (!q) return true;
      return p.id.toLowerCase().includes(q) || ZONES[id].name.toLowerCase().includes(q);
    });
    if (!list.length) continue;
    const state = zoneState(c[id], ZONES[id].k);
    html += `<button type="button" class="group-h" data-zone="${id}"><span>${esc(ZONES[id].name)}</span><span>${c[id]}/${ZONES[id].k}</span></button>`;
    for (const p of list) {
      html += `<button type="button" class="person${p.id === selectedId ? " on" : ""}" data-id="${p.id}"><b>${esc(p.id)}</b><span>${esc(stateLabel(state))}</span></button>`;
    }
  }
  const outside = people.filter((p) => !p.shown && (!q || p.id.toLowerCase().includes(q)));
  if (!q && people.some((p) => !p.shown)) {
    const hidden = people.filter((p) => !p.shown).length;
    html += `<p class="roster-note">Вне приёма: ${hidden}. Эти метки не слышат ${esc(RECEIVERS.join(" и "))}.</p>`;
  } else if (q && outside.length) {
    html += `<button type="button" class="group-h"><span>Вне приёма</span><span>${outside.length}</span></button>`;
    for (const p of outside) {
      html += `<button type="button" class="person${p.id === selectedId ? " on" : ""}" data-id="${p.id}"><b>${esc(p.id)}</b><span>нет сигнала</span></button>`;
    }
  }
  if (!html) html = `<p class="roster-note">Никого не найдено.</p>`;
  rosterEl.innerHTML = html;
}

function rssiRows(person) {
  const heard = {};
  for (const row of person.fix?.heard || []) heard[row.room] = row.rssi;
  return RECEIVERS.map((id) => {
    const value = heard[id];
    const here = person.shown === id;
    const text = value == null ? "—" : `${value} дБм`;
    return `<tr class="${here ? "here" : ""}"><td>${esc(id)} · ${esc(ZONES[id].short)}</td><td class="num">${text}</td></tr>`;
  }).join("");
}

function renderDetail(c) {
  if (selectedId) {
    const p = people.find((x) => x.id === selectedId);
    if (!p) {
      detailEl.innerHTML = "";
      return;
    }
    const zone = p.shown ? ZONES[p.shown] : null;
    const n = zone ? c[p.shown] : 0;
    const state = zone ? zoneState(n, zone.k) : "empty";
    const where = zone ? zone.name : "Вне приёма";
    const pill = zone ? stateLabel(state) : "Нет сигнала";
    const decision = zone
      ? `Комната выбрана по более сильному сигналу: ${p.fix.rssi} дБм.`
      : `${RECEIVERS.join(" и ")} эту метку не слышат.`;
    const load = zone ? ` Загрузка зоны ${n}/${zone.k} · ${Math.round((n / zone.k) * 100)}%.` : "";
    const path = p.shownHistory.map((h) => {
      const name = h.zone ? ZONES[h.zone].name : "Вне приёма";
      return `<li><time>${clock(h.t)}</time>${esc(name)}</li>`;
    }).join("");
    detailEl.innerHTML = `
      <p class="card-title">Человек</p>
      <p class="who">${esc(p.id)}</p>
      <p class="where">${esc(where)}</p>
      <span class="pill ${state}">${esc(pill)}</span>
      <p class="meta">${esc(decision)} Свой кабинет — ${esc(ZONES[p.home].name)}.${esc(load)}</p>
      <p class="card-title">Сигнал</p>
      <table class="rssi"><thead><tr><th>Помещение</th><th></th></tr></thead><tbody>${rssiRows(p)}</tbody></table>
      <p class="card-title">Где был</p>
      <ul class="timeline">${path}</ul>`;
    return;
  }

  if (selectedZone) {
    const zone = ZONES[selectedZone];
    const n = c[selectedZone];
    const state = zoneState(n, zone.k);
    const over = Math.max(0, n - zone.k);
    const density = (n / zone.area).toFixed(2).replace(".", ",");
    const inside = people.filter((p) => p.shown === selectedZone);
    const buttons = inside.map((p) => `<button type="button" class="person" data-id="${p.id}"><b>${esc(p.id)}</b><span>по сигналу</span></button>`).join("");
    detailEl.innerHTML = `
      <p class="card-title">Помещение</p>
      <p class="who">${esc(selectedZone)}</p>
      <p class="where">${esc(zone.name)}</p>
      <span class="pill ${state}">${esc(stateLabel(state))}</span>
      <div class="kv">
        <span>Сейчас</span><b>${n} чел.</b>
        <span>Порог K</span><b>${zone.k}</b>
        <span>Заполнение</span><b>${n === 0 ? "0" : (n / zone.k).toFixed(2).replace(".", ",")}</b>
        <span>Плотность</span><b>${density} чел/м²</b>
        <span>Превышение</span><b>${over}</b>
        <span>Ждут проход</span><b>${sim.waitingIn[selectedZone] || 0}</b>
        <span>Максимум</span><b>${sim.peak[selectedZone] || 0}</b>
        <span>Площадь</span><b>${zone.area} м²</b>
      </div>
      <p class="meta">${esc(zone.basis)}</p>
      <div class="roster-inline">${buttons || `<p class="meta">В зоне никого.</p>`}</div>`;
    return;
  }

  detailEl.innerHTML = `
    <p class="card-title">Слежение</p>
    <p class="where">Выберите человека</p>
    <p class="meta">Место берётся из минутных отчётов. Сейчас слушают ${esc(RECEIVERS.join(" и "))}.</p>`;
}

function renderAlerts(c) {
  const blocks = [];
  if (linkError) blocks.push(`<div class="alert warn"><b>Нет приёма.</b> ${esc(linkError)}</div>`);
  const crowded = EDGES.filter((edge) => {
    const flow = (sim.flows[`${edge.a}→${edge.b}`] || 0) + (sim.flows[`${edge.b}→${edge.a}`] || 0);
    return flow > edge.cap;
  });
  if (crowded.length) {
    const text = crowded.map((edge) => {
      const flow = (sim.flows[`${edge.a}→${edge.b}`] || 0) + (sim.flows[`${edge.b}→${edge.a}`] || 0);
      return `${edge.a}–${edge.b}: ${flow} из ${edge.cap}`;
    }).join("; ");
    blocks.push(`<div class="alert danger"><b>Проход перегружен.</b> ${esc(text)}.</div>`);
  }

  const overs = ORDER.filter((id) => c[id] > ZONES[id].k);
  if (overs.length) {
    const text = overs.map((id) => `${ZONES[id].name}: ${c[id]} из ${ZONES[id].k}`).join("; ");
    blocks.push(`<div class="alert danger"><b>Порог превышен.</b> ${esc(text)}.</div>`);
  }

  const waiting = Object.values(sim.waitingIn).reduce((s, n) => s + n, 0);
  if (waiting > 0) {
    blocks.push(`<div class="alert warn"><b>Очередь у прохода.</b> ${waiting} чел.</div>`);
  }

  alertsEl.innerHTML = blocks.join("");
}

function renderStats(c) {
  const placed = people.filter((p) => p.shown).length;
  const hot = sim.stairFlow > STAIR_Q;
  const link = linkError ? "нет связи" : RECEIVERS.join(" · ");
  statsEl.innerHTML = `
    <div class="chip"><span>Время</span><strong>${t} / ${endMinute()} мин</strong></div>
    <div class="chip"><span>Скорость</span><strong>${speed}×</strong></div>
    <div class="chip"><span>На карте</span><strong>${placed} / ${people.length}</strong></div>
    <div class="chip${linkError ? " hot" : ""}"><span>Приём</span><strong>${esc(link)}</strong></div>
    <div class="chip${hot ? " hot" : ""}"><span>Лестница</span><strong>${sim.stairFlow} / ${STAIR_Q}</strong></div>
    <div class="chip"><span>Сейчас</span><strong>${esc(phaseLabel(t))}</strong></div>`;

  document.getElementById("btnPlay").textContent = running ? "Пауза" : "Пуск";
  document.querySelectorAll("#speeds button").forEach((btn) => {
    btn.setAttribute("aria-pressed", Number(btn.dataset.speed) === speed ? "true" : "false");
  });
}

function renderPanels() {
  const c = counts();
  renderRoster(c);
  renderDetail(c);
  renderAlerts(c);
  renderStats(c);
  renderGraph(c);
  renderDots();
}

function selectPerson(id) {
  selectedId = id;
  selectedZone = null;
  uiDirty = true;
}

function selectZone(id) {
  selectedZone = id;
  selectedId = null;
  uiDirty = true;
}

function frame(now) {
  if (!lastFrame) lastFrame = now;
  const dt = Math.min(100, now - lastFrame);
  lastFrame = now;
  if (running) {
    acc += dt * speed;
    let guard = 0;
    while (acc >= 1000 && running && guard < 40) {
      acc -= 1000;
      step();
      guard += 1;
    }
  }
  for (const p of people) {
    p.nx += (p.tnx - p.nx) * 0.2;
    p.ny += (p.tny - p.ny) * 0.2;
  }
  if (uiDirty) {
    renderPanels();
    uiDirty = false;
  } else {
    renderDots();
  }
  requestAnimationFrame(frame);
}

function wire() {
  const speeds = document.getElementById("speeds");
  for (const value of SPEEDS) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.dataset.speed = String(value);
    btn.textContent = `${value}×`;
    btn.addEventListener("click", () => {
      speed = value;
      uiDirty = true;
    });
    speeds.appendChild(btn);
  }

  document.getElementById("btnPlay").addEventListener("click", () => {
    if (t >= endMinute()) {
      resetRun(true);
      return;
    }
    running = !running;
    uiDirty = true;
  });
  document.getElementById("btnStep").addEventListener("click", () => {
    running = false;
    step();
  });
  document.getElementById("btnReset").addEventListener("click", () => {
    running = false;
    let guard = 0;
    while (t < endMinute() && guard < 80) {
      step();
      guard += 1;
    }
    uiDirty = true;
  });
  document.getElementById("search").addEventListener("input", (event) => {
    query = event.target.value;
    uiDirty = true;
  });
  asideEl.addEventListener("click", (event) => {
    const person = event.target.closest("[data-id]");
    if (person) {
      selectPerson(person.dataset.id);
      return;
    }
    const zone = event.target.closest("[data-zone]");
    if (zone) selectZone(zone.dataset.zone);
  });
  document.getElementById("graphWrap").addEventListener("click", (event) => {
    const zone = event.target.closest("[data-zone]");
    if (zone) selectZone(zone.dataset.zone);
  });
  window.addEventListener("keydown", (event) => {
    if (event.target.matches("input, textarea")) return;
    if (event.code === "Space") {
      event.preventDefault();
      document.getElementById("btnPlay").click();
    }
  });

  const legend = document.getElementById("legend");
  legend.innerHTML = `
    <h3>Цвет зоны</h3>
    <div class="swatch"><i class="empty"></i><span>Пусто</span></div>
    <div class="swatch"><i class="ok"></i><span>Норма</span></div>
    <div class="swatch"><i class="warn"></i><span>Близко к порогу</span></div>
    <div class="swatch"><i class="over"></i><span>Перегрузка</span></div>`;
}

function receiverRssi(person, room) {
  const noise = ((hash(person.id + room) + t * 13) % 7) - 3;
  if (person.zone === room) return -62 + noise;
  if (RECEIVERS.includes(person.zone)) return -88 + noise;
  return null;
}

function tagsHeardBy(room) {
  const tags = [];
  for (const person of people) {
    const rssi = receiverRssi(person, room);
    if (rssi == null || rssi < HEAR_FLOOR) continue;
    tags.push({ id: person.id, rssi });
  }
  return tags;
}

function buildBatch() {
  return {
    minute: t,
    reports: RECEIVERS.map((room) => ({
      room,
      minute: t,
      tags: tagsHeardBy(room),
    })),
  };
}

function linkDown(message) {
  linkOk = false;
  linkError = message;
  uiDirty = true;
}

function applyLocations(data, token) {
  if (token != null && token !== clientEpoch) return;
  if (!data || data.session !== session) return;
  if (linkError || !linkOk) {
    linkOk = true;
    linkError = "";
    uiDirty = true;
  }
  if (typeof data.seq !== "number" || data.seq <= lastSeq) return;
  lastSeq = data.seq;
  linkOk = true;
  linkError = "";
  const byId = new Map();
  for (const item of data.people || []) byId.set(item.id, item);
  for (const person of people) {
    const fix = byId.get(person.id) || null;
    const room = fix ? fix.room : null;
    if (room !== person.shown && (room || person.shown)) {
      person.shownHistory.push({ zone: room, t: data.minute ?? t });
      if (room) {
        const anchor = anchorNorm(person.id);
        person.nx = anchor.nx;
        person.ny = anchor.ny;
        person.tnx = anchor.nx;
        person.tny = anchor.ny;
      }
    }
    person.shown = room;
    person.fix = fix;
  }
  buildDots();
  renderPanels();
  uiDirty = false;
}

function schedulePublish() {
  pendingBatch = buildBatch();
  pump();
}

function pump() {
  if (publishing || !pendingBatch || !session) return;
  const batch = pendingBatch;
  pendingBatch = null;
  const token = clientEpoch;
  publishing = true;
  fetch("/api/reports", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(batch),
  })
    .then((res) => res.json().then((data) => ({ ok: res.ok, data })))
    .then(({ ok, data }) => {
      if (!ok) throw new Error(data.error || "report");
      applyLocations(data, token);
    })
    .catch(() => {
      if (token !== clientEpoch) return;
      linkDown("Сервер отчётов не отвечает. Откройте карту через приём на порту 8765.");
    })
    .finally(() => {
      publishing = false;
      pump();
    });
}

function beginSession() {
  session = 0;
  lastSeq = 0;
  pendingBatch = null;
  const token = ++clientEpoch;
  fetch("/api/reset", { method: "POST" })
    .then((res) => res.json().then((data) => ({ ok: res.ok, data })))
    .then(({ ok, data }) => {
      if (token !== clientEpoch) return;
      if (!ok) throw new Error(data.error || "reset");
      session = data.session;
      lastSeq = 0;
      linkOk = true;
      linkError = "";
      schedulePublish();
    })
    .catch(() => {
      if (token !== clientEpoch) return;
      linkDown("Сервер отчётов не отвечает. Откройте карту через приём на порту 8765.");
    });
}

function pollLocations() {
  if (!session || publishing) return;
  const token = clientEpoch;
  fetch("/api/locations")
    .then((res) => res.json().then((data) => ({ ok: res.ok, data })))
    .then(({ ok, data }) => {
      if (!ok) throw new Error("locations");
      applyLocations(data, token);
    })
    .catch(() => {
      if (token !== clientEpoch) return;
      linkDown("Сервер отчётов не отвечает. Откройте карту через приём на порту 8765.");
    });
}

buildPlans();
wire();
resetRun(false);
renderPanels();
uiDirty = false;
setInterval(pollLocations, 1000);
requestAnimationFrame(frame);
