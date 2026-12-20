import {table,options} from "./languages"
import {reviewDesk,report,profiles,portable} from "./station"
import { workshop } from "./workshop";
import { fitting } from "./fitting";
import { imageStudio } from "./imageStudio";
import { blockDialog } from "./blocks";
import { printerMenu } from "./printer";
import { review, editCells, renderProof } from "./proof";
import { sketch } from "./sketch";
import kernel from "./kernel.json";
import { engine, translate } from "./braille";
import { prepare, fresh } from "./model";
import { object, figure, letter, trace, range, normalize } from "./graphics";
import { catalog, storeSymbol } from "./catalog";
import { vectorEditor } from "./vector";
import { handles } from "./handles";
import { categories, names, template, kits } from "./library";
import { display, view } from "./view";
import { stl, mf, zip, pdf, drawing, unzipSync, strFromU8 } from "./files";
const $ = (id) => document.getElementById(id),
  esc = (s) =>
    String(s)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll('"', "&quot;"),
  copy = structuredClone,
  fmt = (x) => +x.toFixed(3),
  opts = (a, v) =>
    a
      .map(
        (s, i) =>
          "<option " + (s == v ? "selected" : "") + ">" + esc(s) + "</option>",
      )
      .join(""),
  btn = (k, s = k, cl = "") =>
    '<button class="' + cl + '" data-do="' + k + '">' + esc(s) + "</button>",
  fold = (s, h) => "<details><summary>" + s + "</summary>" + h + "</details>",
  pair = (...a) => '<div class="pair">' + a.join("") + "</div>";
let storage = true;
function read(key, fallback) {
  try {
    return (
      JSON.parse(
        localStorage.getItem("bf20:" + key) ?? localStorage.getItem("bf13:" + key) ??
          localStorage.getItem("tf1" + key),
      ) ?? fallback
    );
  } catch {
    return fallback;
  }
}
function write(key, v) {
  try {
    localStorage.setItem("bf20:" + key, JSON.stringify(v));
    return true;
  } catch {
    storage = false;
    $("status").textContent = "Storage full or blocked. Export JSON.";
    return false;
  }
}
function restoreDraft(){
 const q=read("draft",fresh())
 try{
 if(!q||![1,2].includes(q.schema)||!Array.isArray(q.objects)||typeof q.text!=="string")throw Error()
 table(q.grade)
 return q
 }catch{
 write("recoveryDraft",q)
 return fresh()
 }
}
let p = restoreDraft(),
  prefs = read("prefs", {
    mode: "Easy",
    theme: "Light",
    unit: "mm",
    size: 100,
    speech: false,
  }),
  undo = [],
  redo = [],
  sel = -1,
  clip = null,
  result,
  job,
  timer,
  flat = false,
  busy = false,
  previous = "",
  traceFile,
  traced;
const unit = () => (prefs.unit == "in" ? 25.4 : 1),
  measure = (x) => fmt(x / unit()),
  selected = () => p.objects[sel],
  advanced = () => prefs.mode != "Easy",
  patterns = [
    "Smooth",
    "Horizontal",
    "Vertical",
    "Diagonal",
    "Crosshatch",
    "Dots",
    "Stipple",
    "Waves",
    "Rings",
    "Checker",
    "Honeycomb",
    "Zigzag",
    "Grooves",
    "Diamond",
  ];
function field(k, label, type, min = 0.1, max = 500) {
  let [a, b] = k.split("."),
    v = b ? (a == "o" ? selected() : prefs)[b] : p[k],
    attr = 'data-key="' + k + '"',
    html;
  if (type == "check")
    return (
      '<label><input type="checkbox" ' +
      attr +
      (v ? " checked" : "") +
      ">" +
      label +
      "</label>"
    );
  if (Array.isArray(type))
    html = "<select " + attr + ">" + opts(type, v) + "</select>";
  else if (type == "area")
    html = "<textarea " + attr + ">" + esc(v) + "</textarea>";
  else if (type == "color" || type == "text")
    html = "<input " + attr + ' type="' + type + '" value="' + esc(v) + '">';
  else {
    let u = type == "raw" ? 1 : unit();
    if (type != "raw") label += " (" + prefs.unit + ")";
    html =
      '<input type="number" ' +
      attr +
      ' step="any" min="' +
      min / u +
      '" max="' +
      max / u +
      '" data-factor="' +
      u +
      '" value="' +
      fmt(v / u) +
      '">';
  }
  return "<label>" + label + html + "</label>";
}
const F = field,
  N = (k, l, min, max) => F(k, l, "raw", min, max),
  B = (k, l) => F(k, l, "check"),
  O = (k, l, ...args) => F("o." + k, l, ...args);
