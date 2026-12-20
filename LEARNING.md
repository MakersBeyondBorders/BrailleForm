# BrailleForm Learning studio

Open **Design → Learning studio**, choose an activity and select **Build preview**. Reopen **Activity settings** to change the input. Use **Download kit** for the full lesson or **Edit this item** to adjust one model with the main editor. The lesson generator uses the default English uncontracted profile. Check dimensions and translation for your printer and readers.

## First session

1. Start with the six word cards. Keep raised answers off. Print a single card at original size and check the dot shape, surface and upper-left orientation bar.
2. Let a reader orient and read the card. Reveal the answer and mark **Read** or **Retry**. The counters reflect the last mark for each card and reset on a fresh build. The worksheet can be used without a computer.
3. Try the alphabet and digits. Custom lists accept 1–36 lines of up to 18 characters each. For paired print and Braille, turn on raised answers before generating. The numbered text records and instructor worksheet include the answers.
4. Ask what helped or hindered recognition. Record observations with permission and avoid identifying details.

## Diagrams

| Activity | Input | Reading task |
|---|---|---|
| Bar chart | 3, 6, 0, -2, 4 | Locate the low zero axis. Read positive bars above it and negative bars below. A diamond marks zero. |
| Line graph | -2, 3, 1, 6, 4 | Follow raised points from left to right. Find each change of direction. |
| Fraction strip | 3/5 | Count filled panels and outlined panels. Compare the two counts with the total. |

Each series accepts 2–10 signed integers from −100 to 100, subject to available width. The graph scales the greatest absolute value to 43 mm. A Braille value sits below each sample. Rejecting a bar shorter than 2 mm protects against disappearing detail. Fraction strips accept 2–12 equal sections and zero through all sections filled.

The axes, symbols and connecting lines intentionally meet. Inspect overlap warnings in the slicer. Very close values may be difficult to distinguish by touch. These lessons use ordinary English labels and numbers. They have no specialist mathematics transcription.

## Practice map

Use **Map** and start with the included grid. Rows run north to south and columns run west to east. Each step is 16 mm on the model. The grid is schematic. It has no real-world scale.

| Input | Meaning | Raised feature |
|---|---|---|
| S | Start | Circle |
| E | End | Square |
| L | Landmark | Triangle |
| # | Path | Low connecting line |
| . | Empty | No feature |

Enter 2–10 equal-width rows of 2–11 characters. Use exactly one start and end. Every pair of occupied cells sharing an edge connects automatically. Leave a gap between independent paths. The studio checks connectivity and lists one shortest grid path. The arrow points north. Use **Next** to read the separate key.

This is a tabletop exercise. Never rely on it for live navigation. Have a local partner check every connection, orientation and barrier against the current site. Test the printed key with readers before asking them to trace the path. Record confused symbols and missed turns. Revise the drawing and repeat.

## Files and records

Extract the activity ZIP. Load **lesson.json** under Activity settings to regenerate a set. Use **Projects** for an individual numbered JSON. Matching STL and 3MF files are alternative formats for the same item. The SVG shows a flat view. The TXT contains the reading and warnings. Worksheet.pdf contains prompts and a blank trial record.

The field trial log stores the full lesson input, item number, time, result and observation on the current browser origin. Export log downloads all recorded trials as JSON. Keep the log private. Storage can be blocked or cleared. Save an independent copy before changing devices. The kit omits this log.
