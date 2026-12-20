export const tables = [
  null,
  [
    "English · uncontracted",
    "en-ueb-g1.ctb",
    "Check capitalization, numbers and punctuation.",
  ],
  [
    "English · contracted (trial)",
    "en-ueb-g2.ctb",
    "Review contractions in context and at line breaks.",
  ],
  [
    "Manual six-dot cells",
    "direct cells",
    "Check the intended reading and interpretation table.",
  ],
  [
    "Español · Spanish",
    "es-g1.ctb",
    "Check ñ, accented vowels and opening punctuation.",
    "áéíóúüñ¿¡",
  ],
  [
    "Français · French",
    "fr-bfu-comp6.utb",
    "Check accented vowels, apostrophes, ligatures and numbers.",
    "àâæçéèêëîïôœùûüÿ",
  ],
  [
    "Italiano · Italian",
    "it-it-comp6.utb",
    "Check final vowel accents, apostrophes and capitals.",
    "àèéìòù",
  ],
  [
    "Português · Portuguese",
    "pt-pt-g1.utb",
    "Check nasal vowels, cedillas and accent marks.",
    "áàâãçéêíóôõúü",
  ],
];
export const options = (id, manual = true) =>
  tables
    .map((row, i) =>
      !i || (!manual && i === 3)
        ? ""
        : '<option value="' +
          i +
          '" ' +
          (+id === i ? "selected" : "") +
          ">" +
          row[0] +
          "</option>",
    )
    .join("");
export function table(g) {
  if (!Number.isInteger(+g) || !tables[+g])
    throw Error("Select a supported translation table.");
  return tables[+g];
}
