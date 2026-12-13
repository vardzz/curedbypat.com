import { ChevronDown } from "lucide-react";
import { Container } from "@/app/components/ui/Container";
import { SectionHeading } from "@/app/components/ui/SectionHeading";
import { faqItems } from "@/app/content/faq";

export function Faq() {
  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="border-border border-t py-14 md:py-20"
    >
      <Container className="space-y-8">
        <SectionHeading
          id="faq-heading"
          eyebrow="FAQ"
          title="Frequently asked questions"
        />
        <div className="space-y-3">
          {faqItems.map((item) => (
            <details
              key={item.id}
              className="group border-border bg-surface shadow-card rounded-lg border"
            >
              <summary className="text-ink flex min-h-[44px] cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-base font-semibold sm:px-6">
                <span>{item.question}</span>
                <ChevronDown
                  aria-hidden="true"
                  className="text-ink-muted h-5 w-5 shrink-0 transition-transform duration-200 group-open:rotate-180"
                />
              </summary>
              <p className="border-border text-ink-muted border-t px-5 py-4 text-sm leading-relaxed sm:px-6 sm:text-base">
                {item.answer}
              </p>
            </details>
          ))}
        </div>
      </Container>
    </section>
  );
}
