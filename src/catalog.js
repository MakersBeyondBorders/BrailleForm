import icons from "./icons.json";
import { object, trace } from "./graphics";
const all = Object.entries(icons).flatMap(([category, s]) =>
  Object.entries(s).map(([name, svg]) => ({ name, svg, category })),
);
function clean(s) {
  if (
    typeof s?.name !== "string" ||
    !s.name.trim() ||
    s.name.length > 80 ||
    !Array.isArray(s.paths) ||
    !s.paths.length ||
    s.paths.length > 200 ||
    !s.paths.every(
      (path) =>
        Array.isArray(path) &&
        path.length >= 3 &&
        path.length <= 20000 &&
        path.every(
          (pt) =>
            Array.isArray(pt) &&
            pt.length === 2 &&
            pt.every((x) => Number.isFinite(x) && Math.abs(x) <= 0.501),
        ),
    ) ||
    ![s.w, s.h].every((n) => Number.isFinite(n) && n > 0 && n <= 500)
  )
    throw Error("Invalid symbol geometry.");
  return { name: s.name, w: s.w, h: s.h, paths: s.paths };
}
export function storeSymbol(o, ui) {
  const name = prompt(
    "Name this outline. Texture and engraving settings stay in the project.",
    o.name,
  );
  if (!name) return;
  const a = ui.read("collection", []);
  if (a.some((x) => x.name === name) || all.some((x) => x.name === name))
    throw Error("Choose a unique name.");
  if (ui.write("collection", [...a, clean({ ...o, name })]))
    ui.announce("Saved in My symbols");
}
export function catalog({
  modal,
  read,
  write,
  esc,
  opts,
  download,
  add,
  close,
}) {
  const $ = (id) => document.getElementById(id);
  let own = read("collection", []),
    fav = read("starred", []),
    notes = read("recognition", {}),
    page = 0;
  modal(
    "Symbol library",
    "<p>" +
      all.length +
      ' built-in symbols · experimental until tested by readers</p><div class="pair"><label>Collection<select id="cat">' +
      opts(["All", "Favorites", "My symbols", ...Object.keys(icons)], "Food") +
      '</select></label><label>Find across categories<input type="search" id="findSymbol" placeholder="Search by name"></label></div><div id="symbolGrid" class="grid"></div><div class="row"><button id="prevPage">Previous</button><output id="matches"></output><button id="nextPage">Next</button></div><details><summary>Import or export symbol pack</summary><p>Includes custom outlines and favorites. Recognition notes stay on this device.</p><button id="pack">Save pack</button><label>Merge a pack<input type="file" id="packFile" accept=".json"></label></details>',
  );
  function render() {
    let query = $("findSymbol").value.trim().toLowerCase(),
      cat = $("cat").value;
    let a = [...own, ...all].filter(
      (s) =>
        (cat === "All" ||
          cat === s.category ||
          (cat === "Favorites" && fav.includes(s.name)) ||
          (cat === "My symbols" && !s.category)) &&
        s.name.toLowerCase().includes(query),
    );
    page = Math.min(page, Math.max(0, Math.ceil(a.length / 16) - 1));
    let shown = a.slice(page * 16, page * 16 + 16);
    $("symbolGrid").scrollTop = 0;
    $("matches").textContent = a.length
      ? page * 16 + 1 + "–" + (page * 16 + shown.length) + " of " + a.length
      : "No matches";
    $("prevPage").disabled = !page;
    $("nextPage").disabled = 16 * (page + 1) >= a.length;
    $("symbolGrid").innerHTML = shown
      .map(({ name, svg, paths }, i) => {
        let preview =
          svg ||
          '<svg viewBox="-.6 -.6 1.2 1.2"><path fill-rule="evenodd" transform="scale(1,-1)" fill="currentColor" d="' +
            paths.map((p) => "M" + p.join("L") + "Z").join("") +
            '"/></svg>';
        return (
          '<div><button class="wide" ' +
          (svg ? 'data-do="icon:' + esc(name) + '"' : "") +
          ' data-choice="' +
          i +
          '">' +
          preview +
          esc(name) +
          '</button><div class="row"><button aria-label="Favorite ' +
          esc(name) +
          '" aria-pressed="' +
          fav.includes(name) +
          '" data-fav="' +
          i +
          '">' +
          (fav.includes(name) ? "★" : "☆") +
          '</button><button data-note="' +
          i +
          '" aria-label="Log recognition notes for ' +
          esc(name) +
          '">' +
          (Object.hasOwn(notes, name) ? "Log ✓" : "Log") +
          "</button></div></div>"
        );
      })
      .join("");
    $("symbolGrid").onclick = async (e) => {
      e.stopPropagation();
      const b = e.target.closest("button");
      if (!b) return;
      try {
        let d = b.dataset,
          s = shown[+(d.choice ?? d.fav ?? d.note)],
          name = s.name;
        if (d.fav !== undefined) {
          fav = fav.includes(name)
            ? fav.filter((x) => x !== name)
            : [...fav, name];
          write("starred", fav);
          render();
          return;
        }
        if (d.note !== undefined) {
          let note = prompt(
            "Local recognition log · record specimen, date, anonymous reader response and changes. Clear to remove.",
            Object.hasOwn(notes, name) ? notes[name] : "",
          );
          if (note === null) return;
          if (note) notes = { ...notes, [name]: note };
          else delete notes[name];
          write("recognition", notes);
          render();
          return;
        }
        let o = s.svg
          ? await trace(new Blob([s.svg], { type: "image/svg+xml" }))
          : object(name, s.paths, s.w, s.h);
        o.name = name;
        add(o);
        close();
      } catch (e) {
        $("notice").textContent = e.message;
      }
    };
  }
  $("cat").onchange = () => {
    page = 0;
    render();
  };
  $("findSymbol").oninput = () => {
    page = 0;
    $("cat").value = "All";
    render();
  };
  $("nextPage").onclick = () => {
    page++;
    render();
  };
  $("prevPage").onclick = () => {
    page--;
    render();
  };
  $("pack").onclick = () =>
    download(
      "BrailleForm-symbols.json",
      JSON.stringify({
        format: "brailleform-symbols-1",
        symbols: own,
        favorites: fav,
      }),
    );
  $("packFile").onchange = async (e) => {
    try {
      let f = e.target.files[0];
      if (!f || f.size > 2000000)
        throw Error("Choose a symbol pack up to 2 MB.");
      let p = JSON.parse(await f.text());
      if (
        p.format !== "brailleform-symbols-1" ||
        !Array.isArray(p.symbols) ||
        !Array.isArray(p.favorites)
      )
        throw Error("Unknown pack format.");
      let names = new Set([...all, ...own].map((s) => s.name));
      let extra = p.symbols.map(clean).filter((s) => {
        if (names.has(s.name)) return false;
        names.add(s.name);
        return true;
      });
      if (!write("collection", [...own, ...extra]))
        throw Error("Storage full. No symbols imported.");
      own.push(...extra);
      fav = [...new Set([...fav, ...p.favorites.filter((x) => names.has(x))])];
      write("starred", fav);
      $("cat").value = "My symbols";
      $("findSymbol").value = "";
      page = 0;
      render();
      $("notice").textContent =
        extra.length + " imported. Duplicate names skipped.";
    } catch (e) {
      $("notice").textContent = e.message;
    }
  };
  render();
}
