import { menuOf } from "./menus";
import { venues, type Venue } from "./venues";

/** Some of a menu's flavours, and the one price they share. */
export type Shelf = {
  name?: string;
  /** As printed, in the venue's own currency. Null when the menu gives no price. */
  price: number | null;
  flavours: string[];
};

const list = (s: string) => s.split(",").map((x) => x.trim());
const shelf = (price: number | null, flavours: string, name?: string): Shelf => ({ name, price, flavours: list(flavours) });

/**
 * Copied from the menus on 27 December 2026. Only spelling slips are corrected.
 * A place that does not publish its flavours is simply not here.
 */
export const shelves: Record<string, Shelf[]> = {
  "malika-al-layl": [
    shelf(240, "Peach Spice, White Mist, Shanghai Passion, Morning Breeze, Honey Dew Me, Delhi Tea, Dark Mist, Indian Spice Apple, Spice Me Red", "Vintage"),
    shelf(240, "Lady Killer, Punk Man, Banana Ice Milk, Ice Peach, Berrymix, Blue Melon, Love 66, Double Melon, Sheik Money, Mi Amor, Blue Ice, Grape, Strawberry, Orange Blossom, Lemon, Ice Pineapple, Ice Raspberry, Mango Tango Ice, Mango, Lemon Pie, Rose, Watermelon, Maracuja, Angel Lips, Hawaii, Chuck Norris, Ambrosia, Red Dream, Two Apple, Mint, Heisenberg, Ice Blueberry", "Adalya"),
    shelf(240, "Paan Ras, Passion Fruit, White Grape, 1001 Nights, Kiwi, Jamaica, Dark Blueberry, Double Apple, Blue Mist, Ocean Peach", "Homemade"),
  ],
  tajine: [
    shelf(165, "Alaska Mint, Ice Mint, Paan Ras", "Mint and paan"),
    shelf(190, "Double Apple, Grape, Strawberry, Blueberry, Melon, Mix Fruit, Mango, Watermelon, Orange, Lime", "Al Fakher"),
    shelf(190, "Honey Dew, 1001 Night, Passion Fruit, Lychee, Jamaica, Blue Mist", "Homemade"),
    shelf(210, "Peach Spice, White Mist, Delhi Tea, Shanghai Passion, Dark Mist", "Vintage"),
    shelf(220, "Lady Killer, Love 66", "Adalya"),
  ],
  fez: [shelf(40, "Double Apple, Strawberry, Grapes, Lemon, Mint")],
  jumeirah: [
    shelf(90, "Apple, Double Apple, Peach, Blueberry, Lemon Mint, Orange, Watermelon, Melon, Vanilla, Berry, Mint, Grapefruit", "Classic"),
    shelf(90, "Spiced Peach, Red Dream, Love 66, Lady Killer, Infinity, Heisenberg, Deja Flue", "Island mixes"),
    shelf(150, "Bullfrog, Long Island, Pimm’s Cup", "Over alcohol"),
  ],
  meeru: [shelf(null, "Apple, Strawberry, Berry, Love 69, Infinity, Lady Killer, Grape, Double Apple, Spiced Peach, Absolute Zero, Lemon Chill, Lemon and Mint, Paan Ras, Melon")],
  mahurab: [shelf(85, "Two Apple, Mint, Strawberry, Watermelon, Apple, Grape, Melon, Berry, Super Lemon Mint, Sweet Melon, Dark Leaf (peach spice)")],
  intercontinental: [
    shelf(80, "Grape, Mint, Watermelon, Double Apple, Lemon Mint, Strawberry, Melon", "Evolution or Nefes X pipe"),
    shelf(90, "Berry Mix, Punk Man, Peach, Strawberry, Banana Ice, Mi Amor, Lemon Pie", "Lightsaber pipe"),
    shelf(100, "Berry Mix, Punk Man, Peach, Strawberry, Banana Ice, Mi Amor, Lemon Pie", "Lotus pipe"),
    shelf(100, "Delhi Tea, Dark Caribbean, Shanghai Passion, Love 66, Lady Killer", "Ultra or Space pipe"),
  ],
  fishermans: [shelf(23, "Apple, Two Apples, Berry, Blueberry, Watermelon, Super Lemon Mint, Mint, Strawberry Cheesecake, Coconut Vanilla and Mint")],
  saii: [shelf(25, "Double Apple, Cappuccino, Mint, Strawberry, Watermelon, Mango")],
  fen: [shelf(45, "Mint, Double Apple, Apple, Strawberry, Watermelon, Grapes, Cocktail, Grape Mint, Lemon Mint")],
  lobigili: [shelf(40.58, "Apple, Double Apple, Strawberry, Melon, Mint, Grapes")],
  "rah-bar": [
    shelf(99, "Double Apple, Grapes, Melon, Mint, Strawberry, Watermelon", "Al Fakher"),
    shelf(99, "Blueberry, Kiwi, Lemon, Mix Berry, Mango, Orange", "Afzal"),
    shelf(120, "Deja Flue, Infinity, Ice Blueberry, Red Dream, Strawberry Banana", "Sommelier’s mixes"),
    shelf(150, "Passionfruit, Plum, Strawberry", "Fruit bowl with spirits"),
    shelf(150, "Bullfrog, Pimm’s Cup, Long Island", "Over a cocktail"),
  ],
  helios: [
    shelf(85, "Tynky Wynky, The Two Apples, Lemon Pie Ice, Watermelon Ice, Grape, Blue Ice", "Classic"),
    shelf(100, "Tynky Wynky, The Two Apples, Lemon Pie Ice, Watermelon Ice, Grape, Blue Ice", "Premium"),
  ],
  juju: [shelf(null, "Mint, Apple, Grape, Paan Ras, Blueberry, Raspberry, 1001 Nights, Fruit Blast, Strawberry, Double Apple, Watermelon, Lemon and Mint")],
  vakkaru: [shelf(null, "Island Crown, Melon and Citrus, Cool Planet, Sweet Coco, Grape to Grape", "House mixes")],
  "nika-bar": [shelf(60, "Strawberry, Mixed Berry, Two Apple, Mint, Melon, Grape, Citrus and Mint, Strawberry Cheesecake, Peach, Pink Lemonade, Mixed Fruits")],
  blu: [shelf(55, "Grape, Mint, Peach, Strawberry, Watermelon, Sweet Melon, Double Apple, Double Apple Mint, Watermelon Mint, Grape and Mint, Watermelon Peach")],
  "bell-bar": [shelf(40, "Mint, Double Apple, Melon, Grape, Strawberry")],
  aailaa: [shelf(58, "Grape, Mint, Watermelon, Strawberry, Rose, Lime, Orange, Mixed Fruit")],
};

