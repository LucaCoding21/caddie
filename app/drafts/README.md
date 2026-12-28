# Caddie Companion V2 drafts

Five directions for the V2 launch page, listed at `/drafts/v2`. Current work is on
the first one, Buy Box: `/drafts/v2/buy-box`. None of it is linked from the live
site, and the pages are set to noindex.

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
- Under the product: the hole from above ("Where you'll reach for it"), then the 2 by 4
  grid of tools ("What's on it"). Four other takes are still in `eight.tsx`, unused.
- On phones those two sections are one, "What's on it": a swipeable photo per tool, with its place
  on the course written on it (`tools-phone.tsx`). Tiles to pick a tool under it were one control too many. A map and a photo
  per place were both confusing that small. The other phone takes are at `/drafts/v2/phone`.
- No drawn tool icons, no "Drag to spin" label, no headline when the tools fan out.
- Blue is only for the reserve button and the current selection.

## Still open

- The label on the golf map is the angled line. Four other versions are still in `map-labels.tsx`, not shown.
- "What $1 gets you" is the photo version. The other layout is still in `dollar.tsx`, not shown.
- Not tried on a real phone or in Safari yet.

## V2 messages outside the V2 page

- Buy page: `components/v2-after-buy.tsx`, under the questions, for people who read it all and didn't order. Never above the order button.
- V2 page: "Not ready to reserve?" (`components/v2/notify.tsx`) emails the address to the contact inboxes through `/api/notify`. Needs `RESEND_API_KEY`, like the contact form.
- Order email: `shopify/order-email-v2.html`, to paste into Shopify. The $1 product's name must contain "reservation".
- Follow-up ads: `marketing/v2-ads/`. They and the email and thank-you mockups are drawn at `/drafts/v2/promos`.
- Meta gets `ReserveV2` and `NotifyV2`, never `InitiateCheckout`. A paid $1 order may still reach Meta as a Purchase from Shopify.

## Before it goes live

1. Create a $1, non-shipping reservation product in Shopify and set its variant id
   as `SHOPIFY_V2_RESERVE_VARIANT_ID`. Until then `/api/reserve` answers 503 and the
   page says checkout isn't switched on.
2. Get the client to confirm the "refundable until you order" promise.
3. Move the chosen page to its real route and link it from the homepage.
4. Delete `app/drafts`, `lib/v2-drafts.ts`, the switcher, the unused drafts and
   their images in `public/v2`.

The course photos in `public/v2` are AI concept images, not product photos. Keep the
"Design preview. Final product may vary." note wherever they or the 3D model show.

## Where things are

| Path | What |
| --- | --- |
| `lib/v2.ts` | Tools, colors, specs, FAQ. Every draft reads from here |
| `components/v2/engine.ts`, `tool-3d.tsx` | The live 3D tool |
| `components/v2/buy-box/controls.tsx` | The strip that picks a tool, and its caption |
| `components/v2/buy-box/eight.tsx` | The hole from above and the 2 by 4 grid, plus four unused takes |
| `components/v2/buy-box/motion.ts` | The GSAP scroll motion, set with `data-` attributes |
| `components/v2/buy-box/compare.tsx` | The "Half the bulk" size comparison, to scale |
| `components/v2/buy-box/dollar.tsx` | "What $1 gets you" |
| `components/v2/drafts/` | One file per page draft |
| `app/api/reserve/route.ts` | The $1 reservation checkout |

The Buy Box is also the real V2 page at `/v2` (`app/v2/page.tsx`), linked from the nav, the phone menu and the homepage section `components/v2-teaser.tsx`. It is hidden from search until the $1 product is live. Its cutout, `public/v2/tool-top.webp`, was rendered from the 3D model.
