// Portable workshop settings and inventory. No DOM or app dependency.
export const format = "FormCore-profile-1";
export function settings(v) {
  if (
    v?.type !== format ||
    typeof v.name !== "string" ||
    !v.name.trim() ||
    v.name.length > 60
  )
    throw Error("Use a FormCore profile with a name up to 60 characters.");
  const a = v.access || {},
    access = {};
  for (const [k, list] of Object.entries({
    theme: ["Light", "Dark", "Contrast"],
    mode: ["Easy", "Advanced", "Linear"],
    unit: ["mm", "in"],
    snap: ["Grid", "Objects", "Free"],
  })) {
    if (!list.includes(a[k])) throw Error("Invalid " + k);
    access[k] = a[k];
  }
  if (
    !Number.isFinite(a.size) ||
    a.size < 85 ||
    a.size > 200 ||
    typeof a.speech !== "boolean"
  )
    throw Error("Invalid type size or speech setting.");
  access.size = a.size;
  access.speech = a.speech;
  const m = v.printer || {},
    printer = {};
  if (typeof m.name !== "string" || !m.name.trim() || m.name.length > 60)
    throw Error("Invalid printer name.");
  printer.name = m.name;
  for (const [key, [min, max]] of Object.entries({
    x: [19, 21],
    y: [19, 21],
    z: [19, 21],
    bed: [20, 1000],
    layer: [0.02, 1],
    nozzle: [0.1, 2],
  })) {
    if (!Number.isFinite(m[key]) || m[key] < min || m[key] > max)
      throw Error("Invalid printer " + key);
    printer[key] = m[key];
  }
  return { type: format, name: v.name.trim(), access, printer };
}
export function inventory(app, version, files) {
  return {
    type: "FormCore-workshop-1",
    app,
    version,
    units: "mm",
    files: Object.entries(files).map(([path, data]) => ({
      path,
      bytes:
        typeof data === "string"
          ? new TextEncoder().encode(data).length
          : data.byteLength,
    })),
  };
}
