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
  /** How it works, one line. */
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
    how: "Push the button on the spine and the fork slides straight out.",
    when: "Your approach left a dent",
  },
  {
    id: "marker",
    name: "Ball marker",
    short: "Marker",
    how: "Sits on a magnet in the front panel. Lift it with a fingernail.",
    when: "You're in someone's line",
  },
  {
    id: "brush",
    name: "Club brush",
    short: "Brush",
    how: "Springs out and locks. The head slides off when it wears out.",
    when: "There's mud on your wedge",
  },
  {
    id: "spike",
    name: "Groove cleaner",
    short: "Groove",
    how: "A steel point on the tip of the brush, for packed dirt.",
    when: "The brush missed a groove",
  },
  {
    id: "cleat",
    name: "Cleat wrench",
    short: "Cleat",
    how: "Two steel prongs fold out of the tail to turn a spike.",
    when: "A spike works itself loose",
  },
  {
    id: "clip",
    name: "Belt and lanyard clip",
    short: "Clip",
    how: "Clips to a belt or pocket, or swings out to take a lanyard.",
    when: "You'd rather not dig for it",
  },
  {
    id: "opener",
    name: "Bottle opener",
    short: "Opener",
    how: "Folds out of the nose and clicks into place.",
    when: "You made the turn",
  },
  {
    id: "cigar",
    name: "Cigar cutter",
    short: "Cigar",
    how: "Two crescent blades fold out together, then close through the cigar.",
    when: "You had a good back nine",
  },
];

export const V2_SWAPS: { id: SwapId; name: string; short: string; how: string }[] = [
  {
    id: "flag",
    name: "Pull the flag",
    short: "Flag",
    how: "It lifts off its magnets. Snap on another color or an engraved one.",
  },
  {
    id: "newbrush",
    name: "Swap the brush",
    short: "New head",
    how: "Press the button on the head, slide it off, click on a new one.",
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
    q: "What does the $1 do?",
    a: "It holds your place in line and gets you the launch price. It isn't a purchase, and you can have it back any time before you order.",
  },
  {
    q: "When will V2 ship?",
    a: "We don't have a date yet. We're working through samples first. People who reserve get the date and the final price before anyone else.",
  },
  {
    q: "Does V2 replace the original?",
    a: "No. V2 is smaller and trades the knife and Torx driver for a cigar cutter, a cleat wrench and a clip. If you want the knife and the Torx driver, the original still has them.",
  },
  {
    q: "Can I change the flag later?",
    a: "Yes, that's the plan. The flag is held by magnets and lifts off with a fingernail, so you can swap the color or have a new one engraved.",
  },
  {
    q: "Are these photos of the real thing?",
    a: "Not yet. The 3D model is built from the design files, and the pictures are previews made from it. We'll show the real one here when samples are finished.",
  },
];
