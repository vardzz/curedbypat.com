"use client";

import { useState } from "react";
import Image from "next/image";
import { BookingButton } from "@/app/components/ui/BookingButton";
import { siteConfig } from "@/app/content/site";

const HERO_SETS = [
  {
    id: "nude-minimal",
    label: "Nude & Minimal",
    src: "/gallery/b7946652.webp",
    alt: "Nude & Minimal — sheer nude and warm bronze chrome nails",
  },
  {
    id: "french-sets",
    label: "French Sets",
    src: "/gallery/0b1e3e02.webp",
    alt: "French Sets — polka-dot French tips with 3D floral accents",
  },
  {
    id: "custom-art",
    label: "Custom Art",
    src: "/gallery/4735dc1d.webp",
    alt: "Custom Art — 3D sculpted bear charms and micro-gemstones",
  },
  {
    id: "gloss-finish",
    label: "Gloss Finish",
    src: "/gallery/78e13012.webp",
    alt: "Gloss Finish — glossy gold swirl and stained-glass nail art",
  },
] as const;

export function HeroShowcase() {
  const [activeIndex, setActiveIndex] = useState(0);

  return (
    <div className="flex flex-1 flex-col justify-center">
      <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Left: 4 portrait style cards */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:col-span-7">
          {HERO_SETS.map((item, index) => {
            const isActive = index === activeIndex;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveIndex(index)}
                aria-pressed={isActive}
                className={`group relative h-[240px] overflow-hidden rounded-xl text-left transition-all duration-300 sm:h-[320px] lg:h-[400px] xl:h-[440px] ${
                  isActive
                    ? "ring-2 ring-[#faf7f4] ring-offset-0"
                    : "border border-white/15 opacity-85 hover:opacity-100"
                }`}
              >
                <Image
                  src={item.src}
                  alt={item.alt}
                  fill
                  priority={index < 2}
                  sizes="(max-width: 640px) 45vw, (max-width: 1024px) 22vw, 180px"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#1e1b18]/85 via-[#1e1b18]/15 to-transparent"
                />
                <span className="absolute inset-x-3 bottom-3 font-serif text-sm font-medium tracking-wide text-[#faf7f4] sm:text-base">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Right: Editorial hero title & CTA */}
        <div className="space-y-5 lg:col-span-5 lg:justify-self-end">
          <div className="flex items-center gap-4">
            <p className="shrink-0 text-xs font-medium tracking-[0.22em] text-[#faf7f4]/80 uppercase">
              Nail Tech Salon
            </p>
            <span
              aria-hidden="true"
              className="h-px flex-1 bg-[#faf7f4]/35"
            />
          </div>

          <h1
            id="hero-heading"
            className="font-serif text-5xl leading-[1.03] font-medium tracking-[-0.02em] text-[#faf7f4] sm:text-6xl xl:text-[4.25rem]"
          >
            Cured <em className="font-normal italic">by</em> Pat
          </h1>

          <p className="font-serif text-xl text-[#faf7f4]/90 italic sm:text-2xl">
            {siteConfig.tagline}
          </p>

          <div className="pt-2">
            <BookingButton
              variant="dark"
              label="Book an Appointment"
              showArrow
              location="hero"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
