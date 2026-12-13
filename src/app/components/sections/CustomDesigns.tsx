import { BookingButton } from "@/app/components/ui/BookingButton";
import { Container } from "@/app/components/ui/Container";
import { SectionHeading } from "@/app/components/ui/SectionHeading";
import { siteConfig } from "@/app/content/site";

export function CustomDesigns() {
  const { customDesigns } = siteConfig;

  return (
    <section
      id="custom-designs"
      aria-labelledby="custom-designs-heading"
      className="border-t border-border py-14 md:py-20"
    >
      <Container>
        <div className="flex flex-col justify-between gap-8 rounded-lg border border-border bg-surface p-6 shadow-card sm:p-10 md:flex-row md:items-center">
          <div className="space-y-3">
            <SectionHeading
              id="custom-designs-heading"
              eyebrow="Custom Nail Art"
              title={customDesigns.heading}
              subtitle={customDesigns.body}
            />
            <p className="inline-block rounded-sm bg-accent-soft px-3 py-1 text-xs font-semibold text-accent">
              {customDesigns.note}
            </p>
          </div>
          <div className="shrink-0">
            <BookingButton
              label={customDesigns.ctaLabel}
              location="custom-designs"
            />
          </div>
        </div>
      </Container>
    </section>
  );
}
