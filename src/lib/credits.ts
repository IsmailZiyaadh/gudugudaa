import type { Kind } from "./menus";

const by = (v: string) => ({ licence: `CC BY ${v}`, terms: `https://creativecommons.org/licenses/by/${v}/` });
const sa = (v: string) => ({ licence: `CC BY-SA ${v}`, terms: `https://creativecommons.org/licenses/by-sa/${v}/` });
const free = { licence: "Public domain", terms: undefined };
const commons = (file: string) => `https://commons.wikimedia.org/wiki/File:${file}`;

/** Who took each photo from Wikimedia Commons, cropped and resized. The nuts photo was supplied by the site owner; add its photographer here once known. */
export const credits: { of: Kind | "sunset"; name: string; who: string; href: string; licence: string; terms?: string }[] = [
  { of: "sunset", name: "Hulhumalé at sunset", who: "Shaaz Ahmed", ...sa("3.0"), href: commons("Sunset_at_Hulhumale_-_panoramio.jpg") },
  { of: "sheesha", name: "Sheesha", who: "Shixart1985", ...by("2.0"), href: commons("Hookah_setup_in_a_cozy_lounge_atmosphere_with_soft_lighting_and_comfortable_seating.jpg") },
  { of: "water", name: "Water", who: "Philsacor", ...free, href: commons("Plastic_water_bottle_with_water_filled_in_it.jpg") },
  { of: "ginger", name: "Ginger beer", who: "TCY", ...sa("4.0"), href: commons("Bundaberg,_ginger_beer.jpg") },
  { of: "energy", name: "Red Bull", who: "Connor J Williams", ...by("2.0"), href: commons("Redbull_zero_1.jpg") },
  { of: "coffee", name: "Coffee", who: "Theactivistuk", ...sa("4.0"), href: commons("Coffee_23.jpg") },
  { of: "tea", name: "Mint tea", who: "الحمازي", ...sa("4.0"), href: commons("Moroccan_mint_tea_served_in_a_metal_teapot_with_glass_and_tray.jpg") },
  { of: "mojito", name: "Mojito", who: "Alkemieug", ...sa("4.0"), href: commons("MelissA_Mojito.jpg") },
  { of: "juice", name: "Juice", who: "Afughat", ...sa("4.0"), href: commons("Butter_Milk_and_Watermelon_Juice_-_Side_View.jpg") },
  { of: "soda", name: "Cola", who: "pic_p_ter", ...free, href: commons("Glass_cola.jpg") },
  { of: "kottu", name: "Kottu", who: "Janice99999999999", ...sa("4.0"), href: commons("Kottu.jpg") },
  { of: "rice", name: "Nasi goreng", who: "Andy Li", ...free, href: commons("Nasi_Goreng_(with_added_egg)_-_Roti_King_2026-02-21.jpg") },
  { of: "burger", name: "Burger", who: "Morgane Vallée", ...free, href: commons("Cheeseburger_maison.jpg") },
  { of: "pizza", name: "Pizza", who: "stu_spivack", ...sa("2.0"), href: commons("Pizza_Margherita_stu_spivack.jpg") },
  { of: "pasta", name: "Pasta", who: "Calgary Reviews", ...by("2.0"), href: commons("Fiamma_-_Fettuccine_with_Alfredo_Sauce.jpg") },
  { of: "sandwich", name: "Sandwich", who: "Andy Li", ...free, href: commons("Snais%27s_Sandwich_(toasted)_-_Snais%27s_Cafe_2025-12-19_(1).jpg") },
  { of: "grill", name: "Grill", who: "Minja Klarić", ...sa("4.0"), href: commons("Mixed_meat_platter_at_Bella_Vista_Restaurant_in_Mostar,_Bosnia_and_Herzegovina_(2025).jpg") },
  { of: "fries", name: "Fries", who: "Tony Webster", ...sa("2.0"), href: commons("Truffle_oil_french_fries_(33024792848).jpg") },
  { of: "sweet", name: "Lava cake", who: "Wilfredo Rodríguez", ...free, href: commons("Chocolate_lava_cake_with_red_fruit_coulis_on_the_%C3%8Ele_d%27Orl%C3%A9ans.jpg") },
  { of: "sing", name: "Microphone", who: "Kane Reinholdtsen", ...free, href: commons("Microphone_on_a_karaoke_night_(Unsplash).jpg") },
];
