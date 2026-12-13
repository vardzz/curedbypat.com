"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { Lightbox } from "@/app/components/ui/Lightbox";
import type { GalleryItem } from "@/app/lib/types";

type GalleryGridProps = {
  items: GalleryItem[];
};

export function GalleryGrid({ items }: GalleryGridProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const triggerRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const lastIndexRef = useRef<number | null>(null);

  const handleOpen = (index: number) => {
    lastIndexRef.current = index;
    setActiveIndex(index);
  };

  const handleClose = () => {
    setActiveIndex(null);
    const idx = lastIndexRef.current;
    if (idx !== null) {
      requestAnimationFrame(() => {
        triggerRefs.current[idx]?.focus();
      });
    }
  };

  if (items.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-border bg-surface p-8 text-center">
        <p className="text-sm text-ink-muted">
          Nail inspiration gallery photos will appear here once added.
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        {items.map((item, index) => (
          <button
            key={item.id}
            ref={(el) => {
              triggerRefs.current[index] = el;
            }}
            type="button"
            onClick={() => handleOpen(index)}
            aria-label={`View ${item.alt}`}
            className="group relative aspect-square overflow-hidden rounded-lg border border-border bg-surface-muted shadow-card transition-transform hover:-translate-y-0.5"
          >
            <Image
              src={item.thumb}
              alt={item.alt}
              fill
              loading="lazy"
              sizes="(max-width: 640px) 50vw, 33vw"
              className="object-cover transition-transform duration-300 group-hover:scale-105"
            />
          </button>
        ))}
      </div>

      <Lightbox
        items={items}
        activeIndex={activeIndex}
        onClose={handleClose}
        onSelectIndex={setActiveIndex}
      />
    </>
  );
}
