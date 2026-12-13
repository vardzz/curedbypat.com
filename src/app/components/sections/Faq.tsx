import { ChevronDown } from "lucide-react";
import { Container } from "@/app/components/ui/Container";
import { SectionHeading } from "@/app/components/ui/SectionHeading";
import { faqItems } from "@/app/content/faq";

export function Faq() {
  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="border-t border-border py-14 md:py-20"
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
              className="group rounded-lg border border-border bg-surface shadow-card"
            >
              <summary className="flex min-h-[44px] cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-base font-semibold text-ink sm:px-6">
                <span>{item.question}</span>
                <ChevronDown
                  aria-hidden="true"
                  className="h-5 w-5 shrink-0 text-ink-muted transition-transform duration-200 group-open:rotate-180"
                />
              </summary>
              <p className="border-t border-border px-5 py-4 text-sm leading-relaxed text-ink-muted sm:px-6 sm:text-base">
                {item.answer}
              </p>
            </details>
          ))}
        </div>
      </Container>
    </section>
  );
}
