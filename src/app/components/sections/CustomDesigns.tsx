import Image from "next/image";
import { BookingButton } from "@/app/components/ui/BookingButton";
import { Container } from "@/app/components/ui/Container";
import { siteConfig } from "@/app/content/site";

export function CustomDesigns() {
  const { customDesigns } = siteConfig;

  return (
    <section
      id="custom-designs"
      aria-labelledby="custom-designs-heading"
      className="bg-[#faf6f0] py-16 md:py-24"
    >
      <Container>
        {/* Beacons-inspired 50/50 split editorial card */}
        <div className="grid grid-cols-1 overflow-hidden rounded-3xl border border-[#2b1b12]/12 bg-[#faf6f0] shadow-[0_12px_36px_rgba(43,27,18,0.08)] md:grid-cols-2">
          <div className="relative min-h-[260px] bg-[#eadccb] md:min-h-[380px]">
            <Image
              src="/gallery/image8.webp"
              alt="Pearl-shimmer almond extensions with 3D ribbons, heart gemstones, corset lacing, and sculpted bear charms by Cured by Pat"
              fill
              quality={100}
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover"
            />
          </div>

          <div className="flex flex-col justify-between gap-8 p-8 sm:p-10 lg:p-14">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <span aria-hidden="true" className="h-px w-8 bg-[#2b1b12]/25" />
                <p className="text-[11px] font-semibold tracking-[0.22em] text-[#6b5747] uppercase">
                  Custom Nail Art
                </p>
              </div>

              <h2
                id="custom-designs-heading"
                className="font-serif text-3xl leading-[1.12] font-medium tracking-[-0.015em] text-[#2b1b12] sm:text-4xl"
              >
                {customDesigns.heading}
              </h2>

              <p className="text-sm leading-relaxed text-[#5c493a] sm:text-base">
                {customDesigns.body}
              </p>

              <p className="inline-block rounded-full border border-[#7a4e36]/25 bg-[#faf6f0] px-3.5 py-1 text-xs font-medium text-[#7a4e36]">
                {customDesigns.note}
              </p>
            </div>

            <div>
              <BookingButton
                variant="dark"
                label={customDesigns.ctaLabel}
                showArrow
                location="custom-designs"
              />
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
