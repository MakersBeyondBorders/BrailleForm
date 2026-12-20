# BrailleForm engineering verification · 1.0.0-rc.1
December 19, 2026. Automated browser and independent file checks. All printing and hands-on testing remain pending.

## Reproduction
Run from repository root on Linux. Use Python 3.12 with playwright, trimesh, scipy, numpy, networkx, lxml and PyMuPDF. Set CHROME to a compatible Chromium executable. The browser harness starts an ephemeral loopback server. Run python3 tests/browser.py, then accept.py, additional.py, no_gpu.py, templates.py, inspect_mesh.py, check_drawings.py and plates.py from the same tests directory using repository root as working directory. The acceptance run writes /tmp/batch.zip for plates.py. Browser tests overwrite example outputs. Inspect console output for BLOCK, missed downloads and browser errors. The snowman rejection and deliberately disabled WebGL diagnostic are expected.

## Results by requested check
| ID | Exercise | Observed |
|---|---|---|
|1–4|New, text, capitalization, digits, unsupported and multiline|Room 12 generated. A 123 and the on two lines preserved rows. Snowman blocked output.|
|5–6|Width change and mount|Changed width to 100 mm and paired hole inset to 8 mm. Exported STL. Dot pitch is independent of the base inputs.|
|7–9|Graphics|Raised caption, coffee symbol, wave texture and local logo SVG trace generated geometry. Additional sketch test exercised grouped layer and split 3MF export.|
|10|Discovery|Initial sample 9 failed clearance. Moved Braille center to −13 mm. Regenerated archive. Independent 3MF load found 10 closed bodies.|
|11–12|Batch|25 CSV rows at 72 × 32 on 220 mm square beds. Plate counts 12, 12, 1. All three files loaded as volumes.|
|13–15|Independent trimesh|Room STL and 3MF each had one body, positive volume 5515.86 mm³ and extents 72 × 32 × 3.15 mm. Coffee had one body, 5617.09 mm³ and 72 × 32 × 3.20 mm in both. Volume checks include watertightness and consistent winding.|
|16|Drawing|SVG 72 mm × 32 mm. PDF vector measurements on A4 matched that profile and 1.55 mm dot footprints within 0.001 mm. Printer scaling untested.|
|17–18|Persistence|Autosaved Room 12 recovered on reload. Saved revision reopened after New. Coffee complete ZIP reopened as editable data.|
|19–20|Access|In Linear mode used Tab, text entry and Enter to download Tea STL. Browser role query found one Label text textbox. Forced canvas context failure and exported Desk STL. Semantic checks partial. No screen reader session.|
|21–22|Responsive themes|Desktop and phone-size Chromium checks, including dark and contrast at 390 and 1366 CSS px. No document width overflow in sampled states. No device lab or full contrast audit.|
|23|Offline|Loopback service worker ready, Chromium offline reload and local downloads. Standalone file independently opened and exported. OS-level installation untested.|
|24|Archive|Coffee ZIP passed CRC and contained 12 files including project JSON, layer SVG, passport and assembly notes.|
|25|Request observation|The observed workflow used loopback resources and blob workers. Standalone test used file and blob. No external requests observed. External links and optional speech excluded. This is not a privacy audit.|

All 60 factory templates produced connected geometry in the template sweep. All eight mounting choices were exercised with the Coffee design. This does not establish arbitrary combination validity.

## Known answers
ICEB Rules of UEB, 3rd edition (2024), numeric indicator examples in §5 and symbols in §6, linked in MANUFACTURING.md. Browser results included 1st → ⠼⠁⠎⠞ and contracted shopping4you → ⠩⠕⠏⠏⠬⠼⠙⠽⠕⠥. Additional cases included A → ⠠⠁, 123 → ⠼⠁⠃⠉, 12a → ⠼⠁⠃⠰⠁ and the → ⠮ in contracted mode. These spot checks do not verify the full legacy table or establish conformance.

## Open gates
Reader-led testing, qualified transcriber review, physical measurement, tactile recognition, real device and assistive technology trials, slicer and CAM checks, complete standards review and items in LIMITATIONS.md remain open. The one-minute target has not been measured with new users.

## BrailleForm rename · December 20, 2026
The tests above cover the original release candidate. Both renamed editions opened the prior Coffee project archive and exported an identical STL and identical 3MF model XML. The new title also appeared in the exported PDF.
