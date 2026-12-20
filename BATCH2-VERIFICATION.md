# BrailleForm v1.3.0-rc.1 engineering checks

December 20, 2026 · Batch 2 · Workshop release candidate

## Results

| Check | Observed result |
|---|---|
| Standalone file in Chromium | Coffee project, Room 12 STL and 3MF, two-block project, path resize, three Boolean operations and library controls worked. |
| Website and offline use | Offline reload, saved draft recovery, unsupported character blocking and keyboard-only STL download passed. Observed requests stayed on loopback and local blobs during the acceptance run. |
| Reading blocks | Coffee and Milk appeared separately in the Unicode transcript. Both STL and 3MF were single volumes measuring 72 × 61 × 3.2 mm. Legacy Coffee JSON opened successfully. |
| Geometry | Union, intersection and subtraction passed the example cases. An invalid touching-edge subtraction was rejected. Texture exclusion, blend settings and pack round trip passed. |
| Catalog | All 784 built-in icons traced and generated geometry individually at default settings with no worker errors. All 60 template checks completed without a blocked result. |
| Image conversion | Tested silhouette, outline, photo edges and grayscale on a synthetic SVG, plus cleanup and undo. The four-step example showed heights of 2.7, 3.0, 3.3 and 3.6 mm above the bed on a 2.4 mm base. Both mesh formats contained one volume. |
| Manufacturing files | Coffee STL and 3MF agreed on dimensions and volume. Coffee drawing measured 72 × 32 mm with a 1.55 mm dot diameter. All 14 discovery and calibration STLs passed single-volume checks. Both worksheet pages passed text bounds checks. |
| Batches | 25 CSV items produced 12, 12 and 1 bodies on three 3MF plates. Discovery plate contained 10 bodies. All four plate meshes passed volume checks. |
| Accessibility | Fixed the visible and accessible name mismatch on 16 Log buttons. The axe-core rerun reported no violations for selected WCAG A and AA tags in the initial and Linear views and the manual, block, symbols, vector and import dialogs. Dark and high-contrast layouts fit widths of 390 and 1366 CSS pixels. |

## Repeating the checks

Use a disposable working copy on Linux. Run npm ci and python3 build.py followed by python3 pack.py. Install Python Playwright, trimesh, numpy and PyMuPDF. Set CHROME to the Chromium executable and AXE to axe.min.js. Run each script with Python from the repository root. Some tests refresh example exports and use /tmp. Keep the originals for comparison.

- Run tests/browser.py and tests/studio.py with SITE pointing to the standalone file URL, then unset SITE for the local server tests.
- Run tests/coverage.py, tests/photos.py, tests/symbols.py, tests/templates.py, tests/audit.py and tests/accept.py. Inspect printed errors, counts and audit arrays.
- Run tests/inspect_mesh.py, tests/check_drawings.py, tests/kit.py and tests/plates.py after the downloads. For the two new project ZIPs, load label.stl and label.3mf with trimesh as meshes and check is_volume, body_count and extents.

## Remaining work

These tests cover representative software behavior. Print and measure specimens, confirm transcription with a qualified reviewer, and test with blind and low-vision readers. Real assistive technology, physical recognition, cross-browser behavior, slicer output and regulatory suitability remain unverified. See ACCESSIBILITY.md and MANUFACTURING.md in the source package for trial procedures.
