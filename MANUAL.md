# User manual
## Make a label
Start with Coffee, Blank label, or Templates. A star saves a favorite. Choose a table and enter plain text. For international examples and review, see WORKSHOP.md. Newlines start new rows. Long rows break at Braille spaces. Raise the cell limit to accommodate long words. A multiline print caption is flattened to one line. Unsupported characters block manufacturing. Translation uses a local Liblouis 3.40.0 WebAssembly module. Compare Original and Read back under Translation. The first discrepancy is marked and its position announced. A matching round trip does not establish correctness. In English, symbols including degrees, common fractions and dashes work in Braille with linked print disabled. Always verify punctuation, numbers, case and contractions against the intended reading.

Edit cells opens a draft. Choose Previous or Next and toggle numbered dots with the mouse, touch or keys 1–6 while a dot has focus. Inserting a blank, deleting a cell or adding a line break updates the reading. Choose the intended grade for interpretation. Apply changes to direct Unicode six-dot input and disables automatic print. Close discards edits. Switching from manual to a translation table uses the interpreted text. Undo restores the exact cells. Save cells exports the original logical lines. Export TXT uses wrapped rows. Keep a revision before manual editing. To include a separate caption, add Raised text. The dot inspector lists dot numbers separated by slashes, one group per cell. Dots 1 through 3 run down the left and 4 through 6 down the right.

## Shape and fit
Use the base dimensions as minima while auto expansion is on. Circular and square bases use the larger dimension. The rectangular estimate is a lower bound for curved bases. Increase dimensions if corners or mounts interfere. Pair adds two holes, Ring one. Inset is measured from a side to the hole center. Positive Y is down. Adhesive leaves the underside flat. Recess and magnet remove material from behind. Advanced exposes printer settings, tactile spacing and a stepped bevel. Metric is canonical. Review converted values after editing in inches.

## Graphics
Choose a shape, draw a path, import an image or select a symbol. Black pixels become raised areas. Use a transparent background, reduce detail, preview the trace and adjust size after insertion. Trace resolution trades detail for speed. Manufacturing uses sampled polygons. The native path editor also retains editable commands. For a base use a single closed silhouette. Select the layer in Design to change its center, rotation, size, height, outline, texture or engraving. Position using numeric fields or drag the selected layer in 2D and release. Arrange aligns or distributes centers. Group links translations. Overlapping relief fuses and subtractive operations cut after the union. Earlier and Later reorder the list. Undo an unwanted edit.

## Collections
Open Collections & testing. Batch accepts text,quantity,width rows or tab-separated fields, with an optional header. Quote commas and double internal quotes. Limits are 100 pieces per batch and 650 dots per piece. Plate previews list center positions in mm. Open plate 3MF files without auto-arranging components. Check the individual TXT notes and positions. Use a blank design to avoid repeating extra graphics. The shape kit creates raised shapes.

Discovery generates ten numbered specimens. Use the separate worksheet and record preferences locally. Apply profile changes print height, border and unlocked graphic textures. Braille parameters stay independent. Use only samples reviewed by the intended reader.

## Save and recover
Draft and last 16 saved revisions use localStorage on this browser and origin. Storage is shared with other pages on that origin. Avoid sensitive labels on shared devices. If storage is full, download JSON. Open JSON or a complete project ZIP in Projects. Only open trusted files. A batch archive contains individual JSON files to extract first.

Schema 2 accepts schema 1 imports. Save a separate copy to keep the original compatible with earlier builds. The format uses JSON with schema, name, created, notes, tests, license, text, grade (table selector 1 through 7, listed in WORKSHOP.md), preset, geometry and printer settings. W, H and t are nominal base dimensions. d, h, pitch, cell and line describe dots. Objects store normalized closed paths centered on zero, dimensions w and h, coordinates x and y in mm, clockwise angle in degrees, relief z, texture and flags. Local outline paths use Y up before placement. See examples/Coffee.json and src/model.js for complete defaults. project.json is editable. passport.json adds calculated dimensions, findings and engine metadata. Preserve original fields on round trips.

## Try the new tools

1. Open examples/Two-block-label.zip in Projects. Select the Milk block, change its text or wrapping and check the space between it and Coffee. Recheck both translations before export. Use separate raised text for independent captions.
2. In the vector editor, import a simple closed filled SVG path or draw a curve. Move nodes and control points with the handles or coordinate fields. Convert strokes to outlines and apply transforms in the original drawing first. Use image tracing for complex artwork. Keep a project copy before combining outlines. Subtraction depends on operand order. When edges only touch, move one operand to create a clear gap or overlap.
3. Search the symbol catalog, mark favorites and save custom outlines in a pack. Use Log to record how readers interpret a symbol. Keep identifying details out of shared workshop machines. Packs exclude notes. Combine two patterns and inspect the blank space around the Braille in 2D. Check the physical sample for distracting ridges.
4. Trace examples/Relief-study.svg as grayscale relief with four levels. Compare the mask with the source, filter small marks and use the brush or coordinate controls for cleanup. Undo restores the previous brush edit. Open examples/Relief-study.zip to compare the exported project. Check the heights in a slicer at the intended print scale.

## Fitted kits

See [FITTING.md](FITTING.md) for the four designs. In the fitted panel, Save settings remembers the validated dimensions with the draft and Download fitted kit includes them in project.json even without a separate save. Open a kit in Projects and return to the fitted panel to regenerate the parts. Main downloads always produce the flat design. The fit record stores kind, diameter, play, wall, opening and hole in millimeters where applicable.

## Learning studio

Open the studio from Design. Select an activity and build a preview. Reopen Activity settings to change the data or load lesson.json. Download kit exports all items. Edit this item copies one design into the main editor. Undo returns to your previous label. See [LEARNING.md](LEARNING.md) for practice and field test procedures.
