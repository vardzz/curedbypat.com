import Image from "next/image";
import { BookingButton } from "@/app/components/ui/BookingButton";
import { siteConfig } from "@/app/content/site";

const HERO_SETS = [
  {
    id: "russian-manicure",
    label: "Russian Manicure",
    src: "/gallery/russian-manicure.webp",
    alt: "Russian Manicure — clean cuticle prep and polished nail finish",
  },
  {
    id: "smart-dry-pedicure",
    label: "Smart Dry Pedicure",
    src: "/gallery/smart-dry-pedicure.webp",
    alt: "Smart Dry Pedicure — detailed foot care and pedicure finish",
  },
  {
    id: "custom-art",
    label: "Custom Art",
    src: "/gallery/custom-art.webp",
    alt: "Custom Art — bespoke hand-painted nail art set",
  },
  {
    id: "soft-hard-gel-extensions",
    label: "Soft Gel / Hard Gel Extensions",
    src: "/gallery/soft-gel-hard-gel.webp",
    alt: "Soft Gel / Hard Gel Extensions — structured gel nail extensions",
  },
] as const;

export function HeroShowcase() {
  return (
    <div className="flex flex-1 flex-col justify-center">
      <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Left: 4 portrait style cards (hover-only, non-clickable) */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:col-span-8">
          {HERO_SETS.map((item) => (
            <figure
              key={item.id}
              className="group relative h-[220px] overflow-hidden rounded-xl border border-white/20 opacity-90 transition-all duration-300 hover:-translate-y-1 hover:border-[#faf7f4] hover:opacity-100 hover:ring-2 hover:ring-[#faf7f4] sm:h-[270px] lg:h-[320px] xl:h-[340px]"
            >
              <Image
                src={item.src}
                alt={item.alt}
                fill
                priority
                quality={100}
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 320px"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#1e1b18]/85 via-[#1e1b18]/15 to-transparent"
              />
              <figcaption className="absolute inset-x-2 bottom-3 font-serif text-[9.5px] font-medium tracking-[-0.015em] whitespace-nowrap text-[#faf7f4] sm:inset-x-2 sm:text-[10.5px] xl:text-[11.5px]">
                {item.label}
              </figcaption>
            </figure>
          ))}
        </div>

        {/* Right: Editorial hero title & CTA */}
        <div className="space-y-5 lg:col-span-4 lg:justify-self-end">
          <div className="flex items-center gap-4">
            <p className="shrink-0 text-xs font-medium tracking-[0.22em] text-[#faf7f4]/80 uppercase">
              Private Nail Studio
            </p>
            <span aria-hidden="true" className="h-px flex-1 bg-[#faf7f4]/35" />
          </div>

          <h1
            id="hero-heading"
            className="font-script whitespace-nowrap text-5xl leading-[1.08] font-normal text-[#faf7f4] sm:text-6xl lg:text-[3.25rem] xl:text-[3.75rem]"
          >
            Cured by Pat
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
