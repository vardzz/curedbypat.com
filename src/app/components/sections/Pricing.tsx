import Image from "next/image";
import { Container } from "@/app/components/ui/Container";
import { services } from "@/app/content/services";
import { siteConfig } from "@/app/content/site";
import { formatPeso } from "@/app/lib/format";

export function Pricing() {
  return (
    <section
      id="pricing"
      aria-labelledby="pricing-heading"
      className="relative border-t border-[#2b1b12]/15 bg-[#3a271c] bg-[url('/brand/gingham.webp')] bg-[length:280px_auto] py-16 md:py-24"
    >
      <Container>
        <div className="mx-auto max-w-4xl rounded-3xl border border-[#2b1b12]/12 bg-[#faf6f0] px-5 py-12 text-[#2b1b12] shadow-[0_24px_60px_rgba(30,27,24,0.28)] sm:px-10 sm:py-16">
          {/* Carrd-inspired signature header */}
          <div className="mx-auto max-w-xl text-center">
            <p className="font-carrd-script text-2xl leading-relaxed text-[#400000] sm:text-4xl">
              Service Menu &amp; Pricing
            </p>
            <h2
              id="pricing-heading"
              className="mt-3 font-display text-xs font-bold tracking-[0.28em] text-[#400000] uppercase"
            >
              {siteConfig.name}
            </h2>
            <p className="mt-5 font-serif text-base leading-relaxed text-[#5c493a] italic sm:text-lg">
              All prices listed are starting rates for a plain set. Final price
              depends on nail length, design complexity, and add-ons.
            </p>
          </div>

          {/* Editorial ledger rows */}
          <ul className="mt-10 divide-y divide-[#2b1b12]/12 border-y border-[#2b1b12]/12">
            {services.map((service) => (
              <li
                key={service.id}
                className="flex flex-col gap-4 py-5 sm:flex-row sm:items-center sm:gap-6 sm:py-6"
              >
                {service.image ? (
                  <div className="relative h-32 w-full shrink-0 overflow-hidden rounded-xl bg-[#eadccb] sm:h-24 sm:w-40">
                    <Image
                      src={service.image}
                      alt={service.imageAlt ?? service.name}
                      fill
                      sizes="(max-width: 640px) 100vw, 160px"
                      className="object-cover"
                    />
                  </div>
                ) : null}

                <div className="flex-1">
                  <h3 className="font-serif text-xl leading-snug font-medium text-[#2b1b12] sm:text-[1.4rem]">
                    {service.name}
                    {service.subtitle ? (
                      <>
                        {" "}
                        <em className="text-base font-normal text-[#5c493a] italic">
                          {service.subtitle}
                        </em>
                      </>
                    ) : null}
                  </h3>
                  {service.note ? (
                    <p className="mt-1 text-xs leading-relaxed text-[#6b5747] sm:text-sm">
                      {service.note}
                    </p>
                  ) : null}
                </div>

                <div className="flex shrink-0 flex-col sm:w-44 sm:text-right">
                  {service.startingPrice !== undefined ? (
                    <>
                      <span className="text-[11px] font-semibold tracking-[0.14em] text-[#6b5747] uppercase">
                        Starts at
                      </span>
                      <span className="font-serif text-2xl leading-tight font-semibold text-[#2b1b12] sm:text-[1.85rem]">
                        {formatPeso(service.startingPrice)}
                      </span>
                      {service.priceNote ? (
                        <span className="mt-1 text-[11px] leading-snug text-[#6b5747]">
                          {service.priceNote}
                        </span>
                      ) : null}
                    </>
                  ) : (
                    <>
                      <span className="text-[11px] font-semibold tracking-[0.14em] text-[#6b5747] uppercase">
                        Individually
                      </span>
                      <span className="font-serif text-2xl leading-tight font-semibold text-[#2b1b12] sm:text-[1.85rem]">
                        Quoted
                      </span>
                    </>
                  )}
                </div>
              </li>
            ))}
          </ul>

          {/* Bottom ornament */}
          <div
            aria-hidden="true"
            className="mx-auto mt-10 flex max-w-xs items-center gap-4"
          >
            <span className="h-px flex-1 bg-[#2b1b12]/20" />
            <span className="text-xs text-[#7a4e36]">&#10022;</span>
            <span className="h-px flex-1 bg-[#2b1b12]/20" />
          </div>
        </div>
      </Container>
    </section>
  );
}
