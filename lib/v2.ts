// Caddie Companion V2: single source of truth for the pre-order page. Tools,
// finishes, specs, prices and answers are all read from here, so the facts can't
// drift between sections. V2 is still a design: sizes and weight are targets.

export type V2Color = "Black" | "Blue" | "Green" | "Red";

/** `hex` paints the UI swatch. The 3D engine carries its own lit values. */
export const V2_COLORS: { id: V2Color; hex: string }[] = [
  { id: "Black", hex: "#1b1c1f" },
  { id: "Blue", hex: "#1a419e" },
  { id: "Green", hex: "#1f5c38" },
  { id: "Red", hex: "#b1231f" },
];

export type ToolId =
  | "divot"
  | "brush"
  | "spike"
  | "marker"
  | "opener"
  | "cleat"
  | "cigar"
  | "clip";

/** Things that come off rather than fold out. */
export type SwapId = "flag" | "newbrush";
export type ActionId = ToolId | SwapId | "engrave";

export type V2Tool = {
  id: ToolId;
  name: string;
  /** One word, for tight spots. */
  short: string;
  /** What it's for, said plainly. Not how clever it is. */
  how: string;
  /** The moment in a round it's for. */
  when: string;
};

// Ordered the way a round uses them, not the way the CAD lists them.
export const V2_TOOLS: V2Tool[] = [
  {
    id: "divot",
    name: "Divot fork",
    short: "Fork",
    how: "Slides out with a button. Use it to fix divots on the green.",
    when: "You left a crater on the green",
  },
  {
    id: "marker",
    name: "Ball marker",
    short: "Marker",
    how: "Use it to mark your ball on the green.",
    when: "You're in your buddy's line",
  },
  {
    id: "brush",
    name: "Club brush",
    short: "Brush",
    how: "Use it to brush dirt off your clubs.",
    when: "Half the course is on your wedge",
  },
  {
    id: "spike",
    name: "Groove cleaner",
    short: "Groove",
    how: "Use it to clean the grooves on your clubs.",
    when: "The brush missed a bit",
  },
  {
    id: "cleat",
    name: "Cleat wrench",
    short: "Cleat",
    how: "Use it to tighten the spikes on your golf shoes.",
    when: "A spike came loose again",
  },
  {
    id: "clip",
    name: "Belt and lanyard clip",
    short: "Clip",
    how: "Clips to your belt, your pocket or a lanyard.",
    when: "You're tired of digging for it",
  },
  {
    id: "opener",
    name: "Bottle opener",
    short: "Opener",
    how: "Use it to open beer and other bottles.",
    when: "It's time for a cold one",
  },
  {
    id: "cigar",
    name: "Cigar cutter",
    short: "Cigar",
    how: "Use it to cut the end off a cigar.",
    when: "You're having a good round",
  },
];

export const V2_SWAPS: { id: SwapId; name: string; short: string; how: string }[] = [
  {
    id: "flag",
    name: "Pull the flag",
    short: "Flag",
    how: "The flag comes off so you can change the color.",
  },
  {
    id: "newbrush",
    name: "Swap the brush",
    short: "New head",
    how: "The brush comes off so you can put on a new one.",
  },
];

export const V2_ENGRAVE_MAX = 12;

/**
 * The pre-order: one, two or four of the same Shopify variant, cheaper each the more you buy.
 * The store's own "free over $50" rule makes shipping free from two up. Engraving is free on `pack`,
 * the four, and an add-on of `engraveCents` a tool on one or two. The four also comes with a spare brush
 * head for each tool; on one or two you can add as many as you like, up to `spareMax`.
 */
export const V2_PREORDER = {
  /** What one costs. The packs are in `V2_EACH`. */
  priceCents: 3900,
  msrpCents: 6900,
  pack: 4,
  /** The first batch. The same number is the stock on the Shopify variant, so it can't oversell. */
  batch: 327,
  /** When we expect to ship. It's an estimate; the page always says so. */
  ships: "March",
  /** "Caddie Companion V2 Pre-order" in Shopify. Null answers 503 instead of taking money. */
  variantId: "gid://shopify/ProductVariant/69194854007090" as string | null,
  engraveCents: 500,
  /** "Caddie Companion V2 Engraving" in Shopify, one per engraved tool. Its price there is what gets
      charged, so change both. Null answers 503 the same way. */
  engraveVariantId: "gid://shopify/ProductVariant/69195113496882" as string | null,
  /** One spare brush head: "Caddie Companion V2 Spare Brush Head" in Shopify. Its price there is what
      gets charged, so change both. Null answers 503 the same way. */
  spareCents: 500,
  spareMax: 9,
  spareVariantId: "gid://shopify/ProductVariant/69205162623282" as string | null,
};

