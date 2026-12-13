import { Container } from "@/app/components/ui/Container";
import { PriceRow } from "@/app/components/ui/PriceRow";
import { SectionHeading } from "@/app/components/ui/SectionHeading";
import { removalNotice } from "@/app/content/notes";
import { removalItems } from "@/app/content/removal";
import { formatPeso } from "@/app/lib/format";

export function Removal() {
  return (
    <section
      id="removal"
      aria-labelledby="removal-heading"
      className="border-t border-border py-14 md:py-20"
    >
      <Container className="space-y-8">
        <SectionHeading
          id="removal-heading"
          eyebrow="Soak-off & Removal"
          title="Removal services"
          subtitle={removalNotice}
        />
        <ul className="divide-y divide-border rounded-lg border border-border bg-surface shadow-card">
          {removalItems.map((item) => (
            <PriceRow
              key={item.id}
              label={item.label}
              priceText={formatPeso(item.price)}
            />
          ))}
        </ul>
      </Container>
    </section>
  );
}
