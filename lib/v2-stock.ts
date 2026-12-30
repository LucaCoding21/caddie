import { V2_PREORDER } from "@/lib/v2";

/**
 * How many of the first batch are left, straight from Shopify, at most a minute old. Null when
 * Shopify won't say, and then the page only states the size of the batch. It never guesses.
 *
 * The Storefront token needs the `unauthenticated_read_product_inventory` permission.
 */
export async function v2Left(): Promise<number | null> {
  const domain = process.env.SHOPIFY_STORE_DOMAIN;
  const token = process.env.SHOPIFY_STOREFRONT_TOKEN;
  if (!domain || !token || !V2_PREORDER.variantId) return null;
  try {
    const res = await fetch(`https://${domain}/api/${process.env.SHOPIFY_API_VERSION ?? "2025-10"}/graphql.json`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Shopify-Storefront-Access-Token": token },
      body: JSON.stringify({
        query: "query($id: ID!) { node(id: $id) { ... on ProductVariant { quantityAvailable } } }",
        variables: { id: V2_PREORDER.variantId },
      }),
      next: { revalidate: 60 },
      signal: AbortSignal.timeout(4000),
    });
    const n = res.ok ? (await res.json())?.data?.node?.quantityAvailable : null;
    return typeof n === "number" ? Math.max(0, n) : null;
  } catch {
    return null;
  }
}
