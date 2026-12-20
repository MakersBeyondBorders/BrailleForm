# BrailleForm v1.9.0-rc.1 engineering checks

December 20, 2026 · Batch 4

## Learning kits

| Kit | Models | Worksheet pages |
|---|---:|---:|
| Alphabet | 26 | 3 |
| Digits with raised print | 10 | 2 |
| Words | 6 | 2 |
| Signed bars | 1 | 2 |
| Line graph | 1 | 2 |
| Fraction strip | 1 | 2 |
| Practice map and key | 2 | 2 |

All 47 STL and 47 corresponding 3MF meshes passed trimesh volume and single-body checks. Each pair agreed on extents. The SVGs parsed and all extracted PDF words were within page bounds. Every kit archive passed its ZIP integrity check. The graph axes and markers, and map paths and markers, overlap by design. The editor retains overlap warnings for review.

## Browser exercises

- Standalone Chromium generated the five activity types. Revealing an answer and marking it read advanced the deck. The map key was reachable independently.
- The local website generated the alphabet and numeric decks. At a 390 CSS pixel viewport, the first alphabet and numeric previews fit the dialog width. Loading lesson.json restored the 26-card deck. Opening the first card in the editor and undoing restored Coffee.
- Invalid input tests rejected two disconnected grids, a fraction greater than one, a nonnumeric series and a single-point graph.
- A test observation appeared in the exported trial log. The test text was absent from the map kit.
- Offline reload, translated text, unsupported input blocking, draft recovery, 25-item CSV and keyboard STL export passed. Dark and contrast modes fit 390 and 1366 CSS pixels in the main view. Automated axe checks reported no violations for the selected tags in tested states, including the Learning studio form and first preview.

## Reproduce

Use the environment instructions in BATCH2-VERIFICATION.md. Run tests/lessons.py with SITE set to the standalone file URL. Then unset SITE and run tests/activities.py, tests/numeric.py and tests/check_learning.py in order. Run tests/accept.py and tests/audit.py separately. Inspect logs and examples. The browser tests can overwrite example outputs. Keep an original copy.

## Outstanding trials

No physical printing, curriculum assessment, reader sessions, assistive technology tests or real site confirmation were performed. The connection algorithm checks only the grid entered by the user. Do not rely on a practice map for live navigation. The guide in LEARNING.md describes the next trials.
