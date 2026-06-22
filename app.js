const PALETTE = [
  { id: "ruby", label: "赤", color: "#ef3732" },
  { id: "blue", label: "青", color: "#1f4cff" },
  { id: "green", label: "緑", color: "#52f015" },
  { id: "violet", label: "紫", color: "#a51ee6" },
  { id: "amber", label: "黄", color: "#f6a700" },
  { id: "teal", label: "青緑", color: "#009688" },
  { id: "pink", label: "桃", color: "#d81b60" },
  { id: "orange", label: "橙", color: "#fb6f23" },
  { id: "indigo", label: "藍", color: "#3949ab" },
  { id: "cyan", label: "水", color: "#00acc1" },
];

const LEVEL_CONFIGS = [
  { pairs: 3, seed: 4101, twist: 1, innerMin: 0.28, innerMax: 0.55, minDistance: 14, jitter: 0.06, dotRadius: 4.3 },
  { pairs: 3, seed: 4213, twist: 2, innerMin: 0.25, innerMax: 0.62, minDistance: 13, jitter: 0.08, dotRadius: 4.3 },
  { pairs: 4, seed: 4325, twist: 2, innerMin: 0.25, innerMax: 0.64, minDistance: 12, jitter: 0.08, dotRadius: 4.1 },
  { pairs: 4, seed: 4437, twist: 3, innerMin: 0.22, innerMax: 0.68, minDistance: 11, jitter: 0.1, dotRadius: 4.1 },
  { pairs: 5, seed: 4549, twist: 2, innerMin: 0.24, innerMax: 0.7, minDistance: 10.5, jitter: 0.11, dotRadius: 3.95 },
  { pairs: 5, seed: 4661, twist: 3, innerMin: 0.18, innerMax: 0.74, minDistance: 10, jitter: 0.12, dotRadius: 3.95 },
  { pairs: 5, seed: 4773, twist: 4, innerMin: 0.2, innerMax: 0.76, minDistance: 9.5, jitter: 0.12, dotRadius: 3.9 },
  { pairs: 6, seed: 4885, twist: 2, innerMin: 0.22, innerMax: 0.76, minDistance: 9, jitter: 0.13, dotRadius: 3.75 },
  { pairs: 6, seed: 4997, twist: 4, innerMin: 0.18, innerMax: 0.78, minDistance: 8.6, jitter: 0.14, dotRadius: 3.75 },
  { pairs: 6, seed: 5109, twist: 5, innerMin: 0.16, innerMax: 0.8, minDistance: 8.4, jitter: 0.15, dotRadius: 3.7 },
  { pairs: 7, seed: 5221, twist: 3, innerMin: 0.18, innerMax: 0.8, minDistance: 8.1, jitter: 0.15, dotRadius: 3.55 },
  { pairs: 7, seed: 5333, twist: 4, innerMin: 0.15, innerMax: 0.82, minDistance: 7.8, jitter: 0.16, dotRadius: 3.55 },
  { pairs: 7, seed: 5445, twist: 5, innerMin: 0.16, innerMax: 0.84, minDistance: 7.4, jitter: 0.17, dotRadius: 3.5 },
  { pairs: 8, seed: 5557, twist: 3, innerMin: 0.16, innerMax: 0.84, minDistance: 7.1, jitter: 0.17, dotRadius: 3.4 },
  { pairs: 8, seed: 5669, twist: 5, innerMin: 0.14, innerMax: 0.86, minDistance: 6.9, jitter: 0.18, dotRadius: 3.4 },
  { pairs: 8, seed: 5781, twist: 6, innerMin: 0.13, innerMax: 0.86, minDistance: 6.7, jitter: 0.18, dotRadius: 3.35 },
  { pairs: 9, seed: 5893, twist: 4, innerMin: 0.14, innerMax: 0.86, minDistance: 6.4, jitter: 0.19, dotRadius: 3.25 },
  { pairs: 9, seed: 6005, twist: 5, innerMin: 0.12, innerMax: 0.88, minDistance: 6.2, jitter: 0.2, dotRadius: 3.25 },
  { pairs: 9, seed: 6117, twist: 7, innerMin: 0.12, innerMax: 0.88, minDistance: 6.0, jitter: 0.2, dotRadius: 3.2 },
  { pairs: 10, seed: 6229, twist: 6, innerMin: 0.12, innerMax: 0.9, minDistance: 5.8, jitter: 0.21, dotRadius: 3.1 },
];

