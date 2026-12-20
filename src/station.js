import { format, settings, inventory } from "./formcore.mjs";
import { profile } from "./printer";
import { zip } from "./files";
import { engine, layout } from "./braille";
import { review } from "./proof";
import { table } from "./languages";
const $ = (id) => document.getElementById(id);
const json = (v) => JSON.stringify(v, null, 2);
function capture(p, a, name) {
  return settings({
    name,
    type: format,
    access: { snap: "Grid", ...a },
    printer: profile(p),
  });
}
export function report(p) {
  const blocks = [
    p,
    ...p.objects.filter((o) => o.kind === "braille" && !o.hide),
  ]
    .filter((o) => o.text)
    .map((o) => {
      const q =
        o === p ? p : { ...p, ...o, sourceText: undefined, readGrade: 1 };
      const [language, file, hint] = table(o.grade),
        back = review(q);
      return {
        language,
        file,
        hint,
        input: q.text,
        wrapped: layout(q).rows.join("\n"),
        interpretation: table(back.grade)[1],
        ...back,
      };
    });
  const snapshot = JSON.stringify([engine, blocks]);
  const record =
    p.transcription?.snapshot === snapshot && Array.isArray(p.transcription.entries) ? p.transcription.entries : null;
  return { engine, blocks, snapshot, record };
}
export function reviewDesk(p, { modal, download, replace, close, esc }) {
  const r = report(p);
  if (!r.blocks.length) throw Error("Add Braille text before reviewing.");
  modal(
    "Review transcription",
    `<p>Compare the wrapped cells with a reference from a reader or transcriber. Use six-dot Unicode, including the same line breaks. Each block is checked separately.</p>${p.transcription && !r.record ? '<p class="warn">The text, table or cells changed. Recheck all blocks.</p>' : ""}` +
      r.blocks
        .map(
          (b, i) =>
            `<fieldset><legend>${i + 1} · ${esc(b.language)}</legend><b>${b.file} · Liblouis ${engine}</b><p>${b.hint}</p><div style="white-space:pre-wrap;overflow-wrap:anywhere">${esc(b.original ?? b.input)}\n${esc(b.wrapped)}\nRead back · ${esc(b.reading)}</div><p>${b.mismatch ? "Difference at character " + (b.at + 1) : b.original == null ? "Check manual interpretation" : "Round trip matches. Verify independently."}</p><label>Reference cells<textarea id="expected${i}" maxlength="4096"></textarea></label><output id="comparison${i}"></output><label>Review notes<textarea maxlength="800" id="comment${i}"></textarea></label></fieldset>`,
        )
        .join("") +
      '<div class="row"><button id="recordProof" class="primary">Save review</button><button id="reportFile">Download report</button></div>',
  );
  function gather() {
    return r.blocks.map((b, i) => {
      const expected = $("expected" + i).value.replaceAll(" ", "⠀");
      const notes = $("comment" + i).value;
      const bad = /[^⠀-⠿\n]/u.test(expected);
      let j = 0;
      while (j < expected.length && expected[j] === b.wrapped[j]) j++;
      const left = b.wrapped.slice(0, j).split("\n");
      const result = !expected
        ? "No reference"
        : bad
          ? "Only six-dot cells and line breaks allowed"
          : expected === b.wrapped
            ? "Exact cell match"
            : "Difference at row " +
              left.length +
              ", cell " +
              (left.at(-1).length + 1);
      $("comparison" + i).textContent = result;
      return { expected, notes, result, bad };
    });
  }
  r.blocks.forEach((_, i) => {
    $("expected" + i).value = r.record?.[i]?.expected || "";
    $("comment" + i).value = r.record?.[i]?.notes || "";
    $("expected" + i).oninput = gather;
  });
  gather();
  function commit(save) {
    r.record = gather();
    if (r.record.some((v) => v.bad)) {
      $("notice").textContent = "Correct the reference cells.";
      return;
    }
    if (save) {
      close();
      replace({
        ...p,
        transcription: { snapshot: r.snapshot, entries: r.record },
      });
    } else download("Transcription.json", json(r));
  }
  $("recordProof").onclick = () => commit(true);
  $("reportFile").onclick = () => commit(false);
}
export function profiles(
  p,
  a,
  { modal, download, esc, read, write, apply, bundle },
) {
  let list = read("stationProfiles", []),
    current = capture(p, a, "Workshop");
  modal(
    "Profiles & kits",
    `<p>Save the current display, speech, measurement and printer settings together. Change these in Access, the workspace menu and Printer calibration.</p><label>Profile<select id="profileList"><option value="">Current settings</option>${list.map((m, i) => '<option value="' + i + '">' + esc(m.name) + "</option>").join("")}</select></label><label>Profile name<input id="profileName" maxlength="60"></label><p id="detailsProfile"></p><div class="row"><button id="storeProfile">Save copy</button><button id="applyProfile" class="primary">Apply to project</button><button id="downloadProfile">Export profile</button></div><label>Preview profile JSON<input id="importProfile" type="file" accept=".json"></label><hr><h3>Portable workshop</h3><p>Includes the current project and review notes, fabrication files, active settings and offline app. Excludes other profiles, trial logs and history. Apply a selected profile first to include it.</p><button id="portable" class="primary wide">Download workshop ZIP</button>`,
  );
  function show(m) {
    current = settings(m);
    $("profileName").value = current.name;
    let { theme, size, mode, speech, unit } = current.access,
      { name, x, y, z, bed, layer, nozzle } = current.printer;
    $("detailsProfile").textContent = [
      mode,
      theme,
      size + "%",
      unit,
      speech ? "Speech on" : "Speech off",
      name,
      bed + " mm bed",
      nozzle + " mm nozzle",
      layer + " mm layers",
      "XYZ sample " + [x, y, z].join(" × ") + " mm",
    ].join(" · ");
  }
  function guard(fn) {
    return async () => {
      try {
        $("notice").textContent = "";
        await fn();
      } catch (e) {
        $("notice").textContent = e.message;
      }
    };
  }
  const value = () => settings({ ...current, name: $("profileName").value });
  $("profileList").onchange = guard(() =>
    show(list[$("profileList").value] || capture(p, a, "Workshop")),
  );
  $("importProfile").onchange = guard(async () => {
    const f = $("importProfile").files[0];
    if (!f || f.size > 12000) throw Error("Choose a profile JSON under 12 KB.");
    show(JSON.parse(await f.text()));
    $("profileList").selectedIndex = -1;
    $("notice").textContent = "Imported preview. Apply or save a copy.";
  });
  $("downloadProfile").onclick = guard(() =>
    download("FormCore-profile.json", json(value())),
  );
  $("storeProfile").onclick = guard(() => {
    const m = value();
    if (list.some((x) => x.name === m.name))
      throw Error("Use a different profile name.");
    if (!write("stationProfiles", [...list, m]))
      throw Error("Storage unavailable. Export the profile.");
    list.push(m);
    $("profileList").add(new Option(m.name, String(list.length - 1)));
    $("profileList").value = String(list.length - 1);
    $("notice").textContent = "Profile saved locally.";
  });
  $("applyProfile").onclick = guard(() => {
    const { printer: m, access } = value();
    apply(
      {
        ...p,
        machine: { name: m.name, x: m.x, y: m.y, z: m.z },
        bed: m.bed,
        layer: m.layer,
        nozzle: m.nozzle,
      },
      access,
    );
  });
  $("portable").onclick = guard(async () => {
    const b = $("portable");
    b.disabled = true;
    try {
      await bundle();
      $("notice").textContent = "Workshop prepared.";
    } finally {
      b.disabled = false;
    }
  });
  show(current);
}
export async function portable(files, p, a, download) {
  let html;
  if (window.offlineShell) {
    html = window.offlineShell.replace("<!--BF_SCRIPTS-->", () =>
      ["shell", "tables", "louis", "app"]
        .map(
          (k) =>
            '<script id="bf-' +
            k +
            '">' +
            $("bf-" + k).textContent +
            "</script>",
        )
        .join(""),
    );
  } else {
    try {
      const res = await fetch("offline.html");
      if (!res.ok) throw Error();
      html = await res.text();
      if (!html.includes("window.offlineShell")) throw Error();
    } catch {
      throw Error(
        "Open offline.html from the application folder to make a portable kit.",
      );
    }
  }
  files["BrailleForm.html"] = html;
  files["profile.json"] = json(capture(p, a, "Workshop"));
  files["START.txt"] =
    "Extract this folder. Open BrailleForm.html in a browser. Choose Projects and open project.json. To restore the display and printer, preview profile.json under Profiles & kits and apply it. Review the translation, printer compensation and physical fit before use. Keep review notes private.";
  files["manifest.json"] = json(inventory("BrailleForm", "2.0.0-rc.2", files));
  download("BrailleForm-Workshop.zip", zip(files));
}
