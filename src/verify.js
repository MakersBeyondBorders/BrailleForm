export function verify({ v, f }) {
  if (
    !v.length ||
    !f.length ||
    v.length % 3 ||
    f.length % 3 ||
    !v.every(Number.isFinite)
  )
    throw Error("Invalid vertex data.");
  let volume6 = 0;
  const edges = new Map(),
    ids = new Map(),
    indices = [];
  for (let i = 0; i < v.length; i += 3) {
    let key = v[i] + "," + v[i + 1] + "," + v[i + 2];
    if (!ids.has(key)) ids.set(key, ids.size);
    indices.push(ids.get(key));
  }
  for (let i = 0; i < f.length; i += 3) {
    let a = indices[f[i]],
      b = indices[f[i + 1]],
      c = indices[f[i + 2]];
    if (a == b || a == c || b == c)
      throw Error("Collapsed triangle. Adjust dimensions.");
    const j = f[i] * 3,
      k = f[i + 1] * 3,
      l = f[i + 2] * 3;
    const x = v[k] - v[j],
      y = v[k + 1] - v[j + 1],
      z = v[k + 2] - v[j + 2],
      u = v[l] - v[j],
      w = v[l + 1] - v[j + 1],
      r = v[l + 2] - v[j + 2];
    const nx = y * r - z * w,
      ny = z * u - x * r,
      nz = x * w - y * u;
    if (!(nx * nx + ny * ny + nz * nz > 0))
      throw Error("Zero-area triangle. Adjust the feature dimensions.");
    volume6 += nx * v[j] + ny * v[j + 1] + nz * v[j + 2];
    for (let [u, w] of [
      [a, b],
      [b, c],
      [c, a],
    ]) {
      let key = Math.min(u, w) * ids.size + Math.max(u, w),
        sign = u < w ? 1 : -1;
      if (!edges.has(key)) edges.set(key, sign);
      else if (edges.get(key) == -sign) edges.set(key, 0);
      else
        throw Error("Non-manifold or reversed edge. Move touching features.");
    }
  }
  if (!(volume6 > 0))
    throw Error("Mesh has nonpositive volume. Check the outline.");
  for (let x of edges.values())
    if (x) throw Error("Open edge. Adjust feature spacing.");
}
