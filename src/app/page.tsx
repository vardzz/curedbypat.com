import { Container } from "@/app/components/ui/Container";
import { SectionHeading } from "@/app/components/ui/SectionHeading";

const SWATCHES = [
  { name: "bg", hex: "#FAF7F4", className: "bg-bg border border-border" },
  { name: "surface", hex: "#FFFFFF", className: "bg-surface border border-border" },
  {
    name: "surface-muted",
    hex: "#F2ECE6",
    className: "bg-surface-muted border border-border",
  },
  { name: "ink", hex: "#1E1B18", className: "bg-ink" },
  { name: "ink-muted", hex: "#5C534B", className: "bg-ink-muted" },
  { name: "border", hex: "#E5DDD5", className: "bg-border" },
  { name: "accent", hex: "#8C5E4A", className: "bg-accent" },
  { name: "accent-hover", hex: "#734B3A", className: "bg-accent-hover" },
  {
    name: "accent-soft",
    hex: "#F5EAE4",
    className: "bg-accent-soft border border-border",
  },
] as const;

export default function Home() {
  return (
    <main className="py-14 md:py-20">
      <Container className="space-y-16">
        <section aria-labelledby="tokens-heading" className="space-y-6">
          <SectionHeading
            id="tokens-heading"
            eyebrow="Phase 2 Checkpoint"
            title="Cured by Pat Design Tokens"
            subtitle="Placeholder warm neutral palette, Cormorant Garamond serif headings, and Plus Jakarta Sans body typography."
          />

          <div className="flex flex-wrap gap-3">
            <a
              href="#swatches"
              className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-accent px-6 py-2.5 text-sm font-semibold text-on-accent transition-colors hover:bg-accent-hover"
            >
              Primary CTA
            </a>
            <a
              href="#type-scale"
              className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-border bg-surface px-6 py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-surface-muted"
            >
              Secondary CTA
            </a>
          </div>
        </section>

        <section
          id="type-scale"
          aria-labelledby="type-scale-heading"
          className="space-y-6 rounded-lg border border-border bg-surface p-6 shadow-card sm:p-8"
        >
          <SectionHeading
            id="type-scale-heading"
            eyebrow="Typography"
            title="Type Scale"
          />
          <div className="space-y-4">
            <h1 className="font-serif text-[2.5rem] leading-[1.08] font-semibold tracking-[-0.02em] sm:text-6xl">
              Hero H1 — Thoughtfully detailed.
            </h1>
            <h2 className="font-serif text-3xl leading-[1.15] font-semibold tracking-[-0.015em] sm:text-4xl">
              Section H2 — Meet your nailtechs
            </h2>
            <h3 className="font-serif text-[1.375rem] leading-[1.25] font-semibold tracking-[-0.01em] sm:text-2xl">
              Card H3 — Russian Manicure &amp; BIAB Overlay
            </h3>
            <p className="text-xs font-semibold tracking-[0.14em] text-ink-muted uppercase">
              Eyebrow — Master Nail Tech
            </p>
            <p className="text-base text-ink">
              Body — All prices are starting rates; final price depends on
              length, design complexity, and add-ons.
            </p>
            <p className="text-sm text-ink-muted">
              Small / Note — Removal must be declared in advance so enough time
              is allotted.
            </p>
          </div>
        </section>

        <section
          id="swatches"
          aria-labelledby="swatches-heading"
          className="space-y-6"
        >
          <SectionHeading
            id="swatches-heading"
            eyebrow="Palette"
            title="Color Swatches"
          />
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {SWATCHES.map((swatch) => (
              <div
                key={swatch.name}
                className="overflow-hidden rounded-md border border-border bg-surface shadow-card"
              >
                <div className={`h-16 w-full ${swatch.className}`} />
                <div className="p-3">
                  <p className="text-sm font-semibold text-ink">
                    {swatch.name}
                  </p>
                  <p className="font-mono text-xs text-ink-muted">
                    {swatch.hex}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </Container>
    </main>
  );
}
