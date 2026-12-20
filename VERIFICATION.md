# BrailleForm 2.0.0-rc.2 · Validation report

December 20, 2026 · Software pass complete · Physical and reader validation pending

## What was checked

| Test | Observed result |
|---|---|
| Field samples | Eight coded labels exported as both STL and 3MF. All 16 meshes were single volumes, 72 × 32 × 3.15 mm. The 90 expected dot peaks per format matched independently calculated XY locations within 0.001 mm. Base rings matched a 0.775 mm radius and apex height was 0.75 mm above the face. These are digital measurements. |
| Large text | At 320 CSS pixels and 200% app type size the previous build overflowed by 54 px in Projects and Review transcription, 27 px in Edit cells and 15 px in Fitted labels. RC2 showed no horizontal dialog overflow at 320/100%, 320/200% or 390/200% for seven dialogs. Escape restored the opener in all 21 cases. This is application text scaling, not a full browser zoom assessment. |
| Translation | Liblouis 3.40.0 forward regression tests matched 106,260 English contracted cases, nine English uncontracted samples and 227 selected plain-text samples across four other languages. Reverse checks retained the known English en dash discrepancy. French typeform cases remain outside the plain-text interface. |
| Second engine | Linux JavaScriptCore ran the bundled WASM with six forward and reverse checks across the five languages and both English grades. The harness supplies text encoding and console adapters. This does not test Safari's UI. |
| Projects | A malformed outline was rejected with the prior label intact. A decomposed French accent worked with raised print. Updated exports excluded a superseded review note. A secondary-only design exported the expected cells without leading blank lines. |
| Fallback | Simulated missing canvas support allowed full Linear project export with SVG, STL, 3MF and a notice explaining the omitted PNG. |
| Offline and fabrication | Tested local site reload offline, mixed Spanish and French blocks, portable app equality, profile validation, draft recovery, keyboard STL, calibrated two-part 3MF and 25-item batch. All 14 discovery and calibration STL models passed volume checks. |
| Interface | Chromium 158.0.8127.0. Selected axe tags returned no violations in tested views and dialogs. The trial form exported an accented entry and a numeric measurement. The blank PDF rendered on one A4 page. |

## Open release decisions

The UI was exercised in Chromium on Linux. A separate full WebKit UI could not start a display, and the Firefox browser download was unavailable. Real Safari, Firefox, mobile hardware, screen readers, Braille displays, optical measurements, specialist transcription review and paid reader sessions are outstanding. No printed sample, verified physical performance, compliance designation or stable release is claimed.

See field/START.md and ACCESSIBILITY.md for the trial protocol. File failures by build, sample ID, equipment and task. Verify any fixes with the affected readers and repeat relevant measurements.

## Reproduce

Use the environment in BATCH2-VERIFICATION.md and RC1-V2-VERIFICATION.md. Run tests/reflow.py, hardening.py, specimens.py, trialform.py, release.py, accept.py, coverage.py, audit.py, multilingual.py and v2.py from the root using Python. Run tests/kit.py and tests/plates.py after accept.py. Run tests/engine.py where libjavascriptcoregtk-4.1.so.0 is installed. The two Node corpus commands use upstream 3.40.0 fixture files. Use a working copy because scripts regenerate samples and use temporary files. Review the geometry, output logs and worksheets together.