const SVG_NS = "http://www.w3.org/2000/svg";
const STORAGE_KEY = "color-link-circle-20-solved";
const CENTER = { x: 50, y: 50 };
const ARENA_RADIUS = 42.5;
const OUTER_DOT_RADIUS = ARENA_RADIUS * 0.96;
const TAU = Math.PI * 2;

const elements = {
  board: document.querySelector("#board"),
  levelNumber: document.querySelector("#levelNumber"),
  levelMeta: document.querySelector("#levelMeta"),
  connectedCount: document.querySelector("#connectedCount"),
  emptyCount: document.querySelector("#emptyCount"),
  moveCount: document.querySelector("#moveCount"),
  timer: document.querySelector("#timer"),
  message: document.querySelector("#message"),
  prevButton: document.querySelector("#prevButton"),
  resetButton: document.querySelector("#resetButton"),
  hintButton: document.querySelector("#hintButton"),
  nextButton: document.querySelector("#nextButton"),
  levelGrid: document.querySelector("#levelGrid"),
  solvedCount: document.querySelector("#solvedCount"),
  colorTray: document.querySelector("#colorTray"),
};

const levels = LEVEL_CONFIGS.map(buildLevel);

const state = {
  activeStroke: null,
  currentLevel: 0,
  focusColor: null,
  hintTimer: null,
  mistakes: 0,
  moves: 0,
  paths: {},
  solved: new Set(loadSolvedLevels()),
  startedAt: Date.now(),
  wasComplete: false,
};

bindEvents();
loadLevel(0);
setInterval(updateTimer, 500);

function bindEvents() {
  elements.board.addEventListener("pointerdown", handlePointerDown);
  window.addEventListener("pointermove", handlePointerMove);
  window.addEventListener("pointerup", handlePointerUp);
  window.addEventListener("pointercancel", cancelStroke);

  elements.prevButton.addEventListener("click", () => {
    if (state.currentLevel > 0) {
      loadLevel(state.currentLevel - 1);
    }
  });

  elements.nextButton.addEventListener("click", () => {
    if (state.currentLevel < levels.length - 1) {
      loadLevel(state.currentLevel + 1);
    }
  });

  elements.resetButton.addEventListener("click", resetCurrentLevel);
  elements.hintButton.addEventListener("click", showHint);
}

function buildLevel(config, index) {
  const dots = placeDots(config, index);
  const pairs = PALETTE.slice(0, config.pairs).map((color) => ({
    ...color,
    dots: dots.filter((dot) => dot.pairId === color.id),
  }));

  return {
    ...config,
    dots,
    index,
    pairs,
  };
}

function placeDots(config, index) {
  for (let attempt = 0; attempt < 500; attempt += 1) {
    const random = seededRandom(config.seed + attempt * 997);
    const boundaryOrder = shuffle([...Array(config.pairs).keys()], random);
    const innerOrder = rotateOrder(boundaryOrder, config.twist);
    const rotation = random() * TAU + (index % 4) * 0.17;
    const dots = [];

    for (let slot = 0; slot < config.pairs; slot += 1) {
      const pairIndex = boundaryOrder[slot];
      const angle = rotation + (slot / config.pairs) * TAU + signedJitter(random, config.jitter);
      const point = polarToPoint(angle, OUTER_DOT_RADIUS);
      dots.push(makeDot(pairIndex, 0, point, config));
    }

    for (let slot = 0; slot < config.pairs; slot += 1) {
      const pairIndex = innerOrder[slot];
      const angle =
        rotation +
        ((slot + 0.47) / config.pairs) * TAU +
        signedJitter(random, config.jitter * 1.5);
      const radiusRatio = config.innerMin + random() * (config.innerMax - config.innerMin);
      const point = polarToPoint(angle, ARENA_RADIUS * radiusRatio);
      dots.push(makeDot(pairIndex, 1, point, config));
    }

    if (dotsAreSeparated(dots, config.minDistance)) {
      return dots;
    }
  }

  throw new Error(`Could not place dots for level ${index + 1}`);
}

function makeDot(pairIndex, endpointIndex, point, config) {
  const color = PALETTE[pairIndex];
  return {
    ...point,
    color: color.color,
    endpointIndex,
    id: `${color.id}-${endpointIndex}`,
    label: color.label,
    pairId: color.id,
    radius: config.dotRadius,
  };
}

function loadLevel(index) {
  clearHint();
  state.activeStroke = null;
  state.currentLevel = index;
  state.mistakes = 0;
  state.moves = 0;
  state.paths = {};
  state.startedAt = Date.now();
  state.wasComplete = false;
  render();
}

