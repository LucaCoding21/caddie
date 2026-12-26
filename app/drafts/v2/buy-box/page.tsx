import BuyBox from "@/components/v2/drafts/buy-box";

/** `?eight=4` opens on that draft of "where you'll reach for it". Anything else means 1. */
export default async function Page({ searchParams }: PageProps<"/drafts/v2/buy-box">) {
  const eight = String((await searchParams).eight);
  return <BuyBox eight={/^[1-5]$/.test(eight) ? Number(eight) : 1} />;
}
