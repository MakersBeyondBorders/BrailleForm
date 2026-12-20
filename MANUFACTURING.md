# Workshop guide and test procedure
## Reference choices
[ICEB UEB rules, third edition 2024](https://iceb.org/Rules%20of%20Unified%20English%20Braille%202024.pdf) define English transcription. Compare numeric mode in sections 5–6, capitals in 8 and contractions in 10. [Liblouis](https://liblouis.io/documentation/liblouis/Overview.html) provides translation, with bundled version 3.40.0 and its matching tables. [BANA signage guidance, approved October 2023](https://www.brailleauthority.org/sites/default/files/2024-01/BANA%20Guidelines%20for%20the%20Creation%20of%20Braille%20Signage%20Approved%2010-2023_0.pdf) addresses case and contraction in signage. [ISO 17049:2013](https://www.iso.org/standard/58086.html) covers signs, equipment and appliances. Its public scope informed the design. No ISO rule set was implemented.

The [2010 ADA Standards, §703.3](https://www.access-board.gov/ada/chapter/ch07/) provide dimensional references in mm. Diameter 1.5–1.6, rise 0.6–0.9, center pitch within cell 2.3–2.5, corresponding dots in adjacent cells 6.1–7.6, corresponding rows 10–10.2. Use domed dots and check separation below raised print and from decorative elements. Relevant signs require contracted Braille. Review all provisions, local amendments and installation conditions with a qualified specialist.

| Profile | Diameter | Rise | Pitch | Cell | Row | Margin and text gap |
|---|---:|---:|---:|---:|---:|---:|
| Everyday |1.55|0.75|2.4|6.3|10.1|4|
| Learning |1.55|0.8|2.4|6.5|10.1|4|
| US signage |1.55|0.75|2.4|6.3|10.1|9.5|
| Experimental |inherits|inherits|inherits|inherits|inherits|inherits|

Everyday and Learning are workshop choices within the referenced dot ranges, intended for comparison on FDM plastic. They are not embossed paper standards. The US profile applies a conservative perimeter margin and the ordinary separation value. It does not correct case, font, grade or siting. Custom settings remain editable. Dimensional warnings use the US reference envelope.

## Before a production run
1. Slice one discovery kit on a calibrated consumer FDM machine. Start with a 0.4 mm nozzle, PLA, 0.15 mm layers, back down at 100% scale. Inspect layers at each dome. Test thinner layers if steps are prominent. Rear pockets can require bridging. Check slicer estimates against actual material and elapsed time.
2. Print three copies of each shortlisted sample at the center and opposite plate corners. Record machine, material lot, extrusion, scale, layer height, orientation and postprocessing. Repeat on another printer before transferring settings.
3. Measure cooled width, height and thickness with calipers. Measure dot rise from the local face with a depth gauge or indicator. Inspect diameter and centers optically against a calibrated scale. Measure across several cell intervals and divide by their count. Repeat vertically on multiline samples. Record uncertainty, minimum gap, hole location and remaining wall. Reject missing dots, rough edges, strings between cells, weak attachment or dimensional misses.
4. Compare all readings to the project passport and intended scope. Check a mirrored tool by making an impression. Test the actual mounting and environmental exposure. Recheck after repeated handling and cleaning. Stop if an edge catches, a part detaches or a reader reports discomfort.
5. Conduct the reader sessions in ACCESSIBILITY.md before distribution. Archive results under Physical test results. Repeat after any revision.

## Sheet workflows
Use the PDF at actual size and verify its 20 mm scale. For card or foam, cut the profile, transfer holes, cut raised regions separately and dry fit them on the drawing. Bond in registration. For digital cutting inspect layers.svg or DXF in CAM. CUT uses optional positive half-kerf contour offset, including opposite adjustment of holes. RAISE and BORDER are artwork, ENGRAVE marks recesses, BACK references the underside. Confirm CAM orientation, enable only the intended operations and test a coupon. DOTS are footprints for rounded features. A stack of flat discs cannot reproduce the 3D domes. Inspect and measure the assembled piece.

## Printer profiles and repeatability
Advanced → Manufacturing → 20 mm reference STL exports a cube without compensation. Mark machine X and Y before removal. Measure three cooled copies at two positions per axis and use the mean only if repeatable. In Printer calibration enter the measured lengths in mm. Save under a machine, filament and process name. Export the profile JSON for transfer. Only load a profile after checking its machine and material. Change any axis to 20 to clear its correction. Accepted readings are 19–21 mm. Larger errors require diagnosis first.

Each printed vertex is multiplied by 20 divided by the corresponding measured dimension. The 3D view, STL, 3MF, material estimate and plate packing use that result. SVG, DXF, PDF drawing profiles and editable dimensions stay nominal. The complete ZIP passport retains the factors and both sizes. Avoid reapplying scale in the slicer. Inspect nominal and compensated layers. The multicolor 3MF uses a single assembly with the relief assigned to the face color and the lower body to the base color.

Calibration files in Discovery.zip are separate from the ten-piece plate. Print the Tea samples in randomized order for blind comparison. Keep the key separate. Use worksheet page 2. Verify that the center pitches and actual dot diameters remain suitable after compensation. Discovery samples are deliberately uncompensated. Individual JSON projects may be opened and calibrated for a repeat trial.
