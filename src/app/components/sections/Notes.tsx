import { Container } from "@/app/components/ui/Container";
import { SectionHeading } from "@/app/components/ui/SectionHeading";
import { pricingNotes } from "@/app/content/notes";

export function Notes() {
  return (
    <section
      id="notes"
      aria-labelledby="notes-heading"
      className="border-border bg-surface-muted/50 border-t py-14 md:py-20"
    >
      <Container className="space-y-8">
        <SectionHeading
          id="notes-heading"
          eyebrow="Before You Book"
          title="Important pricing notes"
        />
        <ul className="border-border bg-surface shadow-card space-y-3 rounded-lg border p-6 sm:p-8">
          {pricingNotes.map((note) => (
            <li
              key={note}
              className="text-ink-muted flex items-start gap-3 text-sm leading-relaxed sm:text-base"
            >
              <span aria-hidden="true" className="text-accent mt-0.5 font-bold">
                •
              </span>
              <span>{note}</span>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
