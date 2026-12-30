import { NextResponse } from "next/server";
import { V2_COLORS, V2_ENGRAVE_MAX, v2PaidEngravings, v2PaidSpares, V2_PREORDER, V2_SIZES, v2Total } from "@/lib/v2";

// The V2 pre-order. Same Storefront Cart API flow as /api/checkout, with each tool on its own
// line and its build attached as line attributes, so panel, flag and engraving show up on the
// Shopify order itself and nothing has to be matched by hand.
//
// It only ever sells one, two or four. Engraving is free on a pack of four; on one or two every name
// adds the engraving item to the cart, so Shopify charges for it whatever the page showed. Spare brush
// heads are an item too, as many as they added, and a note on each tool in a pack of four, which comes
// with them. The pack prices are automatic discounts in Shopify, and an order that comes to more than the page said is refused. Until V2_PREORDER.variantId is set this
// answers 503 not_configured, and the page says so instead of pretending to take money.

const CART_CREATE = /* GraphQL */ `
  mutation cartCreate($input: CartInput!) {
    cartCreate(input: $input) {
      cart {
        checkoutUrl
        totalQuantity
        cost {
          subtotalAmount {
            amount
          }
        }
      }
      userErrors {
        message
      }
    }
  }
`;

const COLOR_IDS = new Set<string>(V2_COLORS.map((c) => c.id));

export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as { units?: unknown; spares?: unknown } | null;
  const units = Array.isArray(body?.units) ? (body.units as (Record<string, unknown> | null)[]) : [];
  const qty = V2_SIZES.find((n) => n === units.length);
  if (!qty) {
    return NextResponse.json({ error: "invalid_quantity" }, { status: 400 });
  }
  if (!units.every((u) => COLOR_IDS.has(String(u?.panel)) && COLOR_IDS.has(String(u?.flag)))) {
    return NextResponse.json({ error: "invalid_build" }, { status: 400 });
  }

  const names = units.map((u) => ({
    engraving: String(u?.engraving ?? "").replace(/[\u0000-\u001f\u007f]/g, "").trim().slice(0, V2_ENGRAVE_MAX),
  }));
  const paid = v2PaidEngravings(names);
  const added = body?.spares ?? 0;
  if (!Number.isInteger(added) || Number(added) < 0 || Number(added) > V2_PREORDER.spareMax) {
    return NextResponse.json({ error: "invalid_spares" }, { status: 400 });
  }
  const spares = v2PaidSpares(qty, Number(added));

  const domain = process.env.SHOPIFY_STORE_DOMAIN;
  const token = process.env.SHOPIFY_STOREFRONT_TOKEN;
  const apiVersion = process.env.SHOPIFY_API_VERSION ?? "2025-10";
  if (!domain || !token || !V2_PREORDER.variantId || (paid && !V2_PREORDER.engraveVariantId) || (spares && !V2_PREORDER.spareVariantId)) {
    return NextResponse.json({ error: "not_configured" }, { status: 503 });
  }

  // Checkout lists the last line first, so send them backwards to keep the order on the page.
  const tools = units.map((u, i) => ({
    merchandiseId: V2_PREORDER.variantId,
    quantity: 1,
    attributes: [
      { key: "Panels", value: String(u?.panel) },
      { key: "Flag", value: String(u?.flag) },
      { key: "Engraving", value: names[i].engraving || "None" },
      ...(qty === V2_PREORDER.pack ? [{ key: "Spare brush head", value: "Included" }] : []),
      { key: "Pre-order", value: `Expected to ship in ${V2_PREORDER.ships}` },
    ],
  }));
  const lines = [
    ...(spares ? [{ merchandiseId: V2_PREORDER.spareVariantId, quantity: spares }] : []),
    ...(paid ? [{ merchandiseId: V2_PREORDER.engraveVariantId, quantity: paid }] : []),
    ...tools.toReversed(),
  ];

  const res = await fetch(`https://${domain}/api/${apiVersion}/graphql.json`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Shopify-Storefront-Access-Token": token,
    },
    body: JSON.stringify({ query: CART_CREATE, variables: { input: { lines } } }),
    cache: "no-store",
  });

  const json = res.ok ? await res.json() : null;
  const cart = json?.data?.cartCreate?.cart;
  const shown = v2Total(qty) + paid * V2_PREORDER.engraveCents + spares * V2_PREORDER.spareCents;
  const charged = Math.round(Number(cart?.cost?.subtotalAmount?.amount) * 100);
  // Shopify quietly trims a cart to what's in stock, so four can come back as two. And if a pack
  // discount is ever switched off there, nobody should pay more than the page told them.
  if (!cart?.checkoutUrl || cart.totalQuantity !== units.length + paid + spares || !(charged <= shown)) {
    console.error(
      "V2 pre-order failed",
      res.status,
      cart?.totalQuantity,
      { shown, charged },
      json?.errors ?? json?.data?.cartCreate?.userErrors
    );
    return NextResponse.json({ error: "checkout_failed" }, { status: 502 });
  }
  return NextResponse.json({ checkoutUrl: cart.checkoutUrl });
}
