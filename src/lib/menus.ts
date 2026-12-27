import { venues, type Venue } from "./venues";

/** What a line is, whatever the menu calls it. Decides its picture and what it is compared with. */
export type Kind =
  | "sheesha" | "energy" | "coffee" | "tea" | "mojito" | "juice" | "soda"
  | "water" | "nuts" | "ginger" | "kottu" | "rice" | "burger" | "pizza" | "pasta" | "sandwich" | "grill"
  | "fries" | "sweet" | "sing";

export type Line = {
  id: string;
  kind: Kind;
  label: string;
  price: number;
  /** True when this place does not publish the price and we filled in a typical one. */
  about?: boolean;
  /** True when the printed price already includes tax and service. */
  net?: boolean;
};

export type Menu = {
  currency: "MVR" | "USD";
  service: number;
  gst: number;
  taxNote: string;
  lines: Line[];
  /** How much of this is the venue's own menu. */
  from: "menu" | "part" | "known" | "none";
};

/** What a bill adds where the place does not say: service first, then GST on top of it. */
const SERVICE = 0.1;
const GST = { MVR: 0.08, USD: 0.17 };

type Raw = [kind: Kind, label: string, price: number, net?: "net"];
type Source = { currency: "MVR" | "USD"; service: number; gst: number; taxNote: string; lines: Raw[]; whole: boolean };

/**
 * A resort that publishes some of its prices. "net" means service and tax are
 * already inside them; "plus" means they are added at the end.
 */
const resort = (tax: "net" | "plus", lines: [kind: Kind, label: string, price: number][], note?: string): Source => ({
  currency: "USD", service: SERVICE, gst: GST.USD, whole: false,
  taxNote: note ?? (tax === "net"
    ? "Service and tax are already in its own prices. We add 10% service and 17% GST only to the ones marked about."
    : "We added the usual resort 10% service and 17% GST."),
  lines: lines.map(([kind, label, price]) => (tax === "net" ? [kind, label, price, "net"] : [kind, label, price])),
});

