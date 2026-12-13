import { BookingButton } from "@/app/components/ui/BookingButton";
import { Container } from "@/app/components/ui/Container";
import { SectionHeading } from "@/app/components/ui/SectionHeading";
import { siteConfig } from "@/app/content/site";

export function FinalCta() {
  const { finalCta } = siteConfig;

  return (
    <section
      id="book"
      aria-labelledby="final-cta-heading"
      className="border-border bg-accent-soft/60 border-t py-16 md:py-24"
    >
      <Container className="flex flex-col items-center space-y-6 text-center">
        <SectionHeading
          id="final-cta-heading"
          align="center"
          eyebrow="Appointments"
          title={finalCta.heading}
          subtitle={finalCta.body}
        />
        <BookingButton location="final-cta" />
      </Container>
    </section>
  );
}