function panels() {
  p.schema = 2;
  if (prefs.mode == "Linear") document.body.classList.remove("focus");
  document.documentElement.className = prefs.theme.toLowerCase();
  document.documentElement.style.fontSize = prefs.size + "%";
  document.documentElement.classList.toggle("large",prefs.size>140 && innerWidth < 10.4*prefs.size);
  $("mode").value = prefs.mode;
  document.body.classList.toggle("linear", prefs.mode == "Linear");
  $("left").innerHTML =
    "<small>01 &nbsp; DESIGN</small><h2>" +
    esc(p.name) +
    "</h2>" +
    pair(btn("templates", "Templates"), btn("new", "Blank label")) +
    pair(btn("learn","Learning studio"),btn("people","Profiles & kits")) +
    '<label>Label text<textarea id="message" rows="2" maxlength="1200" data-key="text">' +
    esc(p.text) +
    '</textarea></label><label>Braille<select data-key="grade">' +
    options(p.grade) + "</select></label><p>Liblouis "+engine+" · "+table(p.grade)[1]+"</p>" +
    btn("reviewDesk","Review transcription","wide") +
    pair(btn("manual", "Edit cells"), btn("dots", "Save cells")) +
    B("print", "Include raised print") +
    pair(F("size", "Print height"), N("wrap", "Cells / line", 1, 100)) +
    "<hr><h3>Graphics</h3>" +
    pair(
      btn("symbols", "Symbols"),
      btn("shapes", "Shapes"),
      btn("import", "Trace image"),
      btn("text", "Raised text"),
      btn("sketch", "Draw path"),
      btn("arrange", "Arrange"),
      btn("block", "Braille block"),
      btn("vector", "Vector path"),
    ) +
    '<div id="objects">' +
    p.objects
      .map((o, i) =>
        btn(
          "select" + i,
          i +
            1 +
            " · " +
            o.name +
            (o.hide ? " (hidden)" : "") +
            (o.lock ? " (locked)" : ""),
          i == sel ? "wide active" : "wide",
        ),
      )
      .join("") +
    "</div>" +
    fold(
      "Collections & testing",
      pair(btn("batch", "Batch labels"), btn("kit", "Discovery kit")),
    ) +
    fold(
      "Project passport",
      F("name", "Name", "text") +
        F("notes", "Revision notes", "area") +
        F("tests", "Physical test results", "area") +
        F("license", "Design license", "text") +
        btn("json", "Save JSON"),
    );
  let o = selected();
  if (o) {
    o.blend ??= "None";
    o.blendTurn ??= 45;
    o.mix ??= "Union";
    o.exclude ??= true;
  }
  $("right").innerHTML =
    (o
      ? "<small>SELECTED OBJECT</small><h2>" +
        esc(o.name) +
        "</h2>" +
        pair(B("o.lock", "Lock"), B("o.hide", "Hide")) +
        "<fieldset " +
        (o.lock ? "disabled" : "") +
        ' style="border:none;padding:0;margin:0;min-width:0">' +
        pair(O("x", "X", null, -500), O("y", "Y down", null, -500)) +
        (o.kind === "braille"
          ? btn("editBlock", "Edit block", "wide")
          : (o.caption ? btn("caption", "Edit raised text", "wide") : "") +
            (o.vector ? btn("nodes", "Edit path nodes", "wide") : "") +
            btn("storeSymbol", "Save as symbol", "wide") +
            pair(
              O("w", "Width"),
              O("h", "Height"),
              O("angle", "Angle °", "raw", -360, 360),
              O("z", "Relief"),
            ) +
            (o.levels
              ? "<p>Stepped relief · " +
                o.levels +
                " levels. Rise controls the highest possible step.</p>" +
                B("o.flip", "Mirror")
              : O("pattern", "Texture", patterns) +
                fold(
                  "Texture & outline",
                  pair(
                    O("pitch", "Pitch"),
                    O("width", "Feature"),
                    O("density", "Density", "raw", 0.1, 5),
                    O("turn", "Angle °", "raw", -360, 360),
                    O("clear", "Inset", null, 0),
                    O("line", "Stroke"),
                  ) +
                    B("o.stroke", "Outline only") +
                    O("blend", "Second pattern", [
                      "None",
                      ...patterns.slice(1).filter((v) => v != "Grooves"),
                    ]) +
                    O("mix", "Blend operation", [
                      "Union",
                      "Subtract",
                      "Intersect",
                    ]) +
                    O("blendTurn", "Second angle offset °", "raw", -360, 360) +
                    B("o.exclude", "Clear pattern around Braille") +
                    btn("textureSave", "Save texture") +
                    btn("textureLoad", "My textures"),
                ) +
                pair(B("o.flip", "Mirror"), B("o.cut", "Engrave")))) +
        pair(
          ...[
            "center",
            "duplicate",
            "copy",
            "paste",
            "up",
            "down",
            "remove",
          ].map((k) => btn(k, { up: "Earlier", down: "Later" }[k] || k)),
        ) +
        "</fieldset>" +
        btn("done", "Finish object", "wide")
      : "") +
    "<small>02 &nbsp; SIZE &amp; FIT</small>" +
    F("shape", "Base", [
      "Rounded",
      "Rectangle",
      "Square",
      "Circle",
      "Oval",
      "Capsule",
      "Hexagon",
      "Shield",
      "Key tag",
      ...(p.outline ? ["Custom"] : []),
    ]) +
    pair(F("W", "Width", null, 5), F("H", "Height", null, 5)) +
    B("auto", "Expand to fit content") +
    F("mount", "Mount", [
      "Adhesive",
      "Pair",
      "Ring",
      "Countersunk",
      "Tie slots",
      "Registration",
      "Adhesive recess",
      "Magnet",
    ]) +
    (p.mount != "Adhesive"
      ? pair(
          F("hole", "Diameter"),
          F("inset", "Inset"),
          F("dy", "Y offset", null, -200),
          F("depth", "Pocket depth"),
        )
      : "") +
    pair(F("color", "Base", "color"), F("ink", "Relief", "color")) +
    F("preset", "Dot preset", [
      "Everyday",
      "Learning",
      "US signage",
      "Experimental",
    ]) +
    (advanced()
      ? fold(
          "Base & typography",
          pair(
            F("t", "Thickness"),
            F("r", "Radius", null, 0),
            F("border", "Border", null, 0),
            F("bh", "Rise"),
            F("bevel", "Bevel", null, 0),
            N("space", "Tracking", 0, 10),
          ),
        ) +
        fold(
          "Braille geometry",
          pair(
            F("d", "Diameter"),
            F("h", "Rise"),
            N("curve", "Curvature", 0.5, 2),
            F("pitch", "Dot pitch"),
            F("cell", "Cell pitch"),
            F("line", "Line pitch"),
            F("edge", "Margin"),
            F("gap", "Text gap"),
            F("bx", "X", null, -500),
            ...(p.print ? [] : [F("by", "Y down", null, -500)]),
          ) + btn("reset", "Restore preset"),
        ) +
        fold(
          "Manufacturing",
          btn("printer", "Printer calibration", "wide") +
            btn("cube", "20 mm reference STL", "wide") +
            "<p>" +
            esc(p.machine?.name || "Default printer") +
            " · 20 mm reference</p>" +
            F("material", "Filament", ["PLA", "PETG", "ABS", "TPU"]) +
            pair(
              F("layer", "Layer"),
              F("nozzle", "Nozzle"),
              F("bed", "Plate side", null, 20),
              F("kerf", "Kerf", null, 0),
              N("price", "USD / kg", 0),
              N("density", "g / cm³"),
              N("flow", "mm³ / sec"),
            ) +
            B("multi", "Split 3MF at face") +
            B("mirror", "Mirror tool output"),
        )
      : "<p>Switch to Advanced for dot, base and printer settings.</p>") +
    '<small>03 &nbsp; CHECK &amp; MAKE</small><div tabindex="-1" id="checks" role="status"></div>' +
    btn("complete", "Download complete project", "primary wide") +
    btn("stl", "Download STL", "wide") +
    btn("fitshop","Fitted labels & holders","wide") +
    "<p>Verify the print by touch. No regulatory certification.</p>";
  update();
}
function checkpoint() {
  undo.push(copy(p));
  if (undo.length > 50) undo.shift();
  redo = [];
}
function replace(q, i = -1) {
  checkpoint();
  p = q;
  sel = i;
  panels();
}
function add(o) {
  if (p.text)
    o.y =
      Math.max(
        20,
        (result?.p.layout.h || 8) / 2 + (result?.p.by || 0) + p.gap + 1,
      ) +
      o.h / 2;
  if (
    o.kind === "braille" ||
    p.objects.some((x) => x.kind === "braille" && !x.hide)
  ) {
    let bottom = Math.max(
      ...p.objects
        .filter((o) => !o.hide)
        .map((a) => a.y + Math.hypot(a.w, a.h) / 2),
      -Infinity,
    );
    o.y = Math.max(o.y, bottom + p.gap + o.h / 2 + 1);
  }
  replace({ ...p, objects: [...p.objects, o] }, p.objects.length);
}
function preset() {
  let def = fresh();
  for (let k of ["d", "h", "curve", "pitch", "cell", "line", "edge", "gap"])
    p[k] = def[k];
  if (p.preset == "US signage") p.edge = p.gap = 9.5;
  if (p.preset == "Learning") {
    p.cell = 6.5;
    p.h = 0.8;
  }
}
function announce(s) {
  $("status").textContent = s;
  if (prefs.speech && window.speechSynthesis) {
    speechSynthesis.cancel();
    speechSynthesis.speak(new SpeechSynthesisUtterance(s));
  }
}
const workerURL = URL.createObjectURL(
  new Blob([kernel], { type: "text/javascript" }),
);
function compute(q, live = false) {
  return new Promise((resolve, reject) => {
    let w = new Worker(workerURL);
    if (live)
      job = {
        terminate() {
          clearTimeout(timeout);
          w.terminate();
        },
      };
    let timeout = setTimeout(
      () => end({ error: "Geometry timeout. Simplify the design." }),
      30000,
    );
    function end(r) {
      clearTimeout(timeout);
      w.terminate();
      r.error ? reject(Error(r.error)) : resolve({ ...r, p: q });
    }
    w.onerror = (e) => end({ error: e.message || "Worker unavailable" });
    w.onmessage = (e) => end(e.data);
    w.postMessage(q);
  });
}
function showFlat() {
  $("model").hidden = flat;
  $("flat").hidden = !flat;
  $("dim2").classList.toggle("active", flat);
  $("dim3").classList.toggle("active", !flat);
  $("views").innerHTML = flat
    ? '<label>Snap<select id="snap">' +
      opts(["Grid", "Objects", "Free"], prefs.snap || "Grid") +
      "</select></label><p>Select a graphic to move it. Orange resizes, white rotates. Use position fields for precise edits.</p>"
    : [
        "fit",
        "top",
        "front",
        "side",
        "bottom",
        "projection",
        "wire",
        "section",
        "rake",
        "normal",
        "+",
        "-",
        "←",
        "↑",
        "↓",
        "→",
      ]
        .map((k) => btn("view" + k, k))
        .join("");
  if (flat) {
    attachHandles();
    $("snap").onchange = (e) => {
      prefs.snap = e.target.value;
      write("prefs", prefs);
      attachHandles();
    };
  }
  if (prefs.mode != "Linear" && !flat && result)
    try {
      display($("model"), result.p, result);
    } catch {
      flat = true;
      showFlat();
      announce("3D unavailable. Showing exact outlines.");
    }
}
let generation=0;
function update() {
  const current=++generation;
  clearTimeout(timer);
  job?.terminate();
  result = null;
  let q;
  $("board").style.visibility = "hidden";
  $("estimate").textContent = "";
  $("inspect").textContent = "";
  $("count").textContent = "";
  renderProof($("proof"));
  $("cells").textContent = "";
  $("checks").textContent = "Checking…";
  document
    .querySelectorAll("[data-do=undo],[data-do=redo]")
    .forEach(
      (b) => (b.disabled = !(b.dataset.do == "undo" ? undo : redo).length),
    );
  function fail(e) {
    $("checks").innerHTML =
      '<b class="warn">Export blocked</b><br>' +
      esc(e.message) +
      (e.message.includes("crowds Braille")
        ? btn("clearance", "Preview clearance fix")
        : e.message.includes("margin") || e.message.includes("mount")
          ? btn("fix", "Preview fit")
          : "");
    announce(e.message);
  }
  if (
    document.querySelector("main input:invalid") ||
    [...document.querySelectorAll('main input[type="number"]')].some(
      (el) => el.value === "",
    )
  )
    return fail(Error("Correct the highlighted numerical range."));
  write("draft", p);
  try {
    q = prepare(copy(p));
    renderProof($("proof"), q.proof);
    let { rows, dots, w, h } = q.layout;
    $("cells").textContent = q.transcript || "No Braille";
    for (let b of q.objects.filter((b) => b.kind === "braille" && !b.hide)) {
      const d = document.createElement("div");
      d.className = "proof";
      renderProof(d, b.proof);
      $("proof").append(d);
    }
    rows = q.zones.flatMap((z) => z.rows);
    dots = q.zones.flatMap((z) => z.dots);
    $("count").textContent =
      rows.join("").length + " cells · " + dots.length + " dots";
    $("inspect").innerHTML =
      "<p>" +
      rows
        .map((row) =>
          [...row]
            .map(
              (x) =>
                range(6)
                  .filter((i) => x.charCodeAt(0) & (1 << i))
                  .map((i) => i + 1)
                  .join("") || "blank",
            )
            .join(" / "),
        )
        .join("<br>") +
      "</p>Dot edge gaps (mm) · within cell " +
      fmt(q.gaps[0]) +
      " · between cells " +
      fmt(q.gaps[1]) +
      " · between rows " +
      fmt(q.gaps[2]) +
      "<br>Reading block " +
      measure(w) +
      " × " +
      measure(h) +
      " " +
      prefs.unit +
      " centered at " +
      measure(q.bx) +
      ", " +
      measure(q.by) +
      " · Minimum rectangular base " +
      q.min.join(" × ") +
      " mm. Margin " +
      q.edge +
      " mm. Origin at center, Y down." +
      q.objects
        .map(
          (o) =>
            "<p>" +
            esc(o.name) +
            " at " +
            fmt(o.x) +
            ", " +
            fmt(o.y) +
            " mm · " +
            fmt(o.w) +
            " × " +
            fmt(o.h) +
            " mm · " +
            o.angle +
            "°</p>",
        )
        .join("");
  } catch (e) {
    return fail(e);
  }
  timer = setTimeout(async () => {
    try {
      let r = await compute(q, true);
      if(current!==generation)return;
      result = r;
      $("board").style.visibility = "";
      $("flat").innerHTML = drawing(q, r).svg;
      $("badge").textContent = q.mirror ? "MIRRORED TOOL" : "";
      $("dimensions").textContent =
        [q.printW, q.printH, r.height].map(measure).join(" × ") +
        " " +
        prefs.unit;
      let issues = q.issues.concat(r.alerts);
      $("checks").innerHTML =
        "<b>Passed · one connected solid</b><br>" +
        $("dimensions").textContent +
        issues.map((s) => '<p class="warn">' + esc(s) + "</p>").join("") +
        "<br>Advisory · Proofread before use.";
      let mass = (r.volume * q.density) / 1000;
      $("estimate").textContent =
        q.material +
        " · " +
        mass.toFixed(1) +
        " g · $" +
        ((mass * q.price) / 1000).toFixed(2) +
        " · ~" +
        Math.ceil(r.volume / q.flow / 60) +
        " min (solid)";
      showFlat();
      announce(
        (storage ? "Draft saved" : "Storage unavailable") +
          " · " +
          issues.length +
          " warnings",
      );
    } catch (e) {
      if(current===generation)fail(e);
    }
  }, 150);
}
function modal(title, html) {
  $("content").oninput = null;
  $("title").textContent = title;
  $("notice").textContent = "";
  $("content").innerHTML = html;
  if (!$("dialog").open) $("dialog").showModal();
}
function close() {
  $("dialog").close();
}
function error(e) {
  if ($("dialog").open) $("notice").textContent = e.message;
  else announce(e.message);
}
document.addEventListener("input", (e) => {
  let el = e.target,
    key = el.dataset.key;
  if (!key) return;
  let [a, b] = key.split("."),
    obj = b ? (a == "o" ? selected() : prefs) : p,
    k = b || a;
  if (!el.validity.valid || (el.type == "number" && !el.value)) {
    update();
    return;
  }
  let v =
    el.type == "checkbox"
      ? el.checked
      : el.type == "number"
        ? +(+el.value * Number(el.dataset.factor)).toFixed(5)
        : el.value;
  if (
    key == "mirror" &&
    v &&
    !confirm(
      "Mirror the entire reading face for a tool? A direct print will read backwards.",
    )
  ) {
    el.checked = false;
    return;
  }
  if (obj != prefs) checkpoint();
  if (a == "o" && obj.group && ["x", "y"].includes(k))
    for (let item of p.objects)
      if (!item.lock && item != obj && item.group == obj.group)
        item[k] += v - obj[k];
  obj[k] = v;
  if (obj == prefs) write("prefs", prefs);
  if (k == "grade") {
    const old = undo.at(-1);
    if (v == 3) {
      p.print = false;
      if (old.grade != 3) {
        p.readGrade = +old.grade;
        try {
          p.text = old.text
            .split("\n")
            .map((s) => translate(s, old.grade))
            .join("\n");
          p.sourceText = old.text;
        } catch {
          p.sourceText = undefined;
        }
      }
    } else if (old.grade == 3) {
      try {
        p.text = review(old).reading;
      } catch {}
      p.sourceText = undefined;
    }
  }
  if (k == "wrap" && !Number.isInteger(v)) {
    obj[k] = Math.max(1, Math.round(v));
    el.value = obj[k];
  }
  if (k == "material")
    p.density = { PLA: 1.24, PETG: 1.27, ABS: 1.04, TPU: 1.21 }[v];
  if (k == "material")
    document.querySelector("[data-key=density]").value = p.density;
  if (k == "preset" && v != "Experimental") preset();
  if (
    ["mount", "grade", "lock", "print", "preset", "unit", "theme"].includes(k)
  )
    panels();
  else update();
  if (!el.isConnected)
    document
      .querySelector('[data-key="' + key + '"]')
      ?.focus({ preventScroll: true });
  if (obj == prefs) document.documentElement.style.fontSize = prefs.size + "%";
  document.documentElement.classList.toggle("large",prefs.size>140 && innerWidth < 10.4*prefs.size);
});
$("mode").onchange = (e) => {
  prefs.mode = e.target.value;
  write("prefs", prefs);
  panels();
};
$("dim2").onclick = () => {
  flat = true;
  showFlat();
};
$("dim3").onclick = () => {
  flat = false;
  showFlat();
};
function attachHandles() {
  if (!flat || !result) return;
  let svg = $("flat").querySelector("svg");
  handles(svg, p, sel, prefs.snap || "Grid", (i, draft) => {
    sel = i;
    if (draft) {
      checkpoint();
      const old = p.objects[i];
      if (old.group)
        for (let b of p.objects)
          if (!b.lock && b !== old && b.group === old.group) {
            b.x += draft.x - old.x;
            b.y += draft.y - old.y;
          }
      p.objects[i] = draft;
    }
    panels();
  });
}
function download(name, data) {
  let a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([data]));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