/** Copied from each venue's own menu, or a page that reproduces it. */
const printed: Record<string, Source> = {
  "malika-al-layl": {
    currency: "MVR", service: 0, gst: 0.08, whole: true,
    taxNote: "The menu adds tax to everything except sheesha. We used 8% GST.",
    lines: [
      ["sheesha", "Sheesha, any of 51 flavours", 240, "net"], ["sheesha", "Sheesha with a mojito", 295, "net"],
      ["water", "Water, small", 10], ["water", "Water, big", 20], ["nuts", "Nuts", 12],
      ["energy", "Red Bull", 65], ["energy", "Red Bull Rooster", 85], ["energy", "Passion Bull", 90],
      ["coffee", "Americano", 50], ["coffee", "Iced coffee", 60], ["tea", "Masala tea", 30], ["tea", "Iced lemon tea", 55],
      ["mojito", "Virgin mojito", 60], ["mojito", "Passion fruit mojito", 75], ["juice", "Mango juice", 75], ["soda", "Coke", 30],
      ["kottu", "Chicken kottu", 90], ["kottu", "Tuna kottu", 75], ["rice", "Nasi goreng", 90], ["burger", "Beef burger", 95],
      ["burger", "Crispy chicken burger", 90], ["sandwich", "Club sandwich", 90], ["pasta", "Spaghetti carbonara", 95],
      ["grill", "Chicken kebab", 105], ["fries", "French fries", 55], ["fries", "Cheese fries", 70],
      ["sing", "Karaoke room, one hour", 300],
    ],
  },
  tajine: {
    currency: "MVR", service: 0.1, gst: 0.08, whole: true,
    taxNote: "Tax may be added on top. We assumed 10% service and 8% GST.",
    lines: [
      ["sheesha", "Sheesha, Al Fakher or homemade", 190], ["sheesha", "Sheesha, mint or paan", 165], ["sheesha", "Sheesha, Vintage", 210],
      ["sheesha", "Sheesha, Adalya", 220], ["sheesha", "A top-up", 110], ["sheesha", "Sheesha, drink and sandwich", 360, "net"],
      ["water", "Water, small", 7], ["water", "Water, large", 10], ["nuts", "Nuts, small", 7], ["nuts", "Nuts, large", 10],
      ["ginger", "Bundaberg sarsaparilla", 80], ["ginger", "Bundaberg bitter lemon", 85],
      ["energy", "Red Bull", 95], ["coffee", "Americano", 48], ["coffee", "Cappuccino", 65],
      ["tea", "Moroccan mint tea, small pot", 70], ["tea", "Moroccan mint tea, big pot", 105], ["tea", "Karak", 50],
      ["mojito", "Classic mojito", 70], ["juice", "Orange juice", 65], ["soda", "Coca-Cola", 40],
      ["grill", "Chicken kabab", 130], ["rice", "Chicken mandi", 170], ["sandwich", "Chicken tacos", 100], ["burger", "Beef burger", 90],
      ["sweet", "Kunafa", 50], ["sweet", "Baklava", 35],
    ],
  },
  // Drinks from photos of the menu board, July 2023 to January 2024. Sheesha is not on the board:
  // those two prices are from someone who goes there, and so is the bill they add up to.
  "coffee-republic": {
    currency: "MVR", service: SERVICE, gst: GST.MVR, whole: false,
    taxNote: "We added 10% service and 8% GST. Someone who goes there says both are charged, and that a sheesha with water and nuts comes to as much as MVR 240. One reviewer’s bill, about a year ago, had no service charge.",
    lines: [
      ["sheesha", "Sheesha, higher price", 180], ["sheesha", "Sheesha, lower price", 160],
      ["coffee", "Americano", 50], ["coffee", "Latte", 72], ["coffee", "Iced latte", 58], ["coffee", "Caramel macchiato", 90],
      ["tea", "English breakfast tea", 55], ["tea", "Iced lemon tea", 55], ["tea", "Spiced chai latte", 105],
      ["juice", "Lemonade", 115], ["juice", "Mango fruit freezer", 115],
    ],
  },
  kinza: {
    currency: "MVR", service: 0.1, gst: 0.08, whole: true,
    taxNote: "The menu does not mention tax. We assumed 10% service and 8% GST.",
    lines: [
      ["ginger", "Bundaberg", 57], ["energy", "Red Bull", 57], ["energy", "Red Bull Rooster", 90], ["energy", "Frozen Bull", 105],
      ["coffee", "Americano", 65], ["coffee", "Spanish latte", 75], ["tea", "Milk tea", 25], ["tea", "Thai milk tea", 75],
      ["mojito", "Bull mojito", 90], ["juice", "Mango juice", 75], ["juice", "Lime juice", 55], ["soda", "Soft drink", 25],
      ["kottu", "Chicken kottu", 90], ["kottu", "Beef kottu", 100], ["rice", "Nasi goreng", 95], ["pasta", "Hot tuna pasta", 95],
      ["grill", "Tuna steak", 110], ["burger", "Beef burger", 115], ["sandwich", "Club sandwich", 105],
      ["fries", "French fries", 50], ["fries", "Cheesy fries", 75], ["sweet", "Churros", 80],
    ],
  },
  lyre: {
    currency: "MVR", service: 0.1, gst: 0.08, whole: true,
    taxNote: "10% service and 8% GST, as printed on the menu.",
    lines: [
      ["water", "Water, small", 10], ["water", "Water, big", 15], ["nuts", "Nuts", 14],
      ["energy", "Red Bull", 59], ["energy", "Red Bull Rooster", 89], ["coffee", "Americano", 49], ["coffee", "Cappuccino", 59],
      ["tea", "Assorted tea", 19], ["tea", "Milk tea", 29], ["mojito", "Blueberry mojito", 59], ["mojito", "Mango Mania", 89],
      ["juice", "Watermelon juice", 59], ["soda", "Coke", 19],
      ["kottu", "Chicken kottu", 100], ["kottu", "Mix kottu", 115], ["rice", "Nasi goreng", 120], ["burger", "Kuda Gola beef burger", 125],
      ["burger", "Bodugola, the two-kilo burger", 500], ["grill", "Tuna steak", 125], ["sandwich", "Madam sandwich", 90],
      ["fries", "Cheese and fries", 95], ["fries", "Onion rings", 50], ["sweet", "Nutella sandwich", 100],
    ],
  },
  ruby: {
    currency: "MVR", service: 0.1, gst: 0, whole: true,
    taxNote: "10% service, as printed on the menu.",
    lines: [
      ["energy", "Red Bull", 65], ["coffee", "Americano", 45], ["tea", "Black tea", 20], ["mojito", "Passion fruit mojito", 60],
      ["juice", "Mango juice", 70], ["juice", "Watermelon juice", 55], ["soda", "Coke, Fanta or Sprite", 25],
      ["kottu", "Chicken kottu", 80], ["kottu", "Mixed kottu", 90], ["rice", "Chicken fried rice", 70], ["sandwich", "Club sandwich", 80],
      ["fries", "French fries", 40], ["fries", "Potato wedges", 60],
    ],
  },
  "b-heaven": {
    currency: "USD", service: 0.1, gst: 0.17, whole: true,
    taxNote: "10% service and 17% GST, as printed on the menu.",
    lines: [
      ["water", "Still water", 2], ["ginger", "Ginger ale", 5.5], ["energy", "Red Bull", 7], ["coffee", "Americano", 5], ["coffee", "Iced latte", 10], ["tea", "Moroccan tea", 6],
      ["mojito", "Pink Paradise mocktail", 14], ["mojito", "Berry Bliss mocktail", 16], ["juice", "Mint lemonade", 8], ["soda", "Coke", 5.5],
      ["pizza", "Pizza Margherita", 12], ["pizza", "Spicy tuna pizza", 15], ["burger", "Truffle burger", 19], ["rice", "Butter chicken", 15],
      ["sandwich", "Beef quesadilla", 16], ["fries", "Nachos", 8], ["sweet", "Tiramisu", 8],
    ],
  },
  jumeirah: {
    currency: "USD", service: 0.1, gst: 0.17, whole: true,
    taxNote: "10% service is on the menu. It still prints 16% GST, but the resort rate has been 17% since July 2025.",
    lines: [
      ["sheesha", "Sheesha, classic flavour", 90], ["sheesha", "Sheesha in a fruit bowl", 120], ["sheesha", "Sheesha over alcohol", 150], ["sheesha", "A new head", 60],
      ["energy", "Red Bull", 12], ["coffee", "Turkish coffee", 15], ["coffee", "Latte", 10], ["tea", "Tea", 10],
      ["mojito", "Virgin mojito", 15], ["mojito", "Cocktail", 24], ["soda", "Soft drink", 9],
      ["grill", "Mixed satay", 26], ["sandwich", "Panini", 28], ["sandwich", "Tuna melt", 30], ["fries", "Combo basket", 32],
    ],
  },
  fez: resort("net", [["sheesha", "Sheesha", 40]]),
  // The menu file is from August 2025.
  dhunn: resort("plus", [["sheesha", "Sheesha, any flavour", 45], ["sheesha", "A top-up", 19]], "10% service and 17% GST, as printed on the menu."),
  dusit: resort("net", [["sheesha", "Sheesha night, one person", 40]]),
  "dhoni-kuramathi": resort("net", [
    ["sheesha", "Sheesha", 51], ["water", "Acqua Panna, 750 ml", 7], ["energy", "Red Bull", 10], ["coffee", "Americano", 5], ["tea", "Premium tea", 6],
    ["mojito", "Coconut Kiss mocktail", 11], ["juice", "Fruit juice, 250 ml", 5], ["soda", "Coca-Cola", 5],
  ]),
  thundi: resort("net", [
    ["sheesha", "Sheesha", 50], ["water", "Evian", 12], ["ginger", "Ginger ale", 8], ["coffee", "Americano", 8], ["tea", "Earl Grey tea", 8],
    ["mojito", "Lemongrass and basil virgin mojito", 15], ["juice", "Cold-pressed orange juice", 14], ["soda", "Coke", 8], ["fries", "French fries", 6],
  ]),
  iruohsenee: resort("net", [
    ["sheesha", "Sheesha", 20], ["water", "Mineral water, 1 litre", 6], ["ginger", "Ginger beer or bitter lemon", 6], ["energy", "Red Bull", 9],
    ["coffee", "Coffee", 5], ["coffee", "Cappuccino", 6], ["tea", "Tea", 5], ["mojito", "Breeze mocktail", 8], ["juice", "Fresh orange juice", 7],
    ["soda", "Coke, Fanta or Sprite", 6], ["fries", "Mixed fries", 8],
  ]),
  fishermans: resort("plus", [
    ["sheesha", "Sheesha", 23], ["water", "Mineral water, 1 litre", 3.5], ["energy", "Red Bull", 10], ["coffee", "Cappuccino", 6], ["tea", "Tea", 1.5],
    ["mojito", "Hukuru Mojito mocktail", 8], ["juice", "Fresh watermelon juice", 8], ["soda", "Coke", 3.5],
  ], "10% service and 17% GST, as printed on the menu."),
  saii: resort("plus", [
    ["sheesha", "Sheesha", 25], ["water", "Water", 10], ["energy", "Energy drink", 10], ["coffee", "Coffee", 7], ["tea", "Tea", 6],
    ["mojito", "Virgin mojito", 10], ["juice", "Juice", 9], ["soda", "Soft drink", 7],
  ]),
  fen: resort("net", [
    ["sheesha", "Sheesha", 45], ["water", "Still water, 500 ml", 3], ["ginger", "Bundaberg ginger beer", 13], ["energy", "Red Bull", 14],
    ["coffee", "Americano", 8], ["coffee", "Iced coffee", 10], ["tea", "English breakfast tea", 8], ["tea", "Iced tea", 9],
    ["mojito", "Lemon Breeze mocktail", 16], ["juice", "Fresh watermelon juice", 14], ["soda", "Coca-Cola", 8],
  ]),
  lobigili: resort("plus", [["sheesha", "Sheesha", 40.58]], "10% service and 17% GST, as printed on the menu."),
  "rah-bar": resort("plus", [
    ["sheesha", "Sheesha, Al Fakher or Afzal", 99], ["sheesha", "Sheesha, sommelier’s mix", 120], ["sheesha", "Sheesha in a fruit bowl", 125], ["sheesha", "Sheesha over alcohol", 150], ["sheesha", "A new head", 65],
    ["water", "Water, 750 ml", 4], ["ginger", "Ginger ale", 8], ["energy", "Red Bull", 12], ["tea", "Darjeeling tea", 12],
    ["mojito", "Baby Highball, no alcohol", 16], ["juice", "Fresh fruit juice", 11], ["soda", "Coca-Cola, Fanta or Sprite", 8], ["fries", "French fries", 14],
  ], "10% service is on the menu. We added 17% GST. Drink prices are from Fanditha, the resort's beach restaurant."),
  helios: resort("plus", [
    ["sheesha", "Sheesha, classic", 85], ["sheesha", "Sheesha, premium", 100], ["water", "Evian, 750 ml", 12], ["juice", "Fresh fruit juice", 7], ["soda", "Coca-Cola", 8],
  ], "10% service and 17% GST, as printed on the menu."),
  "nika-bar": resort("net", [
    ["sheesha", "Sheesha", 60], ["water", "Acqua Panna, 500 ml", 12], ["ginger", "Ginger beer", 8], ["energy", "Red Bull", 8], ["coffee", "Americano", 8],
    ["tea", "Moroccan mint tea", 8], ["mojito", "Melon Cooler mocktail", 14], ["juice", "Fresh watermelon juice", 12], ["soda", "Coca-Cola", 8],
  ]),
  blu: resort("net", [
    ["sheesha", "Sheesha", 55], ["water", "Bonaqua", 13], ["ginger", "Ginger ale", 9], ["energy", "Red Bull", 16], ["coffee", "Americano", 8], ["tea", "Dilmah tea", 8],
    ["mojito", "Can't Buy Me Love mocktail", 17], ["juice", "Fresh juice", 16], ["soda", "Coca-Cola", 9], ["fries", "French fries", 13],
  ]),
  "bell-bar": resort("plus", [
    ["sheesha", "Sheesha", 40], ["water", "Evian, 330 ml", 8], ["ginger", "Ginger ale", 12], ["energy", "Red Bull", 16], ["coffee", "Americano", 10], ["tea", "Tea", 10],
    ["mojito", "Berry Me mocktail", 16], ["juice", "Fresh watermelon juice", 12], ["soda", "Coca-Cola", 12],
  ]),
  aailaa: resort("plus", [
    ["sheesha", "Sheesha", 58], ["sheesha", "Medusa sheesha", 98], ["water", "Acqua Panna, 750 ml", 14], ["energy", "Red Bull", 12], ["coffee", "American coffee", 8],
    ["tea", "Tea", 8], ["juice", "Fresh orange juice", 14], ["soda", "Pepsi or 7up", 8],
  ], "10% service is on the menu. It still prints 12% GST, so the menu is old; we used today's 17%. Its prices may have gone up too."),
  mahurab: resort("plus", [["sheesha", "Sheesha", 85], ["sheesha", "Extra charcoal", 15]], "10% service and 17% GST, as printed on the menu."),
  intercontinental: resort("plus", [
    ["sheesha", "Sheesha, Evolution or Nefes X", 80], ["sheesha", "Lightsaber sheesha", 90], ["sheesha", "Lotus or Ultra sheesha", 100],
    ["water", "Evian", 12], ["ginger", "Ginger ale", 6], ["energy", "Red Bull", 6], ["mojito", "Fruity Mojo mocktail", 14],
    ["juice", "Fresh watermelon juice", 12], ["soda", "Coca-Cola", 6],
  ], "10% service is on the menu. It dates from 2024 and prints 16% GST; the resort rate has been 17% since July 2025."),
  juju: resort("plus", [
    ["water", "Still water, 1 litre", 5], ["ginger", "Ginger ale", 5], ["energy", "Red Bull", 7], ["coffee", "Americano", 5], ["tea", "Earl Grey tea", 3],
    ["mojito", "Lychee mojito mocktail", 10], ["mojito", "Classic cocktail", 12], ["juice", "Fresh watermelon juice", 10], ["soda", "Coca-Cola", 5], ["fries", "French fries", 4],
  ], "10% service and 17% GST, as printed on the menu."),
  peppermint: {
    currency: "MVR", service: 0.1, gst: 0.08, whole: false,
    taxNote: "Tax is not published. We assumed 10% service and 8% GST.",
    lines: [["juice", "Fresh juice", 75]],
  },
};

