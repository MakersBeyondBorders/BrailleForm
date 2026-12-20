import { table, options } from "./languages";
import { translate, back } from "./braille";
export function review(p) {
  const g = p.grade == 3 ? p.readGrade || 1 : p.grade;
  const cells = p.text.split("\n").map((s) => translate(s, p.grade));
  const reading = cells.map((s) => back(s, g)).join("\n");
  const original = p.grade == 3 ? p.sourceText : p.text;
  let mismatch = typeof original === "string" && original.normalize("NFC") !== reading.normalize("NFC");
  let at = 0;
  if (mismatch) while (original[at] === reading[at]) at++;
  return { reading, original, mismatch, at, grade: +g };
}
export function renderProof(el, proof) {
  el.replaceChildren();
  if (!proof) return;
  const { reading, original, mismatch, at, grade } = proof;
  const title = document.createElement("b");
  title.textContent = "Back-translation · " + table(grade)[0];
  el.append(title);
  function line(label, s) {
    let row = document.createElement("div");
    row.textContent = label + "  ";
    if (mismatch) {
      row.append(s.slice(0, at));
      let mark = document.createElement("mark");
      mark.textContent = s[at] ?? "[end]";
      row.append(mark, s.slice(at + 1));
    } else row.append(s);
    el.append(row);
  }
  if (original != null) line("Original", original);
  line("Read back", reading);
  let note = document.createElement("small");
  note.textContent = mismatch
    ? "Review difference at character " + (at + 1)
    : original == null
      ? "Direct cells · check intended meaning"
      : "Text matches · verify with a reader";
  if (mismatch) note.className = "warn";
  el.append(note);
}
export function editCells(p, { modal, close, replace, btn }) {
  const $ = (id) => document.getElementById(id);
  let draft = p.text
    .split("\n")
    .map((s) => translate(s, p.grade))
    .join("\n");
  const original = p.grade == 3 ? p.sourceText : p.text;
  const grade = p.grade == 3 ? p.readGrade : p.grade;
  modal(
    "Edit Braille cells",
    '<p>Choose a cell, then toggle dots or use keys 1–6. Apply switches to manual Braille and turns off linked print. Undo restores the previous design.</p><label>Six-dot Unicode<textarea id="rawCells" dir="ltr" rows="3" maxlength="4096"></textarea></label><div class="row"><button id="prevCell">Previous</button><output id="cursor"></output><button id="nextCell">Next</button></div><div class="dotGrid" role="group" aria-label="Six dots in reading order">' +
      [1, 4, 2, 5, 3, 6]
        .map(
          (n) =>
            '<button data-dot="' +
            n +
            '" aria-label="Dot ' +
            n +
            '">' +
            n +
            "</button>",
        )
        .join("") +
      '</div><div class="row"><button id="insertCell">Insert blank</button><button id="deleteCell">Delete cell</button><button id="breakCell">New line</button></div><label>Interpret cells as<select id="interpret">' +
      options(grade || 1, false) +
      '</select></label><div class="proof" id="manualReading" role="status"></div>' +
      btn("applyCells", "Apply cells", "primary wide"),
  );
  const box = $("rawCells");
  box.value = draft;
  $("interpret").value = String(grade || 1);
  let i = 0;
  function draw(follow = true) {
    draft = box.value.replaceAll(" ", "⠀");
    i = Math.min(draft.length, Math.max(0, i));
    const valid = /^[⠀-⠿\n]*$/.test(draft),
      ch = draft[i],
      cell = ch && ch != "\n";
    $("cursor").textContent = !ch
      ? "End"
      : ch == "\n"
        ? "Line break"
        : "Cell " + (i + 1) + " of " + draft.length;
    $("prevCell").disabled = !i;
    $("nextCell").disabled = i >= draft.length;
    $("deleteCell").disabled = !ch;
    for (let b of document.querySelectorAll("[data-dot]")) {
      let on = !!(cell && ch.charCodeAt(0) & (1 << (b.dataset.dot - 1)));
      b.setAttribute("aria-pressed", String(on));
      b.textContent = b.dataset.dot + (on ? " ●" : " ○");
    }
    if (follow) box.setSelectionRange(i, i + 1);
    let apply = $("content").querySelector("[data-do=applyCells]");
    try {
      if (!valid)
        throw Error("Use six-dot Unicode, spaces or line breaks only.");
      renderProof(
        $("manualReading"),
        review({
          grade: 3,
          text: draft,
          sourceText: original,
          readGrade: $("interpret").value,
        }),
      );
      apply.disabled = false;
    } catch (e) {
      $("manualReading").textContent = e.message;
      apply.disabled = true;
    }
  }
  function change(text, n, advance = 0) {
    box.value = draft.slice(0, i) + text + draft.slice(i + n);
    i += advance;
    draw();
  }
  function toggle(n) {
    let v = draft.charCodeAt(i),
      exists = v >= 10240 && v <= 10303;
    change(String.fromCharCode((exists ? v : 10240) ^ (1 << (n - 1))), +exists);
  }
  for (let b of document.querySelectorAll("[data-dot]")) {
    b.onclick = () => toggle(+b.dataset.dot);
    b.onkeydown = (e) => {
      if (/^[1-6]$/.test(e.key)) {
        e.preventDefault();
        toggle(+e.key);
      }
    };
  }
  box.oninput =
    box.onclick =
    box.onkeyup =
      () => {
        i = box.selectionStart;
        draw(false);
      };
  $("interpret").onchange = () => draw();
  $("prevCell").onclick = () => {
    i--;
    draw();
  };
  $("nextCell").onclick = () => {
    i++;
    draw();
  };
  $("insertCell").onclick = () => change("⠀", 0);
  $("deleteCell").onclick = () => change("", 1);
  $("breakCell").onclick = () => change("\n", 0, 1);
  $("content").querySelector("[data-do=applyCells]").onclick = (e) => {
    e.stopPropagation();
    close();
    replace({
      ...p,
      grade: 3,
      text: draft,
      sourceText: original,
      readGrade: +$("interpret").value,
      print: false,
    });
    $("message").focus();
  };
  draw();
}