function resetCurrentLevel() {
  clearHint();
  state.activeStroke = null;
  state.mistakes = 0;
  state.moves = 0;
  state.paths = {};
  state.startedAt = Date.now();
  state.wasComplete = false;
  render();
}

function currentLevel() {
  return levels[state.currentLevel];
}

function handlePointerDown(event) {
  const level = currentLevel();
  const dot = getDotFromPointer(event, level);

  if (!dot) {
    return;
  }

  event.preventDefault();
  clearHint();

  if (state.paths[dot.pairId]) {
    delete state.paths[dot.pairId];
  }

  state.activeStroke = {
    color: dot.color,
    invalid: false,
    pairId: dot.pairId,
    points: [{ x: dot.x, y: dot.y }],
    startDotId: dot.id,
  };

  if (elements.board.setPointerCapture) {
    elements.board.setPointerCapture(event.pointerId);
  }

  render();
}

function handlePointerMove(event) {
  const stroke = state.activeStroke;
  if (!stroke) {
    return;
  }

  event.preventDefault();
  const point = getPointFromPointer(event);
  const last = stroke.points[stroke.points.length - 1];

  if (distance(last, point) < 0.65) {
    return;
  }

  if (!isInsideArena(point)) {
    stroke.invalid = true;
  } else if (segmentViolatesRules(last, point, stroke)) {
    stroke.invalid = true;
  }

  stroke.points.push(point);
  render();
}

function handlePointerUp(event) {
  const stroke = state.activeStroke;
  if (!stroke) {
    return;
  }

  event.preventDefault();
  const level = currentLevel();
  const target = getDotFromPointer(event, level);
  let accepted = false;

  if (target && target.pairId === stroke.pairId && target.id !== stroke.startDotId) {
    const last = stroke.points[stroke.points.length - 1];
    const targetPoint = { x: target.x, y: target.y };
    const closingInvalid = segmentViolatesRules(last, targetPoint, stroke, target.id);
    const points = simplifyPoints([...stroke.points, targetPoint]);

    if (!stroke.invalid && !closingInvalid) {
      state.paths[stroke.pairId] = {
        color: stroke.color,
        points,
      };
      accepted = true;
    }
  }

  if (!accepted) {
    state.mistakes += 1;
    flashMessage(
      "warn",
      stroke.invalid ? "線が交差・はみ出し・点に接触しました。" : "同じ色の点まで線を引いてください。",
    );
  } else {
    state.moves += 1;
  }

  state.activeStroke = null;
  render();
}

function cancelStroke() {
  if (!state.activeStroke) {
    return;
  }
  state.activeStroke = null;
  render();
}

function segmentViolatesRules(first, second, stroke, targetDotId) {
  if (!isInsideArena(first) || !isInsideArena(second)) {
    return true;
  }

  if (segmentHitsBlockedDot(first, second, stroke, targetDotId)) {
    return true;
  }

  if (segmentCrossesExistingPath(first, second)) {
    return true;
  }

  return segmentCrossesActivePath(first, second, stroke);
}

function segmentHitsBlockedDot(first, second, stroke, targetDotId) {
  for (const dot of currentLevel().dots) {
    if (dot.pairId === stroke.pairId || dot.id === targetDotId) {
      continue;
    }
    if (distancePointToSegment(dot, first, second) < dot.radius * 1.16) {
      return true;
    }
  }
  return false;
}

function segmentCrossesExistingPath(first, second) {
  for (const path of Object.values(state.paths)) {
    const segments = pathSegments(path.points);
    for (const segment of segments) {
      if (segmentsIntersect(first, second, segment[0], segment[1])) {
        return true;
      }
    }
  }
  return false;
}

function segmentCrossesActivePath(first, second, stroke) {
  const points = stroke.points;
  if (points.length < 4) {
    return false;
  }

  for (let index = 0; index < points.length - 3; index += 1) {
    if (segmentsIntersect(first, second, points[index], points[index + 1])) {
      return true;
    }
  }
  return false;
}

function render() {
  const level = currentLevel();
  const connected = getConnectedCount(level);

  elements.levelNumber.textContent = String(state.currentLevel + 1).padStart(2, "0");
  elements.levelMeta.textContent = `${level.pairs.length}色 / 交差禁止`;
  elements.connectedCount.textContent = `${connected} / ${level.pairs.length}`;
  elements.emptyCount.textContent = String(state.mistakes);
  elements.moveCount.textContent = String(state.moves);
  elements.prevButton.disabled = state.currentLevel === 0;
  elements.nextButton.disabled = state.currentLevel === levels.length - 1;

  renderBoard(level);
  renderLevelButtons();
  renderColorTray(level);
  updateTimer();
  updateMessage(level, connected);
}