/** What each place without a full menu is known to serve, from its listing or reviews. */
const known: Record<string, [Kind, string][]> = {
  azraq: [["pasta", "Pasta"], ["grill", "Grilled chicken"], ["grill", "Reef fish"], ["burger", "Beef sliders"], ["sandwich", "Sandwich"]],
  "cafe-de-male": [["pasta", "Carbonara penne"], ["burger", "Beef burger"], ["grill", "Chicken kebab with garlic rice"], ["rice", "Fried rice"]],
  "de-public": [["grill", "Arabic plate"], ["rice", "Indian or Sri Lankan rice"]],
  hh: [["rice", "South Indian rice plate"], ["grill", "Maldivian curry"]],
  fariwin: [["rice", "Chicken rice"], ["burger", "Burger"], ["sandwich", "Submarine"]],
  "1001-night": [["rice", "Fried rice"], ["sandwich", "Breakfast plate"]],
  lailet: [["grill", "Grilled chicken"], ["grill", "Steak"], ["burger", "Burger"], ["fries", "Side to share"]],
  azizi: [["rice", "Rice dish"], ["fries", "Short eats"]],
  cenolounge: [["fries", "Light bites"]],
  kaya: [["sweet", "Pancake tacos"]],
  "one-and-all": [["rice", "Rice dish"], ["sandwich", "Breakfast plate"]],
  peppresso: [["pizza", "Pizza"]],
  "the-den": [["rice", "Nasi goreng"], ["grill", "Satay"], ["grill", "Rendang"], ["sweet", "Mango sticky rice"]],
  melouk: [["grill", "Honey mango chicken"], ["burger", "Spicy chicken burger"], ["pasta", "Pasta"], ["fries", "Hedhika"]],
  aatteys: [["kottu", "Valhomas kottu"], ["rice", "Nasi goreng"], ["pasta", "Spaghetti bolognese"]],
  rachito: [["grill", "Middle Eastern plate"]],
  "island-lounge": [["mojito", "Cocktail"], ["fries", "Bar food"]],
  fez: [["mojito", "Cocktail"]],
  ottoman: [["coffee", "Turkish coffee"], ["tea", "Turkish tea"]],
  peppermint: [["tea", "Pink tea"]],
  cocos: [["juice", "Fresh juice"]],
  "coffee-republic": [["sandwich", "Sandwich"]],
  riveli: [["rice", "Seafood fried rice"], ["sandwich", "Eggs Benedict"]],
  "vintage-cafe": [["grill", "Cashew chicken"], ["pasta", "Linguine"], ["burger", "Chicken burger"]],
  chambao: [["grill", "Mediterranean plate"], ["rice", "Local curry and rice"]],
  "coral-inn": [["sweet", "Gelato"]],
  miai: [["rice", "Maldivian rice dish"]],
  helios: [["grill", "Greek or Turkish grill"]],
  bandhi: [["pizza", "Pizza"]],
  "kuda-huraa": [["coffee", "Turkish coffee"], ["sweet", "Baklava and dates"]],
};

