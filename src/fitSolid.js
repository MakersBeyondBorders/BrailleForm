import { verify } from "./verify";
export function fabricate(M, C, label, p) {
  const { W, H, t } = p,
    { kind, diameter, play, wall, opening, hole } = p.fixture;
  const holder = kind === "Holder",
    saddle = kind === "Saddle",
    open = kind === "Open collar";
  const R = diameter / 2 + play,
    A = R + wall,
    span = Math.min(W - 4, 1.45 * R),
    L = H;
  const box = (w, h, x, z) => C.square([w, h], true).translate(x, z);
  const extrusion = (path, len) =>
    path
      .extrude(len)
      .translate(0, 0, -len / 2)
      .rotate(90, 0, 0);
  const make = (m) => {
    if (m.isEmpty() || m.status() !== "NoError" || m.decompose().length !== 1)
      throw Error("Part is disconnected. Adjust the fit.");
    const b = m.boundingBox();
    m = m.translate(-b.min[0], -b.min[1], -b.min[2]);
    const a = m.getMesh(),
      d = {
        v: a.vertProperties.slice(),
        f: a.triVerts.slice(),
        size: m.boundingBox().max,
        volume: m.volume(),
      };
    verify(d);
    return d;
  };
  let path,
    parts = {},
    pitch = 0;
  if (holder) {
    const half = W / 2 + play,
      depth = t + play,
      lip = 1.5,
      flange = hole + 2 * wall;
    const back = box(2 * (half + wall + flange), wall, 0, -wall / 2);
    path = back;
    pitch = 2 * (half + wall) + flange;
    for (let sign of [-1, 1]) {
      path = path
        .add(
          box(
            wall,
            depth + wall + 0.1,
            sign * (half + wall / 2),
            (depth + wall - 0.1) / 2,
          ),
        )
        .add(
          box(
            wall + lip + play,
            wall,
            sign * (half + (wall - lip - play) / 2),
            depth + wall / 2,
          ),
        );
    }
    let body = extrusion(path, H + wall)
      .translate(0, -wall / 2, 0)
      .add(
        M.cube([2 * half + 0.2, wall, depth + 0.1], true).translate(
          0,
          -(H + wall) / 2,
          (depth - 0.1) / 2,
        ),
      );
    for (let sign of [-1, 1])
      body = body.subtract(
        M.cylinder(wall + 2, hole / 2, hole / 2, 64).translate(
          (sign * pitch) / 2,
          0,
          -wall - 1,
        ),
      );
    // Check the entire insertion corridor, including features above the label.
    const corridor = extrusion(path.subtract(back), H + 2);
    if (label.intersect(corridor).volume() > 1e-6)
      throw Error(
        "Rail interference. Remove raised borders or move artwork inward.",
      );
    parts.insert = make(label);
    parts.holder = make(body);
  } else {
    const n = 192,
      bore = C.circle(R / Math.cos(Math.PI / n), n).translate(0, -A);
    const depth = A - Math.sqrt(R * R - (span * span) / 4) + 0.4;
    path = box(span, depth, 0, -depth / 2).subtract(bore);
    if (!saddle) {
      let shell = C.circle(A, n).translate(0, -A).subtract(bore);
      if (open) shell = shell.subtract(box(opening, 2 * A + 2, 0, -2 * A - 1));
      path = path.add(shell);
    }
    let body = label.add(extrusion(path, L));
    parts.fitted = make(body.rotate(90, 0, 0));
  }
  parts.gauge = make(path.extrude(6));
  return { parts, profile: path.toPolygons(), pitch, span, L };
}
