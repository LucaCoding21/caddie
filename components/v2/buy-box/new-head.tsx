import Image from "next/image";

/* The brush head comes off. Two layers of one render from the 3D model, the tool and its head, so
   the head can slide off the arm as you scroll. Both are the same size and line up as they are. */

const LAYER = { width: 1900, height: 603, sizes: "(min-width: 1024px) 860px, (min-width: 640px) 62vw, 115vw" };

export function NewHead({ className = "" }: { className?: string }) {
  return (
    <div className={`overflow-hidden rounded-md bg-[#f4f5f6] min-[40rem]:grid min-[40rem]:grid-cols-[1.7fr_1fr] min-[40rem]:items-center ${className}`}>
      {/* On a phone the tool runs off the left edge, so the head stays big enough to see. */}
      <div className="relative -ml-[28%] w-[122%] pt-5 min-[40rem]:ml-0 min-[40rem]:w-auto min-[40rem]:py-8 sm:py-14">
        <div className="relative">
          <Image {...LAYER} alt="" src="/v2/swap-tool.webp" className="h-auto w-full" />
          {/* How far the head has slid from its place on the arm, in % of the picture. */}
          <div data-off="15.42 2.99" className="absolute inset-0">
            <Image {...LAYER} alt="" src="/v2/swap-head.webp" className="h-auto w-full" />
          </div>
        </div>
      </div>
      <div className="px-5 pb-6 pt-5 min-[40rem]:py-8 sm:pl-14 sm:pr-10">
        <h3 className="text-balance font-brand text-xl font-semibold leading-tight tracking-tight text-black sm:text-[1.625rem]">The brush head is replaceable</h3>
        <p className="mt-2 text-balance font-inter text-[15px] leading-snug text-zinc-600 sm:mt-3 sm:text-[17px] sm:leading-relaxed">When it wears out, slide it off and put a new one on.</p>
      </div>
    </div>
  );
}
