import { table } from "./languages";
const engine = window.ueb.version;
export function back(cells, g = 1) {
  if (/[^⠀-⠿]/u.test(cells)) throw Error("Six-dot Unicode required.");
  return window.ueb.run(cells, g, true);
}
function translate(s, g = 1) {
  if (!s) return "";
  if (g == 3) {
    if (/[^ ⠀-⠿]/u.test(s)) throw Error("Enter six-dot cells only");
    return s.replaceAll(" ", "⠀");
  }
  const language = table(g);
  if (+g >= 4) {
    s = s.normalize("NFC");
    if (s.length > 1000) throw Error("Limit each line to 1,000 characters.");
    const invalid = [...s].filter(
      (c) =>
        !/[a-zA-Z0-9 .,!?()'":;-]/.test(c) &&
        !language[3].includes(c.toLowerCase()),
    );
    if (invalid.length)
      throw Error(
        "Unsupported input for " + language[0] + " · " + invalid.join(" "),
      );
    const cells = window.ueb.run(s, g);
    if (
      !cells.length ||
      cells.split("⠀").filter(Boolean).length !==
        s.trim().split(/ +/).filter(Boolean).length ||
      [...new Set(s)].some(
        (c) => c !== " " && !window.ueb.run(c, g).replaceAll("⠀", ""),
      )
    )
      throw Error(
        "A character produced empty cells. Check punctuation, case and accents.",
      );
    return cells;
  }
  let bad = [...s].filter((x) => !/[ -~°–—±¼½¾×÷‘’“”]/.test(x));
  if (bad.length)
    throw Error(
      "Unsupported input " +
        bad.join(" ") +
        " • use English text or switch to manual cells.",
    );
  if (s.length > 1000) throw Error("Limit each line to 1,000 characters.");
  return window.ueb.run(s, g);
}
function layout(p) {
  let rows = [],
    dots = [];
  for (let s of p.text.split("\n")) {
    let cells = translate(s, p.grade);
    while (cells.length > p.wrap) {
      let i = cells.lastIndexOf("⠀", p.wrap);
      if (i < 1)
        throw Error("A word exceeds the cell limit. Increase cells per line.");
      rows.push(cells.slice(0, i));
      cells = cells.slice(i + 1);
    }
    rows.push(cells);
  }
  if (!p.text) rows = [];
  let w = rows.some((row) => row.length)
      ? (Math.max(...rows.map((x) => x.length)) - 1) * p.cell + p.pitch + p.d
      : 0,
    h = rows.length ? (rows.length - 1) * p.line + 2 * p.pitch + p.d : 0;
  rows.forEach((row, j) =>
    [...row].forEach((ch, i) => {
      for (let k = 0; k < 6; k++)
        if (ch.charCodeAt(0) & (1 << k))
          dots.push([
            i * p.cell + Math.floor(k / 3) * p.pitch + p.d / 2 - w / 2,
            j * p.line + (k % 3) * p.pitch + p.d / 2 - h / 2,
          ]);
    }),
  );
  if (dots.length > 650)
    throw Error("Split into shorter labels (650 dots maximum).");
  return { w, h, rows, dots };
}
export { engine, layout, translate };
