// Caddie Companion V2: single source of truth for the pre-launch page. Every
// draft reads tools, finishes, specs and answers from here, so the facts can't
// drift between designs. V2 is still a design: sizes and weight are targets.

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
    q: "How much will V2 cost?",
    a: "We'll email you the price before you order, and your spot gets you the launch price. Today it's just $1, plus tax in some places.",
  },
  {
    q: "How do I get my $1 back?",
    a: "Email info@caddiecompanion.com any time before you order, and we'll send it back.",
  },
  {
    q: "When will V2 ship?",
    a: "We haven't set the date yet. If you've reserved, you'll get it before anyone else, along with the final price.",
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
