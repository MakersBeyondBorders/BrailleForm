# BrailleForm fitting guide

Start with Coffee in Easy mode. Choose **Fitted labels & holders** under Check & make. Use millimeters here even if the main editor shows inches. Keep the face flat so the dot layout stays in the original plane.

| Design | Choose it when | Check first |
|---|---|---|
| Saddle | A curved seat can be bonded to a cylinder | Rocking, edge contact and adhesive gap |
| Sleeve | A free end is available | Largest diameter along the installation path and separate axial retention |
| Open collar | A rear gap is useful | Flex, recovery and removal force. A gap smaller than the object can still require excessive deflection. |
| Holder | A flat mounted label needs a replaceable insert | Space above for insertion, rail friction and fastener head clearance |

## Measure and trial

1. Measure the object at several angles and heights. Start with the largest diameter on the intended path. The bore equals the diameter plus twice the clearance. The bundled cylinder example uses 80 mm and 0.35 mm per side. These are sample values. Tapered, flexible and irregular objects need separate evaluation.
2. Use a Rounded, Rectangle or Square base, Adhesive mount, zero bevel, normal orientation and 100% XYZ scaling. The cylinder axis follows label height. The holder needs 1.5 mm of extra space at each side beyond the reading margin. Avoid side relief under the rails.
3. Choose **Check fit** after each change. Review the section and print envelope. Orange represents label stock and green represents the mount. The main viewport shows the original label. The fitted section omits relief. The separated end section illustrates the interfaces. Only the holder has a separate insert.
4. Download **Gauge STL** and print the 6 mm section before the complete set. Compare with the actual cylinder or an insert edge. Different print orientations can change fit. Record measured dimensions, material, orientation and settings. A short gauge cannot predict full-length friction or spring force.
5. Download the fitted kit. Use one mesh format per part. Inspect supports, bridges, bed contact and dot quality in the slicer. Cylindrical backs are fused to the label and exported on end. The holder and insert print flat. Each file starts independently on the bed. The nominal solid volumes in parts.csv exclude supports and do not account for infill.
6. Follow Assembly.pdf. The holder accepts an insert from above and has a bottom stop. Verify the printed drill.svg hole pitch before transferring marks. Fasteners, adhesives and sleeve stops are separate choices. Check movement, rail interference and reader access after attachment.

## Trial record

Record the object dimensions, nominal and measured clearance, device, material, print settings, insertion effort, retention, wear, transcription review and reading feedback. Stop if the part cracks, loosens or obscures the reading area. No fit, strength, durability or tactile performance has been physically validated.