async function png(svg) {
  let im = new Image();
  im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  await im.decode();
  let c = document.createElement("canvas");
  c.width = 1600;
  c.height = Math.min(4000, (1600 * im.height) / im.width);
  c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
  return new Uint8Array(
    await (await new Promise((r) => c.toBlob(r))).arrayBuffer(),
  );
}
function forExport(p){
 const project=copy(p)
 if(project.transcription){
 try{if(!report(project).record)delete project.transcription}
 catch{delete project.transcription}
 }
 return project
}
async function output(k) {
  if (!result) throw Error("Wait for checks or correct errors first.");
  let r = result,
    q = r.p,
    project = forExport(p),
    files = {},
    name = p.name.replace(/[^a-z0-9_-]/gi, "-") || "label",
    tool = drawing(q, r, true);
  for (let [key, get] of Object.entries({
    stl: () => stl(r.data),
    "3mf": () => mf(r.parts.length ? r.parts : [r.data], q, r.parts.length > 1),
    svg: () => drawing(q, r).svg,
    png: () => png(drawing(q, r).svg),
    pdf: () => pdf(q, r),
    dxf: () => tool.dxf,
    txt: () => q.transcript,
  })) {
    if (k != key && k != "complete" && k != "portable") continue;
    try {files["label." + key] = await get()}
    catch(e){
      if(key!=="png"||k==="png")throw e
      files["Preview.txt"]="PNG preview unavailable. Open label.svg for the vector preview."
    }
    if (k == key) return download(name + "." + key, files["label." + key]);
  }
  files["project.json"] = JSON.stringify(project, null, 2);
  files["layers.svg"] = tool.svg;
  files["passport.json"] = JSON.stringify(
    {
      ...project,
      version: "2.0.0-rc.2",
      dimensions: [q.printW, q.printH, r.height],
      nominal: [q.W, q.H, r.nominalHeight],
      scale: q.scale,
      engine,
      proof: q.proof,
      rows: q.zones.map((b) => b.rows),
      method: "FDM / layered guides",
      status: "Connected solid",
      issues: q.issues.concat(r.alerts),
    },
    null,
    2,
  );
  files["BOM.csv"] =
    "Material,solid grams,estimated USD\n" +
    q.material +
    "," +
    fmt((r.volume * q.density) / 1000) +
    "," +
    fmt((r.volume * q.density * q.price) / 1e6);
  files["Assembly.txt"] =
    "BrailleForm • " +
    (q.mirror ? "MIRRORED TOOL" : "Reading face up") +
    "\n" +
    q.issues.concat(r.alerts).join("\n") +
    "\n1. Compare label.txt and label.svg to the intended message with a reader.\n2. Slice 1:1 in mm, flat back down. Nozzle " +
    q.nozzle +
    " mm, layer " +
    q.layer +
    " mm. Inspect the first dot layer at " +
    fmt(q.t * q.scale[2]) +
    " mm. Keep split objects registered.\n3. For sheet guides print label.pdf actual size. Separate CUT, RAISE, BORDER and ENGRAVE paths by group. Kerf applied to CUT only. BACK is a rear pocket reference. DOTS are locations only. Use rounded inserts. Align and bond layers, keeping holes open.\n4. Measure base, dome diameter " +
    q.d +
    ", rise " +
    q.h +
    ", pitch " +
    q.pitch +
    ", cell " +
    q.cell +
    ", line " +
    q.line +
    " mm. Check gaps, attachment and edges. Record tactile reading and errors before use. No certification.";
  files["Assembly.txt"] +=
    "\nPrinter XYZ scale already applied to meshes: " +
    q.scale.map((v) => v.toFixed(6)).join(", ") +
    ". PDF, SVG and DXF remain nominal.";
  files["transcription.json"]=JSON.stringify(report(project),null,2);
  if(k==="portable")return portable(files,project,prefs,download)
  download(name + ".zip", zip(files));
}
function projects() {
  let arr = read("history", []);
  modal(
    "Projects",
    F("name", "Project name", "text") +
      pair(
        btn("save", "Save revision"),
        btn("saveas", "Save as"),
        btn("duplicateProject", "Duplicate"),
        btn("json", "Download JSON"),
      ) +
      '<label>Open JSON or BrailleForm ZIP<input type="file" id="open" accept=".json,.zip"></label><h3>Recent revisions</h3>' +
      arr
        .map(
          ({ p, time, thumb }, i) =>
            '<button class="wide" data-do="load' +
            i +
            '">' +
            (thumb ? '<img alt="" width="55" src="' + esc(thumb) + '"> ' : "") +
            esc(p.name + " · " + time) +
            "</button>",
        )
        .join(""),
  );
  $("open").onchange = async (e) => {
    try {
      let f = e.target.files[0];
      if (f.size > 25000000) throw Error("Maximum file size 25 MB.");
      const loadId=generation
      let raw = f.name.toLowerCase().endsWith(".zip")
        ? strFromU8(
            unzipSync(new Uint8Array(await f.arrayBuffer()), {
              filter: (x) =>
                x.name == "project.json" && x.originalSize < 4000000,
            })["project.json"],
          )
        : await f.text();
      if(!raw)throw Error("This archive has no readable project.json under 4 MB. For a lesson, extract the numbered JSON first.")
      let data = JSON.parse(raw);
      if (
        ![1, 2].includes(data.schema) ||
        !Array.isArray(data.objects) ||
        typeof data.text != "string"
      )
        throw Error("Expected BrailleForm schema 1 or 2.");
      for (let [k, v] of Object.entries(fresh()))
        if (typeof data[k] !== typeof v && k != "grade")
          throw Error("Invalid " + k);
      for (let o of data.objects)
        if (!o || !Array.isArray(o.paths) || typeof o.name != "string")
          throw Error("Invalid layer.");
      if (
        !/^#[a-f0-9]{6}$/i.test(data.color) ||
        !/^#[a-f0-9]{6}$/i.test(data.ink) ||
        ![1,2,3,4,5,6,7].includes(+data.grade) ||
        !Number.isInteger(data.wrap) ||
        data.wrap < 1 ||
        data.wrap > 100 ||
        !["PLA", "PETG", "ABS", "TPU"].includes(data.material)
      )
        throw Error("Invalid settings.");
      for (let o of data.objects) {
        if (
          ![o.w, o.h, o.x, o.y, o.angle, o.z].every(Number.isFinite) ||
          o.w <= 0 ||
          o.h <= 0 ||
          o.z <= 0
        )
          throw Error("Invalid layer dimensions.");
        if (
          o.kind === "braille" &&
          (!Number.isInteger(o.wrap) || o.wrap < 1 || o.wrap > 100)
        )
          throw Error("Invalid reading block.");
      }
      if(data.text.length>4096||data.objects.length>1500)throw Error("Project exceeds supported text or layer count.")
      if(data.readGrade!=null&&![1,2,4,5,6,7].includes(+data.readGrade))throw Error("Invalid interpretation table.")
      if(typeof data.sourceText!=="undefined"&&typeof data.sourceText!=="string")throw Error("Invalid manual source text.")
      for(const o of data.objects){
        if(o.kind==="braille")table(o.grade)
        for(const ring of o.paths){
          if(!Array.isArray(ring)||ring.length<3||ring.some(pt=>!Array.isArray(pt)||pt.length!==2||!pt.every(Number.isFinite)))throw Error("Invalid outline coordinates.")
        }
      }
      if(loadId!==generation||!e.target.isConnected||!$("dialog").open)return
      replace(data);
      close();
    } catch (e) {
      error(e);
    }
  };
}
function save() {
  let arr = read("history", []);
  arr.unshift({
    p,
    time: new Date().toLocaleString(),
    thumb: result
      ? "data:image/svg+xml," +
        encodeURIComponent(drawing(result.p, result).svg)
      : "",
  });
  if (write("history", arr.slice(0, 16))) {
    close();
    announce("Revision saved locally");
  }
}
function batchMenu() {
  modal(
    "Batch labels",
    '<label>Collection<select id="collection">' +
      opts(Object.keys(kits)) +
      '</select></label><label>CSV or spreadsheet paste · text, quantity, width in mm<textarea id="list" rows="7">' +
      kits.Kitchen.split(" ").join("\n") +
      '</textarea></label><input type="file" aria-label="Load CSV" id="csv" accept=".csv,.txt">' +
      pair(
        '<label>Sequence prefix<input id="prefix" value="Room "></label>',
        '<label>Count<input id="number" type="number" value="25"></label>',
      ) +
      btn("sequence", "Use sequence") +
      "<p>Uses current settings. Shape collection replaces the graphics. Up to 100 items per run.</p>" +
      pair(
        btn("plan", "Preview plates"),
        btn("batchzip", "Make batch ZIP", "primary"),
      ) +
      '<div id="plan"></div>',
  );
  $("csv").onchange = async (e) =>
    ($("list").value = await e.target.files[0].text());
  $("collection").onchange = (e) =>
    ($("list").value = kits[e.target.value].split(" ").join("\n"));
}
function calibrationCube() {
  return {
    ...fresh(),
    name: "20 mm XYZ reference",
    shape: "Rectangle",
    W: 20,
    H: 20,
    t: 20,
    auto: false,
    text: "",
    print: false,
  };
}
async function calibrationFiles(files) {
  const targets = [
    calibrationCube(),
    ...[0.65, 0.75, 0.85].map((h) => ({
      ...fresh(),
      text: "Tea",
      print: false,
      W: 50,
      H: 24,
      h,
      preset: "Experimental",
      name: "Tea-" + Math.round(h * 100),
    })),
  ];
  for (let raw of targets) {
    const r = await compute(prepare(copy(raw)));
    const path = "calibration/" + raw.name;
    files[path + ".stl"] = stl(r.data);
    files[path + ".json"] = JSON.stringify(raw, null, 2);
  }
  files["calibration/Instructions.txt"] =
    "Uncompensated specimens. Print the 20 mm cube at 100 percent. Mark X and Y on the build plate before removal. Measure after cooling, then enter XYZ in Advanced > Manufacturing > Printer calibration.\nTea-65, Tea-75 and Tea-85 have the same text and dot pitch. Dot rises are 0.65, 0.75 and 0.85 mm. Randomize the order and record recognition, comfort and confusion without disclosing the values. These specimens are separate from the numbered plate.";
}
function samples() {
  return range(10).map((i) => {
    let q = {
      ...fresh(),
      text: String(i + 1),
      W: 68,
      H: 36,
      bx: -20,
      print: false,
      objects: [{ ...letter(String(i + 1), 6), x: 0, y: -10 }],
    };
    let a = (name, w, h, z, x = 15, y = 2, props = {}) =>
      q.objects.push({ ...figure(name), x, y, w, h, z, ...props });
    q.name = [
      "Dome A",
      "Dome B",
      "Raised letter",
      "Line widths",
      "Heights",
      "Texture",
      "Symbol",
      "Border",
      "Mount",
      "Gauge",
    ][i];
    if (i < 2) {
      q.d = i ? 1.6 : 1.5;
      q.h = i ? 0.85 : 0.65;
      q.preset = "Experimental";
    }
    if (i == 2) q.objects.push({ ...letter("A", 12), x: 14 });
    if (i == 3 || i == 4)
      for (let j = 0; j < 3; j++)
        a(
          "Line",
          16,
          i == 3 ? 0.6 + j * 0.4 : 2,
          i == 4 ? 0.4 + j * 0.4 : 0.8,
          15,
          -6 + 6 * j,
        );
    if (i == 5)
      a("Rectangle", 20, 20, 0.7, 16, 0, {
        pattern: $("sampleTexture").value,
        pitch: 4,
      });
    if (i == 6) a("Star", 16, 16, 0.8);
    if (i == 7) q.border = 1;
    if (i == 8) {
      q.mount = "Ring";
      q.inset = 6;
      q.bx = -13;
    }
    if (i == 9) {
      a("Rectangle", 10, 10, 1, 10);
      for (let j = 0; j < 3; j++)
        a("Line", 1, 10, 0.8, 18 + j * 1.5 + j * j * 0.25);
    }
    return q;
  });
}
function plan(kit) {
  let projects = kit
    ? samples()
    : $("list")
        .value.split(/\r?\n/)
        .filter((s) => s.trim())
        .flatMap((line, i) => {
          if (i == 0 && /^text[,\t]/i.test(line)) return [];
          let m = line.match(
            /^(?:"((?:[^"]|"")*)"|([^,\t]*))(?:[,\t](\d*))?(?:[,\t]([\d.]*))?$/,
          );
          if (
            !m ||
            +(m[3] || 1) > 100 ||
            +(m[3] || 1) < 1 ||
            (m[4] && !Number(m[4]))
          )
            throw Error("Check CSV row " + (i + 1));
          let s = (m[1] ?? m[2]).replaceAll('""', '"'),
            shape =
              $("collection").value == "Shapes" &&
              kits.Shapes.split(" ").includes(s);
          return range(+(m[3] || 1)).map(() => ({
            ...copy(p),
            name: s,
            text: shape ? "" : s,
            objects: shape ? [figure(s)] : copy(p.objects),
            W: +m[4] || p.W,
          }));
        });
  if (!projects.length || projects.length > 100)
    throw Error("Use 1–100 items.");
  let x = 2,
    y = 2,
    row = 0,
    plate = 1;
  return projects.map((raw) => {
    let q = prepare(copy(raw)),
      { printW: W, printH: H } = q;
    if (Math.max(W, H) + 4 > p.bed)
      throw Error("Too large for plate: " + q.name);
    if (x + W + 2 > p.bed) {
      x = 2;
      y += row + 3;
      row = 0;
    }
    if (y + H + 2 > p.bed) {
      plate++;
      x = y = 2;
      row = 0;
    }
    let item = { raw, q, plate, x: x + W / 2, y: y + H / 2 };
    x += W + 3;
    row = Math.max(row, H);
    return item;
  });
}
async function batch(kit, make) {
  let all = plan(kit);
  $("plan").innerHTML =
    "<h3>" +
    all.length +
    " items · " +
    all.at(-1).plate +
    " plates</h3>" +
    all
      .map(
        ({ plate, q, x, y }, i) =>
          "<p>" +
          (i + 1) +
          ". " +
          esc(q.name) +
          " · " +
          fmt(q.printW) +
          " × " +
          fmt(q.printH) +
          " · Plate " +
          plate +
          " at " +
          fmt(x) +
          ", " +
          fmt(y) +
          "</p>",
      )
      .join("");
  if (!make) return;
  let files = {},
    plates = {},
    i = 0;
  for (let { raw, q, plate, x, y } of all) {
    $("notice").textContent = "Building " + ++i + " / " + all.length;
    let r = await compute(q),
      m = r.data;
    files[i + ".json"] = JSON.stringify(raw);
    files[i + ".stl"] = stl(m);
    files[i + ".txt"] = [q.name, q.transcript, ...q.issues, ...r.alerts].join(
      "\n",
    );
    if (kit && i == 1) files["worksheet.pdf"] = pdf(q, r, true);
    for (let j = 0; j < m.v.length; j += 3) {
      m.v[j] += x;
      m.v[j + 1] += y;
    }
    (plates[plate] ??= []).push(m);
  }
  for (let [k, list] of Object.entries(plates))
    files["plate-" + k + ".3mf"] = mf(list, { ...p, ink: p.color });
  if (kit) await calibrationFiles(files);
  download(kit ? "Discovery.zip" : "Labels.zip", zip(files));
  $("notice").textContent = "Archive ready. Review individual notes.";
}
document.addEventListener("click", async (e) => {
  let k = e.target.closest("button")?.dataset.do;
  if (!k || (busy && k != "close")) return;
  try {
    let o = selected();
    if (k == "close") return close();
    if(k==="reviewDesk")return reviewDesk(p,{modal,download,esc,replace,close})
    if(k==="people")return profiles(p,prefs,{modal,download,esc,read,write,apply(q,a){close();Object.assign(prefs,a);write("prefs",prefs);replace(q)},bundle:()=>output("portable")})
    if(k==="learn")return workshop({modal,compute,download,read,write,esc,open(q){close();replace(q)}})
    if(k==="fitshop"){if(!result) throw Error("Finish the label checks first.");return fitting({modal,compute,download,q:result.p,project:forExport(p),save(settings){checkpoint();p.fit=settings;write("draft",p);}})}
    if (k.startsWith("view")) return view(k.slice(4));
    if (k == "focus") {
      document.body.classList.toggle("focus");
      return;
    }
    if (k == "undo" || k == "redo") {
      let a = k == "undo" ? undo : redo;
      if (a.length) {
        (a == undo ? redo : undo).push(copy(p));
        p = a.pop();
        sel = -1;
        panels();
      }
      return;
    }
    if (k == "printer")
      return printerMenu(p, {
        modal,
        read,
        write,
        replace,
        close,
        esc,
        download,
      });
    if (k == "projects") return projects();
    if (k == "save") return save();
    if (k == "saveas" || k == "duplicateProject") {
      let name = prompt("Name", p.name + " copy");
      if (name) {
        replace({ ...p, name, created: new Date().toISOString() });
        save();
      }
      return;
    }
    if (k.startsWith("load")) {
      replace(read("history", [])[+k.slice(4)].p);
      return close();
    }
    if (k == "json")
      return download("project.json", JSON.stringify(forExport(p), null, 2));
    if (k == "new")
      return replace({ ...fresh(), name: "Untitled", text: "", print: false });
    if (k == "access")
      return modal(
        "Accessibility",
        F("a.theme", "Theme", ["Light", "Dark", "Contrast"]) +
          F("a.unit", "Measurements", ["mm", "in"]) +
          N("a.size", "Type size %", 85, 200) +
          B("a.speech", "Speak status messages") +
          btn("contrast", "Black and white model") +
          "<p>Choose Linear in the toolbar for a canvas-free workflow. Inspect dots under Translation.</p>",
      );
    if (k == "contrast") {
      replace({ ...p, color: "#000000", ink: "#ffffff" });
      return close();
    }
    if (k == "help")
      return modal(
        "Make the world easier to feel.",
        "<p>BrailleForm v2.0.0-rc.2 · Makers Beyond Borders</p><p>Choose a template, type a label, choose a mount and size, then inspect dots and checks before exporting. Use Advanced for printer settings. Use Linear to work entirely with forms.</p><p>Drag to orbit, scroll to zoom, right drag to pan. In 2D, select and drag a graphic. Choose Grid, Objects or Free. Orange resizes and white rotates. Use Vector path for filled SVGs or Trace image for photos. X and Y give exact positions.</p><p>Everyday and Learning are experimental FDM defaults. US signage uses dimensional references from 2010 ADA §703.3 only. Verify every translation with a qualified reader. Never rely on untested labels for critical information.</p><p>Offline after cache installation on HTTPS. Projects stay in this browser. Save JSON before clearing data. Material and time assume a solid part and constant flow.</p>",
      );
    if (k == "templates") {
      let fav = read("favorites", []);
      return modal(
        "Choose a template",
        Object.entries({ Favorites: fav.join("|"), ...categories })
          .map(([cat, list]) =>
            !list
              ? ""
              : "<h3>" +
                cat +
                "</h3>" +
                list
                  .split("|")
                  .map(
                    (s) =>
                      '<div class="row">' +
                      btn("template" + names.indexOf(s), s) +
                      '<button aria-label="Favorite ' +
                      s +
                      '" data-do="fav' +
                      names.indexOf(s) +
                      '">' +
                      (fav.includes(s) ? "★" : "☆") +
                      "</button></div>",
                  )
                  .join(""),
          )
          .join(""),
      );
    }
    if (k.startsWith("fav")) {
      let v = names[+k.slice(3)],
        a = read("favorites", []);
      write("favorites", a.includes(v) ? a.filter((x) => x != v) : [...a, v]);
      e.target.textContent = a.includes(v) ? "☆" : "★";
      return;
    }
    if (k.startsWith("template")) {
      replace(template(+k.slice(8)));
      return close();
    }
    if (k == "dots") {
      let rows = [
        ...p.text.split("\n").map((s) => translate(s, p.grade)),
        ...p.objects
          .filter((o) => o.kind === "braille" && !o.hide)
          .flatMap((o) => [
            "",
            ...o.text.split("\n").map((s) => translate(s, o.grade)),
          ]),
      ];
      return download("cells.txt", (p.text ? rows : rows.slice(2)).join("\n"));
    }
    if (k == "manual") return editCells(p, { modal, close, replace, btn });
    if (k == "clearance") {
      const proposed = copy(p);
      const q = prepare(copy(proposed));
      let moved = 0,
        delta = 0;
      for (let o of proposed.objects) {
        if (o.lock || o.hide) continue;
        const a = (o.angle * Math.PI) / 180,
          w = Math.abs(o.w * Math.cos(a)) + Math.abs(o.h * Math.sin(a)),
          h = Math.abs(o.h * Math.cos(a)) + Math.abs(o.w * Math.sin(a));
        const minY = (q.layout.h + h) / 2 + q.gap + 0.2;
        if (
          Math.abs(o.x - q.bx) < (q.layout.w + w) / 2 + q.gap &&
          Math.abs(o.y - q.by) < minY
        ) {
          delta = Math.max(delta, q.by + minY - o.y);
        }
      }
      if (!delta)
        throw Error("Check locked layers or adjust positions manually.");
      for (let o of proposed.objects)
        if (!o.lock && !o.hide) {
          o.y += delta;
          moved++;
        }
      proposed.auto = true;
      const r = await compute(prepare(copy(proposed)));
      if (
        confirm(
          "Move " +
            moved +
            " unlocked graphics down " +
            fmt(delta) +
            " mm? Checked base " +
            r.p.W +
            " × " +
            r.p.H +
            " mm. Undo is available.",
        )
      )
        replace(proposed);
      return;
    }
    if (k == "fix") {
      let q = copy(p);
      q.auto = true;
      q.shape = "Rounded";
      q.bx = q.by = 0;
      let d = prepare(copy(q));
      if (
        confirm(
          "Center Braille on rounded base, expand to " +
            d.W +
            " × " +
            d.H +
            " mm minimum and recheck? Undo is available.",
        )
      )
        replace(q);
      return;
    }
    if (k == "reset") {
      checkpoint();
      preset();
      return panels();
    }
    if (k === "block" || k === "editBlock")
      return blockDialog(
        p,
        k === "editBlock" ? o : null,
        { modal, esc, btn },
        (draft) => {
          close();
          if (k === "block") return add(draft);
          checkpoint();
          Object.assign(o, draft, { x: o.x, y: o.y, group: o.group });
          panels();
        },
      );
    let studioUI = {
      modal,
      read,
      write,
      esc,
      opts,
      download,
      add,
      close,
      announce,
    };
    if (k === "symbols") return catalog(studioUI);
    if (k === "storeSymbol") return storeSymbol(o, studioUI);
    if (k === "vector" || k === "nodes")
      return vectorEditor(studioUI, k === "nodes" ? o : null, (shape) => {
        close();
        if (k === "vector") return add(shape);
        checkpoint();
        Object.assign(o, { vector: shape.vector, paths: shape.paths });
        panels();
      });
    if (k === "textureSave") {
      let name = prompt("Texture name", o.pattern + " · " + o.pitch + " mm");
      if (!name) return;
      let fields = [
        "pattern",
        "pitch",
        "density",
        "width",
        "clear",
        "turn",
        "blend",
        "blendTurn",
        "mix",
        "exclude",
        "z",
      ];
      let settings = Object.fromEntries(fields.map((k) => [k, o[k]]));
      if (
        write("textures", [
          { name, settings },
          ...read("textures", []).filter((t) => t.name !== name),
        ])
      )
        announce("Texture saved");
      return;
    }
    if (k === "textureLoad") {
      let entries = read("textures", []);
      return modal(
        "My textures",
        entries.length
          ? entries
              .map(({ name }, i) => btn("applyTexture" + i, name, "wide"))
              .join("")
          : "Save a texture from a selected graphic first.",
      );
    }
    if (k.startsWith("applyTexture")) {
      checkpoint();
      Object.assign(o, read("textures", [])[+k.slice(12)].settings);
      close();
      return panels();
    }
    if (k == "sketch") return sketch(modal, add, close);
    if (k == "arrange") {
      if (!p.objects.length) throw Error("Add graphics first.");
      return modal(
        "Arrange graphics",
        "<p>Select visible graphics. Subtract cuts later shapes out of the first. Boolean results use the first height and cut setting. Undo restores the source layers.</p>" +
          p.objects
            .map(
              (o, i) =>
                '<label><input type="checkbox" name="layers" value="' +
                i +
                '" ' +
                (o.lock ? "disabled" : "checked") +
                ">" +
                esc(o.name) +
                (o.group ? " · Group " + esc(o.group) : "") +
                "</label>",
            )
            .join("") +
          pair(
            ...[
              "Align X",
              "Align Y",
              "Distribute X",
              "Distribute Y",
              "Group",
              "Ungroup",
              "Union",
              "Subtract",
              "Intersect",
            ].map((x) => btn("arr" + x, x)),
          ),
      );
    }
    if (k.startsWith("arr")) {
      let a = [...document.querySelectorAll("[name=layers]:checked")].map(
          (el) => p.objects[+el.value],
        ),
        axis = k.endsWith("X") ? "x" : "y",
        id = String(Date.now()).slice(-4);
      if (!a.length) throw Error("Choose layers.");
      if (["arrUnion", "arrSubtract", "arrIntersect"].includes(k)) {
        if (
          a.length < 2 ||
          a.some(
            (x) =>
              x.kind === "braille" ||
              x.levels ||
              x.hide ||
              x.pattern !== "Smooth",
          )
        )
          throw Error(
            "Choose two or more visible smooth graphics. The first layer sets height and cut mode.",
          );
        let op = k.slice(3),
          { paths, area } = await compute({ op, items: a }),
          n = normalize(paths);
        let bounds = [0, 1].map((axis) =>
          paths
            .flat()
            .reduce(
              ([lo, hi], pt) => [
                Math.min(lo, pt[axis]),
                Math.max(hi, pt[axis]),
              ],
              [Infinity, -Infinity],
            ),
        );
        let [[x, X], [y, Y]] = bounds;
        let merged = {
          ...object(op, n.paths, X - x, Y - y),
          x: (x + X) / 2,
          y: -(y + Y) / 2,
          z: a[0].z,
          cut: a[0].cut,
        };
        let objects = p.objects.filter((x) => !a.includes(x));
        objects.splice(p.objects.indexOf(a[0]), 0, merged);
        try {
          await compute(prepare(copy({ ...p, objects })));
        } catch (e) {
          throw Error(
            e.message +
              " Source layers kept. Move tangent edges apart or resize the cutter.",
          );
        }
        close();
        replace({ ...p, objects }, objects.indexOf(merged));
        announce(op + " · " + fmt(area) + " square millimeters");
        return;
      }
      checkpoint();
      if (k == "arrGroup" || k == "arrUngroup")
        a.forEach((o) => (o.group = k == "arrGroup" ? id : ""));
      else if (k.includes("Align")) a.forEach((o) => (o[axis] = a[0][axis]));
      else if (a.length > 2) {
        a.sort((a, b) => a[axis] - b[axis]);
        let delta = (a.at(-1)[axis] - a[0][axis]) / (a.length - 1);
        a.forEach((o, i) => (o[axis] = a[0][axis] + i * delta));
      } else throw Error("Select at least three layers.");
      panels();
      return close();
    }
    if (k == "shapes")
      return modal(
        "Add graphic",
        '<div class="grid">' +
          [
            "Line",
            "Rectangle",
            "Rounded",
            "Circle",
            "Ellipse",
            "Triangle",
            "Diamond",
            "Hexagon",
            "Star",
            "Arrow",
          ]
            .map((x) => btn("shape" + x, x))
            .join("") +
          "</div>",
      );
    if (k.startsWith("shape")) {
      add(figure(k.slice(5)));
      return close();
    }
    if (k == "text" || k == "caption") {
      let s = prompt("Raised print", k == "caption" ? o.caption : "");
      if (s) {
        let a = letter(s, k == "caption" ? o.h : 8);
        a.caption = s;
        if (k == "text") add(a);
        else {
          checkpoint();
          Object.assign(o, { caption: s, name: s, w: a.w, paths: a.paths });
          panels();
        }
      }
      return;
    }
    if (k === "import")
      return imageStudio({ ...studioUI, btn, pair }, (paths) =>
        replace({ ...p, shape: "Custom", outline: paths }),
      );
    if (k.startsWith("select") || k == "done") {
      sel = k == "done" ? -1 : +k.slice(6);
      panels();
      $("right").querySelector("input,select")?.focus();
      return;
    }
    if (k == "copy") {
      clip = copy(o);
      return announce("Object copied");
    }
    if (k == "duplicate" || k == "paste") {
      let a = copy(k == "paste" ? clip : o);
      if (!a) throw Error("Copy a layer first.");
      if (a.kind === "braille") a.y += a.h + p.gap + 1;
      else a.x += 4;
      return replace({ ...p, objects: [...p.objects, a] }, p.objects.length);
    }
    if (["center", "remove", "up", "down"].includes(k)) {
      checkpoint();
      if (k == "center") o.x = 0;
      else if (k == "remove") {
        p.objects.splice(sel, 1);
        sel = -1;
      } else {
        p.objects.splice(sel, 1);
        sel = Math.max(
          0,
          Math.min(p.objects.length, sel + (k == "up" ? -1 : 1)),
        );
        p.objects.splice(sel, 0, o);
      }
      return panels();
    }
    if (k == "export")
      return modal(
        "Export project",
        "<p>" +
          esc($("checks").innerText) +
          "</p>" +
          btn("complete", "Download complete project", "primary wide") +
          '<div class="grid">' +
          ["stl", "3mf", "svg", "dxf", "pdf", "png", "txt", "json"]
            .map((x) => btn(x, x.toUpperCase()))
            .join("") +
          "</div><p>TXT contains Unicode Braille. The ZIP includes manufacturing layers, drawing, bill of materials, instructions and project passport.</p>",
      );
    if (k == "cube") {
      const r = await compute(prepare(calibrationCube()));
      return download("BrailleForm-20mm.stl", stl(r.data));
    }
    if (k == "batch") return batchMenu();
    if (k == "sequence") {
      $("list").value = range(Math.min(100, +$("number").value))
        .map((i) => $("prefix").value + (i + 1))
        .join("\n");
      return;
    }
    if (k == "kit")
      return modal(
        "Tactile discovery kit",
        '<p>Compare ten numbered test pieces. The ZIP also includes a separate 20 mm cube and three matched Tea specimens. IDs are in Braille. Print the worksheet in the ZIP and record recognition before discussing settings.</p><label>Sample texture<select id="sampleTexture">' +
          opts(patterns, "Waves") +
          "</select></label>" +
          btn("kitplan", "Preview") +
          btn("kitzip", "Download kit", "primary") +
          '<div id="plan"></div><label>Personal profile · preferred IDs and observations<textarea id="profile">' +
          esc(read("profile", "")) +
          "</textarea></label>" +
          btn("profile", "Save observations") +
          btn("reuse", "Apply profile") +
          "<p>Saves current print height, border and selected texture. Apply replaces the texture of unlocked graphics. Braille stays unchanged.</p>",
      );
    if (k == "reuse") {
      let saved = read("tactile", null);
      if (!saved) throw Error("Save a profile first.");
      replace({
        ...p,
        ...saved,
        objects: p.objects.map((o) =>
          o.lock || o.kind === "braille" || o.levels
            ? o
            : { ...o, pattern: saved.texture },
        ),
      });
      return close();
    }
    if (k == "profile") {
      write("tactile", {
        size: p.size,
        border: p.border,
        bh: p.bh,
        texture: $("sampleTexture").value,
      });
      if (write("profile", $("profile").value))
        $("notice").textContent = "Saved locally. Dot presets unchanged.";
      return;
    }
    busy = true;
    if (["plan", "batchzip", "kitplan", "kitzip"].includes(k))
      return await batch(k.startsWith("kit"), k.endsWith("zip"));
    await output(k);
  } catch (e) {
    error(e);
  } finally {
    busy = false;
  }
});
window.addEventListener("resize",()=>document.documentElement.classList.toggle("large",prefs.size>140 && innerWidth<10.4*prefs.size));
panels();
if (location.protocol != "file:" && "serviceWorker" in navigator)
  navigator.serviceWorker
    .register("./sw.js")
    .catch(() => announce("Offline cache unavailable"));
