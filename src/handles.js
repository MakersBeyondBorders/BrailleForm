import { layout } from "./braille";
const ns = "http://www.w3.org/2000/svg";
const node = (parent, name, attr) => {
  let el = document.createElementNS(ns, name);
  for (let [k, v] of Object.entries(attr)) el.setAttribute(k, v);
  parent.append(el);
  return el;
};
const round = (n) => Math.round(n * 100) / 100;
export function handles(svg, p, sel, snap, commit) {
  if (!svg) return;
  svg.querySelector("#handles")?.remove();
  let root = node(svg, "g", {
    id: "handles",
    transform: p.mirror ? "scale(-1 1)" : "scale(1 1)",
  });
  const objects = p.objects.map((o) =>
    o.kind === "braille"
      ? {
          ...o,
          ...layout({ ...p, text: o.text, grade: o.grade, wrap: o.wrap }),
        }
      : o,
  );
  const a = svg.getScreenCTM(),
    size = Math.max(0.35, 7 / (Math.abs(a.a) || 4));
  const transform = (o) =>
    "translate(" + o.x + " " + o.y + ") rotate(" + o.angle + ")";
  let groups = [];
  for (let [i, o] of objects.entries()) {
    if (o.hide) continue;
    let g = (groups[i] = node(root, "g", { transform: transform(o) }));
    let box = node(g, "rect", {
      x: -o.w / 2,
      y: -o.h / 2,
      width: o.w,
      height: o.h,
      stroke: i === sel ? "#ff9b32" : "#64dddc",
      "stroke-width": i === sel ? 2 : 1,
      "stroke-dasharray": i === sel ? "none" : "4 4",
      "vector-effect": "non-scaling-stroke",
      fill: "#f99d15",
      "fill-opacity": i === sel ? 0.15 : 0.001,
      cursor: o.lock ? "pointer" : "move",
    });
    box.onpointerdown = (e) => start(e, i, "move");
  }
  if (groups[sel] && !objects[sel].lock && objects[sel].kind !== "braille") {
    let o = objects[sel],
      g = groups[sel];
    node(g, "line", {
      x1: 0,
      x2: 0,
      y1: -o.h / 2,
      y2: -o.h / 2 - size * 3,
      stroke: "#ff9b32",
      "stroke-width": size / 3,
    });
    for (let [name, cx, cy] of [
      ["rotate", 0, -o.h / 2 - size * 3],
      ["resize", o.w / 2, o.h / 2],
    ]) {
      let handle = node(g, "circle", {
        cx,
        cy,
        r: size,
        fill: name === "rotate" ? "#fff" : "#ff9b32",
        stroke: "#102937",
        "stroke-width": size / 4,
        cursor: name === "rotate" ? "grab" : "nwse-resize",
        "data-handle": name,
      });
      handle.onpointerdown = (e) => start(e, sel, name);
    }
  }
  function start(e, i, mode) {
    e.preventDefault();
    let o = objects[i],
      inv = root.getScreenCTM().inverse(),
      pt = (e) => new DOMPoint(e.clientX, e.clientY).matrixTransform(inv),
      origin = pt(e),
      draft = { ...p.objects[i] },
      moved = false;
    const guide = node(root, "g", { "pointer-events": "none" });
    function align(value, k) {
      if (snap === "Free") return round(value);
      if (snap === "Grid") return Math.round(value);
      let axis = k === "x",
        candidates = [0];
      const span = (b) => {
        let a = (b.angle * Math.PI) / 180;
        return (
          Math.abs(Math.cos(a)) * (axis ? b.w : b.h) +
          Math.abs(Math.sin(a)) * (axis ? b.h : b.w)
        );
      };
      const extent = span(o);
      for (let b of objects)
        if (b !== o && !b.hide && (!o.group || b.group !== o.group)) {
          let len = span(b);
          candidates.push(
            b[k],
            b[k] + (len + extent) / 2,
            b[k] - (len + extent) / 2,
            b[k] + (len - extent) / 2,
            b[k] - (len - extent) / 2,
          );
        }
      let nearest = candidates.sort(
        (a, b) => Math.abs(a - value) - Math.abs(b - value),
      )[0];
      if (Math.abs(nearest - value) > size * 1.3) return round(value);
      node(guide, "line", {
        x1: axis ? nearest : -svg.viewBox.baseVal.width / 2,
        x2: axis ? nearest : svg.viewBox.baseVal.width / 2,
        y1: axis ? -svg.viewBox.baseVal.height / 2 : nearest,
        y2: axis ? svg.viewBox.baseVal.height / 2 : nearest,
        stroke: "#df691d",
        "stroke-width": size / 5,
        "stroke-dasharray": "1 1",
      });
      return round(nearest);
    }
    svg.setPointerCapture(e.pointerId);
    svg.onpointermove = (event) => {
      if (o.lock) return;
      const point = pt(event),
        dx = point.x - origin.x,
        dy = point.y - origin.y;
      if (!moved && Math.hypot(dx, dy) < size * 0.35) return;
      moved = true;
      guide.replaceChildren();
      if (mode === "move") {
        draft.x = align(o.x + dx, "x");
        draft.y = align(o.y + dy, "y");
        for (let [j, b] of objects.entries())
          if (groups[j] && o.group && b.group === o.group && !b.lock)
            groups[j].setAttribute(
              "transform",
              transform({
                ...b,
                x: b.x + draft.x - o.x,
                y: b.y + draft.y - o.y,
              }),
            );
      } else if (mode === "rotate")
        draft.angle = round(
          ((Math.atan2(point.y - o.y, point.x - o.x) * 180) / Math.PI + 450) %
            360,
        );
      else {
        let r = (o.angle * Math.PI) / 180,
          c = Math.cos(r),
          s = Math.sin(r);
        draft.w = Math.min(
          500,
          Math.max(1, round(o.w + 2 * (c * dx + s * dy))),
        );
        draft.h = Math.min(
          500,
          Math.max(1, round(o.h + 2 * (c * dy - s * dx))),
        );
      }
      groups[i].setAttribute(
        "transform",
        transform(draft) +
          " scale(" +
          draft.w / o.w +
          " " +
          draft.h / o.h +
          ")",
      );
    };
    const clear = () => {
      guide.remove();
      svg.onpointermove = svg.onpointerup = svg.onpointercancel = null;
    };
    svg.onpointerup = () => {
      clear();
      commit(i, moved ? draft : null);
    };
    svg.onpointercancel = () => {
      clear();
      handles(svg, p, sel, snap, commit);
    };
  }
}
