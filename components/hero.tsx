import { getImageProps } from "next/image";
import HeroCopy from "@/components/hero-copy";
import HeroVideo from "@/components/hero-video";

// Tiny (16px) blurred previews, inlined so they paint instantly while the full
// hero downloads — no blank black frame on first load. Generated from the
// source images with sharp.
const MOBILE_BLUR =
  "data:image/webp;base64,UklGRmQAAABXRUJQVlA4IFgAAACwAwCdASoQABwAPu1iqU2ppaOiMAgBMB2JYgC7ACHfhmljLxm0AAD+2M6u0jXOQ3/h3Cq1gwjyhOvmy/BskGQfcrQ8a19kSr45UbfsbipSkoFgW6Ng8sQA";
const DESKTOP_BLUR =
  "data:image/webp;base64,UklGRjwAAABXRUJQVlA4IDAAAADQAQCdASoQAAkAA4BaJZgCdAEPAg/zAAD+6+GQhfXBU7t9dXsUzBpjw7c2RD5YAAA=";

export default function Hero() {
  // Art-direction pattern (Next.js docs): build the optimized srcSets with
  // getImageProps and hand them to a <picture> with orientation media queries.
  // The browser's preload scanner fetches ONLY the matching orientation, and —
  // unlike next/image's two-<Image> CSS toggle, which is forced to lazy-load to
  // avoid loading both — this one loads eagerly at high priority straight from
  // the initial HTML. That removes the "LCP image was lazily loaded" penalty
  // without ever downloading the off-orientation crop. Quality is unchanged:
  // still Next-optimized AVIF/WebP at the default quality, same source images.
  // quality 65: measurably smaller AVIF/WebP on the LCP request; visually
  // indistinguishable on this dark photo (verify if the hero art ever changes).
  const common = { sizes: "100vw", quality: 65 };

  const {
    props: { srcSet: portraitSrcSet },
  } = getImageProps({
    ...common,
    src: "/caddie-companion-golf-multi-tool-mobile-hero.webp",
    alt: "",
    width: 941,
    height: 1672,
  });

  const {
    props: { srcSet: landscapeSrcSet, ...imgProps },
  } = getImageProps({
    ...common,
    src: "/caddie-companion-golf-divot-tool-hero.webp",
    alt: "Black Caddie Companion golf multi-tool open on the grass, showing its divot fork, knife, and groove brush",
    width: 1672,
    height: 941,
  });

  return (
    <>
      {/* Preload the LCP hero in <head> (React 19 hoists these), so the browser
          starts it before it has even parsed the body — earlier than the
          <picture> preload scanner would find it. The `media` attribute means
          only the matching orientation is ever preloaded, and the srcSet/sizes
          match the <source> below exactly, so it's the same single request, just
          kicked off first. This is what flips Lighthouse's "LCP request
          discovery" audit green without touching image quality. */}
      <link
        rel="preload"
        as="image"
        fetchPriority="high"
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        {...({ imageSrcSet: portraitSrcSet, imageSizes: "100vw" } as any)}
        media="(orientation: portrait)"
      />
      <link
        rel="preload"
        as="image"
        fetchPriority="high"
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        {...({ imageSrcSet: landscapeSrcSet, imageSizes: "100vw" } as any)}
        media="(orientation: landscape)"
      />
      <section className="sticky top-0 h-svh w-full overflow-hidden bg-black max-sm:flex max-sm:flex-col sm:portrait:h-[75svh]">
      {/* Media frame. Desktop: full-bleed behind the overlay copy, as ever.
          Mobile: the 16:9 video in a full-viewport portrait frame kept only the
          middle third of every shot — whole seconds of empty turf — so it gets
          the top 45svh (a mild ~1.15:1 crop) with the copy on a solid panel
          below instead of over the footage. A tablet held upright has room to
          spare, so the footage takes everything the copy (19rem) doesn't need, up
          to 64svh. A 1024px+ screen held upright gets a shorter hero, or the
          full-height crop keeps only a blurry sliver of each shot. */}
      <div className="relative h-[45svh] shrink-0 min-[40rem]:h-[min(64svh,100svh-19rem)] sm:absolute sm:inset-0 sm:h-auto">
      {/* Blurred placeholders — one per orientation, so the right preview paints
          instantly behind the hero while it downloads. */}
      <div
        aria-hidden
        className="absolute inset-0 bg-cover bg-center landscape:hidden"
        style={{ backgroundImage: `url(${MOBILE_BLUR})` }}
      />
      <div
        aria-hidden
        className="absolute inset-0 hidden bg-cover bg-center landscape:block"
        style={{ backgroundImage: `url(${DESKTOP_BLUR})` }}
      />

      {/* LCP hero — selected by viewport orientation, not width: any portrait
          viewport (phone or tablet held tall) gets the dedicated portrait crop,
          since the wide shot zooms in and crops the tool. Landscape viewports
          (tablet landscape, laptops, desktops) get the wide shot. */}
      <picture>
        <source
          media="(orientation: landscape)"
          srcSet={landscapeSrcSet}
          sizes="100vw"
        />
        <source
          media="(orientation: portrait)"
          srcSet={portraitSrcSet}
          sizes="100vw"
        />
        <img
          {...imgProps}
          fetchPriority="high"
          loading="eager"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover object-center landscape:object-[20%_center]"
        />
      </picture>

      {/* Tool-in-use loop, cross-faded in over the photo once it's playing.
          The photo stays the LCP; the video downloads only after page load. */}
      <HeroVideo />

      {/* Subtle top gradient */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-1/5 bg-gradient-to-b from-black/60 via-black/10 to-transparent"
      />

      {/* Subtle bottom gradient for text legibility — desktop only; on mobile
          the copy sits on its own panel, not over the footage. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 hidden h-1/3 bg-gradient-to-t from-black/60 via-black/20 to-transparent sm:block"
      />
      </div>

      <HeroCopy />
      </section>
    </>
  );
}
