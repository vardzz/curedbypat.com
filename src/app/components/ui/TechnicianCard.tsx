import Image from "next/image";
import { BookingButton } from "@/app/components/ui/BookingButton";
import { formatPeso } from "@/app/lib/format";
import type { Technician } from "@/app/lib/types";

type TechnicianCardProps = {
  technician: Technician;
};

function getInitials(name: string): string {
  return name
    .replace(/^Miss\s+/i, "")
    .split(/\s+/)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("")
    .slice(0, 2);
}

export function TechnicianCard({ technician }: TechnicianCardProps) {
  return (
    <article className="border-border bg-surface shadow-card flex flex-col justify-between rounded-lg border p-6">
      <div className="space-y-4">
        <div className="flex items-center gap-4">
          {technician.photo ? (
            <div className="border-border bg-surface-muted relative h-16 w-16 shrink-0 overflow-hidden rounded-full border">
              <Image
                src={technician.photo}
                alt={technician.name}
                fill
                sizes="64px"
                className="object-cover"
              />
            </div>
          ) : (
            <div
              aria-hidden="true"
              className="border-border bg-accent-soft text-accent flex h-16 w-16 shrink-0 items-center justify-center rounded-full border font-serif text-xl font-semibold"
            >
              {getInitials(technician.name)}
            </div>
          )}

          <div>
            <span className="bg-surface-muted text-ink-muted inline-block rounded-sm px-2 py-0.5 text-[11px] font-semibold tracking-[0.1em] uppercase">
              {technician.title}
            </span>
            <h3 className="text-ink mt-1 font-serif text-[1.375rem] leading-[1.25] font-semibold tracking-[-0.01em] sm:text-2xl">
              {technician.name}
            </h3>
          </div>
        </div>

        <ul className="text-ink-muted space-y-1.5 text-sm">
          {technician.specialties.map((specialty) => (
            <li key={specialty} className="flex items-start gap-2">
              <span aria-hidden="true" className="text-accent">
                •
              </span>
              <span>{specialty}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="border-border mt-6 space-y-4 border-t pt-4">
        <div>
          <p className="text-ink text-sm font-semibold">
            Starts at {formatPeso(technician.startingPrice)}
          </p>
          {technician.priceLabel ? (
            <p className="text-ink-muted text-xs">{technician.priceLabel}</p>
          ) : null}
        </div>
        <BookingButton
          variant="secondary"
          label={`Book with ${technician.name}`}
          location={`tech-${technician.id}`}
          className="w-full"
        />
      </div>
    </article>
  );
}
