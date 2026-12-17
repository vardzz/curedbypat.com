import Image from "next/image";
import { Container } from "@/app/components/ui/Container";
import type { GalleryItem } from "@/app/lib/types";

type GalleryGridProps = {
  items: GalleryItem[];
};

export function GalleryGrid({ items }: GalleryGridProps) {
  if (items.length === 0) {
    return (
      <Container>
        <div className="bg-surface rounded-2xl border border-dashed border-[#2b1b12]/20 p-8 text-center">
          <p className="text-sm text-[#5c493a]">
            Nail inspiration gallery photos will appear here once added.
          </p>
        </div>
      </Container>
    );
  }

  return (
    <div className="flex snap-x snap-mandatory scroll-pl-4 scroll-pr-4 [scrollbar-width:none] gap-5 overflow-x-auto scroll-smooth pr-4 pl-4 sm:scroll-pl-6 sm:scroll-pr-6 sm:gap-7 sm:pr-6 sm:pl-6 lg:scroll-pl-[max(2rem,calc((100vw-72rem)/2+2rem))] lg:scroll-pr-[max(2rem,calc((100vw-72rem)/2+2rem))] lg:pr-[max(2rem,calc((100vw-72rem)/2+2rem))] lg:pl-[max(2rem,calc((100vw-72rem)/2+2rem))] [&::-webkit-scrollbar]:hidden">
      {items.map((item, index) => (
        <div
          key={item.id}
          className="w-[86%] shrink-0 snap-start sm:w-[76%] lg:w-[72%]"
        >
          <div className="group relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-[#2b1b12]/10 bg-[#eadccb] shadow-[0_8px_24px_rgba(43,27,18,0.06)] sm:aspect-[16/10]">
            <Image
              src={item.src}
              alt={item.alt}
              fill
              quality={100}
              loading={index === 0 ? "eager" : "lazy"}
              sizes="(max-width: 640px) 86vw, (max-width: 1024px) 76vw, 72vw"
              className="object-cover transition-transform duration-500 group-hover:scale-[1.02]"
            />
          </div>
        </div>
      ))}
    </div>
  );
}
