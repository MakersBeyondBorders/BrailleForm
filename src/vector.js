import { SVGPathData as Path } from "svg-pathdata";
import { normalize, object } from "./graphics";
const $ = (id) => document.getElementById(id);
const canonical = (d) => {
  const cmds = new Path(d)
    .toAbs()
    .normalizeHVZ(false, true, true)
    .normalizeST()
    .qtToC()
    .aToC().commands;
  if (
    cmds.length > 1200 ||
    !cmds.length ||
    cmds.some(
      (c) =>
        ![1, 2, 16, 32].includes(c.type) ||
        Object.values(c).some(
          (v) =>
            typeof v === "number" &&
            (!Number.isFinite(v) || Math.abs(v) > 100000),
        ),
    )
  )
    throw Error("Use a shorter path with finite coordinates.");
  return cmds;
};
function inside([x, y], path) {
  let hits = 0;
  for (let i = 0, j = path.length - 1; i < path.length; j = i++) {
    let [a, b] = path[i],
      [c, d] = path[j];
    if (b > y != d > y && x < ((c - a) * (y - b)) / (d - b) + a) hits++;
  }
  return hits % 2;
}
function contours(cmds) {
  let runs = [],
    points;
  for (let c of cmds) {
    if (c.type === 2) {
      points = [];
      runs.push(points);
    }
    if (!points) throw Error("Start with M and a coordinate pair.");
    if (c.type === 1) continue;
    if (c.type === 32) {
      let [x, y] = points.at(-1);
      for (let i = 1; i < 33; i++) {
        let t = i / 32,
          s = 1 - t;
        points.push([
          s ** 3 * x +
            3 * s * s * t * c.x1 +
            3 * s * t * t * c.x2 +
            t ** 3 * c.x,
          s ** 3 * y -
            3 * s * s * t * c.y1 -
            3 * s * t * t * c.y2 -
            t ** 3 * c.y,
        ]);
      }
    } else points.push([c.x, -c.y]);
  }
  if (runs.length > 100 || runs.some((p) => p.length < 3))
    throw Error("Each filled path needs at least three points.");
  for (let path of runs) {
    let area = path.reduce((s, [x, y], i) => {
      let [u, v] = path[(i + 1) % path.length];
      return s + x * v - y * u;
    }, 0);
    if (Math.abs(area) < 1e-8) throw Error("Path has no enclosed area.");
    let inner =
      runs.reduce((n, r) => n + (r !== path && inside(path[0], r)), 0) % 2;
    if (area < 0 !== !!inner) path.reverse();
  }
  return runs;
}
export function nativeShape(d) {
  let commands = canonical(d),
    paths = contours(commands),
    n = normalize(paths);
  return {
    ...object("Vector path", n.paths, 28, 28 / n.ratio),
    vector: Path.encode(commands),
  };
}
export function svgPath(source) {
  let doc = new DOMParser().parseFromString(source, "image/svg+xml");
  if (
    doc.querySelector("parsererror") ||
    doc.documentElement.localName !== "svg" ||
    doc.querySelector(
      '[transform],use,rect,ellipse,circle,line,polyline,polygon,text,image,style,mask,clipPath,script,[stroke]:not([stroke="none"]),[fill="none"]',
    )
  )
    throw Error(
      "Use filled SVG paths without transforms, strokes or other elements. Use Trace image for complex files.",
    );
  let paths = [...doc.querySelectorAll("path")].map((p) =>
    Path.encode(canonical(p.getAttribute("d"))),
  );
  if (!paths.length) throw Error("No path elements found.");
  return paths.join(" ");
}
export function vectorEditor({ modal, esc, download }, existing, commit) {
  const seed =
    existing?.vector ||
    "M 10 45 C 20 10 37 12 51 26 C 70 43 81 14 94 12 L 94 52 L 10 52 Z";
  modal(
    "Vector path editor",
    '<p>Drag a node or choose it below and enter coordinates. Closed contours form a filled relief. Coordinates use the SVG drawing units.</p><label>Import filled SVG paths<input type="file" id="svgSource" accept=".svg"></label><svg id="pathPad" aria-label="Vector with editable control points" style="width:100%;height:230px;touch-action:none;background:#ecf4ef;border-radius:10px"></svg><div class="row"><label>Node<select id="pickNode"></select></label><label>X<input id="nodeX" type="number" step="any"></label><label>Y<input id="nodeY" type="number" step="any"></label></div><div class="row"><button id="curveNode">Line / curve</button><button id="addNode">Insert node</button><button id="dropNode">Remove node</button></div><label>SVG path data<textarea id="pathData" rows="2">' +
      esc(seed) +
      '</textarea></label><div class="row"><button id="resetVector">Reset</button><button id="saveVector">Save SVG</button><button class="primary" id="placeVector">Apply path</button></div>',
  );
  let cmds,
    refs,
    cur = 0,
    drag = false,
    bounds,
    shape;
  const pad = $("pathPad"),
    box = $("pathData");
  function render(fit = true) {
    try {
      const d = Path.encode(cmds);
      refs = [];
      let anchors = [],
        guides = "";
      for (let c of cmds) {
        if (c.type === 1) continue;
        if (c.type === 32) {
          let prev = anchors.at(-1);
          guides +=
            "M" +
            prev.x +
            "," +
            prev.y +
            "L" +
            c.x1 +
            "," +
            c.y1 +
            "M" +
            c.x2 +
            "," +
            c.y2 +
            "L" +
            c.x +
            "," +
            c.y;
          refs.push([c, "1"], [c, "2"]);
        }
        anchors.push(c);
        refs.push([c, ""]);
      }
      if (!refs.length) throw Error("Add nodes.");
      cur = Math.min(cur, refs.length - 1);
      if (fit) {
        let axis = (k) => refs.map(([c, i]) => c[k + i]),
          x = axis("x"),
          y = axis("y"),
          a = Math.min(...x),
          b = Math.min(...y),
          w = Math.max(...x) - a,
          h = Math.max(...y) - b,
          m = Math.max(w, h, 1) * 0.12;
        bounds = [a - m, b - m, w + 2 * m, h + 2 * m];
        pad.setAttribute("viewBox", bounds.join(" "));
      }
      let r = Math.max(bounds[2], bounds[3]) / 48;
      pad.innerHTML =
        '<path d="' +
        d +
        '" fill-rule="evenodd" fill="#b1e2d8" stroke="#075e56" stroke-width="' +
        r / 3 +
        '"/><path d="' +
        guides +
        '" stroke="#526874" fill="none" stroke-width="' +
        r / 4 +
        '"/>' +
        refs
          .map(
            ([c, i], n) =>
              '<circle data-n="' +
              n +
              '" cx="' +
              c["x" + i] +
              '" cy="' +
              c["y" + i] +
              '" r="' +
              r +
              '" fill="' +
              (cur === n ? "#d55212" : i ? "#526874" : "#006e60") +
              '" stroke="#fff" stroke-width="' +
              r / 5 +
              '"/>',
          )
          .join("");
      $("pickNode").innerHTML = refs
        .map(
          ([c, i], n) =>
            '<option value="' +
            n +
            '">' +
            (n + 1) +
            (i ? " · Handle " + i : " · Anchor") +
            "</option>",
        )
        .join("");
      $("pickNode").value = cur;
      const [c, i] = refs[cur];
      for (let k of ["X", "Y"])
        if (document.activeElement !== $("node" + k))
          $("node" + k).value = +c[k.toLowerCase() + i].toFixed(3);
      $("curveNode").disabled = c.type === 2;
      $("dropNode").disabled = c.type === 2;
      if (document.activeElement !== box) box.value = d;
      shape = nativeShape(d);
      $("notice").textContent = "";
      $("placeVector").disabled = false;
    } catch (e) {
      shape = null;
      $("notice").textContent = e.message;
      $("placeVector").disabled = true;
    }
  }
  function parse() {
    try {
      cmds = canonical(box.value);
      cur = 0;
      render();
    } catch (e) {
      $("notice").textContent = e.message;
      $("placeVector").disabled = true;
      shape = null;
    }
  }
  $("svgSource").onchange = async (e) => {
    try {
      let f = e.target.files[0];
      if (!f || f.size > 500000) throw Error("Choose an SVG up to 500 KB.");
      box.value = svgPath(await f.text());
      parse();
    } catch (e) {
      $("notice").textContent = e.message;
      shape = null;
      $("placeVector").disabled = true;
    }
  };
  box.oninput = parse;
  $("resetVector").onclick = () => {
    box.value = seed;
    parse();
  };
  $("pickNode").onchange = (e) => {
    cur = +e.target.value;
    render(false);
  };
  for (let k of ["X", "Y"])
    $("node" + k).oninput = (e) => {
      if (e.target.value === "") return;
      let [c, i] = refs[cur];
      c[k.toLowerCase() + i] = Math.max(
        -100000,
        Math.min(100000, e.target.valueAsNumber),
      );
      render(false);
    };
  pad.onpointerdown = (e) => {
    if (!e.target.hasAttribute("data-n")) return;
    drag = true;
    cur = +e.target.dataset.n;
    pad.setPointerCapture(e.pointerId);
    render(false);
  };
  pad.onpointermove = (e) => {
    if (!drag) return;
    let p = new DOMPoint(e.clientX, e.clientY).matrixTransform(
        pad.getScreenCTM().inverse(),
      ),
      [c, i] = refs[cur];
    c["x" + i] = +p.x.toFixed(2);
    c["y" + i] = +p.y.toFixed(2);
    render(false);
  };
  pad.onlostpointercapture = () => {
    drag = false;
    render();
  };
  $("curveNode").onclick = () => {
    let [c] = refs[cur],
      prev = cmds[cmds.indexOf(c) - 1];
    if (c.type === 32) {
      c.type = 16;
      for (let k of ["x1", "x2", "y1", "y2"]) delete c[k];
    } else {
      c.type = 32;
      for (let k of ["x", "y"]) {
        c[k + "1"] = (2 * prev[k] + c[k]) / 3;
        c[k + "2"] = (prev[k] + 2 * c[k]) / 3;
      }
    }
    render();
  };
  $("addNode").onclick = () => {
    let [c] = refs[cur],
      j = cmds.indexOf(c),
      n = cmds[j + 1]?.type > 1 ? cmds[j + 1] : cmds.find((x) => x.type === 2);
    cmds.splice(j + 1, 0, {
      type: 16,
      relative: false,
      x: (c.x + n.x) / 2,
      y: (c.y + n.y) / 2,
    });
    render();
  };
  $("dropNode").onclick = () => {
    cmds.splice(cmds.indexOf(refs[cur][0]), 1);
    cur = 0;
    render();
  };
  $("placeVector").onclick = () => {
    if (shape) commit(shape);
  };
  $("saveVector").onclick = () => {
    if (shape)
      download(
        "BrailleForm-path.svg",
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' +
          bounds.join(" ") +
          '"><path fill-rule="evenodd" d="' +
          shape.vector +
          '"/></svg>',
      );
  };
  parse();
}
