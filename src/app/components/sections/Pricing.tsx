import Image from "next/image";
import { Container } from "@/app/components/ui/Container";
import { services } from "@/app/content/services";
import { formatPeso } from "@/app/lib/format";

export function Pricing() {
  return (
    <section
      id="pricing"
      aria-labelledby="pricing-heading"
      className="relative overflow-hidden border-t border-[#2b1b12]/10 bg-gradient-to-b from-[#f1e6d8] via-[#eadccb] to-[#e4d5c1] py-16 text-[#2b1b12] md:py-24"
    >
      {/* Subtle architectural wall molding panels */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-10 inset-y-8 mx-auto hidden max-w-5xl border border-[#cbb79f]/35 md:block"
      >
        <div className="absolute inset-4 border border-[#cbb79f]/25" />
      </div>

      {/* Soft diagonal window sunlight shadows (top-left) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-10 -left-10 h-96 w-96 opacity-35"
        style={{
          backgroundImage:
            "repeating-linear-gradient(128deg, transparent 0px, transparent 22px, rgba(110, 82, 58, 0.16) 22px, rgba(110, 82, 58, 0.16) 40px)",
          maskImage:
            "radial-gradient(ellipse at top left, black 25%, transparent 72%)",
          WebkitMaskImage:
            "radial-gradient(ellipse at top left, black 25%, transparent 72%)",
        }}
      />

      {/* Left & right checkered gingham borders */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-4 border-r border-[#2b1b12]/15 bg-[url('/brand/gingham.webp')] bg-[length:240px_auto] bg-repeat-y sm:w-9 lg:w-14"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 z-10 w-4 border-l border-[#2b1b12]/15 bg-[url('/brand/gingham.webp')] bg-[length:240px_auto] bg-repeat-y sm:w-9 lg:w-14"
      />

      {/* Warm brass wall sconce lamp (top-right) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-10 right-6 z-10 hidden sm:right-12 sm:block lg:top-14 lg:right-20"
      >
        <div className="relative h-44 w-28">
          <div className="absolute -top-6 -left-8 h-40 w-40 rounded-full bg-[#ffdf9e]/45 blur-2xl" />
          <svg
            viewBox="0 0 120 200"
            className="relative h-full w-full drop-shadow-md"
            fill="none"
          >
            <defs>
              <linearGradient id="shadeGlow" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FFFBF2" />
                <stop offset="65%" stopColor="#F9E5BD" />
                <stop offset="100%" stopColor="#F1C98A" />
              </linearGradient>
              <linearGradient id="brassMetal" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#7C5A2B" />
                <stop offset="45%" stopColor="#C89F5D" />
                <stop offset="100%" stopColor="#6A4A21" />
              </linearGradient>
            </defs>
            {/* Lampshade */}
            <path
              d="M34 16 L86 16 L98 76 L22 76 Z"
              fill="url(#shadeGlow)"
              stroke="#E5C89B"
              strokeWidth="1.5"
            />
            {/* Brass stem & arm */}
            <rect
              x="56"
              y="76"
              width="8"
              height="82"
              rx="3"
              fill="url(#brassMetal)"
            />
            <rect
              x="58"
              y="106"
              width="38"
              height="7"
              rx="3"
              fill="url(#brassMetal)"
            />
            {/* Wall mount backplate */}
            <circle cx="96" cy="110" r="18" fill="url(#brassMetal)" />
            <circle cx="96" cy="110" r="13" fill="#8C6635" opacity="0.45" />
            {/* Finial */}
            <circle cx="60" cy="162" r="5" fill="url(#brassMetal)" />
          </svg>
        </div>
      </div>

      {/* Blurred amber leaves & blossoms (bottom-left) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-6 left-2 z-10 h-52 w-52 opacity-85 blur-[2.5px] sm:left-6 lg:left-10"
      >
        <svg viewBox="0 0 220 220" className="h-full w-full" fill="none">
          <path
            d="M12 210 C42 150 68 110 112 64"
            stroke="#5E3A1E"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <path
            d="M50 175 C85 152 120 144 168 136"
            stroke="#5E3A1E"
            strokeWidth="3"
            strokeLinecap="round"
          />
          {/* Blurred warm blossoms */}
          <circle cx="96" cy="72" r="16" fill="#C9732A" opacity="0.85" />
          <circle cx="116" cy="60" r="13" fill="#DF8E3C" opacity="0.8" />
          <circle cx="78" cy="90" r="14" fill="#B55D1E" opacity="0.8" />
          <circle cx="58" cy="120" r="18" fill="#CF7A2E" opacity="0.85" />
          <circle cx="80" cy="132" r="15" fill="#E39945" opacity="0.75" />
          <circle cx="136" cy="138" r="15" fill="#C26A24" opacity="0.8" />
          <circle cx="158" cy="148" r="13" fill="#DF8F3B" opacity="0.75" />
          <circle cx="38" cy="158" r="19" fill="#B35B1D" opacity="0.85" />
          <circle cx="66" cy="176" r="16" fill="#D58134" opacity="0.8" />
        </svg>
      </div>

      <Container className="relative z-20 px-8 sm:px-14 lg:px-20">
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
              className="flex flex-col overflow-hidden rounded-2xl border border-[#2b1b12]/12 bg-[#e8d8c6]/90 shadow-sm backdrop-blur-[2px] sm:flex-row sm:items-stretch"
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
