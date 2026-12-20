import { maskPaths, normalize, object } from "./graphics";
const $ = (id) => document.getElementById(id);
export function imageStudio({ modal, btn, pair, add, close }, base) {
  const field = (k, name, value, min, max, step = 1) =>
    "<label>" +
    name +
    '<input type="number" id="' +
    k +
    '" value="' +
    value +
    '" min="' +
    min +
    '" max="' +
    max +
    '" step="' +
    step +
    '" required></label>';
  modal(
    "Image to tactile relief",
    '<label>Local SVG, PNG, JPEG or WebP<input id="source" type="file" accept=".svg,.jpg,.jpeg,.webp,.png"></label><div class="pair"><label>Conversion<select id="conversion"><option>Silhouette</option><option>Outline</option><option>Photo edges</option><option>Grayscale relief</option></select></label><label>Background<select id="background"><option>Keep</option><option>Remove corner color</option><option>Remove white</option></select></label>' +
      field("threshold", "Dark threshold", 160, 1, 255) +
      field("res", "Resolution (pixels)", 120, 24, 280) +
      field("blur", "Smoothing (px)", 0, 0, 6, 0.25) +
      field("min", "Minimum perimeter (px)", 6, 4, 1000) +
      field("thickness", "Opening size (odd px)", 1, 1, 7, 2) +
      field("cutoff", "Edge sensitivity", 55, 1, 100) +
      field("steps", "Relief levels", 4, 2, 6) +
      field("raise", "Maximum rise (mm)", 1.2, 0.2, 6, 0.1) +
      field("sizeImage", "Width (mm)", 30, 3, 250) +
      field("tolerance", "Color tolerance", 40, 0, 255) +
      '</div><label><input id="invert" type="checkbox">Invert light and dark</label>' +
      btn("trace", "Preview trace", "primary wide") +
      '<div id="tracePreview"></div><div id="useTrace"></div>',
  );
  const content = $("content");
  let raw,
    mask,
    w,
    h,
    n,
    brush = [],
    preview,
    draft;
  function invalidate() {
    draft = null;
    $("tracePreview").replaceChildren();
    $("useTrace").replaceChildren();
  }
  function dimensions() {
    const read = (k) => +$(k).value;
    const mode = $("conversion").value;
    n = mode === "Grayscale relief" ? read("steps") : 1;
    let data = raw.getContext("2d").getImageData(0, 0, w, h).data;
    let gray = Array.from({ length: w * h }, (_, i) =>
      data[4 * i + 3] < 90
        ? 255
        : data[4 * i] * 0.299 +
          data[4 * i + 1] * 0.587 +
          data[4 * i + 2] * 0.114,
    );
    mask = gray.map((v, i) => {
      let bg = $("background").selectedIndex;
      if (
        data[4 * i + 3] < 90 ||
        (bg &&
          [0, 1, 2].every(
            (k) =>
              Math.abs(
                data[i * 4 + k] - (bg === 1 ? data[(2 * w + 2) * 4 + k] : 255),
              ) <= read("tolerance"),
          ))
      )
        return 0;
      let dark = $("invert").checked ? v : 255 - v;
      if (mode === "Photo edges") {
        const grad = Math.hypot(
          (gray[i + 1] ?? 255) - (gray[i - 1] ?? 255),
          (gray[i + w] ?? 255) - (gray[i - w] ?? 255),
        );
        return +(grad > (101 - read("cutoff")) * 2.5);
      }
      if (n === 1) return +(dark > 255 - read("threshold"));
      return Math.round(n * Math.max(0, 1 - (255 - dark) / read("threshold")));
    });
    if (mode === "Outline")
      mask = mask.map((a, i) =>
        a && [i - 1, i + 1, i - w, i + w].some((j) => !mask[j]) ? 1 : 0,
      );
    const count = Math.floor(read("thickness") / 2);
    for (let turn = 0; turn < 2; turn++)
      for (let j = 0; j < count; j++)
        mask = mask.map((a, i) =>
          i % w <= 1 || i % w >= w - 2 || i < 2 * w || i >= (h - 2) * w
            ? 0
            : (turn ? Math.max : Math.min)(
                a,
                mask[i - 1],
                mask[i + 1],
                mask[i - w],
                mask[i + w],
              ),
        );
  }
  function display() {
    const ctx = preview.getContext("2d"),
      pixels = ctx.createImageData(w, h);
    for (let i = 0; i < mask.length; i++) {
      let f = mask[i] / n;
      pixels.data.set(
        [250 - 225 * f, 251 - 160 * f, 248 - 150 * f, 255],
        4 * i,
      );
    }
    ctx.putImageData(pixels, 0, 0);
  }
  function calculate() {
    display();
    draft = null;
    $("useTrace").replaceChildren();
    try {
      const paths = maskPaths(mask, w, h, +$("min").value);
      const first = normalize(paths),
        width = +$("sizeImage").value;
      if (width / first.ratio > 500)
        throw Error("Reduce width for this tall design.");
      draft = object(
        "Image · " + $("conversion").value,
        first.paths,
        width,
        width / first.ratio,
      );
      draft.z = +$("raise").value;
      if (n > 1) {
        let bounds = paths
          .flat()
          .reduce(
            ([a, b, c, d], [x, y]) => [
              Math.min(a, x),
              Math.min(b, y),
              Math.max(c, x),
              Math.max(d, y),
            ],
            [Infinity, Infinity, -Infinity, -Infinity],
          );
        let [a, b, c, d] = bounds;
        draft.bands = [];
        for (let k = 2; k <= n; k++) {
          let ps = maskPaths(
            mask.map((v) => v >= k),
            w,
            h,
            +$("min").value,
          );
          if (ps.length)
            draft.bands.push({
              level: k,
              paths: ps.map((path) =>
                path.map(([x, y]) => [
                  (x - a) / (c - a) - 0.5,
                  (y - b) / (d - b) - 0.5,
                ]),
              ),
            });
        }
        draft.levels = n;
      }
      $("traceCount").textContent =
        paths.length +
        " contours · " +
        draft.w.toFixed(1) +
        " × " +
        draft.h.toFixed(1) +
        " mm" +
        (n > 1 ? " · " + (draft.bands.length + 1) + " occupied levels" : "") +
        (paths.length > 40 ? " · High detail. Simplify before testing." : "");
      $("useTrace").innerHTML = pair(
        btn("use", "Add relief", "primary"),
        btn("outline", "Use silhouette as base"),
      );
    } catch (e) {
      draft = null;
      $("traceCount").textContent = e.message;
    }
  }
  function paint(x, y) {
    let r = +$("radius").value;
    if (
      !Number.isInteger(r) ||
      r < 1 ||
      r > 20 ||
      !Number.isInteger(x) ||
      !Number.isInteger(y)
    )
      return;
    for (let j = -r; j <= r; j++)
      for (let i = -r; i <= r; i++)
        if (
          i * i + j * j <= r * r &&
          x + i >= 1 &&
          x + i < w - 1 &&
          y + j >= 1 &&
          y + j < h - 1
        )
          mask[(y + j) * w + x + i] = $("brush").selectedIndex ? n : 0;
  }
  function remember() {
    brush.push(mask.slice());
    if (brush.length > 12) brush.shift();
  }
  async function build() {
    let file = $("source").files[0];
    if (!file || file.size > 5000000)
      throw Error("Choose a local image up to 5 MB.");
    if (content.querySelector("input:invalid"))
      throw Error("Check the parameter ranges.");
    let im = new Image(),
      url = URL.createObjectURL(file);
    im.src = url;
    try {
      await im.decode();
    } finally {
      URL.revokeObjectURL(url);
    }
    if (!$("tracePreview")) return;
    const s = +$("res").value / Math.max(im.width, im.height);
    raw = document.createElement("canvas");
    w = raw.width = 4 + Math.max(1, Math.round(im.width * s));
    h = raw.height = 4 + Math.max(1, Math.round(im.height * s));
    let ctx = raw.getContext("2d");
    ctx.filter = "blur(" + +$("blur").value + "px)";
    ctx.drawImage(im, 2, 2, w - 4, h - 4);
    dimensions();
    brush = [];
    $("tracePreview").innerHTML =
      '<div class="pair"><figure><figcaption>Original</figcaption><canvas id="sourceView"></canvas></figure><figure><figcaption>Relief · dark is high</figcaption><canvas id="maskView"></canvas></figure></div><p id="traceCount" role="status"></p><details><summary>Clean up mask</summary><p>Paint on the relief or enter pixel coordinates from the top left. Image grid ' +
      w +
      " × " +
      h +
      '.</p><div class="pair"><label>Brush<select id="brush"><option>Erase</option><option>Add</option></select></label>' +
      field("radius", "Radius", 3, 1, 20) +
      field("pixelX", "Column", Math.floor(w / 2), 1, w - 2) +
      field("pixelY", "Row", Math.floor(h / 2), 1, h - 2) +
      '</div><button id="paint">Apply brush</button> <button id="stepBack">Undo stroke</button></details>';
    let org = $("sourceView");
    org.width = w;
    org.height = h;
    org.getContext("2d").drawImage(im, 2, 2, w - 4, h - 4);
    preview = $("maskView");
    preview.width = w;
    preview.height = h;
    let drawing = false;
    const touch = (e) => {
      let b = preview.getBoundingClientRect();
      paint(
        Math.floor(((e.clientX - b.left) * w) / b.width),
        Math.floor(((e.clientY - b.top) * h) / b.height),
      );
      display();
    };
    preview.onpointerdown = (e) => {
      remember();
      drawing = true;
      preview.setPointerCapture(e.pointerId);
      touch(e);
    };
    preview.onpointermove = (e) => {
      if (drawing) touch(e);
    };
    preview.onlostpointercapture = () => {
      drawing = false;
      calculate();
    };
    $("paint").onclick = () => {
      remember();
      paint(+$("pixelX").value, +$("pixelY").value);
      calculate();
    };
    $("stepBack").onclick = () => {
      if (brush.length) {
        mask = brush.pop();
        calculate();
      }
    };
    calculate();
    $("useTrace").scrollIntoView({ block: "nearest" });
  }
  content.oninput = (e) => {
    if ($("tracePreview") && !e.target.closest("#tracePreview")) invalidate();
  };
  $("content").querySelector("[data-do=trace]").onclick = async (e) => {
    e.stopPropagation();
    invalidate();
    $("notice").textContent = "";
    try {
      await build();
    } catch (err) {
      $("notice").textContent = err.message;
    }
  };
  $("useTrace").onclick = (e) => {
    e.stopPropagation();
    if (!draft || !e.target.dataset.do) return;
    if (e.target.dataset.do === "use") add(draft);
    else base(draft.paths);
    close();
  };
}
