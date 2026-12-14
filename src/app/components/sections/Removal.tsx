import Image from "next/image";
import { Container } from "@/app/components/ui/Container";
import { removalNotice } from "@/app/content/notes";
import { removalItems } from "@/app/content/removal";
import { formatPeso } from "@/app/lib/format";

export function Removal() {
  return (
    <section
      id="removal"
      aria-labelledby="removal-heading"
      className="border-t border-[#2b1b12]/10 bg-[#faf6f0] py-16 md:py-24"
    >
      <Container className="space-y-10">
        <div className="max-w-2xl space-y-3">
          <div className="flex items-center gap-3">
            <span aria-hidden="true" className="h-px w-10 bg-[#2b1b12]/25" />
            <p className="text-[11px] font-semibold tracking-[0.22em] text-[#6b5747] uppercase">
              Our Services
            </p>
            <span aria-hidden="true" className="h-px w-10 bg-[#2b1b12]/25" />
          </div>

          <h2
            id="removal-heading"
            className="font-serif text-4xl leading-[1.1] font-medium tracking-[-0.015em] text-[#2b1b12] sm:text-5xl"
          >
            Removal{" "}
            <em className="font-normal text-[#7a4e36] italic">services</em>
          </h2>

          <p className="font-serif text-base leading-relaxed text-[#5c493a] italic sm:text-lg">
            {removalNotice}
          </p>
        </div>

        <ul className="space-y-4">
          {removalItems.map((item) => (
            <li
              key={item.id}
              className="flex flex-col gap-4 rounded-2xl border border-[#2b1b12]/10 bg-[#faf6f0] p-2.5 shadow-[0_6px_20px_rgba(43,27,18,0.05)] sm:flex-row sm:items-center sm:gap-6 sm:p-3"
            >
              {item.image ? (
                <div className="relative h-36 w-full shrink-0 overflow-hidden rounded-xl bg-[#eadccb] sm:h-28 sm:w-52">
                  <Image
                    src={item.image}
                    alt={item.imageAlt ?? item.label}
                    fill
                    sizes="(max-width: 640px) 100vw, 208px"
                    className="object-cover"
                  />
                </div>
              ) : null}

              <div className="flex-1 px-2 sm:px-0">
                <h3 className="font-serif text-xl font-medium text-[#2b1b12] sm:text-2xl">
                  {item.label}
                </h3>
                {item.note ? (
                  <p className="mt-1 text-xs leading-relaxed text-[#6b5747] sm:text-sm">
                    {item.note}
                  </p>
                ) : null}
              </div>

              <div
                aria-hidden="true"
                className="mx-2 h-px bg-[#2b1b12]/12 sm:mx-0 sm:h-14 sm:w-px"
              />

              <p className="shrink-0 px-2 pb-2 font-serif text-xl font-medium text-[#2b1b12] sm:w-28 sm:px-6 sm:pb-0 sm:text-right sm:text-2xl">
                {formatPeso(item.price)}
              </p>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
