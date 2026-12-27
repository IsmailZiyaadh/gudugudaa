/**
 * Shops that sell the pipe itself. Read on 27 December 2026 from cgtmaldives.com and Google Maps.
 * Neither shop publishes a price, so there is none here. Never fill one in without a source.
 */

export type Branch = { name: string; place: string; hours: string; phone: string; map: string };

const map = (q: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;

export const root: Branch[] = [
  { name: "Root, Malé", place: "21 Orchid Magu", hours: "9 am to 3 pm and 4 to 10 pm. Closed on Fridays.", phone: "779-0088", map: map("Root 21 Orchid Magu Malé") },
  { name: "Root, Hulhumalé", place: "10598 Hithigas Magu", hours: "9 am to 6 pm. Closed on Fridays.", phone: "335-1790", map: map("Root Hulhumale tobacco shop") },
];

export const occ: Branch[] = [
  { name: "OCC, Malé", place: "26 Ameer Ahmed Magu", hours: "9 am to noon and 1 to 10 pm. Fridays 2 to 10 pm.", phone: "331-0163", map: map("OCC 26 Ameer Ahmed Magu Malé") },
  { name: "OCC Baazaar, Malé", place: "Boduthakurufaanu Magu", hours: "9 am to 10 pm. Fridays 2 to 10 pm.", phone: "331-0162", map: map("OCC Baazaar Boduthakurufaanu Magu Malé") },
  { name: "OCC, Hulhumalé", place: "Lot 10092, Nirolhu Magu", hours: "9 am to 10 pm. Fridays 2 to 10 pm.", phone: "331-0167", map: map("OCC Hulhumale Nirolhu Magu") },
];

export type Pipe = { id: number; code: string; name?: string; look: string; stock: "in" | "low" | "out"; file: string };

/** The photos are Root's own, so they load from Root's site and are never copied into ours. */
export const photoOf = (p: Pipe) => `https://cgtmaldives.com/assets/products/large/${encodeURIComponent(p.file)}`;
export const pageOf = (p: Pipe) => `https://cgtmaldives.com/v2/product/${p.id}`;

/** `name` is the brand or model in Root's own file names. `look` is our description of the photo. */
export const pipes: Pipe[] = [
  { id: 249, code: "C-2478", name: "MYA", look: "Gold glass", stock: "in", file: "1741072582C-2478 HOOKAH MIA GOLD COLOR 668x442.jpg" },
  { id: 255, code: "C-2479", name: "MYA Rove", look: "Black stem, smoked glass", stock: "in", file: "1741073228C-2479 HOOKAH MYA ROVE BLACK 668x442.jpg" },
  { id: 257, code: "C-2489", name: "Lebanese-made", look: "Painted glass, in black, maroon or blue", stock: "in", file: "1741073406C-2489 HOOKAH LEBANEESE MADE ART BLACK COLOR 668x442.jpg" },
  { id: 261, code: "C-2343", name: "Bottle", look: "A small one, built on a bottle", stock: "in", file: "1741073878C-2343 BOTTLE HOOKAH 668x442.jpg" },
  { id: 704, code: "C-3444", look: "Red stem, clear glass", stock: "in", file: "17666642493444.jpg" },
  { id: 707, code: "C-3448", look: "Matte bronze", stock: "in", file: "17666645433448.png" },
  { id: 709, code: "C-3450", look: "Black with a gold foot", stock: "in", file: "17666651523450.png" },
  { id: 710, code: "C-3451", look: "Gold stem, clear glass", stock: "in", file: "17666645953451.png" },
  { id: 711, code: "C-3452", look: "Black and red", stock: "in", file: "17666646123452.png" },
  { id: 713, code: "C-3454", look: "Pale blue cut glass", stock: "in", file: "17666646493454.png" },
  { id: 718, code: "C-3459", look: "Plum glass, purple hose", stock: "in", file: "17666647483459.png" },
  { id: 722, code: "C-3463", look: "Slim silver stem, clear glass", stock: "in", file: "17666648173463.png" },
  { id: 723, code: "C-3464", look: "Silver stem, cut glass", stock: "in", file: "17666648343464.png" },
  { id: 724, code: "C-3465", look: "Silver stem, plain glass", stock: "in", file: "17666648533465.png" },
  { id: 726, code: "C-3467", look: "Gold stem, yellow glass", stock: "in", file: "17666648863467.png" },
  { id: 727, code: "C-3469", look: "Amber and black cut glass", stock: "in", file: "17666649053469.png" },
  { id: 729, code: "C-3472", look: "Twisted stem, clear glass", stock: "in", file: "17666649373472.jpg" },
  { id: 734, code: "C-3477", look: "Tall silver stem, clear glass", stock: "in", file: "17666650183477.png" },
  { id: 735, code: "C-3478", look: "Blue stem, clear glass", stock: "in", file: "17666650393478.png" },
  { id: 736, code: "C-3480", look: "Tall, magenta glass", stock: "in", file: "17666650743480.png" },
  { id: 737, code: "C-3482", look: "Tall, banded glass, yellow hose", stock: "in", file: "17666650913482.png" },
  { id: 738, code: "C-3468", look: "Tall, clear glass", stock: "in", file: "17681121933468.jpg" },
  { id: 250, code: "C-2493", name: "Hornet", look: "All glass, in green, grey or gold", stock: "low", file: "1741072704C-2493 HOOKAH HORNET GLASS GREEN COLOR 668x442.jpg" },
  { id: 263, code: "C-2477", name: "Argila", look: "Frosted white glass", stock: "low", file: "1741074103C-2477 HOOKAH ARGILA WHITE 668x442.jpg" },
  { id: 268, code: "C-2488", name: "Aladin", look: "More than one hose, red or purple", stock: "low", file: "1741074509C-2488 HOOKAH ALADIN RED COLOR 668x442.jpg" },
  { id: 270, code: "C-2538", name: "Plastic", look: "Clear and pale", stock: "low", file: "1741074708C-2538 HOOKAH PLASTIC 668x442.jpg" },
  { id: 272, code: "C-2468", name: "Drum", look: "Low, wide and clear", stock: "low", file: "1741074908C-2468 SHISHA 668x442.jpg" },
  { id: 728, code: "C-3471", name: "Yuoto", look: "Green square bottle", stock: "low", file: "17666649213471.png" },
  { id: 712, code: "C-3453", look: "Rainbow-tinted glass", stock: "low", file: "17666646303453.png" },
  { id: 717, code: "C-3458", look: "Two hoses, red stem", stock: "low", file: "17666647293458.png" },
  { id: 730, code: "C-3473", look: "Black stem, brown glass", stock: "low", file: "17666649553473.png" },
  { id: 739, code: "C-3470", look: "Black with neon yellow", stock: "low", file: "17681122193470.jpg" },
  { id: 705, code: "C-3445", look: "Black stem, amber foot", stock: "out", file: "17666644973445.png" },
  { id: 706, code: "C-3446", look: "Ribbed black and gold", stock: "out", file: "17666645223446.png" },
  { id: 708, code: "C-3449", look: "Blue patterned glass", stock: "out", file: "17666645613449.png" },
  { id: 714, code: "C-3455", look: "Dark stem, cut glass", stock: "out", file: "17666646663455.png" },
  { id: 715, code: "C-3456", look: "Short, blue glass", stock: "out", file: "17666646863456.png" },
  { id: 716, code: "C-3457", look: "Black stem, deep blue glass", stock: "out", file: "17666651873457.png" },
  { id: 719, code: "C-3460", look: "Amber stem, clear glass", stock: "out", file: "17666647673460.png" },
  { id: 720, code: "C-3461", look: "Black and red stem, cut glass", stock: "out", file: "17666647833461.png" },
  { id: 721, code: "C-3462", look: "Black stem, olive glass", stock: "out", file: "17666648013462.png" },
  { id: 725, code: "C-3466", look: "Pink marbled stem, cut glass", stock: "out", file: "17666648683466.png" },
  { id: 731, code: "C-3474", look: "Orange stem, amber glass", stock: "out", file: "17666649713474.png" },
  { id: 732, code: "C-3475", look: "Two coiled hoses, blue glass", stock: "out", file: "17666649863475.png" },
  { id: 733, code: "C-3476", look: "Red glass, coiled hose", stock: "out", file: "17666650023476.png" },
];
