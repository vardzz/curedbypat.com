import { BookingButton } from "@/app/components/ui/BookingButton";
import { Container } from "@/app/components/ui/Container";
import { siteConfig } from "@/app/content/site";

export function Hero() {
  return (
    <section
      aria-labelledby="hero-heading"
      className="border-border bg-surface border-b py-16 md:py-24"
    >
      <Container>
        <div className="max-w-2xl space-y-6">
          <p className="text-ink-muted text-xs font-semibold tracking-[0.14em] uppercase">
            {siteConfig.name}
          </p>
          <h1
            id="hero-heading"
            className="text-ink font-serif text-[2.5rem] leading-[1.08] font-semibold tracking-[-0.02em] sm:text-6xl"
          >
            {siteConfig.tagline}
          </h1>
          <p className="text-ink-muted text-base leading-relaxed sm:text-lg">
            {siteConfig.intro}
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <BookingButton location="hero" />
            <a
              href="#technicians"
              className="border-border bg-surface text-ink hover:bg-surface-muted inline-flex min-h-[44px] items-center justify-center rounded-full border px-6 py-2.5 text-sm font-semibold transition-colors"
            >
              Meet your nailtechs
            </a>
          </div>
        </div>
      </Container>
    </section>
  );
}
