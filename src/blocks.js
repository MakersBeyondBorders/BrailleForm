import { options } from "./languages";
import { layout } from "./braille";
import { review } from "./proof";
import { object } from "./graphics";
export function block(p, text, grade, wrap) {
  let settings = {
    ...p,
    text,
    grade,
    wrap,
    sourceText: undefined,
    readGrade: 1,
  };
  if (!Number.isInteger(wrap) || wrap < 1 || wrap > 100)
    throw Error("Choose 1 to 100 cells per line.");
  if (
    ![1, 2, 3, 4, 5, 6, 7].includes(+grade) ||
    typeof text !== "string" ||
    text.length > 1200
  )
    throw Error("Check the Braille block.");
  const l = layout(settings);
  if (!l.dots.length) throw Error("Each Braille block needs at least one dot.");
  return {
    ...object("Braille · " + text.slice(0, 36), [], l.w, l.h),
    kind: "braille",
    text,
    grade: +grade,
    wrap,
    layout: l,
    proof: review(settings),
  };
}
export function readingZones(p, issues) {
  const zones = [];
  if (p.layout.w) zones.push({ ...p.layout, x: p.bx, y: p.by });
  for (let o of p.objects) {
    if (o.kind !== "braille" || o.hide) continue;
    const { x, y, lock, group } = o;
    Object.assign(o, block(p, o.text, o.grade, o.wrap), { x, y, lock, group });
    const zone = { ...o.layout, x, y };
    for (const b of zones)
      if (
        Math.abs(b.x - x) < (b.w + zone.w) / 2 + p.gap - 0.0001 &&
        Math.abs(b.y - y) < (b.h + zone.h) / 2 + p.gap - 0.0001
      )
        throw Error(
          "Braille blocks overlap or lack clearance. Increase X or Y separation.",
        );
    zones.push(zone);
    if (o.proof.mismatch)
      issues.push("Warning • Review back-translation of " + o.name);
    if (o.grade != 1)
      issues.push("Advisory • Review transcription in " + o.name);
    if (p.preset == "US signage" && o.grade != 2)
      issues.push("Warning • Verify grade for " + o.name);
  }
  if (zones.reduce((n, z) => n + z.dots.length, 0) > 650)
    throw Error("Split into smaller designs. The combined limit is 650 dots.");
  p.zones = zones;
  p.transcript = zones.map((z) => z.rows.join("\n")).join("\n\n");
}
export function blockDialog(p, existing, ui, apply) {
  const { modal, esc, btn } = ui,
    $ = (id) => document.getElementById(id);
  modal(
    existing ? "Edit Braille block" : "Add Braille block",
    '<p>All reading blocks share the project dot dimensions. Change line length to resize a block.</p><label>Block text<textarea id="blockText" maxlength="1200">' +
      esc(existing?.text || "") +
      '</textarea></label><div class="pair"><label>Translation<select id="blockGrade">' +
      options(existing?.grade || p.grade) +
      '</select></label><label>Cells per line<input type="number" id="blockWrap" min="1" max="100" value="' +
      Number(existing?.wrap || p.wrap) +
      '"></label></div><div class="proof" role="status" id="blockRead"></div>' +
      btn(
        "commitBlock",
        existing ? "Update block" : "Add block",
        "primary wide",
      ),
  );
  $("blockGrade").value = existing?.grade || p.grade;
  let draft,
    save = $("content").querySelector("[data-do=commitBlock]");
  function refresh() {
    try {
      draft = block(
        p,
        $("blockText").value,
        +$("blockGrade").value,
        +$("blockWrap").value,
      );
      $("blockRead").textContent =
        draft.layout.rows.join("\n") +
        "\nRead back · " +
        draft.proof.reading +
        "\n" +
        draft.w.toFixed(2) +
        " × " +
        draft.h.toFixed(2) +
        " mm";
      save.disabled = false;
    } catch (e) {
      save.disabled = true;
      $("blockRead").textContent = e.message;
    }
  }
  for (let id of ["blockText", "blockGrade", "blockWrap"])
    $(id).oninput = refresh;
  save.onclick = (e) => {
    e.stopPropagation();
    apply(draft);
  };
  refresh();
  $("blockText").focus();
}
