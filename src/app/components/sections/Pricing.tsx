import Image from "next/image";
import { Container } from "@/app/components/ui/Container";
import { services } from "@/app/content/services";
import { formatPeso } from "@/app/lib/format";

export function Pricing() {
  return (
    <section
      id="pricing"
      aria-labelledby="pricing-heading"
      className="relative overflow-hidden border-t border-[#2b1b12]/10 bg-gradient-to-b from-[#efe3d3] via-[#eadccb] to-[#e6d6c3] py-16 text-[#2b1b12] md:py-24"
    >
      {/* Left & right gingham borders */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-3 bg-[url('/brand/gingham.webp')] bg-[length:100%_auto] bg-repeat-y opacity-90 sm:w-7 lg:w-11"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-3 bg-[url('/brand/gingham.webp')] bg-[length:100%_auto] bg-repeat-y opacity-90 sm:w-7 lg:w-11"
      />

      <Container className="relative z-10 px-6 sm:px-12 lg:px-16">
        {/* Centered header */}
        <div className="mx-auto max-w-xl text-center">
          <div className="flex items-center justify-center gap-4">
            <span
              aria-hidden="true"
              className="h-px w-12 bg-[#2b1b12]/30 sm:w-20"
            />
            <p className="text-[11px] font-semibold tracking-[0.26em] text-[#4a3628] uppercase">
              Service Menu
            </p>
            <span
              aria-hidden="true"
              className="h-px w-12 bg-[#2b1b12]/30 sm:w-20"
            />
          </div>

          <h2
            id="pricing-heading"
            className="mt-4 font-serif text-4xl leading-[1.05] font-medium tracking-[-0.015em] text-[#2b1b12] sm:text-5xl lg:text-[3.5rem]"
          >
            Services &amp;
            <br />
            Starting Rates
          </h2>

          <p className="mt-4 font-serif text-base leading-relaxed text-[#4a3628] italic sm:text-lg">
            All prices listed are starting rates for a plain set.
            <br className="hidden sm:inline" /> Final price depends on nail
            length, design complexity, and add-ons.
          </p>
        </div>

        {/* Service rows */}
        <ul className="mx-auto mt-10 max-w-3xl space-y-4">
          {services.map((service) => (
            <li
              key={service.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-[#2b1b12]/12 bg-[#e8d8c6]/85 shadow-sm backdrop-blur-[2px] sm:flex-row sm:items-stretch"
            >
              {service.image ? (
                <div className="relative h-36 w-full shrink-0 bg-[#dfd0be] sm:h-auto sm:min-h-[124px] sm:w-44 md:w-48">
                  <Image
                    src={service.image}
                    alt={service.imageAlt ?? service.name}
                    fill
                    sizes="(max-width: 640px) 100vw, 192px"
                    className="object-cover"
                  />
                </div>
              ) : null}

              <div className="flex flex-1 flex-col justify-center px-5 py-4 sm:px-6 sm:py-5">
                <h3 className="font-serif text-xl leading-snug font-medium text-[#2b1b12] sm:text-[1.35rem]">
                  {service.name}
                  {service.subtitle ? (
                    <>
                      <br />
                      <em className="text-base font-normal text-[#4a3628] italic">
                        {service.subtitle}
                      </em>
                    </>
                  ) : null}
                </h3>
                {service.note ? (
                  <p className="mt-2 text-xs text-[#4a3628]/85">
                    {service.note}
                  </p>
                ) : null}
              </div>

              <div
                aria-hidden="true"
                className="mx-5 h-px bg-[#2b1b12]/15 sm:mx-0 sm:my-4 sm:h-auto sm:w-px"
              />

              <div className="flex shrink-0 flex-col justify-center px-5 py-3 sm:w-44 sm:px-6 sm:py-5">
                {service.startingPrice !== undefined ? (
                  <>
                    <span className="text-xs font-medium text-[#4a3628]">
                      Starts at
                    </span>
                    <span className="font-serif text-2xl leading-tight font-semibold text-[#2b1b12] sm:text-[1.85rem]">
                      {formatPeso(service.startingPrice)}
                    </span>
                    {service.priceNote ? (
                      <span className="mt-1 text-[11px] leading-snug text-[#4a3628]/85">
                        {service.priceNote}
                      </span>
                    ) : null}
                  </>
                ) : (
                  <>
                    <span className="text-xs font-medium text-[#4a3628]">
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
          className="mx-auto mt-10 flex max-w-3xl items-center gap-4"
        >
          <span className="h-px flex-1 bg-[#2b1b12]/25" />
          <span className="text-xs text-[#2b1b12]/70">&#10022;</span>
          <span className="h-px flex-1 bg-[#2b1b12]/25" />
        </div>
      </Container>
    </section>
  );
}
