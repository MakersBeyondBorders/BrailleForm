# BrailleForm v1.0.0-rc.3 · Engineering verification
December 20, 2026 · Batch 1 workshop candidate

## Translation
Liblouis 3.40.0 compiled locally to WASM with Zig 0.13.0. The engine reports 3.40.0 at runtime. Matching English UEB grade 1 and grade 2 tables are bundled. No network is needed at runtime.

- Direct WASM regression against upstream v3.40.0 tests/braille-specs/en-ueb-g2-dictionary_harness.yaml. All 106,260 simple alphabetic or apostrophe entries selected by tests/corpus.cjs matched in both directions. This checks a filtered, single-word subset from the same project as the engine. It cannot establish correctness on new prose or independently validate contractions.
- Nine selected grade 1 symbols matched forward. Eight matched reverse. En and em dashes share a cell sequence. The engine reads it back as an em dash. The app exposed the discrepancy in the browser.
- Browser tests covered capitalization, number transitions, rejection of an unsupported snowman, multiline input, wrapping abc def ghi into three rows at four cells, direct dot toggles, back-translation, Undo and switching between manual and English input. See RC1-VERIFICATION.md for the ICEB examples and historical evidence.

## Geometry and fabrication
- All 60 default templates generated connected geometry. A browser sweep of 149 individual icons on blank bases returned zero geometry errors. Recognition by touch remains unknown.
- Independent trimesh loads of standalone Coffee and Room 12 STL and 3MF yielded one positive watertight volume each. Coffee measured 72 × 32 × 3.20 mm and Room 12 measured 72 × 32 × 3.15 mm. Coffee SVG and PDF profile matched 72 × 32 mm, with a PDF dot diameter of 1.55 mm. No hard copy was measured.
- Simulated 20 mm calibration readings of 19.8, 20.2 and 19.9 mm produced 72.7273 × 31.6832 × 3.1658 mm in a Tea STL. The 3MF held two closed meshes in one assembly. This checks the math only. Actual slicer registration and nozzle performance remain untested.
- A rectangle deliberately placed on the reading block blocked export. The previewed correction moved it and passed the new geometry check.
- 25 CSV labels produced three plates. Discovery ZIP contains 10 numbered pieces and four additional reference STLs. All 14 individual STLs passed independent volume and body-count checks. Cube extents measured 20 mm on all axes. Tea samples were 50 × 24 mm with heights 3.05, 3.15 and 3.25 mm. The two-page worksheet had no text outside the A4 page bounds.

## App, accessibility and storage
- Chromium via Playwright. Offline service worker reload, draft recovery, revision recovery, locally opened standalone app, complete ZIP, mobile width 390 and desktop width 1366 under dark and contrast themes. No external requests observed during tested flows. Optional speech and external links excluded.
- Tea STL downloaded using the keyboard in Linear mode. Desk STL downloaded with canvas contexts disabled. axe-core 4.14.1 reported zero violations for selected WCAG A and AA tags on Easy, Linear and the six-dot dialog. Automated coverage is partial. No human screen-reader, tactile reader, physical printer, installation, compliance or time-to-complete trial was performed.

## Reproduction
Run from the extracted repo on Linux with Node, npm ci, Python, Playwright, numpy, trimesh, scipy, networkx, lxml and PyMuPDF. Set CHROME to Chromium. Run python build.py, then python pack.py. Browser tests write sample outputs and start an ephemeral loopback server. Run python tests/browser.py, tests/accept.py, tests/release.py, tests/additional.py, tests/no_gpu.py, tests/templates.py, tests/symbols.py, tests/inspect_mesh.py, tests/plates.py, tests/kit.py and tests/check_drawings.py individually. Set AXE to a local axe.min.js for tests/audit.py. Run node tests/corpus.cjs with the upstream 3.40.0 tests/braille-specs directory argument. Review printed mismatches and unexpected browser errors. The intentional unsupported-input, clearance and disabled-canvas cases exercise error handling.

## Remaining gates
See ROADMAP.md, LIMITATIONS.md, MANUFACTURING.md and ACCESSIBILITY.md. Use a qualified transcriber and readers before depending on physical labels. RC1 is preserved separately. Keep source files and existing exported models when upgrading. Old projects are translated again by the new tables.
