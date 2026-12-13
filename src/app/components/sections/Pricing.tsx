import { Container } from "@/app/components/ui/Container";
import { PriceRow } from "@/app/components/ui/PriceRow";
import { SectionHeading } from "@/app/components/ui/SectionHeading";
import { services } from "@/app/content/services";
import { formatPeso } from "@/app/lib/format";

export function Pricing() {
  return (
    <section
      id="pricing"
      aria-labelledby="pricing-heading"
      className="border-border bg-surface-muted/50 border-t py-14 md:py-20"
    >
      <Container className="space-y-8">
        <SectionHeading
          id="pricing-heading"
          eyebrow="Service Menu"
          title="Services & starting rates"
          subtitle="All prices listed are starting rates for a plain set. Final price depends on nail length, design complexity, and add-ons."
        />
        <ul className="divide-border border-border bg-surface shadow-card divide-y rounded-lg border">
          {services.map((service) => (
            <PriceRow
              key={service.id}
              label={service.name}
              note={service.note}
              priceText={
                service.startingPrice !== undefined
                  ? `Starts at ${formatPeso(service.startingPrice)}`
                  : "Individually quoted"
              }
            />
          ))}
        </ul>
      </Container>
    </section>
  );
}
