import { fresh } from "./model";
import { block } from "./blocks";
import { figure, normalize, object, range } from "./graphics";

function part(name, w, h, x, y, z = 0.8, shape = "Rectangle") {
  return { ...figure(shape), name, w, h, x, y, z };
}
function line(a, b, w) {
  return {
    ...part(
      "segment",
      Math.hypot(b[0] - a[0], b[1] - a[1]) + 0.4,
      w,
      (a[0] + b[0]) / 2,
      (a[1] + b[1]) / 2,
    ),
    angle: (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI,
  };
}
async function merge(name, items, compute, z = 0.7) {
  const { paths } = await compute({ op: "Union", items });
  const xs = paths.flat().map((a) => a[0]),
    ys = paths.flat().map((a) => a[1]);
  const w = Math.max(...xs) - Math.min(...xs),
    h = Math.max(...ys) - Math.min(...ys);
  return {
    ...object(name, normalize(paths).paths, w, h),
    x: Math.min(...xs) + w / 2,
    y: -Math.min(...ys) - h / 2,
    z,
  };
}
function base(title, w, h) {
  return {
    ...fresh(),
    name: title,
    text: title,
    print: false,
    W: w,
    H: h,
    by: -h / 2 + 10,
    wrap: 30,
  };
}
function marker(ch, x, y) {
  const [name, shape, size] = {
    S: ["Start", "Circle", 8],
    E: ["End", "Rectangle", 8],
    L: ["Landmark", "Triangle", 9],
  }[ch];
  return part(name, size, size, x, y, 1.5, shape);
}
function number(s, min, max) {
  if (!/^-?\d+$/.test(s) || +s < min || +s > max)
    throw Error("Enter whole numbers from " + min + " to " + max + ".");
  return +s;
}
export async function lesson(s, compute) {
  const { mode, input } = s;
  if (mode === "Cards") {
    const words = input
      .split(/\n/)
      .map((v) => v.trim())
      .filter(Boolean);
    if (!words.length || words.length > 36 || words.some((w) => w.length > 18))
      throw Error("Use 1–36 cards with up to 18 characters each.");
    return words.map((word, i) => ({
      ...fresh(),
      text: word,
      name: "Card " + (i + 1),
      W: 52,
      H: 46,
      print: s.print,
      grade: 1,
      wrap: 30,
      objects: [part("Upper left orientation bar", 6, 1.6, -18, -17, 0.65)],
    }));
  }
  if (mode === "Map") return map(s, compute);
  if (mode === "Fractions") {
    const a = input
      .trim()
      .split("/")
      .map((v) => v.trim());
    if (a.length !== 2) throw Error("Use a fraction such as 3/5.");
    const d = number(a[1], 2, 12),
      n = number(a[0], 0, d),
      p = base(n + " of " + d, 156, 72);
    p.objects = range(d).map((i) => ({
      ...part(
        "Part " + (i + 1),
        138 / d - 2,
        32,
        ((i - (d - 1) / 2) * 138) / d,
        10,
        i < n ? 1.3 : 0.7,
      ),
      stroke: i >= n,
      line: 1.35,
    }));
    p.notes =
      "Count the solid panels from the left. Outlined panels are unfilled. All panels have equal width.";
    return [p];
  }
  const values = input
    .trim()
    .split(/[\s,]+/)
    .map((v) => number(v, -100, 100));
  if (values.length < 2 || values.length > 10)
    throw Error("Enter 2–10 values.");
  const labels = values.map((v) => block(fresh(), String(v), 1, 8));
  const n = values.length,
    step = Math.max(16, ...labels.map((b) => Math.ceil(b.w + 5))),
    max = Math.max(...values.map(Math.abs), 1),
    x = (i) => (i - (n - 1) / 2) * step,
    pts = values.map((v, i) => [x(i), 5 - (43 * v) / max]);
  if (n * step + 24 > 220)
    throw Error(
      "Use fewer values to fit the aligned Braille row on a 220 mm bed.",
    );
  const p = base(
    mode === "Bars" ? "bar chart" : "line graph",
    n * step + 24,
    148,
  );
  const baseline = part("Zero reference", n * step, 1.3, 0, 5, 0.5);
  const ticks = range(n).map((i) => part("Tick " + (i + 1), 1.4, 5, x(i), 5));
  p.objects.push(
    await merge("Zero axis and ticks", [baseline, ...ticks], compute, 0.5),
  );
  if (mode === "Lines") {
    p.objects.push(
      await merge(
        "Connecting line",
        pts.slice(1).map((b, i) => line(pts[i], b, 2)),
        compute,
        0.95,
      ),
    );
    pts.forEach(([u, v], i) =>
      p.objects.push(part("Point " + (i + 1), 5, 5, u, v, 1.5, "Circle")),
    );
  } else
    pts.forEach(([u, v], i) => {
      const h = Math.abs(v - 5);
      if (h > 0 && h < 2)
        throw Error("Bar is below 2 mm. Reduce the range between values.");
      p.objects.push(
        h
          ? part("Bar " + (i + 1), 9, h, u, (v + 5) / 2, 1.2)
          : part("Zero " + (i + 1), 7, 7, u, 5, 1.3, "Diamond"),
      );
    });
  labels.forEach((b, i) => p.objects.push({ ...b, x: x(i), y: 63 }));
  p.notes =
    "Read left to right. Each value is below its sample. The low horizontal line marks zero. " +
    (mode === "Bars"
      ? "A diamond means zero."
      : "Raised circles mark the samples. ") +
    " Values " +
    values.join(", ") +
    ". Scale " +
    max +
    " units per 43 mm.";
  return [p];
}
async function map(s, compute) {
  const grid = s.input
    .trim()
    .toUpperCase()
    .split(/\n/)
    .map((r) => r.trim());
  const w = grid[0].length,
    h = grid.length;
  if (
    w < 2 ||
    w > 11 ||
    h < 2 ||
    h > 10 ||
    grid.some((r) => r.length !== w || /[^.SLE#]/.test(r))
  )
    throw Error(
      "Use 2–10 equal rows, each 2–11 characters wide. Use only . # S L E.",
    );
  const cells = grid.join("");
  if (cells.split("S").length !== 2 || cells.split("E").length !== 2)
    throw Error("Place one S and one E.");
  const pos = (i) => [
    ((i % w) - (w - 1) / 2) * 16,
    (Math.floor(i / w) - (h - 1) / 2) * 16 + 10,
  ];
  const adjacent = (i) =>
    [
      i - w,
      i + w,
      ...(i % w ? [i - 1] : []),
      ...(i % w < w - 1 ? [i + 1] : []),
    ].filter((j) => cells[j] && cells[j] !== ".");
  const start = cells.indexOf("S"),
    end = cells.indexOf("E"),
    queue = [start],
    prev = new Map([[start, -1]]);
  for (const i of queue)
    for (const j of adjacent(i))
      if (!prev.has(j)) {
        prev.set(j, i);
        queue.push(j);
      }
  if (!prev.has(end))
    throw Error("End is disconnected. Join paths horizontally or vertically.");
  if (queue.length !== cells.replaceAll(".", "").length)
    throw Error("An isolated path or landmark needs a connection.");
  const directions = [];
  for (let i = end; i !== start; i = prev.get(i))
    directions.unshift(
      { [w]: "south", [-w]: "north", 1: "east", "-1": "west" }[i - prev.get(i)],
    );
  const p = base("map", Math.max(96, 16 * w + 10), 16 * h + 28);
  let edges = [];
  for (const i of queue) {
    for (const j of adjacent(i))
      if (j > i) edges.push(line(pos(i), pos(j), 2.5));
    if (cells[i] !== "#") p.objects.push(marker(cells[i], ...pos(i)));
  }
  p.objects.unshift(await merge("Connected paths", edges, compute, 0.72));
  p.objects.push({
    ...part("North", 12, 8, -p.W / 2 + 13, p.by, 1, "Arrow"),
    angle: -90,
  });
  p.notes =
    "Practice map. Top is north. One shortest grid path from the circle to the square is " +
    directions.join(", ") +
    ". No site verification. Do not use for live navigation.";
  const key = base("map key", 124, 108);
  ["S", "E", "L"].forEach((c, i) => {
    const y = -21 + 20 * i;
    key.objects.push(marker(c, -46, y), {
      ...block(key, ["start", "end", "landmark"][i], 1, 14),
      x: 9,
      y,
    });
  });
  key.objects.push(part("Route", 15, 2.5, -46, 39, 0.72), {
    ...block(key, "path", 1, 10),
    x: 9,
    y: 39,
  });
  key.notes =
    "Circle marks the start, square marks the end, triangle marks a landmark. The arrow points north.";
  return [p, key];
}
