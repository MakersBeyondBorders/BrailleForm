# BrailleForm 2.0 · Offline workshop

Extract the ZIP. Open **BrailleForm.html** in a current browser. In the source distribution use **brailleform/offline.html**. Allow JavaScript, WebAssembly, workers and file downloads. No server or login is required.

## Compare two readings

Choose **Projects** and open the included project.json from the USB edition. It uses the same word, café, in Spanish and French. The final cell differs. Check the table next to each block in **Review transcription**. Each block can have a different table. Enter the intended words in their original language. The app converts text to Braille and does no translation between spoken languages.

| Selector | Choice | Table | Trial text |
|---|---|---|---|
| 1 | English UEB uncontracted | en-ueb-g1.ctb | Coffee |
| 2 | English UEB contracted, trial | en-ueb-g2.ctb | the |
| 3 | Manual cells | Direct six-dot Unicode | ⠉ |
| 4 | Spanish | es-g1.ctb | café |
| 5 | French | fr-bfu-comp6.utb | école |
| 6 | Italian | it-it-comp6.utb | caffè |
| 7 | Portuguese | pt-pt-g1.utb | pão |

These IDs extend the existing grade field. Only English has a contracted option. Secondary manual blocks use the English uncontracted read-back default. Main manual cells support choosing the interpretation table.

## Transcription review

1. Choose the table under Braille. Prefer short labels and precomposed Latin letters. The four new tables accept ASCII letters, numbers, common punctuation and selected accents. Unsupported characters can block export. If a combined accent causes a raised-print error, enter the precomposed character or disable linked print.
2. Compare the original and read-back text. Check names, punctuation, numbers, uppercase letters and line breaks with a qualified transcriber. Read-back operates on logical lines. The reference comparison uses wrapped cells.
3. Paste an independently supplied six-dot reference for each block. Ordinary spaces count as Braille blanks. Match the intended line breaks. The comparison reports the first differing position. Correct text in the editor or adjust direct cells under Edit cells.
4. Save review to store notes with this project. Changes in the input, tables or cell output invalidate the comparison. A match only establishes equality with the supplied reference. Download report saves a separate JSON record.
5. Print a sample. Measure the result and test it with readers before use. No preset or report certifies compliance.

## Profiles and transfer

Use Access for the theme, units, type size and speech. Choose Easy, Advanced or Linear in the workspace menu. Set nozzle, bed, layer and calibration values in Advanced. Open **Profiles & kits**, name the settings and save a copy. Export profile makes a portable JSON. Preview an imported profile before applying. Applying changes the current project printer and browser display settings. Undo restores project settings only. The display preference remains until you change it.

Download workshop ZIP packages the current flat label, project JSON, active settings, transcription report, drawings, fabrication files, inventory and offline app. Select and apply a saved profile before exporting. Fitted kits and Learning studio sets have separate downloads. If the site folder is opened directly and browser file restrictions prevent packaging, use offline.html.

At the destination, extract the files, open BrailleForm.html, load project.json in Projects, then import profile.json under Profiles & kits if appropriate. Inspect dimensions and verify calibration against the destination machine. Store copies securely. Project text, current review snapshots, notes and printer names may be sensitive. Other browser profiles, trial logs and revision history stay on the originating browser.