function renderBoard(level) {
  elements.board.innerHTML = "";

  const svg = createSvg("svg", {
    "aria-label": `問題 ${level.index + 1}`,
    class: "circle-board",
    viewBox: "0 0 100 100",
  });

  svg.appendChild(createSvg("circle", {
    class: "arena-ring",
    cx: CENTER.x,
    cy: CENTER.y,
    r: ARENA_RADIUS,
  }));

  const completedLayer = createSvg("g", { class: "completed-layer" });
  for (const path of Object.values(state.paths)) {
    completedLayer.appendChild(createSvg("polyline", {
      class: "drawn-line",
      points: pointsFor(path.points),
      stroke: path.color,
    }));
  }

  const activeLayer = createSvg("g", { class: "active-layer" });
  if (state.activeStroke && state.activeStroke.points.length > 1) {
    activeLayer.appendChild(createSvg("polyline", {
      class: state.activeStroke.invalid ? "drawn-line active invalid" : "drawn-line active",
      points: pointsFor(state.activeStroke.points),
      stroke: state.activeStroke.invalid ? "#111827" : state.activeStroke.color,
    }));
  }

  const dotLayer = createSvg("g", { class: "dot-layer" });
  for (const dot of level.dots) {
    const classes = ["color-dot"];
    if (state.paths[dot.pairId]) {
      classes.push("connected");
    }
    if (state.focusColor === dot.pairId) {
      classes.push("focus");
    }

    dotLayer.appendChild(createSvg("circle", {
      class: classes.join(" "),
      cx: dot.x,
      cy: dot.y,
      fill: dot.color,
      r: dot.radius,
    }));
    dotLayer.appendChild(createSvg("circle", {
      class: "dot-shine",
      cx: dot.x - dot.radius * 0.36,
      cy: dot.y - dot.radius * 0.36,
      r: dot.radius * 0.2,
    }));
  }

  svg.appendChild(completedLayer);
  svg.appendChild(activeLayer);
  svg.appendChild(dotLayer);
  elements.board.appendChild(svg);
}

function renderLevelButtons() {
  elements.levelGrid.innerHTML = "";
  for (const level of levels) {
    const button = document.createElement("button");
    button.className = "level-button";
    button.textContent = String(level.index + 1);
    button.type = "button";
    if (level.index === state.currentLevel) {
      button.classList.add("current");
    }
    if (state.solved.has(level.index)) {
      button.classList.add("solved");
    }
    button.addEventListener("click", () => loadLevel(level.index));
    elements.levelGrid.appendChild(button);
  }

  elements.solvedCount.textContent = `${state.solved.size} / ${levels.length}`;
}

function renderColorTray(level) {
  elements.colorTray.innerHTML = "";
  for (const pair of level.pairs) {
    const chip = document.createElement("div");
    chip.className = "color-chip";
    chip.style.background = pair.color;
    chip.title = pair.label;
    if (state.paths[pair.id]) {
      chip.classList.add("connected");
    }
    elements.colorTray.appendChild(chip);
  }
}

function updateMessage(level, connected) {
  elements.message.className = "message";

  if (connected === level.pairs.length) {
    elements.message.classList.add("success");
    elements.message.textContent = state.currentLevel === levels.length - 1
      ? "20問クリア。全ステージ完了です。"
      : "クリア。次の問題へ進めます。";

    if (!state.wasComplete) {
      state.solved.add(state.currentLevel);
      saveSolvedLevels();
      state.wasComplete = true;
      renderLevelButtons();
    }
    return;
  }

  state.wasComplete = false;
  elements.message.textContent = `あと ${level.pairs.length - connected} 色。線は円の内側で、交差しないようにつなぎます。`;
}

function flashMessage(type, text) {
  elements.message.className = `message ${type}`;
  elements.message.textContent = text;
}

function showHint() {
  const level = currentLevel();
  const pair = level.pairs.find((item) => !state.paths[item.id]) || level.pairs[0];
  state.focusColor = pair.id;
  render();

  window.clearTimeout(state.hintTimer);
  state.hintTimer = window.setTimeout(() => {
    clearHint();
    render();
  }, 1300);
}

function clearHint() {
  window.clearTimeout(state.hintTimer);
  state.focusColor = null;
}

