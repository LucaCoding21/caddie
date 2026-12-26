import { NextResponse } from "next/server";
import { V2_COLORS, V2_ENGRAVE_MAX } from "@/lib/v2";

// The $1 V2 reservation. Same Storefront Cart API flow as /api/checkout, with
// the visitor's build attached as line attributes, so panel, flag and engraving
// show up on the Shopify order itself and nothing has to be matched by hand.
//
// Needs SHOPIFY_V2_RESERVE_VARIANT_ID: the variant of a $1, non-shipping
// "Caddie Companion V2 reservation" product. Until that exists this answers 503
// not_configured and the page says so instead of pretending to take money.

const CART_CREATE = /* GraphQL */ `
  mutation cartCreate($input: CartInput!) {
    cartCreate(input: $input) {
      cart {
        checkoutUrl
      }
      userErrors {
        message
      }
    }
  }
`;

const COLOR_IDS = new Set<string>(V2_COLORS.map((c) => c.id));

export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;

  const panel = String(body.panel ?? "");
  const flag = String(body.flag ?? "");
  if (!COLOR_IDS.has(panel) || !COLOR_IDS.has(flag)) {
    return NextResponse.json({ error: "invalid_build" }, { status: 400 });
  }
  const engraving = String(body.engraving ?? "")
    .replace(/[\u0000-\u001f\u007f]/g, "")
    .trim()
    .slice(0, V2_ENGRAVE_MAX);

  const domain = process.env.SHOPIFY_STORE_DOMAIN;
  const token = process.env.SHOPIFY_STOREFRONT_TOKEN;
  const variantId = process.env.SHOPIFY_V2_RESERVE_VARIANT_ID;
  const apiVersion = process.env.SHOPIFY_API_VERSION ?? "2025-10";
  if (!domain || !token || !variantId) {
    return NextResponse.json({ error: "not_configured" }, { status: 503 });
  }

  const res = await fetch(`https://${domain}/api/${apiVersion}/graphql.json`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Shopify-Storefront-Access-Token": token,
    },
    body: JSON.stringify({
      query: CART_CREATE,
      variables: {
        input: {
          lines: [
            {
              merchandiseId: variantId,
              quantity: 1,
              attributes: [
                { key: "Panels", value: panel },
                { key: "Flag", value: flag },
                { key: "Engraving", value: engraving || "None" },
              ],
            },
          ],
        },
      },
    }),
    cache: "no-store",
  });

  const json = res.ok ? await res.json() : null;
  const checkoutUrl = json?.data?.cartCreate?.cart?.checkoutUrl;
  if (!checkoutUrl) {
    console.error(
      "V2 reserve failed",
      res.status,
      json?.errors ?? json?.data?.cartCreate?.userErrors
    );
    return NextResponse.json({ error: "checkout_failed" }, { status: 502 });
  }
  return NextResponse.json({ checkoutUrl });
}
