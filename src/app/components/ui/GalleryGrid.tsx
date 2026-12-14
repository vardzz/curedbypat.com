"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Container } from "@/app/components/ui/Container";
import { Lightbox } from "@/app/components/ui/Lightbox";
import type { GalleryItem } from "@/app/lib/types";

type GalleryGridProps = {
  items: GalleryItem[];
};

export function GalleryGrid({ items }: GalleryGridProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const slideRefs = useRef<Array<HTMLDivElement | null>>([]);
  const triggerRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const lastIndexRef = useRef<number | null>(null);

  if (items.length === 0) {
    return (
      <Container>
        <div className="rounded-2xl border border-dashed border-[#2b1b12]/20 bg-surface p-8 text-center">
          <p className="text-sm text-[#5c493a]">
            Nail inspiration gallery photos will appear here once added.
          </p>
        </div>
      </Container>
    );
  }

  const scrollToSlide = (index: number) => {
    setCurrentIndex(index);
    const track = trackRef.current;
    const slide = slideRefs.current[index];
    if (!track || !slide) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const paddingLeft = Number.parseFloat(
      getComputedStyle(track).paddingLeft || "0",
    );

    track.scrollTo({
      left: Math.max(0, slide.offsetLeft - paddingLeft),
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  };

  const handlePrev = () => {
    scrollToSlide((currentIndex - 1 + items.length) % items.length);
  };

  const handleNext = () => {
    scrollToSlide((currentIndex + 1) % items.length);
  };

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
      <div
        ref={trackRef}
        className="flex snap-x snap-mandatory scroll-pl-4 gap-5 overflow-x-auto scroll-smooth pr-0 pl-4 [scrollbar-width:none] sm:scroll-pl-6 sm:gap-7 sm:pl-6 lg:scroll-pl-[max(2rem,calc((100vw-72rem)/2+2rem))] lg:pl-[max(2rem,calc((100vw-72rem)/2+2rem))] [&::-webkit-scrollbar]:hidden"
      >
        {items.map((item, index) => (
          <div
            key={item.id}
            ref={(el) => {
              slideRefs.current[index] = el;
            }}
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

            <p className="mt-3 text-sm font-medium text-[#2b1b12] sm:text-base">
              {item.caption ?? item.alt}
            </p>
          </div>
        ))}
      </div>

      {/* Circular prev/next controls */}
      <Container className="mt-6">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Previous work"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-[#2b1b12]/15 bg-surface text-[#2b1b12] shadow-xs transition-colors hover:bg-[#efe5d8]"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={handleNext}
            aria-label="Next work"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-[#2b1b12]/15 bg-surface text-[#2b1b12] shadow-xs transition-colors hover:bg-[#efe5d8]"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
          <span className="ml-2 text-xs font-medium text-[#6b5747] tabular-nums">
            {String(currentIndex + 1).padStart(2, "0")} /{" "}
            {String(items.length).padStart(2, "0")}
          </span>
        </div>
      </Container>

      <Lightbox
        items={items}
        activeIndex={lightboxIndex}
        onClose={handleCloseLightbox}
        onSelectIndex={setLightboxIndex}
      />
    </>
  );
}