const plainLabel: Partial<Record<Kind, string>> = {
  sheesha: "Sheesha", energy: "Red Bull", coffee: "Coffee", tea: "Tea", mojito: "Mocktail", juice: "Fresh juice",
  water: "Bottled water", nuts: "Nuts", ginger: "Ginger beer", soda: "Soft drink", kottu: "Chicken kottu", fries: "French fries",
};

const roundTo = (n: number, step: number) => Math.round(n / step) * step;

/** The middle of every published price for that kind of thing, in that currency. */
export function typical(kind: Kind, currency: "MVR" | "USD"): number | null {
  const all = Object.values(printed)
    .filter((m) => m.currency === currency)
    // The first line of each kind is the plain one; later lines are the fancier versions.
    // A price with tax inside it is brought back to its price before tax, since the bill adds tax again.
    .flatMap((m) => m.lines.filter((l) => l[0] === kind).slice(0, 1)
      .map((l) => (l[3] ? l[2] / ((1 + SERVICE) * (1 + GST[currency])) : l[2])))
    .sort((a, b) => a - b);
  // No town menu we read sells pizza, so go by a plate of pasta.
  if (!all.length && kind === "pizza") return typical("pasta", currency);
  // No resort prints a price for nuts, so turn the town price into dollars at the 15.42 peg.
  if (!all.length && kind === "nuts" && currency === "USD") return Math.max(1, Math.round(typical("nuts", "MVR")! / 15.42));
  if (!all.length) return null;
  const mid = (all[(all.length - 1) >> 1] + all[all.length >> 1]) / 2;
  return roundTo(mid, currency === "MVR" ? 5 : 1);
}

