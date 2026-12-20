# BrailleForm v1.6.0-rc.1 · Batch 3 verification

December 20, 2026. Software tests in Chromium with independently parsed STL, 3MF and PDF output.

| Coffee example | Mesh envelope in print orientation, mm | Result |
|---|---|---|
| Saddle | 72 × 17.76 × 32 | Single closed volume |
| Sleeve | 84.70 × 87.90 × 32 | Single closed volume |
| Open collar | 84.70 × 76.41 × 32 | Single closed volume |
| Holder | 92.70 × 34 × 6.75 | Single closed volume |
| Insert | 72 × 32 × 3.20 | Single closed volume |

All five parts and four 6 mm gauges passed volume and body-count checks in both formats, 18 meshes total. Each kit ZIP passed integrity checks and the assembly PDF text stayed within page bounds. The holder includes an exploded front view and nominal 84.7 mm hole pitch.

- The initial cylindrical design left a gap between the bed and the mount. Extending the mount across the full height brought it to the bed. Bottom vertices span the seat in all three examples.
- The sleeve gauge mesh measured 80.69999 mm across the inscribed bore for an 80 mm target plus 0.35 mm radial clearance. This measurement uses the closest surface to the bore axis, including polygon edges.
- The standalone file exported all four kits, remembered holder settings and rejected a rear gap larger than the target. The website reopened a sleeve ZIP and regenerated a 38 mm sleeve, 120 mm saddle and 67 mm open collar at a 390 CSS pixel viewport without horizontal dialog overflow.
- Offline reload, draft recovery, unsupported character blocking, legacy import, symbol packs, texture clearance, tangent protection, 25-item batch and keyboard STL download passed. Dark and contrast views fit 390 and 1366 CSS pixels. Automated axe checks reported no violations under selected WCAG tags in the tested states, including the initial fitted panel.

## Repeat

See BATCH2-VERIFICATION.md for the Python and browser setup. Run tests/fits.py with SITE set to the standalone file URL. Unset SITE and run tests/fit_checks.py, tests/coverage.py, tests/accept.py and tests/audit.py from the source root. The fit tests regenerate examples. Inspect the console output and exported drawings.

## Open validation

No physical print, installation, retention, fatigue, assistive technology or reader study was performed. A geometry check cannot establish tactile quality, fit or compliance. Review FITTING.md and ACCESSIBILITY.md before trials. Earlier test reports are retained for historical context.
