"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { Container } from "@/app/components/ui/Container";
import { Lightbox } from "@/app/components/ui/Lightbox";
import type { GalleryItem } from "@/app/lib/types";

type GalleryGridProps = {
  items: GalleryItem[];
};

export function GalleryGrid({ items }: GalleryGridProps) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const triggerRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const lastIndexRef = useRef<number | null>(null);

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

  const handleOpenLightbox = (index: number) => {
    lastIndexRef.current = index;
    setLightboxIndex(index);
  };

  const handleCloseLightbox = () => {
    setLightboxIndex(null);
    const idx = lastIndexRef.current;
    if (idx !== null) {
      requestAnimationFrame(() => {
        triggerRefs.current[idx]?.focus();
      });
    }
  };

  return (
    <>
      <div className="flex snap-x snap-mandatory scroll-pl-4 [scrollbar-width:none] gap-5 overflow-x-auto scroll-smooth pr-0 pl-4 sm:scroll-pl-6 sm:gap-7 sm:pl-6 lg:scroll-pl-[max(2rem,calc((100vw-72rem)/2+2rem))] lg:pl-[max(2rem,calc((100vw-72rem)/2+2rem))] [&::-webkit-scrollbar]:hidden">
        {items.map((item, index) => (
          <div
            key={item.id}
            className="w-[86%] shrink-0 snap-start sm:w-[76%] lg:w-[72%]"
          >
            <button
              ref={(el) => {
                triggerRefs.current[index] = el;
              }}
              type="button"
              onClick={() => handleOpenLightbox(index)}
              aria-label={`View ${item.alt}`}
              className="group relative block aspect-[4/3] w-full overflow-hidden rounded-2xl border border-[#2b1b12]/10 bg-[#eadccb] shadow-[0_8px_24px_rgba(43,27,18,0.06)] sm:aspect-[16/10]"
            >
              <Image
                src={item.src}
                alt={item.alt}
                fill
                loading={index === 0 ? "eager" : "lazy"}
                sizes="(max-width: 640px) 86vw, (max-width: 1024px) 76vw, 72vw"
                className="object-cover transition-transform duration-500 group-hover:scale-[1.02]"
              />
            </button>
          </div>
        ))}
      </div>

      <Lightbox
        items={items}
        activeIndex={lightboxIndex}
        onClose={handleCloseLightbox}
        onSelectIndex={setLightboxIndex}
      />
    </>
  );
}
