import { Container } from "@/app/components/ui/Container";
import { SectionHeading } from "@/app/components/ui/SectionHeading";
import { faqItems } from "@/app/content/faq";
import { pricingNotes, removalNotice } from "@/app/content/notes";
import { removalItems } from "@/app/content/removal";
import { siteConfig } from "@/app/content/site";
import { technicians } from "@/app/content/technicians";
import { formatPeso } from "@/app/lib/format";

export default function Home() {
  return (
    <main className="py-14 md:py-20">
      <Container className="space-y-16">
        <section aria-labelledby="content-check-heading" className="space-y-4">
          <SectionHeading
            id="content-check-heading"
            eyebrow="Phase 3 Checkpoint"
            title={siteConfig.name}
            subtitle={siteConfig.tagline}
          />
          <p className="max-w-2xl text-base text-ink-muted">
            {siteConfig.intro}
          </p>
        </section>

        <section aria-labelledby="techs-dump-heading" className="space-y-6">
          <SectionHeading
            id="techs-dump-heading"
            eyebrow="Nailtechs"
            title="Meet your nailtechs"
          />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {technicians.map((tech) => (
              <article
                key={tech.id}
                className="flex flex-col justify-between rounded-lg border border-border bg-surface p-6 shadow-card"
              >
                <div className="space-y-3">
                  <p className="text-xs font-semibold tracking-[0.14em] text-ink-muted uppercase">
                    {tech.title}
                  </p>
                  <h3 className="font-serif text-2xl font-semibold text-ink">
                    {tech.name}
                  </h3>
                  <ul className="space-y-1 text-sm text-ink-muted">
                    {tech.specialties.map((item) => (
                      <li key={item}>• {item}</li>
                    ))}
                  </ul>
                </div>
                <div className="mt-6 border-t border-border pt-4">
                  <p className="text-sm font-semibold text-ink">
                    Starts at {formatPeso(tech.startingPrice)}
                  </p>
                  {tech.priceLabel ? (
                    <p className="text-xs text-ink-muted">{tech.priceLabel}</p>
                  ) : null}
                </div>
              </article>
            ))}
          </div>
        </section>

        <section aria-labelledby="removal-dump-heading" className="space-y-4">
          <SectionHeading
            id="removal-dump-heading"
            eyebrow="Removal"
            title="Removal Services"
            subtitle={removalNotice}
          />
          <ul className="divide-y divide-border rounded-lg border border-border bg-surface shadow-card">
            {removalItems.map((item) => (
              <li
                key={item.id}
                className="flex items-center justify-between px-6 py-4 text-sm"
              >
                <span className="font-medium text-ink">{item.label}</span>
                <span className="font-semibold text-ink">
                  {formatPeso(item.price)}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="notes-faq-heading" className="grid gap-8 md:grid-cols-2">
          <div className="space-y-4">
            <SectionHeading
              id="notes-faq-heading"
              eyebrow="Notes"
              title="Pricing Notes"
            />
            <ul className="space-y-2 text-sm text-ink-muted">
              {pricingNotes.map((note) => (
                <li key={note}>• {note}</li>
              ))}
            </ul>
          </div>
          <div className="space-y-4">
            <SectionHeading eyebrow="FAQ" title="Common Questions" />
            <div className="space-y-3">
              {faqItems.map((item) => (
                <details
                  key={item.id}
                  className="rounded-md border border-border bg-surface p-4"
                >
                  <summary className="cursor-pointer text-sm font-semibold text-ink">
                    {item.question}
                  </summary>
                  <p className="mt-2 text-sm text-ink-muted">{item.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </Container>
    </main>
  );
}