function updateTimer() {
  const elapsed = Math.max(0, Math.floor((Date.now() - state.startedAt) / 1000));
  const minutes = Math.floor(elapsed / 60);
  const seconds = elapsed % 60;
  elements.timer.textContent = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function getConnectedCount(level) {
  return level.pairs.filter((pair) => Boolean(state.paths[pair.id])).length;
}

function getDotFromPointer(event, level) {
  const point = getPointFromPointer(event);
  let nearest = null;
  let nearestDistance = Number.POSITIVE_INFINITY;

  for (const dot of level.dots) {
    const dotDistance = distance(point, dot);
    if (dotDistance < nearestDistance) {
      nearest = dot;
      nearestDistance = dotDistance;
    }
  }

  return nearestDistance <= nearest.radius * 1.85 ? nearest : null;
}

function getPointFromPointer(event) {
  const rect = elements.board.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * 100,
    y: ((event.clientY - rect.top) / rect.height) * 100,
  };
}

function isInsideArena(point) {
  return distance(point, CENTER) <= ARENA_RADIUS - 0.45;
}

function simplifyPoints(points) {
  const simplified = [];
  for (const point of points) {
    const previous = simplified[simplified.length - 1];
    if (!previous || distance(previous, point) >= 0.42) {
      simplified.push(point);
    }
  }
  return simplified;
}

function pathSegments(points) {
  const segments = [];
  for (let index = 1; index < points.length; index += 1) {
    segments.push([points[index - 1], points[index]]);
  }
  return segments;
}

function pointsFor(points) {
  return points.map((point) => `${point.x},${point.y}`).join(" ");
}

function dotsAreSeparated(dots, minDistance) {
  for (let first = 0; first < dots.length; first += 1) {
    if (!isInsideArena(dots[first])) {
      return false;
    }
    for (let second = first + 1; second < dots.length; second += 1) {
      if (distance(dots[first], dots[second]) < minDistance) {
        return false;
      }
    }
  }
  return true;
}

function rotateOrder(items, amount) {
  const rotated = [];
  for (let index = 0; index < items.length; index += 1) {
    rotated.push(items[(index + amount) % items.length]);
  }
  return rotated;
}

function polarToPoint(angle, radius) {
  return {
    x: CENTER.x + Math.cos(angle) * radius,
    y: CENTER.y + Math.sin(angle) * radius,
  };
}

function signedJitter(random, amount) {
  return (random() - 0.5) * amount * TAU;
}

function segmentsIntersect(a, b, c, d) {
  const denominator =
    (b.x - a.x) * (d.y - c.y) -
    (b.y - a.y) * (d.x - c.x);

  if (Math.abs(denominator) < 0.00001) {
    return false;
  }

  const ua =
    ((d.x - c.x) * (a.y - c.y) -
      (d.y - c.y) * (a.x - c.x)) /
    denominator;
  const ub =
    ((b.x - a.x) * (a.y - c.y) -
      (b.y - a.y) * (a.x - c.x)) /
    denominator;

  return ua > 0.035 && ua < 0.965 && ub > 0.035 && ub < 0.965;
}

function distancePointToSegment(point, first, second) {
  const lengthSquared =
    (second.x - first.x) ** 2 +
    (second.y - first.y) ** 2;

  if (lengthSquared === 0) {
    return distance(point, first);
  }

  const t = clamp(
    ((point.x - first.x) * (second.x - first.x) +
      (point.y - first.y) * (second.y - first.y)) /
      lengthSquared,
    0,
    1,
  );

  return distance(point, {
    x: first.x + (second.x - first.x) * t,
    y: first.y + (second.y - first.y) * t,
  });
}

function distance(first, second) {
  return Math.hypot(first.x - second.x, first.y - second.y);
}

function seededRandom(seed) {
  let value = seed >>> 0;
  return () => {
    value += 0x6d2b79f5;
    let next = Math.imul(value ^ (value >>> 15), 1 | value);
    next ^= next + Math.imul(next ^ (next >>> 7), 61 | next);
    return ((next ^ (next >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle(items, random) {
  for (let index = items.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [items[index], items[swapIndex]] = [items[swapIndex], items[index]];
  }
  return items;
}

function createSvg(tagName, attributes) {
  const element = document.createElementNS(SVG_NS, tagName);
  for (const [name, value] of Object.entries(attributes)) {
    element.setAttribute(name, value);
  }
  return element;
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function loadSolvedLevels() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return [];
    }
    const values = JSON.parse(raw);
    return Array.isArray(values) ? values : [];
  } catch {
    return [];
  }
}

function saveSolvedLevels() {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify([...state.solved]));
  } catch {
    // Progress persistence is optional when the file is opened locally.
  }
}

window.colorLinkDebug = {
  ARENA_RADIUS,
  CENTER,
  levels,
  state,
};
