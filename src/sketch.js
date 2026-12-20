import { trace } from "./graphics";
export function sketch(modal, add, close) {
  modal(
    "Draw a path",
    '<p>Draw a stroke or enter X,Y pairs on a 100 × 60 grid. Use spaces between points. The finished path can be resized in millimeters.</p><label>Style<select id="lineStyle"><option>Freehand</option><option>Curve</option><option>Polygon</option></select></label><svg aria-label="Sketch area" id="pad" viewBox="0 0 100 60" style="width:100%;background:white;touch-action:none"><path id="stroke" stroke="black" stroke-linejoin="round" stroke-linecap="round" stroke-width="3" fill="none"/></svg><label><input id="smoothInk" type="checkbox" checked> Smooth freehand stroke</label><label>Coordinates<textarea id="coords">12,42 36,10 60,40 85,22</textarea></label><button id="acceptPath">Add raised path</button>',
  );
  const $ = (id) => document.getElementById(id),
    pad = $("pad"),
    coords = $("coords");
  let draw = false;
  function preview() {
    let pts = coords.value
      .trim()
      .split(/\s+/)
      .map((s) => s.split(",").map(Number));
    if (
      pts.length > 500 ||
      pts.some((p) => p.length != 2 || !p.every(Number.isFinite))
    ) {
      $("stroke").removeAttribute("d");
      return;
    }
    if (
      $("lineStyle").value === "Freehand" &&
      $("smoothInk").checked &&
      pts.length > 2
    ) {
      for (let pass = 0; pass < 2; pass++)
        pts = pts.map(([x, y], i) =>
          !i || i === pts.length - 1
            ? [x, y]
            : [
                (pts[i - 1][0] + 2 * x + pts[i + 1][0]) / 4,
                (pts[i - 1][1] + 2 * y + pts[i + 1][1]) / 4,
              ],
        );
    }
    let d = "M" + pts.shift(),
      style = $("lineStyle").value;
    if (style == "Curve")
      while (pts.length >= 2) d += "Q" + pts.shift() + " " + pts.shift();
    if (pts.length) d += "L" + pts.join(" ");
    $("stroke").setAttribute("d", d + (style == "Polygon" ? "Z" : ""));
    $("stroke").setAttribute("fill", style == "Polygon" ? "black" : "none");
  }
  $("smoothInk").onchange = preview;
  coords.oninput = $("lineStyle").onchange = preview;
  preview();
  pad.onpointerdown = (e) => {
    draw = true;
    pad.setPointerCapture(e.pointerId);
    coords.value = "";
    pad.onpointermove(e);
  };
  pad.onpointermove = (e) => {
    if (!draw) return;
    let p = new DOMPoint(e.clientX, e.clientY).matrixTransform(
        pad.getScreenCTM().inverse(),
      ),
      v = Math.round(p.x) + "," + Math.round(p.y);
    if (!coords.value.endsWith(" " + v) && coords.value.length < 2600)
      coords.value += " " + v;
    preview();
  };
  pad.onlostpointercapture = () => (draw = false);
  $("acceptPath").onclick = async () => {
    try {
      let o = await trace(
        new Blob(
          [
            '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="180" viewBox="0 0 100 60">' +
              $("stroke").outerHTML +
              "</svg>",
          ],
          { type: "image/svg+xml" },
        ),
        { res: 200 },
      );
      o.name = $("lineStyle").value;
      add(o);
      close();
    } catch (e) {
      $("notice").textContent = e.message;
    }
  };
}
