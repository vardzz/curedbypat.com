import { Container } from "@/app/components/ui/Container";
import { SectionHeading } from "@/app/components/ui/SectionHeading";
import { pricingNotes } from "@/app/content/notes";

export function Notes() {
  return (
    <section
      id="notes"
      aria-labelledby="notes-heading"
      className="border-t border-border bg-surface-muted/50 py-14 md:py-20"
    >
      <Container className="space-y-8">
        <SectionHeading
          id="notes-heading"
          eyebrow="Before You Book"
          title="Important pricing notes"
        />
        <ul className="space-y-3 rounded-lg border border-border bg-surface p-6 shadow-card sm:p-8">
          {pricingNotes.map((note) => (
            <li
              key={note}
              className="flex items-start gap-3 text-sm leading-relaxed text-ink-muted sm:text-base"
            >
              <span aria-hidden="true" className="mt-0.5 font-bold text-accent">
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
