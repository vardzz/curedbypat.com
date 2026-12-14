import Image from "next/image";
import { BookingButton } from "@/app/components/ui/BookingButton";
import { Container } from "@/app/components/ui/Container";
import { siteConfig } from "@/app/content/site";

export function Hero() {
  return (
    <section
      aria-labelledby="hero-heading"
      className="relative overflow-hidden border-b border-border bg-[#1e1b18] py-20 text-[#faf7f4] md:py-28 lg:py-32"
    >
      <Image
        src="/brand/hero-salon.webp"
        alt="Warm-lit Cured by Pat nail studio workstation"
        fill
        priority
        sizes="100vw"
        className="object-cover object-center"
      />

      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-[#1e1b18]/85 via-[#1e1b18]/70 to-[#1e1b18]/55"
      />

      <Container className="relative z-10">
        <div className="max-w-2xl space-y-6">
          <div className="flex items-center gap-4">
            <p className="text-xs font-semibold tracking-[0.18em] text-[#f2ece6] uppercase">
              Nail Tech Salon
            </p>
            <span
              aria-hidden="true"
              className="h-px w-16 bg-[#f2ece6]/40 sm:w-24"
            />
          </div>

          <h1
            id="hero-heading"
            className="font-serif text-5xl leading-[1.05] font-semibold tracking-[-0.02em] text-[#faf7f4] sm:text-6xl lg:text-7xl"
          >
            Cured <em className="font-normal italic">by</em> Pat
          </h1>

          <p className="font-serif text-xl italic text-[#f2ece6] sm:text-2xl">
            {siteConfig.tagline}
          </p>

          <p className="max-w-xl text-base leading-relaxed text-[#f2ece6]/90">
            {siteConfig.intro}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <BookingButton location="hero" />
            <a
              href="#technicians"
              className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[#faf7f4]/40 bg-[#1e1b18]/50 px-6 py-2.5 text-sm font-semibold text-[#faf7f4] backdrop-blur-xs transition-colors hover:bg-[#faf7f4]/15"
            >
              Explore the sets
            </a>
          </div>
        </div>
      </Container>
    </section>
  );
}
