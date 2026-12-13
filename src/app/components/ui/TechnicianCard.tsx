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
    <article className="flex flex-col justify-between rounded-lg border border-border bg-surface p-6 shadow-card">
      <div className="space-y-4">
        <div className="flex items-center gap-4">
          {technician.photo ? (
            <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full border border-border bg-surface-muted">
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
              className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border border-border bg-accent-soft font-serif text-xl font-semibold text-accent"
            >
              {getInitials(technician.name)}
            </div>
          )}

          <div>
            <span className="inline-block rounded-sm bg-surface-muted px-2 py-0.5 text-[11px] font-semibold tracking-[0.1em] text-ink-muted uppercase">
              {technician.title}
            </span>
            <h3 className="mt-1 font-serif text-[1.375rem] leading-[1.25] font-semibold tracking-[-0.01em] text-ink sm:text-2xl">
              {technician.name}
            </h3>
          </div>
        </div>

        <ul className="space-y-1.5 text-sm text-ink-muted">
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

      <div className="mt-6 space-y-4 border-t border-border pt-4">
        <div>
          <p className="text-sm font-semibold text-ink">
            Starts at {formatPeso(technician.startingPrice)}
          </p>
          {technician.priceLabel ? (
            <p className="text-xs text-ink-muted">{technician.priceLabel}</p>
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
