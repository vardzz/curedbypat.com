import type { CSSProperties } from "react";
import { ChevronDown } from "lucide-react";
import { Container } from "@/app/components/ui/Container";
import { faqItems } from "@/app/content/faq";

export function Faq() {
  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="bg-[#faf6f0] py-16 md:py-24"
    >
      <Container>
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="space-y-3 lg:col-span-4">
            <div className="flex items-center gap-3">
              <span aria-hidden="true" className="h-px w-10 bg-[#2b1b12]/25" />
              <p className="text-[11px] font-semibold tracking-[0.22em] text-[#6b5747] uppercase">
                FAQ
              </p>
            </div>
            <h2
              id="faq-heading"
              className="font-serif text-4xl leading-[1.1] font-medium tracking-[-0.015em] text-[#2b1b12]"
            >
              Common{" "}
              <em className="font-normal text-[#7a4e36] italic">questions</em>
            </h2>
          </div>

          <div className="divide-y divide-[#2b1b12]/12 border-y border-[#2b1b12]/12 lg:col-span-8">
            {faqItems.map((item, index) => (
              <details
                key={item.id}
                className="group reveal-item py-2"
                style={{ "--stagger-index": index } as CSSProperties}
              >
                <summary className="flex min-h-[48px] cursor-pointer list-none items-center justify-between gap-4 py-3 text-left">
                  <span className="flex items-baseline gap-5 sm:gap-8">
                    <span className="shrink-0 font-serif text-lg font-medium text-[#7a4e36] tabular-nums">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="font-serif text-xl font-medium text-[#2b1b12] sm:text-2xl">
                      {item.question}
                    </span>
                  </span>
                  <ChevronDown
                    aria-hidden="true"
                    className="h-5 w-5 shrink-0 text-[#6b5747] transition-transform duration-200 group-open:rotate-180"
                  />
                </summary>
                <p className="pb-4 pl-10 text-sm leading-relaxed text-[#5c493a] sm:pl-14 sm:text-base">
                  {item.answer}
                </p>
              </details>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
