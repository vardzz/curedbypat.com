import { BookingButton } from "@/app/components/ui/BookingButton";
import { Container } from "@/app/components/ui/Container";
import { siteConfig } from "@/app/content/site";

export function Hero() {
  return (
    <section
      aria-labelledby="hero-heading"
      className="border-b border-border bg-surface py-16 md:py-24"
    >
      <Container>
        <div className="max-w-2xl space-y-6">
          <p className="text-xs font-semibold tracking-[0.14em] text-ink-muted uppercase">
            {siteConfig.name}
          </p>
          <h1
            id="hero-heading"
            className="font-serif text-[2.5rem] leading-[1.08] font-semibold tracking-[-0.02em] text-ink sm:text-6xl"
          >
            {siteConfig.tagline}
          </h1>
          <p className="text-base leading-relaxed text-ink-muted sm:text-lg">
            {siteConfig.intro}
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <BookingButton location="hero" />
            <a
              href="#technicians"
              className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-border bg-surface px-6 py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-surface-muted"
            >
              Meet your nailtechs
            </a>
          </div>
        </div>
      </Container>
    </section>
  );
}
