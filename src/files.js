import { zipSync, strToU8 as bytes, unzipSync, strFromU8 } from "fflate";
import { jsPDF } from "jspdf";
export { unzipSync, strFromU8 };
export function zip(files) {
  return zipSync(
    Object.fromEntries(
      Object.entries(files).map(([k, v]) => [
        k,
        typeof v == "string" ? bytes(v) : v,
      ]),
    ),
  );
}
export function stl({ v, f }) {
  let a = new Uint8Array(84 + (50 * f.length) / 3),
    b = new DataView(a.buffer),
    i = 84;
  b.setUint32(80, f.length / 3, true);
  for (let j = 0; j < f.length; j += 3) {
    let xyz = Array.from(f.slice(j, j + 3)).flatMap((n) =>
      Array.from(v.slice(3 * n, 3 * n + 3)),
    );
    let [x, y, z, l, m, n] = xyz.slice(3).map((s, i) => s - xyz[i % 3]),
      normal = [y * n - z * m, z * l - x * n, x * m - y * l],
      len = Math.hypot(...normal);
    if (!len) throw Error("Degenerate face. Adjust size.");
    for (let q of [...normal.map((a) => a / len), ...xyz]) {
      b.setFloat32(i, q, true);
      i += 4;
    }
    i += 2;
  }
  return a;
}
export function mf(meshes, p, assembly = false) {
  let objs = meshes
    .map(({ v, f }, i) => {
      let s =
        '<object id="' +
        (i + 2) +
        '" type="model" pid="1" pindex="' +
        (assembly && i === 0 ? 1 : 0) +
        '"><mesh><vertices>';
      for (let j = 0; j < v.length; j += 3)
        s +=
          '<vertex x="' +
          v[j] +
          '" y="' +
          v[j + 1] +
          '" z="' +
          v[j + 2] +
          '"/>';
      s += "</vertices><triangles>";
      for (let j = 0; j < f.length; j += 3)
        s +=
          '<triangle v1="' +
          f[j] +
          '" v2="' +
          f[j + 1] +
          '" v3="' +
          f[j + 2] +
          '"/>';
      return s + "</triangles></mesh></object>";
    })
    .join("");
  return zip({
    "[Content_Types].xml":
      '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="model" ContentType="application/vnd.ms-package.3dmanufacturing-3dmodel+xml"/></Types>',
    "_rels/.rels":
      '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Target="/3D/3dmodel.model" Id="rel0" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel"/></Relationships>',
    "3D/3dmodel.model":
      '<model unit="millimeter" xml:lang="en-US" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02"><resources><basematerials id="1"><base name="Body" displaycolor="' +
      p.color +
      '"/><base name="Face" displaycolor="' +
      p.ink +
      '"/></basematerials>' +
      objs +
      (assembly
        ? '<object id="1000" type="model" name="BrailleForm"><components>' +
          meshes
            .map((_, i) => '<component objectid="' + (i + 2) + '"/>')
            .join("") +
          "</components></object>"
        : "") +
      "</resources><build>" +
      (assembly
        ? '<item objectid="1000"/>'
        : meshes.map((_, i) => '<item objectid="' + (i + 2) + '"/>').join("")) +
      "</build></model>",
  });
}
export function drawing(p, res, tool = false) {
  let { W, H } = p,
    k = tool ? p.kerf : 0;
  let svg =
      '<svg xmlns="http://www.w3.org/2000/svg" width="' +
      (W + k) +
      'mm" height="' +
      (H + k) +
      'mm" viewBox="' +
      [-(W + k) / 2, -(H + k) / 2, W + k, H + k].join(" ") +
      '">',
    dxf =
      "0\nSECTION\n2\nHEADER\n9\n$INSUNITS\n70\n4\n0\nENDSEC\n0\nSECTION\n2\nENTITIES\n";
  const seen = {};
  for (let { paths, name, tool: offset } of res.layers) {
    const index = (seen[name] = (seen[name] || 0) + 1);
    let d = "";
    for (let path of tool && offset ? offset : paths) {
      d += "M" + path.map(([x, y]) => x + "," + -y).join("L") + "Z";
      dxf +=
        "0\nLWPOLYLINE\n8\n" +
        name +
        "\n90\n" +
        path.length +
        "\n70\n1\n" +
        path.map(([x, y]) => "10\n" + x + "\n20\n" + y + "\n").join("");
    }
    let color =
      name == "CUT"
        ? p.color
        : ["ENGRAVE", "BACK"].includes(name)
          ? "#c94c24"
          : p.ink;
    if (!tool && name.startsWith("RELIEF_"))
      color =
        p.ink + Math.min(255, 100 + Number(name.slice(7)) * 30).toString(16);
    svg +=
      '<g id="' +
      (index === 1 ? name : name + "-" + index) +
      '"><path fill-rule="evenodd" d="' +
      d +
      '" ' +
      (tool
        ? 'fill="none" stroke="' +
          (name == "CUT" ? "red" : name == "ENGRAVE" ? "blue" : "black") +
          '" stroke-width=".05"'
        : 'fill="' + color + '"') +
      "/></g>";
  }
  return { svg: svg + "</svg>", dxf: dxf + "0\nENDSEC\n0\nEOF\n" };
}
export function pdf(p, res, kit = false) {
  let w = Math.max(210, p.W + 30),
    h = Math.max(297, p.H + 130),
    doc = new jsPDF({
      format: [w, h],
      orientation: w > h ? "l" : "p",
      unit: "mm",
    });
  doc
    .setTextColor("#134d64")
    .setFontSize(18)
    .text(
      "BrailleForm /   " +
        (kit ? "Discovery worksheet" : "Fabrication drawing"),
      14,
      20,
    )
    .setFontSize(10);
  doc.text(
    p.W +
      " x " +
      p.H +
      " mm   /   Base " +
      p.t +
      " mm   /   Overall " +
      res.nominalHeight.toFixed(2) +
      " mm   /   " +
      (p.mirror ? "MIRRORED TOOL" : "Reading face"),
    14,
    31,
  );
  doc.setLineWidth(0.12);
  for (let l of res.layers)
    for (let pts of l.paths) {
      let [x, y] = pts[0];
      doc.setDrawColor(l.name == "CUT" ? "#101820" : "#347080").lines(
        pts.slice(1).map(([u, v], i) => [u - pts[i][0], pts[i][1] - v]),
        15 + p.W / 2 + x,
        43 + p.H / 2 - y,
        [1, 1],
        "S",
        true,
      );
    }
  let y = 55 + p.H;
  doc.setFontSize(8).setDrawColor("#347080");
  const right = 15 + p.W,
    bottom = 43 + p.H;
  doc.line(15, 39, right, 39).line(15, 37, 15, 41).line(right, 37, right, 41);
  doc.text(p.W + " mm", 15 + p.W / 2, 37, { align: "center" });
  doc.line(10, 43, 10, bottom).line(8, 43, 12, 43).line(8, bottom, 12, bottom);
  doc
    .text(p.H + " mm", 8, 43 + p.H / 2, { angle: 90, align: "center" })
    .setFontSize(10);
  if (!kit)
    doc.text(
      [
        "Nominal dot diameter " +
          p.d +
          " mm / rise " +
          p.h +
          " mm / pitch " +
          p.pitch +
          " mm",
        "Cell " +
          p.cell +
          " mm / row " +
          p.line +
          " mm / margin " +
          p.edge +
          " mm / text gap " +
          p.gap +
          " mm",
        "FDM mesh only: XYZ factors " +
          p.scale.map((v) => v.toFixed(5)).join(" / "),
        "Mount: " +
          p.mount +
          " / hole setting " +
          p.hole +
          " mm / inset " +
          p.inset +
          " mm",
      ],
      15,
      y + 63,
    );
  doc
    .rect(15, y, 20, 5)
    .text("20 mm scale check   /   Print at actual size", 40, y + 4);
  doc.text(
    kit
      ? "ID     Recognition without prompts     Comfort     Confusion / changes"
      : "Cut outer profile and holes. Align raised layers using the outline. Check orientation.",
    15,
    y + 17,
  );
  doc.text(
    kit
      ? Array.from(
          { length: 10 },
          (_, i) =>
            i +
            1 +
            "      ______________________________________________________________",
        )
      : [
          "Use outlines for foam or card. Dot circles indicate centers and footprint only.",
          "Use rounded dots. Check diameter, height, pitch and clearances after assembly.",
          "Have a reader verify the message and feel before use. No certification.",
          "Measured dimensions ____________________    Reader feedback __________________",
        ],
    15,
    y + 27,
    { lineHeightFactor: 1.6 },
  );
  if (kit) {
    doc.addPage();
    doc.setFontSize(17).text("BrailleForm / Calibration record", 15, 20);
    doc
      .setFontSize(11)
      .text(
        [
          "Machine ___________________   Material ___________________    Date ____________",
          "Nozzle _______ mm    Layer _______ mm    Orientation _________________________",
          "20 mm cube measured after cooling, before compensation",
          "X ________ mm       Y ________ mm       Z ________ mm",
          "Record three trials of the same word in random order. Keep the key separate.",
        ],
        15,
        34,
        { lineHeightFactor: 2 },
      );
    for (let i = 0; i < 3; i++)
      doc.text(
        [
          "Trial " +
            (i + 1) +
            "   ID ______    Read as __________________      Time ____________",
          "Comfort and confusion __________________________________________________",
          "Measured dot diameter __________   Rise __________   Pitch __________ mm",
        ],
        15,
        90 + i * 48,
        { lineHeightFactor: 1.8 },
      );
    doc.text(
      [
        "Preferred sample _____________________    Retest required __________________",
        "Do not change regulated settings based on preference alone.",
      ],
      15,
      246,
      { lineHeightFactor: 1.8 },
    );
  }
  return new Uint8Array(doc.output("arraybuffer"));
}
