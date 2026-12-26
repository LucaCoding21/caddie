import Image from "next/image";
import Link from "next/link";
import { DRAFTS } from "@/lib/v2-drafts";

// Review page for the five directions. Not linked from the site, not indexed.
export default function Drafts() {
  return (
    <main className="mx-auto max-w-[1440px] px-5 pb-24 pt-8 sm:px-8 sm:pb-40 sm:pt-10">
      <Link href="/" aria-label="Caddie Companion home" className="inline-block">
        <Image src="/caddie-logo.png" alt="Caddie Companion" width={305} height={103} unoptimized className="h-8 w-auto" />
      </Link>
      <h1 className="mt-16 font-brand text-4xl font-medium leading-[1.05] tracking-tight text-black sm:mt-28 sm:text-7xl">
        Five ways to launch V2
      </h1>
      <p className="mt-6 max-w-2xl font-inter text-lg leading-relaxed text-zinc-600 sm:text-xl">
        Same live 3D tool, same $1 reservation and same facts in each. What changes is how the page
        makes its case.
      </p>
      <ol className="mt-14 sm:mt-24">
        {DRAFTS.map((d, i) => (
          <li key={d.slug} className="border-t border-black/15">
            <Link href={`/drafts/v2/${d.slug}`} className="group grid gap-5 py-7 sm:grid-cols-[1.15fr_1fr] sm:gap-14 sm:py-10">
              <span className="block overflow-hidden rounded-lg bg-[#eef0f1]">
                <Image
                  src={d.image}
                  alt={`Opening screen of draft ${i + 1}`}
                  width={1440}
                  height={900}
                  sizes="(min-width: 1024px) 52vw, 100vw"
                  loading={i === 0 ? "eager" : "lazy"}
                  className="w-full transition-transform duration-700 ease-out group-hover:scale-[1.02] motion-reduce:transition-none"
                />
              </span>
              <span className="flex flex-col sm:py-2">
                <span className="font-brand text-3xl font-medium tracking-tight text-black underline-offset-8 group-hover:underline sm:text-5xl">
                  {i + 1}. {d.name}
                </span>
                <span className="mt-3 max-w-lg font-inter text-[17px] leading-relaxed text-zinc-600 sm:mt-6 sm:text-lg">{d.idea}</span>
                <span className="mt-3 max-w-lg font-inter text-[17px] leading-relaxed text-black sm:mt-4 sm:text-lg">Best for: {d.best}</span>
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </main>
  );
}
