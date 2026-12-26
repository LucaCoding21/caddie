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

- The tool opens in the spine view, with the logo readable.
- One button runs the 3D tool: "See what's inside", then "Next: ...", ending on
  Reserve. Parts peek out while the tool is shut. A row of eight buttons was
  tried and dropped.
- No drawn tool icons, no "Drag to spin" label, no headline when the tools fan out.
- Blue is only for the reserve button and the current selection.

## Still open

- Which "Where you'll reach for it" section to keep. There are five; flip them with
  the switcher in the corner, or `?eight=1` to `?eight=5`.
- The end of the walkthrough still says "That's all eight". Keep or cut.
- Not tried on a real phone or in Safari yet.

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
| `components/v2/buy-box/controls.tsx` | The one-button walkthrough |
| `components/v2/buy-box/eight.tsx` | The five "Where you'll reach for it" sections |
| `components/v2/drafts/` | One file per page draft |
| `app/api/reserve/route.ts` | The $1 reservation checkout |
