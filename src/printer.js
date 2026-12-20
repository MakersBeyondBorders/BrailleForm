const limits = {
  nozzle: [0.1, 2],
  layer: [0.02, 1],
  bed: [20, 1000],
  x: [19, 21],
  y: [19, 21],
  z: [19, 21],
};
export function profile(p) {
  let obj = {
    name: p.machine?.name ?? "Workshop printer",
    x: p.machine?.x ?? 20,
    y: p.machine?.y ?? 20,
    z: p.machine?.z ?? 20,
    nozzle: p.nozzle,
    layer: p.layer,
    bed: p.bed,
  };
  if (typeof obj.name != "string" || !obj.name.trim() || obj.name.length > 60)
    throw Error("Choose a printer name up to 60 characters.");
  for (let [k, [min, max]] of Object.entries(limits))
    if (!Number.isFinite(obj[k]) || obj[k] < min || obj[k] > max)
      throw Error(k + " must be between " + min + " and " + max + " mm.");
  return obj;
}
export function machineScale(p) {
  const m = profile(p);
  return [20 / m.x, 20 / m.y, 20 / m.z];
}
export function printerMenu(
  p,
  { modal, read, write, replace, close, esc, download },
) {
  const $ = (id) => document.getElementById(id);
  let saved = read("machines", []),
    v = profile(p);
  modal(
    "Printer calibration",
    '<p>Print a 20 mm cube at 100% with compensation off. Measure it after cooling. Enter the three measured lengths in millimeters. Leave 20 for an unchanged axis.</p><label>Saved printers<select id="machines"><option value="">Current project</option>' +
      saved
        .map((m, i) => '<option value="' + i + '">' + esc(m.name) + "</option>")
        .join("") +
      '</select></label><label>Printer name<input maxlength="60" id="printerName"></label><div class="pair">' +
      Object.entries(limits)
        .map(
          ([k, [min, max]]) =>
            "<label>" +
            {
              x: "Measured X",
              y: "Measured Y",
              z: "Measured Z",
              nozzle: "Nozzle",
              layer: "Layer height",
              bed: "Plate side",
            }[k] +
            ' (mm)<input required type="number" id="pr-' +
            k +
            '" step="any" min="' +
            min +
            '" max="' +
            max +
            '"></label>',
        )
        .join("") +
      '</div><p id="scales" role="status"></p><p>Applies to the entire 3D mesh, including dots and holes. Check the slicer for duplicate scaling. Sheet guides retain nominal dimensions.</p><div class="row"><button id="useMachine" class="primary">Apply & save</button><button id="resetScale">Reset scale</button><button id="getMachine">Export JSON</button></div><label>Load printer JSON<input type="file" accept=".json" id="loadMachine"></label>',
  );
  function value() {
    let m = { name: $("printerName").value.trim() };
    for (let k in limits) m[k] = $("pr-" + k).valueAsNumber;
    return profile({ ...m, machine: m });
  }
  function preview() {
    try {
      let m = value();
      $("scales").textContent =
        "XYZ scale · " +
        machineScale({ ...m, machine: m })
          .map((x) => (100 * x).toFixed(3) + "%")
          .join(" × ");
      $("useMachine").disabled = false;
      $("getMachine").disabled = false;
    } catch (e) {
      $("scales").textContent = e.message;
      $("useMachine").disabled = true;
      $("getMachine").disabled = true;
    }
  }
  function show(m) {
    $("printerName").value = m.name;
    for (let k in limits) $("pr-" + k).value = m[k];
    preview();
  }
  $("machines").onchange = (e) =>
    show(e.target.value === "" ? v : saved[+e.target.value]);
  $("loadMachine").onchange = async (e) => {
    try {
      let f = e.target.files[0];
      if (!f || f.size > 8192) throw Error("Use a small printer JSON file.");
      let m = JSON.parse(await f.text());
      if (m.type !== "BrailleForm-printer-1")
        throw Error("Expected a BrailleForm printer profile.");
      show(profile({ ...m, machine: m }));
    } catch (e) {
      $("notice").textContent = e.message;
    }
  };
  $("resetScale").onclick = () => {
    for (let k of ["x", "y", "z"]) $("pr-" + k).value = 20;
    preview();
  };
  $("getMachine").onclick = () =>
    download(
      "printer.json",
      JSON.stringify({ type: "BrailleForm-printer-1", ...value() }, null, 2),
    );
  $("useMachine").onclick = () => {
    let m = value();
    write(
      "machines",
      [m, ...saved.filter((x) => x.name !== m.name)].slice(0, 20),
    );
    close();
    replace({
      ...p,
      machine: { name: m.name, x: m.x, y: m.y, z: m.z },
      bed: m.bed,
      nozzle: m.nozzle,
      layer: m.layer,
    });
  };
  for (let el of document.querySelectorAll("#content input"))
    el.oninput = preview;
  show(v);
}
export function validatePrint(p, issues) {
  p.scale = machineScale(p);
  const [x, y, z] = p.scale;
  p.printW = p.W * x;
  p.printH = p.H * y;
  if (p.scale.some((k) => k !== 1))
    issues.push(
      "Advisory • Compensated 3D dimensions. Sheet guides are nominal. Measure printed dots before use.",
    );
  if (p.layer >= p.nozzle)
    throw Error(
      "Layer height must be smaller than the nozzle. Adjust manufacturing settings.",
    );
  if (p.layer > 0.75 * p.nozzle)
    issues.push(
      "Warning • High layer-to-nozzle ratio. Check extrusion on a sample.",
    );
  if (p.border && p.border < p.nozzle)
    issues.push("Warning • Border narrower than nozzle.");
  if (
    p.depth > 0 &&
    ["Adhesive recess", "Magnet"].includes(p.mount) &&
    p.t - p.depth < 2 * p.nozzle
  )
    issues.push("Warning • Pocket floor is thinner than two nozzle widths.");
  const gaps = [
    p.pitch - p.d,
    p.cell - p.pitch - p.d,
    p.line - 2 * p.pitch - p.d,
  ];
  if (p.layout.dots.length && Math.min(...gaps) < p.nozzle)
    issues.push(
      "Warning • Dot separation below nozzle width. Check for merged dots.",
    );
  p.gaps = gaps;
  if (
    p.multi &&
    Math.abs((p.t * z) / p.layer - Math.round((p.t * z) / p.layer)) > 0.01
  )
    issues.push(
      "Warning • Split plane falls between nominal layers. Check the color change in the slicer.",
    );
}