export const V2_SIZES = [1, 2, 4] as const;
export type V2Qty = (typeof V2_SIZES)[number];
export const V2_COUNT: Record<V2Qty, string> = { 1: "One", 2: "Two", 4: "Four" };
/** One tool, as the visitor put it together. */
export type V2Unit = { panel: V2Color; flag: V2Color; engraving: string };

export const dollars = (cents: number) => `$${cents / 100}`;
/** What each one costs in a pack. Shopify charges the full price less an automatic discount ("V2 two-pack",
    $7 off each, and "V2 four-pack", $11 off each), so change both places together. `/api/preorder`
    won't open a checkout that comes to more than this. */
export const V2_EACH: Record<V2Qty, number> = { 1: V2_PREORDER.priceCents, 2: 3200, 4: 2800 };
export const v2Total = (qty: V2Qty) => V2_EACH[qty] * qty;
/** What the same order comes to at the MSRP. Shown crossed out. */
export const v2Was = (qty: V2Qty) => V2_PREORDER.msrpCents * qty;
/** How many engravings are paid for: every named tool, except in a pack of four, where they're free. */
export const v2PaidEngravings = (units: { engraving: string }[]) =>
  units.length === V2_PREORDER.pack ? 0 : units.filter((u) => u.engraving.trim()).length;
/** How many spare brush heads are paid for: the ones they added, none in a pack of four. */
export const v2PaidSpares = (qty: V2Qty, added: number) => (qty === V2_PREORDER.pack ? 0 : added);
/** Against the MSRP. Shipping isn't counted, so it never says more than it should. */
export const v2Saving = (qty: V2Qty) => v2Was(qty) - v2Total(qty);

export const V2_SPECS = {
  v1: { long: 5, tall: 1, thick: 1, weight: "12 oz", tools: 6 },
  v2: { long: 3.74, tall: 0.81, thick: 0.86, weight: "About 3 oz", tools: 8 },
};

/** Shown beside every render or concept image. V2 has no production sample yet. */
export const V2_PREVIEW_NOTE = "Design preview. Final product may vary.";

export const V2_STEPS = [
  {
    title: "Today, you pay $1",
    body: "It holds your place and saves the build you picked. You can have it back any time before you order.",
  },
  {
    title: "When V2 is ready, you hear first",
    body: "We email you the final price and the ship date before anyone else.",
  },
  {
    title: "Then you decide",
    body: "Order at the launch price, or take your dollar back.",
  },
];

export const V2_FAQS = [
  {
    q: "How much does V2 cost?",
    a: `When you pre-order, one is ${dollars(v2Total(1))}, two are ${dollars(v2Total(2))} and four are ${dollars(v2Total(4))}. The MSRP is ${dollars(V2_PREORDER.msrpCents)} each. Shipping is free on two or four, and added at checkout on one.`,
  },
  {
    q: "When will it ship?",
    a: `We expect to ship in ${V2_PREORDER.ships}. If that changes, we'll email you the new date, and you can wait or get your money back.`,
  },
  {
    q: "Can I get a refund?",
    a: "Yes. You pay when you pre-order, and you can get all of it back any time before it ships, engraved or not. Just email info@caddiecompanion.com.",
  },
  {
    q: "Can I get mine engraved?",
    a: `Yes. We'll engrave a name or initials on the flag, up to ${V2_ENGRAVE_MAX} letters. It's ${dollars(V2_PREORDER.engraveCents)} each, and free when you order four. If you order more than one, they can all be different.`,
  },
  {
    q: "Does V2 replace the original?",
    a: "No. V2 is the smaller one. It swaps the knife and Torx driver for a cigar cutter, a cleat wrench and a clip. If you want the knife and Torx driver, go with the original.",
  },
  {
    q: "Can I change the flag later?",
    a: "That's the plan. Magnets hold the flag on, so you can lift it off with a fingernail and snap on another color, or one with a new name on it.",
  },
  {
    q: "Are these photos of the real thing?",
    a: "They're previews made from our design files. We'll add photos of the real one as soon as we have them.",
  },
];
