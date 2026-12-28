import { readFile } from "node:fs/promises";
import path from "node:path";
import Image from "next/image";
import { V2_PREVIEW_NOTE, V2_SPECS } from "@/lib/v2";

/* Drafts of the V2 messages that live outside this site: Shopify's order email and
   thank-you page, and the follow-up ads (1080 x 1350, saved in marketing/v2-ads). */

const AD = "relative h-[1350px] w-[1080px] shrink-0 overflow-hidden";
const CTA = "inline-flex h-[104px] items-center rounded-[14px] px-[52px] font-inter text-[38px] font-semibold";
const NOTE = "font-inter text-[24px]";

export default async function Promos() {
  const file = await readFile(path.join(process.cwd(), "shopify/order-email-v2.html"), "utf8");
  const email = file
    .slice(file.indexOf("<!-- v2 start -->"), file.indexOf("<!-- v2 end -->"))
    .replaceAll("https://www.caddiecompanion.com/v2/", "/v2/");
  return (
    <main className="bg-[#ececee] p-4 sm:p-10">
      <div className="flex flex-wrap items-start justify-center gap-10">
        <div data-promo="email" className="w-full max-w-[640px] bg-white px-5 pb-12 pt-10 sm:px-10">
          <p className="font-sans text-2xl font-medium text-black">Thank you for your purchase!</p>
          <p className="mt-3 font-sans text-base text-zinc-600">We&apos;re getting your order ready to be shipped. We will notify you when it has been sent.</p>
          <p className="mt-8 border-t border-zinc-200 pt-5 font-sans text-base text-zinc-600">Caddie Companion, Black × 1<span className="float-right font-medium text-black">$39.00</span></p>
          <div dangerouslySetInnerHTML={{ __html: email }} />
        </div>
        <div data-promo="thanks" className="w-full max-w-[640px] bg-white px-5 pb-14 pt-10 font-inter sm:px-10">
          <p className="text-sm text-zinc-500">Order confirmed</p>
          <p className="mt-1 text-2xl font-semibold text-black">Thank you, Jordan!</p>
          <div className="pt-20 text-center sm:pt-24">
            <Image src="/v2/tool-top.webp" alt="" width={2026} height={514} unoptimized loading="eager" className="mx-auto h-auto w-4/5" />
            <p className="mt-7 text-2xl font-semibold text-black">We&apos;re making a slimmer one.</p>
            <p className="mt-1.5 text-base text-zinc-600">V2 is easier to carry than the original.</p>
            <p className="mt-5 inline-flex h-12 items-center rounded-[4px] bg-black px-6 text-base font-semibold text-white">Reserve your spot for $1</p>
          </div>
        </div>
      </div>

      <div className="mt-16 flex gap-10 overflow-x-auto">
        <div data-ad="1-size" className={`${AD} bg-[#f4f4f1] px-[80px] pt-[100px]`}>
          <p className="font-brand whitespace-nowrap text-[92px] font-bold leading-[1.08] tracking-[-0.01em] text-black">Easier to carry<br />than the original.</p>
          <div className="mt-[110px] grid gap-[76px]">
            {[
              { name: "The original", src: "/v2/v1-black.webp", w: 1033, h: 271, long: V2_SPECS.v1.long },
              { name: "New V2", src: "/v2/flat-blue.webp", w: 1100, h: 237, long: V2_SPECS.v2.long },
            ].map((t) => (
              <div key={t.name} style={{ width: `${(t.long / V2_SPECS.v1.long) * 100}%` }}>
                <Image src={t.src} alt="" width={t.w} height={t.h} unoptimized loading="eager" className="h-auto w-full" />
                <p className="mt-[24px] font-inter text-[34px] text-zinc-600">{t.name}, {t.long} in</p>
              </div>
            ))}
          </div>
          <div className="absolute inset-x-[80px] bottom-[76px] flex items-center justify-between">
            <span className={`${CTA} bg-black text-white`}>Reserve for $1</span>
            <span className={`${NOTE} w-[250px] text-right leading-snug text-zinc-500`}>{V2_PREVIEW_NOTE}</span>
          </div>
        </div>

        <div data-ad="2-pocket" className={`${AD} text-white`}>
          <Image src="/v2/photo-pocket.webp" alt="" fill unoptimized loading="eager" className="object-cover" />
          <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(0,0,0,.82)_0%,rgba(0,0,0,.6)_30%,transparent_58%)]" />
          <div className="absolute inset-x-[80px] bottom-[76px]">
            <p className="font-brand whitespace-nowrap text-[88px] font-bold leading-[1.08] tracking-[-0.01em]">You&apos;ll forget it&apos;s<br />in your pocket.</p>
            <div className="mt-[44px] flex items-center justify-between">
              <span className={`${CTA} bg-white text-black`}>Reserve V2 for $1</span>
              <span className={`${NOTE} w-[250px] text-right leading-snug text-white/75`}>{V2_PREVIEW_NOTE}</span>
            </div>
          </div>
        </div>

        <div data-ad="3-meet" className={`${AD} bg-[radial-gradient(90%_70%_at_50%_100%,#33405c_0%,#14171d_60%,#0c0d10_100%)] pt-[120px] text-center text-white`}>
          <p className="font-brand text-[168px] font-bold leading-none">Meet V2.</p>
          <p className="mx-auto mt-[44px] max-w-[820px] font-inter text-[46px] leading-[1.35] text-white/85">A slimmer Caddie Companion you&apos;ll barely notice in your pocket.</p>
          <span className={`${CTA} mt-[64px] bg-white text-black`}>Reserve your spot for $1</span>
          <Image src="/v2/tool-top.webp" alt="" width={2026} height={514} unoptimized loading="eager" className="absolute left-1/2 top-[820px] h-auto w-[1000px] max-w-none -translate-x-1/2" />
          <p className={`${NOTE} absolute inset-x-0 bottom-[70px] text-white/70`}>{V2_PREVIEW_NOTE}</p>
        </div>
      </div>
    </main>
  );
}
