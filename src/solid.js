import {fabricate} from "./fitSolid";
import { verify } from "./verify";
import init from "manifold-3d";
import binary from "manifold-3d/manifold.wasm";
const ready = init({ wasmBinary: binary }).then((m) => {
  m.setup();
  return m;
});
onmessage = async ({ data: p }) => {
  try {
    const { Manifold: M, CrossSection: C } = await ready;
    if (p.op) {
      const regions = p.items.map((o) => {
        let r = new C(o.paths).scale([o.w, o.h]);
        if (o.stroke) r = r.subtract(r.offset(-o.line));
        return r
          .scale([o.flip ? -1 : 1, 1])
          .rotate(-o.angle)
          .translate(o.x, -o.y);
      });
      const q = regions.reduce((a, b) =>
        p.op === "Union"
          ? a.add(b)
          : p.op === "Subtract"
            ? a.subtract(b)
            : a.intersect(b),
      );
      if (q.isEmpty())
        throw Error("Empty result. Adjust the shapes and try again.");
      return postMessage({ paths: q.toPolygons(), area: q.area() });
    }
    const {
      W,
      H,
      t,
      r,
      shape,
      mount,
      hole,
      inset,
      dy,
      border,
      bh,
      d,
      h,
      curve,
      layout: l,
    } = p;
    const rect = (x, y) => C.square([x, y], true),
      circle = (r, n = 48) => C.circle(r, n),
      round = (x, y, a) => {
        a = Math.min(a, x / 2 - 0.001, y / 2 - 0.001);
        return a > 0
          ? rect(x - a * 2, y - a * 2).offset(a, "Round", 2, 48)
          : rect(x, y);
      },
      poly = (pts) => new C([pts]),
      oval = (w, h, n = 80) => circle(1, n).scale([w / 2, h / 2]),
      ring = (q, s) => q.subtract(q.offset(-s)),
      lift = (q, z, height) => q.extrude(height).translate(0, 0, z),
      outlines = {
        Oval: () => oval(W, H),
        Circle: () => oval(W, H),
        "Key tag": () => round(W, H, H / 3),
        Capsule: () => round(W, H, H / 2),
        Hexagon: () => oval(W, H / Math.sin(Math.PI / 3), 6),
        Shield: () =>
          poly([
            [-W / 2, H / 2],
            [-W / 2, -H / 5],
            [0, -H / 2],
            [W / 2, -H / 5],
            [W / 2, H / 2],
          ]),
        Rectangle: () => rect(W, H),
        Custom: () => new C(p.outline).scale([W, H]),
      };
    let base = (outlines[shape] || (() => round(W, H, r)))(),
      cuts = [],
      extras = [],
      alerts = [],
      layers = [],
      safe = base.offset(-border - p.bevel),
      rear = null,
      keep = null;
    function layer(q, name) {
      layers.push({ name, paths: q.toPolygons() });
    }
    if (p.zones.length)
      keep = C.union(p.zones.map((b) => rect(b.w, b.h).translate(b.x, -b.y)));
    const check = (cond, msg) => {
      if (cond) alerts.push(msg);
    };
    if (keep)
      check(
        keep.subtract(safe.offset(-p.edge + 0.001)).area() > 0.001,
        "Error • Reading area exceeds safe margins. Enlarge the base or center Braille.",
      );
    let holes = [];
    if (
      ["Pair", "Ring", "Countersunk", "Tie slots", "Registration"].includes(
        mount,
      )
    ) {
      for (let x of mount == "Ring" ? [-1] : [-1, 1]) {
        let q = (
          mount == "Tie slots"
            ? round(hole, 3 * hole, hole / 3)
            : circle(hole / 2)
        ).translate(x * (W / 2 - inset), -dy);
        let outer = mount == "Countersunk" ? q.offset(t * 0.7) : q;
        check(
          outer.subtract(base.offset(-1)).area() > 0.001,
          "Error • Hole too near edge. Increase inset or reduce offset.",
        );
        check(
          keep && outer.intersect(keep.offset(p.edge)).area() > 0.001,
          "Error • Mount intrudes on reading zone. Increase width.",
        );
        holes.push(outer);
        base = base.subtract(q);
        safe = safe.subtract(outer);
        if (mount == "Countersunk")
          cuts.push(
            M.cylinder(
              t * 0.7 + 0.02,
              hole / 2,
              hole / 2 + t * 0.7 + 0.02,
              48,
            ).translate(x * (W / 2 - inset), -dy, t * 0.3),
          );
      }
    }
    if (mount == "Magnet" || mount == "Adhesive recess") {
      if (p.depth > t - 0.7)
        throw Error("Increase base thickness for pocket floor.");
      let q =
        mount == "Magnet"
          ? circle(hole / 2).translate(-W / 2 + inset, -dy)
          : base.offset(-3);
      if (q.isEmpty() || q.subtract(base.offset(-1)).area() > 0.001)
        throw Error("Pocket does not fit. Increase inset or base.");
      cuts.push(lift(q, -0.1, p.depth + 0.1));
      rear = q;
      layer(q, "BACK");
      alerts.push("Warning • Back pocket may need bridging or support.");
    }
    layer(base, "CUT");
    let body = base.extrude(t);
    if (p.bevel > 0) {
      let v = p.bevel;
      if (v >= t) throw Error("Bevel must be smaller than thickness.");
      body = base.extrude(t - v);
      for (let i = 1; i <= 6; i++)
        extras.push(
          lift(
            base.offset((-i * v) / 6),
            t - v + ((i - 1) * v) / 6 - 0.02,
            v / 6 + 0.02,
          ),
        );
    }
    if (border) {
      let band = ring(base.offset(-p.bevel), border);
      extras.push(lift(band, t - 0.03, bh + 0.03));
      layer(band, "BORDER");
    }
    let relief = [],
      dotShapes = [];
    if (p.zones.length) {
      let profile = [
        [0, -0.04],
        [d / 2, -0.04],
      ];
      for (let i = 0; i <= 10; i++) {
        let a = (i * Math.PI) / 20;
        profile.push([
          i == 10 ? 0 : (d / 2) * Math.cos(a),
          h * Math.pow(Math.sin(a), curve),
        ]);
      }
      let dot = poly(profile).revolve(32);
      for (let b of p.zones)
        for (let [x, y] of b.dots) {
          relief.push(dot.translate(x + b.x, -y - b.y, t));
          dotShapes.push(circle(d / 2, 32).translate(x + b.x, -y - b.y));
        }
      layer(C.union(dotShapes), "DOTS");
    }
    let used = [];
    for (let o of p.objects.filter((o) => !o.hide && o.kind !== "braille")) {
      let {
        w,
        h,
        line,
        z,
        x,
        y,
        angle,
        pattern,
        pitch,
        width,
        density,
        clear,
        turn,
      } = o;
      let q = new C(o.paths).scale([w, h]);
      if (o.stroke) q = ring(q, line);
      function patterned(pattern, turn) {
        if (pattern === "Smooth") return q;
        let step = pitch / density,
          n = Math.ceil(Math.hypot(w, h) / step) + 1,
          parts = [],
          len = n * step;
        if (n > 90 || width >= step)
          throw Error("Increase texture pitch or decrease density / width.");
        check(
          width < p.nozzle || step - width < p.nozzle,
          "Warning • Texture spacing is fine for this nozzle.",
        );
        for (let j = -n / 2; j <= n / 2; j++) {
          let a = j * step;
          if (["Dots", "Stipple", "Checker", "Honeycomb"].includes(pattern)) {
            if (n > 42) throw Error("Reduce texture density.");
            for (let i = 0; i < n; i++)
              parts.push(
                (pattern == "Checker"
                  ? rect(step / 2, step / 2)
                  : pattern == "Honeycomb"
                    ? ring(circle(step * 0.52, 6), width)
                    : circle(width / 2, 12)
                ).translate(
                  (i - n / 2 + (pattern != "Dots" && j % 2 ? 0.5 : 0)) * step,
                  a,
                ),
              );
          } else if (pattern == "Rings") {
            if (j > 0) parts.push(ring(circle(a), width));
          } else if (["Waves", "Zigzag"].includes(pattern)) {
            let pts = Array.from({ length: n * 6 + 1 }, (_, i) => [
              (i / 6 - n / 2) * step,
              a +
                step *
                  0.23 *
                  (pattern == "Waves"
                    ? Math.sin((i * Math.PI) / 6)
                    : Math.abs((i % 12) - 6) / 3 - 1),
            ]);
            parts.push(
              poly([...pts, ...pts.reverse().map(([x, y]) => [x, y + width])]),
            );
          } else {
            parts.push(rect(len, width).translate(0, a));
            if (["Crosshatch", "Diamond"].includes(pattern))
              parts.push(rect(width, len).translate(a, 0));
          }
        }
        return q
          .offset(-clear)
          .intersect(
            C.union(parts).rotate(
              turn +
                (["Diagonal", "Diamond"].includes(pattern)
                  ? 45
                  : pattern == "Vertical"
                    ? 90
                    : 0),
            ),
          );
      }
      let first = patterned(pattern, turn);
      if (pattern !== "Smooth" && o.blend && o.blend !== "None") {
        let second = patterned(o.blend, turn + o.blendTurn);
        first =
          o.mix === "Intersect"
            ? first.intersect(second)
            : o.mix === "Subtract"
              ? first.subtract(second)
              : first.add(second);
      }
      q = first
        .scale([o.flip ? -1 : 1, 1])
        .rotate(-angle)
        .translate(x, -y);
      if (keep && pattern !== "Smooth" && o.exclude !== false) {
        let trimmed = q.subtract(keep.offset(p.gap + 0.01));
        if (trimmed.area() < q.area() - 0.001)
          alerts.push("Advisory • Removed texture around Braille in " + o.name);
        q = trimmed;
      }
      if (q.isEmpty())
        throw Error(o.name + " is empty. Reduce clearance or increase size.");
      check(
        q.subtract(safe).area() > 0.001,
        "Error • " + o.name + " crosses an edge or mount. Move inward.",
      );
      check(
        keep && q.intersect(keep.offset(p.gap - 0.001)).area() > 0.0001,
        "Error • " + o.name + " crowds Braille. Move it away.",
      );
      check(
        used.some((u) => u.intersect(q).area() > 0.001),
        "Warning • Overlapping graphics. Verify the union or cut.",
      );
      if (q.offset(-p.nozzle * 0.49).isEmpty())
        alerts.push(
          "Warning • " +
            o.name +
            " is too fine for a single extrusion. Enlarge it or use a smaller nozzle.",
        );
      if (z < p.layer * 2)
        alerts.push(
          "Warning • " + o.name + " spans fewer than two nominal layers.",
        );
      if (
        rear &&
        (o.cut || pattern == "Grooves") &&
        t - z - p.depth < 0.6 &&
        q.intersect(rear).area() > 0.0001
      )
        throw Error(
          "Engraving above back pocket leaves too little material. Reduce cut depth.",
        );
      used.push(q);
      if (o.levels) {
        if (
          !Number.isInteger(o.levels) ||
          o.levels < 2 ||
          o.levels > 6 ||
          o.bands.length > 5
        )
          throw Error("Invalid height bands.");
        if (z / o.levels < p.layer)
          alerts.push(
            "Warning • Relief step below layer height. Increase rise or use fewer levels.",
          );
        let lower = q;
        for (let band of [{ level: 1 }, ...o.bands]) {
          if (
            !Number.isInteger(band.level) ||
            band.level > o.levels ||
            band.level < 1
          )
            throw Error("Invalid relief level.");
          if (band.paths)
            lower = lower.intersect(
              new C(band.paths)
                .scale([o.flip ? -w : w, h])
                .rotate(-angle)
                .translate(x, -y),
            );
          if (!lower.isEmpty()) {
            relief.push(
              lift(lower, t - 0.04, (z * band.level) / o.levels + 0.04),
            );
            layer(lower, "RELIEF_" + band.level);
          }
        }
      } else if (o.cut || pattern == "Grooves") {
        if (z > t - 0.6) throw Error("Reduce engraving depth.");
        cuts.push(lift(q, t - z, z + 0.1));
        layer(q, "ENGRAVE");
      } else {
        relief.push(lift(q, t - 0.04, z + 0.04));
        layer(q, "RAISE");
      }
    }
    if (alerts.some((x) => x.startsWith("Error")))
      throw Error(alerts.join(" "));
    let solid = M.union([body, ...extras, ...relief]);
    if (cuts.length) solid = solid.subtract(M.union(cuts));
    if (p.mirror) {
      solid = solid.mirror([1, 0, 0]);
      for (let l of layers)
        l.paths = l.paths.map((path) => path.map(([x, y]) => [-x, y]));
    }
    function mesh(obj) {
      if (obj.status() != "NoError" || obj.isEmpty())
        throw Error("Solid failed. Adjust overlapping edges.");
      let m = obj.getMesh();
      let data = { v: m.vertProperties.slice(), f: m.triVerts.slice() };
      verify(data);
      return data;
    }
    if (solid.decompose().length != 1)
      throw Error("Disconnected parts. Check the outline.");
    if(p.fixture) return postMessage(fabricate(M,C,solid,p));
    const nominalHeight = solid.boundingBox().max[2];
    solid = solid.scale(p.scale);
    let data = mesh(solid),
      parts = [];
    if (p.multi && relief.length)
      parts = solid
        .splitByPlane([0, 0, 1], t * p.scale[2])
        .filter((x) => !x.isEmpty())
        .map(mesh);
    if (p.kerf) {
      let tool = base.offset(p.kerf / 2);
      if (p.mirror) tool = tool.scale([-1, 1]);
      layers.find((x) => x.name == "CUT").tool = tool.toPolygons();
    }
    postMessage({
      data,
      parts,
      layers,
      alerts,
      nominalHeight,
      volume: solid.volume(),
      height: solid.boundingBox().max[2],
    });
  } catch (e) {
    postMessage({ error: e.message || String(e) });
  }
};
