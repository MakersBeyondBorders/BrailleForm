# Dependencies and attribution
Original BrailleForm code is MIT. Separate libraries keep their own terms. Retain all notices and allow replacement of the separately loaded translation engine and tables.

- Liblouis 3.40.0, LGPL 2.1 or later. C source from https://github.com/liblouis/liblouis/tree/v3.40.0 and the selected English, Spanish, French, Italian and Portuguese tables are included in vendor. See vendor/COPYING.LESSER, vendor/COPYING and source headers. The application loads tables.js and louis.js separately. The WASI adapter in vendor/adapter.c uses 32-bit wide characters. Run sh vendor/build.sh with Python ziglang 0.13.0 to rebuild the replaceable module. Rebuild the JS wrappers and offline file using the README instructions. Retain sources and notices when distributing these assets.
- @bjorn3/browser_wasi_shim 0.4.2, MIT option, provides the in-memory table directory.
- Manifold 4.0.0, Apache 2.0, used as an embedded WASM kernel. Three.js 0.187.0 and OrbitControls, MIT. fflate 0.8.4 and jsPDF 4.2.1, MIT. See lockfile for indirect dependencies.
- Lucide Static 1.94.0, ISC with Feather MIT notices. Selected icons converted to contours at use. Experimental tactile adaptations. DejaVu Sans Bold outlines converted to polygons, see DejaVu notice.
- Dependency notices are reproduced below in the deployed edition and individually in licenses in the source tree. Original project license metadata applies to designs only to the extent the creator owns their content.
- svg-pathdata 6.0.3 handles native SVG path commands. See licenses/svg-pathdata-LICENSE.txt.
