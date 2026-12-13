"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import type { GalleryItem } from "@/app/lib/types";

type LightboxProps = {
  items: GalleryItem[];
  activeIndex: number | null;
  onClose: () => void;
  onSelectIndex: (index: number) => void;
};

export function Lightbox({
  items,
  activeIndex,
  onClose,
  onSelectIndex,
}: LightboxProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const isOpen = activeIndex !== null && items[activeIndex] !== undefined;
  const item = isOpen ? items[activeIndex] : null;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      if (!dialog.open) {
        dialog.showModal();
      }
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = prevOverflow;
      };
    } else if (dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || activeIndex === null || items.length <= 1) return;

    const prevIndex = (activeIndex - 1 + items.length) % items.length;
    const nextIndex = (activeIndex + 1) % items.length;

    for (const idx of [prevIndex, nextIndex]) {
      const preload = new window.Image();
      preload.src = items[idx].src;
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        onSelectIndex(prevIndex);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        onSelectIndex(nextIndex);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeIndex, isOpen, items, onSelectIndex]);

  const handlePrev = () => {
    if (activeIndex === null || items.length === 0) return;
    onSelectIndex((activeIndex - 1 + items.length) % items.length);
  };

  const handleNext = () => {
    if (activeIndex === null || items.length === 0) return;
    onSelectIndex((activeIndex + 1) % items.length);
  };

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) {
          onClose();
        }
      }}
      aria-label={item ? item.alt : "Gallery image preview"}
      className="border-border bg-surface text-ink backdrop:bg-ink/75 m-auto max-h-[92dvh] w-[min(94vw,56rem)] rounded-lg border p-0 shadow-2xl"
    >
      {item ? (
        <div className="flex flex-col">
          <div className="border-border flex items-center justify-between border-b px-4 py-3">
            <p className="text-ink-muted text-xs font-medium">
              {(activeIndex ?? 0) + 1} of {items.length}
            </p>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close image preview"
              className="text-ink hover:bg-surface-muted inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md transition-colors"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <div className="bg-surface-muted relative flex aspect-[4/3] w-full items-center justify-center sm:aspect-[16/10]">
            <Image
              src={item.src}
              alt={item.alt}
              fill
              sizes="(max-width: 768px) 94vw, 896px"
              className="object-contain p-2 sm:p-4"
            />

            {items.length > 1 ? (
              <>
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Previous image"
                  className="border-border bg-surface/90 text-ink hover:bg-surface absolute top-1/2 left-2 inline-flex min-h-[44px] min-w-[44px] -translate-y-1/2 items-center justify-center rounded-full border shadow-sm transition-colors"
                >
                  <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Next image"
                  className="border-border bg-surface/90 text-ink hover:bg-surface absolute top-1/2 right-2 inline-flex min-h-[44px] min-w-[44px] -translate-y-1/2 items-center justify-center rounded-full border shadow-sm transition-colors"
                >
                  <ChevronRight className="h-5 w-5" aria-hidden="true" />
                </button>
              </>
            ) : null}
          </div>

          {item.caption ? (
            <p className="border-border text-ink-muted border-t px-5 py-3 text-sm">
              {item.caption}
            </p>
          ) : null}
        </div>
      ) : null}
    </dialog>
  );
}