/** What comes with every sheesha, wherever you are. */
const ALWAYS: Kind[] = ["water", "nuts"];
const BASE: Kind[] = ["ginger", "energy", "coffee", "tea", "mojito", "juice", "soda"];

function build(v: Venue): Menu {
  const src = printed[v.id];
  const currency = src?.currency ?? (v.resort ? "USD" : "MVR");
  const own: Line[] = (src?.lines ?? []).map(([kind, label, price, net], i) => ({
    id: `${kind}-${i}`, kind, label, price, net: net === "net" || undefined,
  }));
  const fill = (kind: Kind, label: string): Line[] => {
    const price = typical(kind, currency);
    return price === null ? [] : [{ id: `${kind}-${label}`, kind, label, price, about: true }];
  };
  const has = (k: Kind) => own.some((l) => l.kind === k);
  const lines = [...own];
  if (!has("sheesha")) lines.unshift(...fill("sheesha", plainLabel.sheesha!));
  for (const k of ALWAYS) if (!has(k)) lines.push(...fill(k, plainLabel[k]!));
  if (!src?.whole) {
    const extra = known[v.id] ?? [];
    for (const k of BASE)
      if (!has(k)) {
        const said = extra.filter((e) => e[0] === k);
        lines.push(...(said.length ? said.flatMap((e) => fill(...e)) : fill(k, plainLabel[k]!)));
      }
    const food = extra.filter((e) => !BASE.includes(e[0]));
    lines.push(...food.flatMap((e) => fill(...e)));
    if (!food.length && !v.resort) lines.push(...fill("kottu", plainLabel.kottu!));
    if (!has("fries") && !food.some((e) => e[0] === "fries")) lines.push(...fill("fries", v.resort ? "Bar snack" : plainLabel.fries!));
    if (v.moods.includes("sing") && !v.resort) lines.push(...fill("sing", "Karaoke room, one hour"));
  }
  return {
    currency,
    service: src?.service ?? SERVICE,
    gst: src?.gst ?? GST[currency],
    taxNote: src?.taxNote ?? `Tax is not published. We assumed 10% service and ${v.resort ? 17 : 8}% GST.`,
    lines,
    from: src ? (src.whole ? "menu" : "part") : known[v.id] ? "known" : "none",
  };
}

const cache = new Map<string, Menu>();
export const menuOf = (id: string): Menu => {
  if (!cache.has(id)) cache.set(id, build(venues.find((v) => v.id === id)!));
  return cache.get(id)!;
};

/** The town menus we read from top to bottom. */
export const townMenus = Object.entries(printed).filter(([, m]) => m.whole && m.currency === "MVR").map(([id]) => id);

/** Lowest and highest plain price of a kind across those menus. */
export const rangeOf = (kind: Kind) => {
  const p = townMenus.flatMap((id) => printed[id].lines.filter((l) => l[0] === kind).slice(0, 1).map((l) => l[2]));
  return [Math.min(...p), Math.max(...p)] as const;
};

export const publishesSheesha = venues.filter((v) => v.sheesha && !v.told).length;
