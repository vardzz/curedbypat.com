import Image from "next/image";
import { BookingButton } from "@/app/components/ui/BookingButton";
import { formatPeso } from "@/app/lib/format";
import type { Technician } from "@/app/lib/types";

type TechnicianCardProps = {
  technician: Technician;
};

export function TechnicianCard({ technician }: TechnicianCardProps) {
  const isAly = technician.id === "aly";

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-[#2b1b12]/10 bg-[#faf6f0] shadow-[0_8px_24px_rgba(43,27,18,0.06)]">
      {/* Top nail showcase image */}
      <div className="relative h-44 w-full shrink-0 overflow-hidden bg-[#eadccb]">
        {technician.photo ? (
          <Image
            src={technician.photo}
            alt={`${technician.name} nail work showcase`}
            fill
            quality={100}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover"
          />
        ) : null}
      </div>

      {/* Card body */}
      <div className="flex flex-1 flex-col justify-between px-5 pt-4 pb-6">
        <div>
          <span className="inline-block rounded-full border border-[#2b1b12]/18 bg-[#faf6f0] px-3 py-1 text-[10px] font-semibold tracking-[0.12em] text-[#5c493a] uppercase">
            {technician.title}
          </span>

          <h3 className="mt-3 font-serif text-[1.65rem] leading-tight font-medium text-[#2b1b12]">
            {isAly ? (
              <>
                Miss <em className="font-normal italic">Aly</em>
              </>
            ) : (
              technician.name
            )}
          </h3>

          <ul className="mt-3 space-y-1.5 text-sm text-[#4a3628]">
            {technician.specialties.map((specialty) => (
              <li key={specialty} className="flex items-start gap-2">
                <span aria-hidden="true" className="text-[#8c5e4a]">
                  •
                </span>
                <span>{specialty}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-6 space-y-3.5 border-t border-[#2b1b12]/10 pt-4">
          <p className="text-sm text-[#4a3628]">
            Starts at{" "}
            <strong className="font-semibold text-[#2b1b12]">
              {formatPeso(technician.startingPrice)}
            </strong>
          </p>
          <BookingButton
            variant="dark"
            label={`Book with ${technician.name}`}
            showArrow
            query={`tech=${technician.id}`}
            location={`tech-${technician.id}`}
            className="w-full whitespace-nowrap px-4 text-xs sm:text-sm"
          />
        </div>
      </div>
    </article>
  );
}
