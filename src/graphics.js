import font from "./font.json";
export const range = (n) => Array.from({ length: n }, (_, i) => i);
export function object(name, paths, w = 16, h = 16) {
  return {
    name,
    paths,
    w,
    h,
    x: 0,
    y: 0,
    line: 1,
    z: 0.8,
    angle: 0,
    pattern: "Smooth",
    blend: "None",
    blendTurn: 45,
    mix: "Union",
    exclude: true,
    pitch: 3,
    width: 0.9,
    density: 1,
    clear: 0.5,
    turn: 0,
    flip: false,
    cut: false,
    stroke: false,
    hide: false,
    lock: false,
    group: "",
  };
}
export function normalize(paths) {
  let x = Infinity,
    y = x,
    a = -x,
    b = -x;
  for (let pts of paths)
    for (let [u, v] of pts) {
      x = Math.min(x, u);
      y = Math.min(y, v);
      a = Math.max(a, u);
      b = Math.max(b, v);
    }
  if (!(a > x && b > y)) throw Error("No traceable shapes.");
  return {
    paths: paths.map((pts) =>
      pts.map(([u, v]) => [(u - x) / (a - x) - 0.5, (v - y) / (b - y) - 0.5]),
    ),
    ratio: (a - x) / (b - y),
  };
}
export function letter(s, h = 8, space = 1.5) {
  let pts = [],
    x = 0;
  for (let ch of s.normalize("NFC")) {
    if (!font[ch])
      throw Error(
        "Raised print supports Latin characters in the bundled font. Turn off raised print for manual Braille.",
      );
    let [advance, paths] = font[ch];
    pts.push(...paths.map((path) => path.map(([u, v]) => [u + x, v])));
    x += advance + (space - 1) * 160;
  }
  let n = normalize(pts);
  return object(s, n.paths, h * n.ratio, h);
}
export function figure(name) {
  let count =
    { Star: 10, Triangle: 3, Hexagon: 6, Rectangle: 4, Line: 4, Diamond: 4 }[
      name
    ] || 64;
  let pts = range(count).map((i) => {
    let a = (2 * Math.PI * i) / count + Math.PI / 2,
      r = name == "Star" && i % 2 ? 0.44 : 1;
    return [Math.cos(a) * r, Math.sin(a) * r];
  });
  if (["Rectangle", "Line"].includes(name))
    pts = [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 1],
    ];
  if (name == "Arrow")
    pts = [
      [0, 1],
      [2, 1],
      [2, 0],
      [4, 2],
      [2, 4],
      [2, 3],
      [0, 3],
    ];
  if (name == "Rounded")
    pts = range(48).map((i) => {
      let a = (i * Math.PI) / 24;
      return [
        Math.cos(a) + 3 * (Math.floor(i / 12) % 3 ? -1 : 1),
        Math.sin(a) + 3 * (i < 24 ? 1 : -1),
      ];
    });
  return object(
    name,
    normalize([pts]).paths,
    16,
    name == "Line" ? 1 : name == "Ellipse" ? 9 : 16,
  );
}
export async function trace(blob, opt = {}) {
  let im = new Image(),
    url = URL.createObjectURL(blob);
  im.src = url;
  try {
    await im.decode();
  } finally {
    URL.revokeObjectURL(url);
  }
  let c = document.createElement("canvas"),
    s = (opt.res || 120) / Math.max(im.width, im.height),
    w = (c.width = 4 + Math.round(im.width * s)),
    h = (c.height = 4 + Math.round(im.height * s)),
    ctx = c.getContext("2d");
  ctx.filter = "blur(" + (opt.blur || 0) + "px)";
  ctx.drawImage(im, 2, 2, w - 4, h - 4);
  let data = ctx.getImageData(0, 0, w, h).data,
    mask = range(w * h).map(
      (i) =>
        data[i * 4 + 3] > 90 &&
        (data[i * 4] + data[i * 4 + 1] + data[i * 4 + 2]) / 3 <
          (opt.threshold || 160) !=
          !!opt.invert,
    );
  if (opt.edges)
    mask = mask.map(
      (a, i) =>
        a && (!mask[i - 1] || !mask[i + 1] || !mask[i - w] || !mask[i + w]),
    );
  let n = normalize(maskPaths(mask, w, h, opt.min || 6));
  return object("Trace", n.paths, 18, 18 / n.ratio);
}
export function maskPaths(mask, w, h, min) {
  let map = new Map(),
    paths = [];
  for (let i = 0; i < w * h; i++)
    if (mask[i]) {
      let u = i % w,
        v = Math.floor(i / w),
        a = v * (w + 1) + u,
        b = a + 1,
        d = a + w + 1,
        e = d + 1;
      for (let [cond, x, y] of [
        [v && mask[i - w], b, a],
        [u && mask[i - 1], a, d],
        [mask[i + w], d, e],
        [u < w - 1 && mask[i + 1], e, b],
      ])
        if (!cond) {
          if (!map.has(x)) map.set(x, []);
          map.get(x).push(y);
        }
    }
  while (map.size) {
    let a = map.keys().next().value,
      x = a,
      pts = [];
    do {
      let q = map.get(x),
        y = q.pop();
      if (!q.length) map.delete(x);
      pts.push([
        ((x % (w + 1)) + (y % (w + 1))) / 2,
        -(Math.floor(x / (w + 1)) + Math.floor(y / (w + 1))) / 2,
      ]);
      x = y;
    } while (x != a);
    if (pts.length >= min)
      paths.push(
        pts.filter(([x, y], i) => {
          let [a, b] = pts.at(i - 1),
            [u, v] = pts[(i + 1) % pts.length];
          return (x - a) * (v - y) != (y - b) * (u - x);
        }),
      );
  }
  if (paths.length > 160) throw Error("Too much detail. Reduce resolution.");
  return paths.filter((pts) => pts.length >= 3);
}