/** Flavours people ask for, and the names menus give them. Mixes say what is in them, from the menus that explain. */
export const asked: { name: string; is: RegExp; tastes?: string }[] = [
  { name: "Double apple", is: /^(the )?(double|two) apples?$/i, tastes: "Two kinds of apple, red and green on one menu. The classic." },
  { name: "Mint", is: /^((ice|alaska) )?mint$|^absolute zero$/i },
  { name: "Lemon mint", is: /^(super )?lemon (and )?mint$|^citrus and mint$/i },
  { name: "Grape", is: /^(white )?grapes?$/i },
  { name: "Grape mint", is: /^grape (and )?mint$/i },
  { name: "Watermelon", is: /^watermelon( ice)?$/i },
  { name: "Melon", is: /^((sweet|double) )?melon$/i },
  { name: "Strawberry", is: /^strawberry$/i },
  { name: "Blueberry", is: /^((ice|dark) )?blueberry$/i },
  { name: "Mixed berry", is: /^berry$|^berry ?mix$|^mix(ed)? berry$/i },
  { name: "Peach", is: /^((ice|ocean) )?peach$/i },
  { name: "Spiced peach", is: /^peach spice$|^spiced peach$|peach spice\)$/i, tastes: "Peach with warm spices." },
  { name: "Mango", is: /^mango$/i },
  { name: "Orange", is: /^orange$/i },
  { name: "Passion fruit", is: /^passion ?fruit$|^maracuja$/i },
  { name: "Paan", is: /^paan ras$/i, tastes: "The betel leaf sweet, printed as Pan Ras or Pan Raas." },
  { name: "Love 66", is: /^love 66$/i, tastes: "Watermelon, peach and mint." },
  { name: "Lady Killer", is: /^lady killer$/i, tastes: "Mango, melon, strawberry and menthol." },
  { name: "Red Dream", is: /^red dream$/i, tastes: "Blueberry, raspberry, cranberry and mixed berries, served cold." },
  { name: "1001 Nights", is: /^1001 nights?$/i },
];

export type Seller = {
  venue: Venue;
  /** Lowest first. Empty when the menu lists the flavour without a price. */
  prices: number[];
  /** What this menu calls it. */
  as: string[];
  /** True when the printed price is all you pay. */
  allIn: boolean;
};

const uniq = <T,>(a: T[]) => [...new Set(a)];

/** Everyone who lists a flavour: town first, cheapest first, no price last. */
export function whoHas(is: RegExp): Seller[] {
  return venues.flatMap((venue) => {
    const on = (shelves[venue.id] ?? []).filter((s) => s.flavours.some((f) => is.test(f)));
    if (!on.length) return [];
    return [{
      venue,
      prices: uniq(on.flatMap((s) => s.price ?? [])).sort((a, b) => a - b),
      as: uniq(on.flatMap((s) => s.flavours.filter((f) => is.test(f)))),
      allIn: menuOf(venue.id).lines.find((l) => l.kind === "sheesha" && !l.about)?.net === true,
    }];
  }).sort((a, b) =>
    Number(!!a.venue.resort) - Number(!!b.venue.resort)
    || (a.prices[0] ?? Infinity) - (b.prices[0] ?? Infinity)
    || a.venue.name.localeCompare(b.venue.name));
}

export const listsFlavours = Object.keys(shelves).length;
