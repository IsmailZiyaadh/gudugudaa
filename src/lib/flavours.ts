import { menuOf } from "./menus";
import { money } from "./money";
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
  dhunn: [
    shelf(45, "Double Apple, Grape, Mango, Orange Mint, Watermelon, Lemon, Strawberry, Ice Pineapple, Mint, Love 66, Lady Killer, Sheikh Money, Double Melon, Blue Melon, Banana Milk, Cinnamon, Peach", "Adalya"),
    shelf(45, "Paan Ras, Bombay Pan Masala, Blueberry, Gum with Mint", "Afzal"),
    shelf(45, "Dark Mist, Indian Spice Apple, White Mist, Delhi Tea, Spice Me Red, Alaskan Ice", "Vintage"),
    shelf(45, "Watermelon and Mango, Watermelon and Blue Melon, Watermelon and Kiwi, Strawberry and Ice Pineapple, Strawberry and Blueberry, Lemon and Orange Mint, Lemon and Grape, Lemon and Blue Melon, Ice Pineapple and Kiwi, Two Apples and Kiwi, Banana Milk and Kiwi, Lady Killer and Cinnamon, Lady Killer and Love 66, Two Apples and Grape, Pan Masala and Blue Melon, Two Apples and Mint", "House blends"),
  ],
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

type Asked = { name: string; is: RegExp; tastes?: string };

/** Flavours people ask for, and the names menus give them. Mixes say what is in them, from the menus that explain. */
export const askedBy: { group: string; flavours: Asked[] }[] = [
  {
    group: "Fruit",
    flavours: [
      { name: "Double apple", is: /^(the )?(double|two) apples?$/i, tastes: "Two kinds of apple, red and green on one menu. The classic." },
      { name: "Apple", is: /^apple$/i },
      { name: "Grape", is: /^(white )?grapes?$/i },
      { name: "Watermelon", is: /^watermelon( ice)?$/i },
      { name: "Melon", is: /^((sweet|double) )?melon$|^honey ?dew$/i },
      { name: "Blue Melon", is: /^blue melon$/i, tastes: "Melon and sour blueberry, with menthol." },
      { name: "Strawberry", is: /^strawberry$/i },
      { name: "Blueberry", is: /^((ice|dark) )?blueberry$/i },
      { name: "Raspberry", is: /^(ice )?raspberry$/i },
      { name: "Mixed berry", is: /^berry$|^berry ?mix$|^mix(ed)? berry$/i },
      { name: "Mixed fruit", is: /^mix(ed)? fruits?$|^fruit blast$/i },
      { name: "Peach", is: /^((ice|ocean) )?peach$/i },
      { name: "Mango", is: /^mango( tango ice)?$/i },
      { name: "Pineapple", is: /^ice pineapple$/i },
      { name: "Banana", is: /^banana (ice|milk|ice milk)$/i, tastes: "Banana with milk or with ice, depending on the menu." },
      { name: "Kiwi", is: /^kiwi$/i },
      { name: "Orange", is: /^orange( blossom)?$/i },
      { name: "Lemon", is: /^lemon$/i },
      { name: "Lime", is: /^lime$/i },
      { name: "Passion fruit", is: /^passion ?fruit$|^maracuja$/i },
    ],
  },
  {
    group: "Mint and ice",
    flavours: [
      { name: "Mint", is: /^((ice|alaska) )?mint$|^absolute zero$|^alaskan ice$/i },
      { name: "Lemon mint", is: /^(super )?lemon (and )?mint$|^citrus and mint$/i },
      { name: "Grape mint", is: /^grape (and )?mint$/i },
      { name: "Orange mint", is: /^orange mint$/i },
      { name: "Gum with mint", is: /^gum with mint$/i },
      { name: "Blue Ice", is: /^blue ice$/i },
    ],
  },
  {
    group: "Spiced and sweet",
    flavours: [
      { name: "Paan", is: /^paan ras$|^bombay pan masala$/i, tastes: "The betel leaf sweet, printed as Pan Ras, Pan Raas or Pan Masala." },
      { name: "Spiced peach", is: /^peach spice$|^spiced peach$|peach spice\)$/i, tastes: "Peach with warm spices." },
      { name: "Indian Spice Apple", is: /^indian spice apple$/i, tastes: "Spicy red apple over dark tobacco." },
      { name: "Spice Me Red", is: /^spice me red$/i, tastes: "Rich spices with a little sweetness." },
      { name: "Cinnamon", is: /^cinnamon$/i, tastes: "Cinnamon with cloves and cardamom." },
      { name: "Delhi Tea", is: /^delhi tea$/i, tastes: "Black tea with chai spices." },
      { name: "Lemon Pie", is: /^lemon pie( ice)?$/i },
      { name: "Strawberry Cheesecake", is: /^strawberry cheesecake$/i },
      { name: "Rose", is: /^rose$/i },
    ],
  },
  {
    group: "Mixes with a name",
    flavours: [
      { name: "Sheik Money", is: /^sheikh? money$/i, tastes: "Sweet ripe fruit and spices, the way Varu’s menu puts it. Also printed as Sheikh Money." },
      { name: "Love 66", is: /^love 66$/i, tastes: "Watermelon, mint, and passion fruit or peach, depending on whose menu you read." },
      { name: "Lady Killer", is: /^lady killer$/i, tastes: "Mango, melon, berries and mint." },
      { name: "Red Dream", is: /^red dream$/i, tastes: "Blueberry, raspberry, cranberry and mixed berries, served cold." },
      { name: "Punk Man", is: /^punk man$/i },
      { name: "Mi Amor", is: /^mi amor$/i },
      { name: "White Mist", is: /^white mist$/i, tastes: "Creamy vanilla with peach and a little spice." },
      { name: "Dark Mist", is: /^dark mist$/i, tastes: "Rich vanilla." },
      { name: "Blue Mist", is: /^blue mist$/i },
      { name: "Shanghai Passion", is: /^shanghai passion$/i },
      { name: "1001 Nights", is: /^1001 nights?$/i },
      { name: "Jamaica", is: /^jamaica$/i },
      { name: "Hawaii", is: /^hawaii$/i },
      { name: "Infinity", is: /^infinity$/i },
      { name: "Heisenberg", is: /^heisenberg$/i },
      { name: "Deja Flue", is: /^deja flue$/i },
      { name: "Chuck Norris", is: /^chuck norris$/i },
      { name: "Angel Lips", is: /^angel lips$/i },
      { name: "Ambrosia", is: /^ambrosia$/i },
    ],
  },
];
export const asked = askedBy.flatMap((g) => g.flavours);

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

export const priceOf = (s: Seller) => {
  if (!s.prices.length) return "Ask the price";
  const [first, ...rest] = s.prices;
  return [money(first, menuOf(s.venue.id).currency), ...rest.map((n) => n.toLocaleString("en"))].join(" or ");
};
