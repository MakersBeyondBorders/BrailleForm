import { figure, letter } from "./graphics";
import { fresh } from "./model";
export const categories = {
  Household:
    "Kitchen cabinets|Pantry containers|Spice jars|Refrigerator shelves|Drawers|Storage bins|Light switches|Electrical outlets|Appliance controls|Thermostat controls|Remote controls|Clothing organizers|Laundry containers|Toiletry containers",
  Personal:
    "Key identifiers|Keychain tags|Luggage tags|Zipper pulls|Backpack tags|Personal belongings|Cable identifiers|USB drives|Battery organizers|Color identifiers",
  Community:
    "Room numbers|Office identification|Restroom|Building directory|Directional arrow|Floor number|Meeting room|Classroom|Library|Community center|Makerspace|Equipment ID",
  Learning:
    "Braille alphabet tile|Number tile|Math operator|Punctuation tile|Geometric shape|Raised alphabet|Raised lines|Counting board|Number line|Coordinate grid|Clock face|Fraction tile|Matching game|Flashcard",
  Everyday:
    "Locator dot|Reference strip|Orientation marker|Setting indicator|Volume marker|Ruler|Bookmark|Game piece|Card divider|Calendar strip",
};
const samples = [
  "Plates",
  "Coffee",
  "Basil",
  "Milk",
  "Socks",
  "Toys",
  "Hall",
  "Desk",
  "Start",
  "Heat",
  "Mute",
  "Shirts",
  "Wash",
  "Soap",
  "Home",
  "Car",
  "Alex",
  "Zip",
  "Bag",
  "Sam",
  "USB",
  "Work",
  "AA",
  "Blue",
  "Room 12",
  "Office",
  "Restroom",
  "1 Lobby\n2 Office",
  "East",
  "Floor 2",
  "Meeting",
  "Class A",
  "Library",
  "Center",
  "Workshop",
  "Drill",
  "a",
  "3",
  "+",
  "?",
  "",
  "A",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
  "Cat",
];
export const names = Object.values(categories).flatMap((s) => s.split("|"));
export function template(i) {
  let p = fresh();
  p.name = names[i];
  p.text = samples[i] || "";
  if (i >= 14 && i < 24)
    Object.assign(p, {
      mount: i == 20 ? "Tie slots" : "Ring",
      shape: "Key tag",
      W: 55,
    });
  if (i >= 24 && i < 36) Object.assign(p, { mount: "Pair", W: 110, H: 45 });
  if (i == 28) {
    p.print = false;
    p.bx = -14;
    p.objects.push({ ...figure("Arrow"), x: 24 });
  }
  if (i >= 36) Object.assign(p, { W: 46, H: 40, preset: "Learning" });
  if (i == 41) p.size = 16;
  const add = (s, x, y, w, h, props = {}) =>
    p.objects.push({ ...figure(s), x, y, w, h, ...props });
  const bar = (x, y, w, h, a = 0) => add("Line", x, y, w, h, { angle: a });
  if (i == 40) add("Triangle", 0, 0, 22, 22);
  if (i == 42) for (let j = -1; j <= 1; j++) bar(0, 9 * j, 26, 1, 10 * j);
  if (i == 43) for (let j = -2; j <= 2; j++) add("Circle", j * 8, 0, 4, 4);
  if (i == 44 || i == 55) {
    p.W = 120;
    bar(0, 0, 102, 1);
    for (let j = -5; j <= 5; j++) {
      bar(j * 10, -3, 1, 6);
      if (i == 44)
        p.objects.push({ ...letter(String(j + 5), 4), x: 10 * j, y: 6 });
    }
  }
  if (i == 45)
    add("Rectangle", 0, 0, 32, 32, { pattern: "Crosshatch", pitch: 6 });
  if (i == 46) {
    p.W = p.H = 72;
    for (let j = 0; j < 12; j++)
      bar(
        27 * Math.sin((j * Math.PI) / 6),
        -27 * Math.cos((j * Math.PI) / 6),
        2,
        j % 3 ? 4 : 7,
        j * 30,
      );
    bar(0, -10, 2, 20);
    bar(6, 0, 12, 2);
  }
  if (i == 47) {
    add("Circle", 0, 0, 28, 28, { stroke: true });
    bar(0, 0, 1, 28);
  }
  if (i == 48) add("Star", 0, 0, 20, 20);
  if (i == 50) {
    p.W = p.H = 12;
    p.shape = "Circle";
    add("Circle", 0, 0, 5, 5);
  }
  if (i == 51 || i == 56) {
    p.W = 115;
    p.H = 24;
    add("Rectangle", i == 56 ? -40 : 0, 0, i == 56 ? 20 : 100, 14, {
      pattern: "Vertical",
    });
  }
  if (i == 52) add("Arrow", 0, 0, 24, 18, { angle: -90 });
  if (i == 53) bar(0, 0, 3, 20);
  if (i == 54)
    for (let j = 0; j < 5; j++) bar(7 * (j - 2), -2 * j, 3, 4 * j + 4);
  if (i == 57) {
    p.shape = "Circle";
    add("Diamond", 0, 0, 16, 16);
  }
  if (i == 58) {
    p.W = 65;
    p.H = 100;
    p.text = "Hearts";
    p.by = -36;
    p.print = false;
  }
  if (i == 59) {
    p.W = 140;
    p.objects.push(letter("M  T  W  T  F  S  S", 8));
    for (let j = -3; j <= 3; j++) add("Circle", j * 17, 10, 4, 4);
  }
  return p;
}
export const kits = {
  Kitchen: "Coffee Tea Milk Rice Pasta Plates Cups Bowls Flour Sugar Salt Oil",
  Spices: "Basil Chili Cumin Ginger Pepper Thyme Salt",
  Home: "Keys Books Toys Tools Socks",
  Classroom: "Books Pens Paper Art Math",
  Office: "Desk Files Mail Printer",
  Makerspace: "Drill Lathe Printer Laser Saw",
  Alphabet: "abcdefghijklmnopqrstuvwxyz".split("").join(" "),
  Numbers: "0 1 2 3 4 5 6 7 8 9",
  Shapes: "Circle Star Triangle Diamond Hexagon",
};
