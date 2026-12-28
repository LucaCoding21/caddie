import localFont from "next/font/local";

// The font files live in lib/fonts-files instead of being fetched from Google on
// every build. Google sometimes answers with links Next 16.2 can't read, and the
// build failed at random because of it. Same files Google serves (Latin set, open
// licence), so nothing looks different.

// Body / UI — neutral, quiet. Reads as "engineered," not salesy.
export const geistSans = localFont({
  src: "./fonts-files/geist.woff2",
  weight: "100 900",
  variable: "--font-geist-sans",
});

// Technical / annotation — Geist Mono. The "engineered" voice: spec
// readouts, tool callouts. Pairs with Geist Sans.
// preload: false — only appears below the fold (spec strips, callouts), so it
// shouldn't compete with the hero image for bandwidth on first paint. It still
// loads via font-display: swap the moment those sections render.
export const geistMono = localFont({
  src: "./fonts-files/geist-mono.woff2",
  weight: "100 900",
  variable: "--font-geist-mono",
  preload: false,
});

// Brand / display — Montserrat. 500 for headlines (per brand rule).
// The range starts at 400 on purpose: `font-brand font-light` (about-details)
// has always shown as 400, and a wider range would make it thinner.
export const brandSans = localFont({
  src: "./fonts-files/montserrat.woff2",
  weight: "400 700",
  variable: "--font-brand-sans",
});

// Content below the hero — Inter. Quieter, narrower letterforms than the
// Montserrat brand display, used for section copy and headings.
// preload: false — as the name says, it's below the hero, so keep it out of the
// first-paint bandwidth race. Loads via font-display: swap on demand.
export const inter = localFont({
  src: "./fonts-files/inter.woff2",
  weight: "100 900",
  variable: "--font-inter",
  preload: false,
});
