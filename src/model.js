import { readingZones } from "./blocks";
import { validatePrint } from "./printer";
import { review } from "./proof";
import { layout } from "./braille";
import { letter } from "./graphics";
const fresh = () => ({
  schema: 2,
  name: "Pantry label",
  created: new Date().toISOString(),
  notes: "",
  tests: "",
  license: "CC BY 4.0",
  text: "Coffee",
  grade: 1,
  preset: "Everyday",
  d: 1.55,
  h: 0.75,
  curve: 1,
  pitch: 2.4,
  cell: 6.3,
  line: 10.1,
  edge: 4,
  gap: 4,
  wrap: 22,
  bx: 0,
  by: 0,
  shape: "Rounded",
  auto: true,
  W: 72,
  H: 32,
  t: 2.4,
  r: 4,
  border: 0,
  bh: 0.6,
  bevel: 0,
  mount: "Adhesive",
  hole: 4,
  inset: 6,
  dy: 0,
  depth: 1,
  mirror: false,
  objects: [],
  print: true,
  size: 8,
  space: 1.5,
  multi: false,
  color: "#134d64",
  ink: "#fff6dd",
  material: "PLA",
  density: 1.24,
  nozzle: 0.4,
  layer: 0.15,
  price: 22,
  flow: 4,
  bed: 220,
  kerf: 0,
});
function prepare(p) {
  let l = (p.layout = layout(p)),
    issues = [];
  if (p.text) {
    p.proof = review(p);
    if (p.proof.mismatch)
      issues.push(
        "Warning • Back-translation differs at character " +
          (p.proof.at + 1) +
          ". Check the highlighted text.",
      );
    if (p.grade == 3)
      issues.push("Advisory • Manual cells. Confirm the reading and grade.");
  }
  let us = p.preset == "US signage",
    pad = p.edge + p.border + p.bevel,
    side = [
      "Pair",
      "Ring",
      "Tie slots",
      "Registration",
      "Countersunk",
    ].includes(p.mount)
      ? p.inset + p.hole / 2 + p.t
      : 0;
  if (p.print && p.text) {
    let o = letter(p.text.replaceAll("\n", " "), p.size, p.space);
    o.y = l.h ? -(l.h + p.gap) / 2 : 0;
    p.by = (o.h + p.gap) / 2;
    p.objects.unshift(o);
  }
  readingZones(p, issues);
  let mw = l.w + 2 * (pad + side + Math.abs(p.bx)),
    mh = l.h + 2 * (pad + Math.abs(p.by));
  for (let o of p.objects.filter((x) => !x.hide)) {
    let a = (o.angle * Math.PI) / 180,
      b = Math.abs(Math.sin(a)),
      c = Math.abs(Math.cos(a));
    mw = Math.max(mw, c * o.w + b * o.h + 2 * (pad + side + Math.abs(o.x)));
    mh = Math.max(mh, c * o.h + b * o.w + 2 * (pad + Math.abs(o.y)));
  }
  p.min = [Math.ceil(mw), Math.ceil(mh)];
  if (p.auto) {
    p.W = Math.max(p.W, p.min[0]);
    p.H = Math.max(p.H, p.min[1]);
  }
  if (["Square", "Circle"].includes(p.shape)) p.W = p.H = Math.max(p.W, p.H);
  validatePrint(p, issues);
  if (p.printW > p.bed || p.printH > p.bed)
    issues.push("Warning • Exceeds plate. Increase bed size or shorten label.");
  if (p.W > 1000 || p.H > 1000) throw Error("Maximum dimension 1000 mm.");
  if (p.pitch <= p.d || p.cell <= p.pitch + p.d || p.line <= p.pitch * 2 + p.d)
    throw Error("Overlapping cells. Restore preset.");
  if (p.t < 1.2 || p.h < 3 * p.layer || p.d < 3 * p.nozzle)
    issues.push(
      "Warning • Thin features. Try a smaller nozzle, finer layers or thicker base.",
    );
  if (
    p.d < 1.5 ||
    p.d > 1.6 ||
    p.h < 0.6 ||
    p.h > 0.9 ||
    p.pitch < 2.3 ||
    p.pitch > 2.5 ||
    p.cell < 6.1 ||
    p.cell > 7.6 ||
    p.line < 10 ||
    p.line > 10.2
  )
    issues.push("Warning • Outside §703.3.1 dimensional ranges.");
  if (us)
    issues.push(
      "Warning • Signage requires professional review of contractions, case, raised type, mounting and spacing. No compliance claim.",
    );
  if (us && (p.gap < 9.5 || p.edge < 9.5 || p.grade != 2))
    issues.push("Warning • Check contracted Braille and 9.5 mm clearance.");
  if (p.grade == 2)
    issues.push(
      "Warning • Experimental contractions. Verify with a transcriber.",
    );
  if (p.mirror) issues.push("Warning • MIRRORED TOOL. Read the impression.");
  if (p.text && !l.dots.length)
    throw Error("No raised dots. Enter readable content.");
  p.issues = issues;
  return p;
}
export { fresh, prepare };
