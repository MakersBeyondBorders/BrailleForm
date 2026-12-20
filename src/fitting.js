import { jsPDF } from "jspdf";
import { zip, stl, mf } from "./files";
const round = (x) => Number(x.toFixed(2)),
  dims = (d) => d.size.map(round).join(" x ");
const modes = ["Saddle", "Sleeve", "Open collar", "Holder"];
const spec = {
  diameter: ["Object diameter", 80, 10, 240],
  play: ["Clearance per side", 0.35, 0.1, 1.2],
  wall: ["Wall thickness", 2, 1.2, 6],
  opening: ["Rear opening", 58, 3, 230],
  hole: ["Through hole", 4, 2, 8],
};
const $ = (id) => document.getElementById(id);
function sheet(q, r, s, explode) {
  const { W, H, t } = q,
    holder = s.kind === "Holder",
    offset = explode ? Math.max(W * 0.12, 5) : 0;
  const profile = r.profile,
    points = profile.flat(),
    xx = points.map((a) => a[0]),
    yy = points.map((a) => a[1]);
  const lo = Math.min(...yy, holder ? 0 : -s.diameter - s.wall - s.play),
    hi = Math.max(...yy, t + offset),
    w = Math.max(W, Math.max(...xx) * 2, holder ? 0 : s.diameter);
  const a = Math.min(460 / w, 182 / (hi - lo)),
    y = 42 + hi * a;
  const path = profile
    .map(
      (ring) =>
        "M" +
        ring
          .map(([u, v]) => round(260 + a * u) + "," + round(y - a * v))
          .join("L") +
        "Z",
    )
    .join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 520 260" width="100%" role="img" aria-label="${s.kind} end section, ${round(w)} millimeters wide"><rect width="520" height="260" rx="12" fill="#eef5f5"/><g font-family="sans-serif" font-size="14" fill="#16374b"><text x="18" y="23">${s.kind} · ${explode ? "Separated view" : "End section"} · mm</text><path d="${path}" fill="#19726c" fill-rule="evenodd"/><rect x="${260 - (W * a) / 2}" width="${W * a}" y="${y - (offset + t) * a}" height="${t * a}" fill="#d37a29"/>${holder ? "" : `<circle cx="260" cy="${y + a * (s.diameter / 2 + s.play + s.wall)}" r="${(a * s.diameter) / 2}" fill="none" stroke="#506a7b" stroke-dasharray="4 3"/>`}<text x="18" y="248">Face ${W} × ${H} × ${t} · ${holder ? "Hole pitch " + round(r.pitch) : "Bore Ø " + round(s.diameter + 2 * s.play)} · Wall ${s.wall}</text></g></svg>`;
}
function kit(q, r, s, project) {
  const holder = s.kind === "Holder",
    tag = s.kind.replace(" ", "-"),
    files = {
      "project.json": JSON.stringify({ ...project, fit: s }, null, 2),
      "cells.txt": q.transcript,
      "section.svg": sheet(q, r, s, false),
      "separated.svg": sheet(q, r, s, true),
    };
  let bom = ["Part,Qty,Material,X mm,Y mm,Z mm,Solid cm3"];
  for (const [name, d] of Object.entries(r.parts)) {
    files[name + ".stl"] = stl(d);
    files[name + ".3mf"] = mf([d], q);
    bom.push(
      [name, 1, q.material, ...d.size.map(round), round(d.volume / 1000)].join(
        ",",
      ),
    );
  }
  files["parts.csv"] = bom.join("\n");
  const instructions = [
    "Print the 6 mm gauge first. Check contact, clearance and sliding force.",
    holder
      ? "Check the gauge against the insert edge. Print both parts flat, face up."
      : "Print the fitted label on its end. Check bridges and support around the dots.",
    ...{
      Saddle: [
        "Dry-fit the saddle to the measured cylinder. Check for rocking.",
        "Choose a compatible adhesive separately. Check adhesion on a test piece.",
      ],
      Sleeve: [
        "Slide the sleeve over a free end. Check rotation and axial movement.",
        "Use a separate stop if the sleeve needs retention.",
      ],
      "Open collar": [
        "Check the rear gap on a sample. Test flex and recovery before installation.",
        "Do not force the collar. Increase the gap if the material strains.",
      ],
      Holder: [
        "Mount through the side flanges. Select hardware for the substrate.",
        "Slide the insert down the open end to the stop. Check removal and play.",
      ],
    }[s.kind],
    "Proofread the complete label by touch. Record fit and any misreads.",
    "Prototype only. Retention, material strength and tactile reading need physical trials.",
  ];
  files["Assembly.txt"] = instructions.join("\n");
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const line = (x, y, text, size = 10) => {
    doc.setFontSize(size);
    doc.text(text, x, y);
  };
  doc.setTextColor(17, 51, 69);
  line(16, 18, "BrailleForm   /   " + s.kind, 19);
  line(
    16,
    26,
    "01    SECTION AND FRONT     /     nominal mm     /     schematic, relief omitted",
    9,
  );
  const pts = r.profile.flat(),
    low = Math.min(...pts.map((p) => p[1])),
    high = Math.max(q.t, ...pts.map((p) => p[1]));
  const width = Math.max(q.W, 2 * Math.max(...pts.map((p) => p[0])));
  const a = Math.min(157 / width, 66 / (high - low)),
    origin = 37 + high * a;
  doc.setDrawColor(12, 105, 102);
  doc.setLineWidth(0.45);
  for (const ring of r.profile)
    ring.forEach(([x, y], i) => {
      let [u, v] = ring[(i + 1) % ring.length];
      doc.line(105 + x * a, origin - y * a, 105 + u * a, origin - v * a);
    });
  doc.setFillColor(220, 134, 56);
  doc.rect(105 - (q.W * a) / 2, origin - q.t * a, q.W * a, q.t * a, "F");
  line(
    16,
    112,
    holder
      ? "Slot width " +
          round(q.W + 2 * s.play) +
          "   /   depth " +
          round(q.t + s.play) +
          "   /   overlap 1.5 per rail"
      : "Target OD " +
          s.diameter +
          "   /   fit diameter " +
          round(s.diameter + 2 * s.play) +
          "   /   seat width " +
          round(r.span),
  );
  line(
    16,
    119,
    "Wall " +
      s.wall +
      "   /   clearance " +
      s.play +
      (holder
        ? "   /   2 holes dia " + s.hole + " on " + round(r.pitch) + " centers"
        : "   /   axial length " +
          r.L +
          (s.kind === "Open collar" ? "   /   opening " + s.opening : "")),
  );
  const b = Math.min(152 / width, 73 / (q.H + s.wall));
  doc.setDrawColor(15, 91, 99);
  if (holder) {
    doc.rect(
      105 - (width * b) / 2,
      169 - (q.H * b) / 2,
      width * b,
      (q.H + s.wall) * b,
    );
    for (let sign of [-1, 1])
      doc.circle(105 + (sign * r.pitch * b) / 2, 169, (s.hole * b) / 2);
  } else {
    doc.setLineDashPattern([2, 1], 0);
    doc.rect(105 - (r.span * b) / 2, 169 - (r.L * b) / 2, r.span * b, r.L * b);
    doc.setLineDashPattern([], 0);
  }
  doc.setDrawColor(202, 104, 31);
  doc.rect(105 - (q.W * b) / 2, 169 - (q.H * b) / 2, q.W * b, q.H * b);
  line(
    16,
    217,
    "Face envelope " +
      q.W +
      " x " +
      q.H +
      " x " +
      q.t +
      "    /    orange indicates label stock",
  );
  line(16, 230, "02    PRINT AND ASSEMBLE", 11);
  instructions.forEach((v, i) => line(16, 239 + 7 * i, i + 1 + "   " + v, 9));
  line(
    16,
    288,
    "BrailleForm 2.0.0-rc.2    /    " +
      q.material +
      "    /    Check actual dimensions before mounting.",
    8,
  );
  if (holder) {
    doc.addPage();
    line(16, 18, "Holder   /   insert travel", 19);
    line(
      16,
      28,
      "03    EXPLODED FRONT VIEW     /     slide downward to the stop",
      10,
    );
    const k = Math.min(148 / width, 86 / (q.H + s.wall)),
      half = (q.W * k) / 2,
      y = 155;
    doc.setFillColor(220, 134, 56);
    doc.rect(105 - half, 116 - q.H * k, 2 * half, q.H * k, "F");
    doc.setDrawColor(12, 105, 102);
    doc.setFillColor(219, 239, 235);
    doc.rect(105 - (width * k) / 2, y, width * k, (q.H + s.wall) * k, "FD");
    doc.setFillColor(12, 105, 102);
    for (const sign of [-1, 1]) {
      const lip = (1.5 + s.play + s.wall) * k;
      doc.rect(
        105 + sign * (half - 1.5 * k) - (sign < 0 ? lip : 0),
        y,
        lip,
        (q.H + s.wall) * k,
        "F",
      );
      doc.circle(
        105 + (sign * r.pitch * k) / 2,
        y + (q.H * k) / 2,
        (s.hole * k) / 2,
      );
    }
    doc.rect(
      105 - half - s.play * k,
      y + q.H * k,
      2 * half + 2 * s.play * k,
      s.wall * k,
      "F",
    );
    doc.line(105, 120, 105, 150);
    doc.line(105, 150, 101, 144);
    doc.line(105, 150, 109, 144);
    line(16, 255, "01   Insert    /    " + dims(r.parts.insert) + " mm");
    line(16, 263, "02   Holder    /    " + dims(r.parts.holder) + " mm");
    line(
      16,
      275,
      "Use drill.svg at 100% scale. Verify the " +
        round(r.pitch) +
        " mm center spacing first.",
    );
  }
  files["Assembly.pdf"] = new Uint8Array(doc.output("arraybuffer"));
  if (holder) {
    const w = r.pitch + 16;
    files["drill.svg"] =
      `<svg xmlns="http://www.w3.org/2000/svg" width="${w}mm" height="16mm" viewBox="0 0 ${w} 16">${[8, w - 8].map((x) => `<g stroke="black" stroke-width=".15" fill="none"><circle cx="${x}" cy="8" r="${s.hole / 2}"/><path d="M${x - 5} 8h10M${x} 3v10"/></g>`).join("")}</svg>`;
  }
  return ["BrailleForm-" + tag + ".zip", zip(files)];
}
export function fitting({ modal, compute, download, q, project, save }) {
  modal(
    "Fitted labels & holders",
    `<p>Keep the reading face flat. Measure the mating object in millimeters. Use this panel for fitted files. Main downloads keep the original flat label.</p>
 <label>Mount design<select id="fitKind">${modes.map((k) => "<option>" + k + "</option>").join("")}</select></label>
 <p id="fitHint"></p><div class="pair">${Object.entries(spec)
   .map(
     ([id, [title, val, min, max]]) =>
       `<label>${title} (mm)<input required id="fit_${id}" type="number" step="any" min="${min}" max="${max}" value="${val}"></label>`,
   )
   .join("")}</div>
 <div class="row"><button id="fitBuild" class="primary">Check fit</button><button id="fitSave" disabled>Save settings</button></div>
 <p id="fitState" role="status"></p><div id="fitPreview"></div><div class="row"><button id="fitGauge" disabled>Gauge STL</button><button id="fitKit" class="primary" disabled>Download fitted kit</button></div>
 <p>Kit includes STL, 3MF, a 6 mm test section, project, parts list and assembly drawings. Fit and retention require physical trials.</p>`,
  );
  if (modes.includes(project.fit?.kind)) $("fitKind").value = project.fit.kind;
  for (const id in spec)
    if (Number.isFinite(project.fit?.[id]))
      $("fit_" + id).value = project.fit[id];
  let revision = 0;
  const state = $("fitState"),
    panel = $("content");
  function reset() {
    revision++;
    const k = $("fitKind").value;
    $("fitHint").textContent = [
      "Bond a curved seat to a cylinder.",
      "Slide a closed ring over a free end.",
      "Test a split ring with an adjustable rear gap. Flex depends on material.",
      "Slide a replaceable insert into a two-hole rail mount. Clearance applies to each side and above the insert.",
    ][modes.indexOf(k)];
    for (let id of ["diameter", "opening", "hole"])
      $("fit_" + id).parentElement.hidden =
        id === "hole"
          ? k !== "Holder"
          : id === "opening"
            ? k !== "Open collar"
            : k === "Holder";
    for (let id of ["fitSave", "fitGauge", "fitKit"]) $(id).disabled = true;
    state.textContent = "Check dimensions to generate the section.";
    $("fitPreview").replaceChildren();
  }
  panel.oninput = reset;
  reset();
  $("fitBuild").onclick = async () => {
    reset();
    let rev = revision;
    try {
      let s = { kind: $("fitKind").value };
      for (let [id, [title, val, min, max]] of Object.entries(spec)) {
        const el = $("fit_" + id);
        if (!el.parentElement.hidden && !el.validity.valid)
          throw Error(title + " must be " + min + " to " + max + " mm.");
        s[id] = el.parentElement.hidden ? val : el.valueAsNumber;
      }
      if (
        q.mount !== "Adhesive" ||
        !["Rounded", "Rectangle", "Square"].includes(q.shape) ||
        q.mirror ||
        q.bevel ||
        q.scale.some((k) => k !== 1)
      )
        throw Error(
          "Use a rounded or rectangular label with Adhesive, zero bevel, no mirroring and 100% printer scale.",
        );
      if (q.W < 14 || q.H < 12 || q.t < 1)
        throw Error("Use at least 14 × 12 × 1 mm stock.");
      if (s.wall < 3 * q.nozzle)
        throw Error("Choose a wall at least three nozzle widths thick.");
      if (s.kind === "Open collar" && s.opening >= s.diameter)
        throw Error("Keep the rear opening smaller than the object diameter.");
      if (
        s.kind === "Holder" &&
        q.zones.some((z) => Math.abs(z.x) + z.w / 2 + 1.5 + q.edge > q.W / 2)
      )
        throw Error(
          "Allow extra reading clearance for the rails. Increase label width by at least 3 mm.",
        );
      state.textContent = "Checking geometry…";
      let r = await compute({ ...q, fixture: s });
      if (rev !== revision || !state.isConnected) return;
      const items = Object.entries(r.parts);
      state.textContent =
        items.map(([key, d]) => key + " " + dims(d) + " mm").join(" · ") +
        (items.some(([, d]) => Math.max(...d.size.slice(0, 2)) > q.bed)
          ? " · Warning • exceeds plate size."
          : " · Mesh checks passed.");
      $("fitPreview").innerHTML =
        sheet(q, r, s, false) +
        "<details><summary>Separated view</summary>" +
        sheet(q, r, s, true) +
        "<p>Orange shows the face stock. Green shows the mount. Cylindrical designs print as one part. Relief omitted.</p></details>";
      for (let id of ["fitSave", "fitGauge", "fitKit"]) $(id).disabled = false;
      $("fitSave").onclick = () => {
        save(s);
        state.textContent = "Settings saved to the current project.";
      };
      $("fitGauge").onclick = () => download("Gauge.stl", stl(r.parts.gauge));
      $("fitKit").onclick = () => {
        try {
          download(...kit(q, r, s, project));
        } catch (e) {
          state.textContent = e.message;
        }
      };
    } catch (e) {
      if (rev === revision) state.textContent = e.message;
    }
  };
  $("fitBuild").click();
}
