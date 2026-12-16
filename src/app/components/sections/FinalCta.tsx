import Image from "next/image";
import { MapPin } from "lucide-react";
import { BookingButton } from "@/app/components/ui/BookingButton";
import { Container } from "@/app/components/ui/Container";
import { siteConfig } from "@/app/content/site";

export function FinalCta() {
  const { finalCta, location } = siteConfig;

  return (
    <section
      id="book"
      aria-labelledby="final-cta-heading"
      className="border-t border-[#2b1b12]/15 bg-[#3a271c] bg-[url('/brand/gingham.webp')] bg-[length:280px_auto] py-16 md:py-24"
    >
      <Container>
        <div className="mx-auto flex max-w-3xl flex-col items-center rounded-3xl border border-[#2b1b12]/12 bg-[#faf6f0] px-6 py-12 text-center text-[#2b1b12] shadow-[0_24px_60px_rgba(30,27,24,0.28)] sm:px-12 sm:py-16">
          <Image
            src="/official-logo.png"
            alt="Cured by Pat emblem"
            width={128}
            height={128}
            quality={100}
            className="h-14 w-14 shrink-0 object-contain sm:h-16 sm:w-16"
          />

          {location ? (
            <p className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.18em] text-[#6b5747] uppercase">
              <MapPin
                className="h-3.5 w-3.5 text-[#400000]"
                aria-hidden="true"
              />
              <span>{location}</span>
            </p>
          ) : null}

          <p className="font-carrd-script mt-5 text-xl text-[#400000] sm:text-2xl">
            Book your appointment
          </p>

          <h2
            id="final-cta-heading"
            className="mt-3 max-w-xl font-serif text-3xl leading-[1.12] font-medium tracking-[-0.015em] text-[#2b1b12] sm:text-5xl"
          >
            {finalCta.heading}
          </h2>

          <p className="mt-4 max-w-lg font-serif text-base leading-relaxed text-[#5c493a] italic sm:text-lg">
            {finalCta.body}
          </p>

          <div className="mt-8">
            <BookingButton variant="dark" showArrow location="final-cta" />
          </div>
        </div>
      </Container>
    </section>
  );
}
