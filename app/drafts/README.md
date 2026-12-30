# Caddie Companion V2 drafts

Five directions for the V2 launch page, listed at `/drafts/v2`. The first one, Buy Box, became
the real page at `/v2`. The drafts only open locally: in production they answer 404. The four
others still say "$1" and are not kept up to date.

## Run it

```bash
npm install
npm run dev
```

The drafts need no settings to run. Checkout does, in `.env.local` (ask William for
the values): `SHOPIFY_STORE_DOMAIN`, `SHOPIFY_STOREFRONT_TOKEN`,
`SHOPIFY_VARIANT_ID`, `SHOPIFY_API_VERSION`.

## Decided on Buy Box

- The 3D view starts with all eight tools out, and has no labels on it. A strip of
  small close-ups sits at the bottom left, with the tool's name and one line above it.
  Pressing one zooms in on that tool; the first shows every tool out at once. The strip
  fades out at the sides and slides to centre the chosen tile, which has a thin gray
  outline. Tried and dropped: any labels or lines on the model, an arrow button, black outlines, and tinting, outlining or fading the model.
- The tool loads closed, holds for about 1.5 seconds, then fans out. After a few seconds it shows one part at a
  time, once through, then fans out again and rests. Any pick, turn or color change ends it. It waits while off
  screen and doesn't run with reduced motion. Order and timing are at the top of `tour.ts`, which the strip follows
  too: in that order the tool makes one full turn and never swings back. Speeds are `OPENING`, `SLOW` and `FAST` in `stage.tsx`.
- The line under each tool only says what it's for. No marketing.
- Under the product: the hole from above ("When you'd use each tool"), then the 2 by 4
  grid of tools ("What's on it"). Four other takes are still in `eight.tsx`, unused.
- On phones those two sections are one, "What's on it": a swipeable photo per tool, with its place
  on the course written on it (`tools-phone.tsx`). Tiles to pick a tool under it were one control too many. A map and a photo
  per place were both confusing that small. The other phone takes are at `/drafts/v2/phone`.
- On phones and tablets the flag shows up again right above the engraving box, with the name on it as you type, because the
  3D view is a screen further up by then. It's `EngravedFlag` in `parts.tsx`: renders of the 3D tool straight on
  (`engrave-*.webp`), so shoot them again if the model changes.
- No drawn tool icons, no "Drag to spin" label, no headline when the tools fan out.
- Blue is only for the pre-order button and the current selection. The one exception is the green
  "You're saving" line.

## The pre-order

- One is $39, two are $32 each ($64), four are $28 each ($112). The packs are two automatic discounts in
  Shopify, "V2 two-pack" and "V2 four-pack". Change them and `V2_EACH` in `lib/v2.ts` together.
  Two and four ship free (the store's own "free over $50" rule).
- The page never states a shipping price. It shows up at checkout.
- The pack choices show the price each. The button shows the total.
- $69 is shown crossed out as the MSRP, with no percent off.
- Engraving is free on four and $5 a tool on one or two. The $5 is its own item in Shopify ("Caddie
  Companion V2 Engraving"), added to the cart by `/api/preorder`.
- Spare brush heads are $5, as many as they pick on one or two, and four come free with the four. The
  free ones go on the order as a note on each tool. The paid ones are their own item in Shopify
  ("Caddie Companion V2 Spare Brush Head"), added to the cart by `/api/preorder`.
- The first batch is 327, which is also the stock in Shopify, so it can't oversell.
- The counter in the buy box rolls down from 500 to the real number when the page opens (on phones,
  when you scroll to it). Speed and start are at the top of `useCountDown` in `parts.tsx`.
- Always "Expected to ship in March". Refundable until it ships, engraved or not.
- The pre-order button has to show without scrolling on a laptop, whichever pack is picked. That is
  why the colors and the engraving share a row, and why there is no small print beside the price.
- Inputs read themselves once React is running (`useEarlyPick` in `parts.tsx`). Without it, tapping
  "Four" on a slow phone showed four and ordered one.

## Still open

- The label on the golf map is the angled line. Four other versions are still in `map-labels.tsx`, not shown.
- Not tried on a real phone or in Safari yet.

## V2 messages outside the V2 page

- V2 page: "Not ready yet?" (`components/v2/notify.tsx`) emails the address to the contact inboxes through `/api/notify`. Needs `RESEND_API_KEY`, like the contact form.
- Order email: `shopify/order-email-v2.html`, to paste into Shopify. The pre-order product's name must contain "V2", which keeps this out of its own order emails.
- Follow-up ads: `marketing/v2-ads/`. They and the email and thank-you mockups are drawn at `/drafts/v2/promos`.
- Meta gets the standard `InitiateCheckout` for a pre-order, with its real total, and `NotifyV2` for an email signup.

## Before it goes live

The launch checklist is kept outside the repo.

Later: delete `app/drafts`, `lib/v2-drafts.ts`, the switcher, the unused drafts and their images in
`public/v2`.

The eight photos of the tools at work (`public/v2/work-*.webp`) were made with ChatGPT from a
scene drawn at true size with the 3D model, then checked by laying the model's outline back over
them. Don't give it an older photo to copy: that is where the wrong sizes came from.

The course photos in `public/v2` are AI concept images, not product photos. Keep the
"Design preview. Final product may vary." note wherever they or the 3D model show.

## Where things are

| Path | What |
| --- | --- |
| `lib/v2.ts` | Tools, colors, specs, FAQ. Every draft reads from here |
| `components/v2/engine.ts`, `tool-3d.tsx` | The live 3D tool |
| `components/v2/buy-box/controls.tsx` | The strip that picks a tool, and its caption |
| `components/v2/buy-box/tour.ts` | Showing one tool at a time after the fan |
| `components/v2/buy-box/eight.tsx` | The hole from above and the 2 by 4 grid, plus four unused takes |
| `components/v2/buy-box/map-phone.tsx`, `tools-phone.tsx` | The same two sections on phones and tablets: a map to swipe, and a list with nothing to press |
| `components/v2/buy-box/motion.ts` | The GSAP scroll motion, set with `data-` attributes |
| `components/v2/buy-box/new-head.tsx` | "The brush head is replaceable", two layers rendered from the 3D model |
| `components/v2/buy-box/compare.tsx` | The "Half the bulk" size comparison, to scale |
| `components/v2/buy-box/preorder.tsx` | "Pre-order yours", the ticket |
| `components/v2/drafts/` | One file per page draft |
| `app/api/preorder/route.ts` | The pre-order checkout |
| `lib/v2-stock.ts` | What is left of the first batch, from Shopify |
| `components/order-bar.tsx` | The order button that stays on screen on the homepage, on phones |

The Buy Box is also the real V2 page at `/v2` (`app/v2/page.tsx`), linked from the nav, the phone menu and the homepage section `components/v2-teaser.tsx`. It is hidden from search until it launches. Its cutout, `public/v2/tool-top.webp`, was rendered from the 3D model.
