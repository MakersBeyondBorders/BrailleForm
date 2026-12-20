# FormCore interfaces · revision 1

The ES module src/formcore.mjs has no DOM, WebAssembly or Braille dependencies. BrailleForm uses both functions when producing portable kits. This implementation is ready for integration tests with other apps. No other app was modified.

- settings(value) returns a new allowlisted FormCore-profile-1 record or throws. Supply a name, access and printer. Access includes theme, mode, unit, snap, type size as size, and speech. Printer includes name, bed, layer, nozzle and x, y, z measured lengths of a nominal 20 mm cube. Printer measurements use millimeters. See the module for exact bounds.
- inventory(app, version, files) returns a FormCore-workshop-1 inventory with millimeter units, app name, version and an array of paths and byte lengths. Supply a map from paths to UTF-8 strings or byte arrays. The inventory excludes itself. Byte counts detect length discrepancies only.

The USB edition includes a complete profile.json and manifest.json. To integrate, import settings and inventory in an ES module. Validate the profile before applying any setting. Keep machine-specific compensation explicit. An unknown format must be handled as an unsupported version.
