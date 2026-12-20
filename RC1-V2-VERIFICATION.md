# BrailleForm 2.0.0-rc.1 · Batch 5 engineering checks

December 20, 2026. Software checks only.

## Translation

The local Liblouis 3.40.0 C adapter was rebuilt for WebAssembly. The engine was compared with selected plain-text fixtures in the matching upstream tests/braille-specs directory.

| Fixture subset | Cases | Forward differences | Reverse differences |
|---|---:|---:|---:|
| Spanish | 95 | 0 | 0 |
| French | 9 | 0 | 0 |
| Italian | 35 | 0 | 0 |
| Portuguese | 88 | 0 | 0 |
| English UEB contracted dictionary | 106260 | 0 | 0 |
| English UEB uncontracted sample | 9 | 0 | 1 |

The English en dash lost its distinction on read-back. Four French cases requiring bold typeform input differed when run as plain text. These are excluded from the nine plain-text cases. The adapter has no formatted-text input. These are selected regression checks and do not establish general transcription accuracy.

## Application

- In standalone and local web Chromium runs, café, école, caffè and pão produced expected cells and original read-back text. Each example exported one connected volume in STL and 3MF.
- Offline service-worker reload supported two blocks spelling café with different final cells for Spanish and French. Unsupported Italian input was rejected. The review dialog fit a 390 CSS pixel viewport.
- Manual Portuguese interpretation, reference mismatch at cell two, exact comparison and stale review detection passed.
- Invalid printer calibration was rejected. A valid imported profile applied Linear mode and a 211 mm bed. Both standalone and web exports produced a byte-identical offline HTML copy. Workshop entry lengths matched the inventory. A fresh offline file reopened the Portuguese design.
- The browser acceptance run covered offline use, saved draft recovery, unsupported input, batch generation, keyboard STL download and two viewport widths. Legacy import and texture, tangent and symbol pack checks passed. Selected automated axe checks reported no violations in sampled states including both new dialogs.

## Repeat and extend

Use the test environment described in BATCH2-VERIFICATION.md. Run tests/v2.py once with SITE set to the standalone file URL and once with SITE unset. Run tests/multilingual.py, tests/coverage.py, tests/accept.py and tests/audit.py against the local site. Run node tests/languages.cjs and node tests/corpus.cjs with the upstream Liblouis 3.40.0 tests/braille-specs directory as the argument. Tests refresh example files. Keep an original copy.

No independent language specialist, screen reader, physical printer, reader study or second FormCore application was available for validation. The interface remains English. The package is intended for controlled trials.
