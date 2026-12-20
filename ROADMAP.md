# BrailleForm roadmap · December 20, 2026
## Batch 1 · RC3 available for validation
RC2 translation work ships with RC3. Liblouis 3.40.0 WASM, matching UEB tables, back-translation, direct six-dot editing, comparison, dictionary regression and wrapping checks are implemented. RC3 adds offline printer profiles, reference specimens, mesh compensation, feature checks, a previewed clearance repair, dimensioned sheet annotations, split assembly output and extra mesh checks.

## Open for 1.0
- Qualified transcriber review of the intended label corpus, punctuation, multiline behavior and contracted text.
- Paid blind and low-vision reader sessions, real screen readers, Braille displays, handheld device trials and WCAG assessment.
- Repeat physical measurements on two consumer printers, slicer and CAM trials, fit, durability and recognition tests. Record any fixes and repeat affected acceptance tests.
- Further overhang and feature analysis, release review, licensing review and packaging checks. No stable or regulatory designation yet.

## Batch 2 · v1.3.0-rc.1 available for validation
- 1.1 adds independent Braille blocks, path nodes, Bézier editing, smoothing, snapping and planar Boolean operations.
- 1.2 adds 784 symbols, favorites, local recognition notes, custom packs, texture combinations and reading-zone protection.
- 1.3 adds silhouette, outline, photo edges and stepped grayscale conversion with mask cleanup.

The validation work above applies to this candidate too. Compare printed samples with the intended readers before promoting individual symbols or texture combinations.

## Batch 3 · v1.6.0-rc.1 available for validation

- 1.4 adds a cylindrical saddle with a planar reading surface and adjustable radial clearance.
- 1.5 adds an end-loading sleeve, open collar and two-hole holder with removable insert.
- 1.6 adds assembly PDFs, end sections, an exploded holder view, full-scale hole guide, fit gauges, parts lists and fitted project archives.

Physical trials are still needed for each mounting method, material, printer and reading context. See FITTING.md.

## Batch 4 · v1.9.0-rc.1 available for trials
- 1.7 adds flashcard decks, answer reveal, self-assessment and instructor worksheets.
- 1.8 adds bar charts, line graphs and fraction strips with tactile cues.
- 1.9 adds connected grid maps, a matching Braille key and anonymous trial logging.

Physical reader trials, curriculum review and site checks remain open. Each example is a prototype.

## Batch 5 · v2.0.0-rc.1 available for validation
- Four additional uncontracted tables, per-block language settings and reference cell comparisons.
- Named access and printer profiles and offline workshop ZIPs.
- A standalone FormCore module for profile validation and package inventories.

## Validation · v2.0.0-rc.2
Large-text reflow, resilient exports, accented print normalization and digital dot checks are complete. The coded pilot kit is ready for physical trials.

## Before stable release
Complete the earlier validation work for every shipped language. Include independent transcription checks, real assistive technology testing, reader sessions and measured physical samples. Verify portable packages on additional browsers and validate the FormCore interface with a second application before claiming cross-app compatibility.
