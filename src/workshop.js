import { lesson } from "./lessons";
import { prepare } from "./model";
import { drawing, zip, mf, stl } from "./files";
import { jsPDF } from "jspdf";
const $ = (id) => document.getElementById(id);
const examples = {
  Cards: "cat\ndog\nsun\nmoon\ntree\nbook",
  Bars: "3, 6, 0, -2, 4",
  Lines: "-2, 3, 1, 6, 4",
  Fractions: "3/5",
  Map: "S##..L..\n..#..#..\n..####..\n..#..#..\n..L..##E",
};
const hints = {
  Cards:
    "One answer per line, up to 36. English uncontracted. Leave raised answers off for practice. A short bar marks the upper left.",
  Bars: "Enter 2–10 signed whole numbers from −100 to 100. A diamond marks zero.",
  Lines:
    "Enter 2–10 signed whole numbers from −100 to 100. Raised points follow the series.",
  Fractions: "Enter a fraction from zero to one. Choose 2–12 equal parts.",
  Map: "North is up. Use S for start, E for end, L for a landmark, # for path and . for empty. Adjacent cells connect horizontally and vertically. Use 2–10 rows and 2–11 columns. Practice only. Verify on site before any use.",
};
function worksheet(mode, projects) {
  const doc = new jsPDF();
  function title(v) {
    doc.setTextColor(16, 66, 78);
    doc.setFontSize(18);
    doc.text(v, 16, 20);
    doc.setFontSize(11);
  }
  title("BrailleForm   /   " + mode);
  if (mode === "Cards") {
    doc.text(
      "Cover the answer. Read by touch with the orientation bar at the upper left.",
      16,
      32,
    );
    projects.forEach((p, i) => {
      if (i && i % 18 === 0) {
        doc.addPage();
        title("Reading record");
      }
      const y = 47 + 13 * (i % 18);
      doc.text(i + 1 + "     " + p.text, 16, y);
      doc.text("Read    /    Retry         ______________________", 95, y);
    });
  } else {
    let y = 36;
    for (const p of projects) {
      const rows = doc.splitTextToSize(p.notes, 174);
      doc.text(rows, 16, y);
      y += rows.length * 6 + 5;
    }
    for (const task of {
      Bars: [
        "Find zero and the tallest bar.",
        "Read each value. Compare the first and last.",
      ],
      Lines: [
        "Trace the line from the leftmost point.",
        "Find the maximum and describe each change.",
      ],
      Fractions: [
        "Count all sections. How many are filled?",
        "Express the unfilled part as a fraction.",
      ],
      Map: [
        "Verify the drawing against the current site with a local partner.",
        "Identify north, start, end and landmarks using the key.",
        "Trace the path. Record missed turns, barriers or ambiguous symbols.",
        "Revise the design and repeat the exercise with a reader.",
      ],
    }[mode]) {
      doc.text(task, 16, y);
      y += 22;
      doc.line(16, y, 193, y);
      y += 12;
    }
  }
  doc.addPage();
  title("Trial record   /   " + mode);
  [
    "Date, revision and anonymous session ID",
    "Print settings and actual size",
    "Task and intended reading",
    "Observed reading or path",
    "Ambiguities, missed features and assistance",
    "Change to try and follow-up result",
  ].forEach((v, i) => {
    doc.text(v, 16, 39 + i * 38);
    doc.line(16, 66 + i * 38, 193, 66 + i * 38);
  });
  doc.text(
    "Use with permission. Keep identifying details out of shared files.",
    16,
    276,
  );
  return new Uint8Array(doc.output("arraybuffer"));
}
export function workshop({ modal, compute, download, read, write, open, esc }) {
  modal(
    "Learning studio",
    `<label>Activity<select id="activity"><option value="Cards">Flashcards</option><option value="Bars">Bar chart</option><option value="Lines">Line graph</option><option value="Fractions">Fraction strip</option><option value="Map">Tactile map</option></select></label>
 <details id="configure" open><summary>Activity settings</summary><div id="decks"><label>Card set<select id="deck"><option>Words</option><option>Alphabet</option><option>Numbers</option><option>Custom</option></select></label><label><input id="answerPrint" type="checkbox"> Include raised answers</label></div>
 <p id="hint"></p><label><span id="inputName"></span><textarea id="dataEntry" rows="5" maxlength="1200" spellcheck="false" style="font-family:monospace"></textarea></label>
 <div class="row"><button id="generate" class="primary">Build preview</button><button id="sample">Reset example</button></div><label>Load lesson.json from a kit<input type="file" accept=".json" id="loadLesson"></label></details>
 <p id="learningState" role="status"></p><section id="lessonBody" hidden>
 <div class="row"><button id="backCard">Previous</button><output id="counter"></output><button id="nextCard">Next</button></div>
 <div id="lessonPreview"></div><p id="summary"></p>
 <div id="practice"><div class="row"><button id="reveal">Reveal answer</button><button id="correct">Read</button><button id="retry">Retry</button></div><p id="score" role="status"></p></div>
 <div class="row"><button id="toEditor">Edit this item</button><button class="primary" id="lessonZip">Download kit</button></div>
 <p>Editing opens a new label with standard settings. Undo restores the previous project. Each kit includes editable JSON, STL, 3MF, SVG and a printable worksheet.</p>
 <details><summary>Field trial log</summary><p>Use anonymous observations only. Records stay in this browser and are excluded from kits.</p>
 <label>Result<select id="outcome"><option>Read independently</option><option>Needed assistance</option><option>Needs revision</option></select></label>
 <label>Trial ID, observed reading and changes<textarea id="observation" maxlength="1200"></textarea></label>
 <div class="row"><button id="logTrial">Record trial</button><button id="getTrials">Export log</button></div><p id="trialCount" role="status"></p></details></section>`,
  );
  const mode = $("activity"),
    entry = $("dataEntry"),
    status = $("learningState"),
    body = $("lessonBody"),
    deck = $("deck");
  const drafts = { ...examples };
  let rev = 0,
    items = [],
    index = 0,
    settings,
    marks = {},
    cache = [],
    page = 0;
  function reset() {
    rev++;
    body.hidden = true;
    status.textContent = "";
    $("lessonZip").disabled = false;
  }
  function select() {
    reset();
    $("configure").open = true;
    let m = mode.value;
    $("decks").hidden = m !== "Cards";
    $("hint").textContent = hints[m];
    entry.value = drafts[m];
    $("inputName").textContent =
      { Cards: "Card answers", Map: "Map grid", Fractions: "Fraction" }[m] ||
      "Values, left to right";
  }
  mode.onchange = select;
  deck.onchange = () => {
    drafts.Cards = {
      Alphabet: [..."abcdefghijklmnopqrstuvwxyz"].join("\n"),
      Numbers: "0\n1\n2\n3\n4\n5\n6\n7\n8\n9",
      Words: examples.Cards,
      Custom: "",
    }[deck.value];
    select();
  };
  entry.oninput = () => {
    reset();
    drafts[mode.value] = entry.value;
    if (mode.value === "Cards") deck.value = "Custom";
  };
  $("answerPrint").onchange = reset;
  $("sample").onclick = () => {
    drafts[mode.value] = examples[mode.value];
    if (mode.value === "Cards") deck.value = "Words";
    select();
  };
  function fail(e) {
    status.textContent = e.message;
  }
  async function render(i) {
    let id = ++page,
      rid = rev;
    index = i;
    status.textContent = "Checking geometry…";
    body.inert = true;
    try {
      const p = items[i],
        q = prepare(structuredClone(p)),
        r = cache[i] || (await compute(q));
      if (id !== page || rev !== rid || !status.isConnected) return;
      cache[i] = r;
      const cards = mode.value === "Cards";
      $("configure").open = false;
      $("lessonPreview").innerHTML = drawing(q, r).svg;
      const svg = $("lessonPreview").firstElementChild;
      svg.style.cssText = "display:block;width:100%;height:200px";
      svg.setAttribute("role", "img");
      svg.setAttribute(
        "aria-label",
        cards ? "Braille " + q.transcript : p.name,
      );
      $("counter").textContent = i + 1 + " of " + items.length;
      $("nextCard").disabled = $("backCard").disabled = items.length < 2;
      $("practice").hidden = !cards;
      $("summary").textContent = cards ? q.transcript : p.notes;
      $("summary").setAttribute("aria-live", "polite");
      $("reveal").disabled = false;
      $("score").textContent =
        Object.values(marks).filter((v) => v === "Read").length +
        " read · " +
        Object.values(marks).filter((v) => v === "Retry").length +
        " to retry · " +
        (items.length - Object.keys(marks).length) +
        " remaining";
      body.inert = false;
      body.hidden = false;
      status.textContent =
        q.W +
        " × " +
        q.H +
        " mm · " +
        p.name +
        " · " +
        [...new Set([...q.issues, ...r.alerts])].join(" ");
    } catch (e) {
      if (rev === rid) {
        body.hidden = true;
        fail(e);
      }
    }
  }
  $("loadLesson").onchange = async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    try {
      if (f.size > 10000) throw Error("Select a lesson.json under 10 KB.");
      const data = JSON.parse(await f.text());
      if (
        !Object.keys(examples).includes(data.mode) ||
        typeof data.print !== "boolean" ||
        typeof data.input !== "string" ||
        data.input.length > 1200
      )
        throw Error("Select lesson.json from a Learning studio kit.");
      mode.value = data.mode;
      drafts[data.mode] = data.input;
      $("answerPrint").checked = data.print;
      deck.value = "Custom";
      select();
      $("generate").click();
    } catch (e) {
      fail(e);
    } finally {
      e.target.value = "";
    }
  };
  $("generate").onclick = async () => {
    reset();
    let id = rev;
    try {
      settings = {
        mode: mode.value,
        input: entry.value,
        print: $("answerPrint").checked,
      };
      let list = await lesson(settings, compute);
      if (id !== rev || !status.isConnected) return;
      items = list;
      cache = [];
      marks = {};
      items.forEach((p) => prepare(structuredClone(p)));
      await render(0);
    } catch (e) {
      if (id === rev) fail(e);
    }
  };
  $("nextCard").onclick = () => render((index + 1) % items.length);
  $("backCard").onclick = () =>
    render((index + items.length - 1) % items.length);
  $("reveal").onclick = () => {
    $("summary").textContent += " · " + items[index].text;
    $("reveal").disabled = true;
  };
  for (const key of ["correct", "retry"])
    $(key).onclick = () => {
      marks[index] = $(key).textContent;
      render((index + 1) % items.length);
    };
  $("toEditor").onclick = () => open(structuredClone(items[index]));
  const logs = () => read("learningTrials", []);
  function count() {
    $("trialCount").textContent = logs().length + " local records";
  }
  count();
  $("logTrial").onclick = () => {
    const notes = $("observation").value.trim();
    if (!notes) {
      $("trialCount").textContent = "Enter a trial observation.";
      return;
    }
    if (
      write("learningTrials", [
        ...logs(),
        {
          time: new Date().toISOString(),
          settings,
          item: index + 1,
          result: $("outcome").value,
          notes,
        },
      ])
    ) {
      $("observation").value = "";
      count();
    } else
      $("trialCount").textContent =
        "Storage unavailable. Copy this note before closing.";
  };
  $("getTrials").onclick = () =>
    download("BrailleForm-trials.json", JSON.stringify(logs(), null, 2));
  $("lessonZip").onclick = async () => {
    const id = rev,
      button = $("lessonZip");
    button.disabled = true;
    try {
      const files = {
        "lesson.json": JSON.stringify(settings, null, 2),
        "Worksheet.pdf": worksheet(settings.mode, items),
      };
      for (const [i, p] of items.entries()) {
        status.textContent = "Building " + (i + 1) + " of " + items.length;
        const q = prepare(structuredClone(p)),
          r = cache[i] || (await compute(q));
        if (rev !== id || !status.isConnected || !$("dialog").open) return;
        cache[i] = r;
        const k = String(i + 1).padStart(2, "0");
        files[k + ".json"] = JSON.stringify(p, null, 2);
        files[k + ".stl"] = stl(r.data);
        files[k + ".3mf"] = mf([r.data], q);
        files[k + ".svg"] = drawing(q, r).svg;
        files[k + ".txt"] = [
          p.name,
          p.text,
          q.transcript,
          p.notes,
          ...new Set([...q.issues, ...r.alerts]),
        ].join("\n");
      }
      download("BrailleForm-" + settings.mode + ".zip", zip(files));
      status.textContent = "Kit prepared · " + items.length + " items.";
    } catch (e) {
      fail(e);
    } finally {
      button.disabled = false;
    }
  };
  select();
}
