import { Container } from "@/app/components/ui/Container";
import { pricingNotes } from "@/app/content/notes";

export function Notes() {
  return (
    <section
      id="notes"
      aria-labelledby="notes-heading"
      className="border-t border-[#2b1b12]/10 bg-[#faf6f0] py-16 md:py-24"
    >
      <Container>
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="space-y-3 lg:col-span-4">
            <div className="flex items-center gap-3">
              <span aria-hidden="true" className="h-px w-10 bg-[#2b1b12]/25" />
              <p className="text-[11px] font-semibold tracking-[0.22em] text-[#6b5747] uppercase">
                Before You Book
              </p>
            </div>
            <h2
              id="notes-heading"
              className="font-serif text-4xl leading-[1.1] font-medium tracking-[-0.015em] text-[#2b1b12]"
            >
              Important{" "}
              <em className="font-normal text-[#7a4e36] italic">notes</em>
            </h2>
            <p className="font-serif text-base leading-relaxed text-[#5c493a] italic">
              A quick guide to how our starting rates and appointment quotes
              work.
            </p>
          </div>

          <ol className="divide-y divide-[#2b1b12]/12 border-y border-[#2b1b12]/12 lg:col-span-8">
            {pricingNotes.map((note, index) => (
              <li
                key={note}
                className="flex items-baseline gap-5 py-5 sm:gap-8 sm:py-6"
              >
                <span className="shrink-0 font-serif text-lg font-medium text-[#7a4e36] tabular-nums">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <p className="text-sm leading-relaxed text-[#2b1b12] sm:text-base">
                  {note}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </Container>
    </section>
  );
}
