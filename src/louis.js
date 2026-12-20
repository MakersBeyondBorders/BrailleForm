import binary from "../vendor/louis.wasm";
import {
  WASI,
  File,
  OpenFile,
  ConsoleStdout,
  PreopenDirectory,
} from "@bjorn3/browser_wasi_shim";
const enc = new TextEncoder();
const fs = new PreopenDirectory(
  "/",
  Object.entries(window.tables).map(([path, text]) => [
    path,
    new File(enc.encode(text)),
  ]),
);
const wasi = new WASI(
  ["brailleform"],
  [],
  [
    new OpenFile(new File([])),
    ConsoleStdout.lineBuffered(console.log),
    ConsoleStdout.lineBuffered(console.warn),
    fs,
  ],
);
const inst = new WebAssembly.Instance(new WebAssembly.Module(binary), {
  wasi_snapshot_preview1: wasi.wasiImport,
});
wasi.initialize(inst);
const { memory, buffer, version, convert } = inst.exports;
const v = version(),
  mem = new Uint8Array(memory.buffer);
window.ueb = {
  version: new TextDecoder().decode(mem.slice(v, mem.indexOf(0, v))),
  run(text, grade, reverse = false) {
    const input = Array.from(text, (c) =>
      reverse ? 0x8000 + (c.codePointAt(0) - 0x2800) : c.codePointAt(0),
    );
    if (input.length > 4096) throw Error("Split the text into shorter lines.");
    if (!input.length) return "";
    new Uint32Array(memory.buffer, buffer(0), input.length).set(input);
    const n = convert(input.length, Number(grade), +reverse);
    if (n < 0)
      throw Error("Translation incomplete. Check the input and tables.");
    return Array.from(new Uint32Array(memory.buffer, buffer(1), n), (d) => {
      if (reverse) return String.fromCodePoint(d);
      if ((d & ~63) !== 0x8000)
        throw Error("Unsupported output. Check six-dot input.");
      return String.fromCharCode(0x2800 + (d & 63));
    }).join("");
  },
};
