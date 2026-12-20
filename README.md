# BrailleForm v2.0.0-rc.2
**Make the world easier to feel.** A local design and manufacturing tool for [Makers Beyond Borders](https://makersbeyondborders.org). Release candidate for workshop trials. No accounts, analytics or remote processing.
 
For printer, transcription and reader trials, start with [the field protocol](field/START.md). The eight coded labels and blank recording forms are included.

Open brailleform/offline.html, replace Coffee with a short English word, read the Translation and Check & make sections and download the STL. For a label without print, clear Include raised print. For the full design record choose Download complete project. Use Linear for forms without a viewport.

For curved supports or a replaceable insert, choose **Fitted labels & holders** under Check & make. Use Check fit and Download fitted kit. Main STL and complete project downloads still describe the flat design. The examples folder contains four fitted Coffee kits. Each opens in Projects. See [the fitting guide](FITTING.md).

Choose **Learning studio** in Design for flashcards, tactile charts, fraction strips and practice maps. The [activity guide](LEARNING.md) describes the included kits, their data files and reader trials.

Choose the Braille language for each block, then **Review transcription** to compare cells. **Profiles & kits** saves display and calibration settings or exports a portable working copy. See [the workshop guide](WORKSHOP.md) and [FormCore interfaces](FORMCORE.md).

## Deployment and development
Copy the entire brailleform folder to the website root. See [installation](INSTALL.md). Ready-built assets are included. The source can be rebuilt with Node 22+, npm ci and python3 build.py. python3 pack.py creates the single-file edition in the parent directory and brailleform/offline.html. Always run both build and pack before deployment. Keep the original static files in brailleform during rebuilds. The checked-in Liblouis WebAssembly is rebuilt with pip install ziglang==0.13.0 and sh vendor/build.sh before python3 build.py. The separate WASM adapter, five languages of translation tables and C sources are in vendor. The checked-in font and icon JSON need no preprocessing. If regenerating assets, run python3 assets.py followed by python3 symbols.py before building. The first script regenerates them on Debian with fontTools, DejaVu and npm dependencies.

## Workshop documents
- [User manual and file format](MANUAL.md)
- [Physical design, references and print testing](MANUFACTURING.md)
- [Accessibility and reader validation](ACCESSIBILITY.md)
- [Engineering checks](VERIFICATION.md)
- [Scope and open work](LIMITATIONS.md) and [roadmap](ROADMAP.md)
- [Attribution](THIRD-PARTY.md) and [license](LICENSE)

The examples directory includes Two-block-label.zip, Relief-study.zip and its SVG input, legacy editable Coffee JSON, its full fabrication ZIP, Room 12 STL and 3MF, 25-label CSV, discovery collection and printable worksheet. Confirm transcription, registration, dimensions, readability and mounting with the intended users. No application preset certifies a sign.
