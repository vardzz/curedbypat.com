import Image from "next/image";
import { Container } from "@/app/components/ui/Container";
import { HeroShowcase } from "@/app/components/ui/HeroShowcase";

export function Hero() {
  return (
    <section
      aria-labelledby="hero-heading"
      className="relative flex min-h-[min(94dvh,760px)] flex-col overflow-hidden bg-[#1e1b18] pt-24 pb-8 text-[#faf7f4] sm:pt-28 sm:pb-10"
    >
      {/* Ambient blurred fill so non-square viewports blend seamlessly */}
      <Image
        src="/brand/hero-salon.webp"
        alt=""
        fill
        aria-hidden="true"
        sizes="100vw"
        className="scale-110 object-cover object-center opacity-45 blur-2xl"
      />

      {/* Full uncropped salon studio image visible across all screen sizes */}
      <Image
        src="/brand/hero-salon.webp"
        alt="Warm-lit Cured by Pat nail studio workstation"
        fill
        priority
        sizes="100vw"
        className="object-contain object-center"
      />

      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-[#1e1b18]/65 via-[#1e1b18]/45 to-[#1e1b18]/65"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-[#1e1b18]/70 via-transparent to-[#1e1b18]/45"
      />

      <Container className="relative z-10 flex flex-1 flex-col">
        <HeroShowcase />
      </Container>
    </section>
  );
}
