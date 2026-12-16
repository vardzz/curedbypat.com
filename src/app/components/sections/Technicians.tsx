import type { CSSProperties } from "react";
import { Container } from "@/app/components/ui/Container";
import { TechnicianCard } from "@/app/components/ui/TechnicianCard";
import { technicians } from "@/app/content/technicians";

export function Technicians() {
  return (
    <section
      id="technicians"
      aria-labelledby="technicians-heading"
      className="bg-[#faf6f0] py-16 md:py-24"
    >
      <Container className="space-y-10">
        <div className="max-w-lg space-y-3">
          <div className="flex items-center gap-3">
            <span aria-hidden="true" className="h-px w-10 bg-[#2b1b12]/25" />
            <p className="text-[11px] font-semibold tracking-[0.22em] text-[#6b5747] uppercase">
              Our Team
            </p>
            <span aria-hidden="true" className="h-px w-10 bg-[#2b1b12]/25" />
          </div>

          <h2
            id="technicians-heading"
            className="font-serif text-4xl leading-[1.1] font-medium tracking-[-0.015em] text-[#2b1b12] sm:text-5xl"
          >
            Meet your{" "}
            <em className="font-normal text-[#7a4e36] italic">nailtechs</em>
          </h2>

          <p className="font-serif text-base leading-relaxed text-[#5c493a] italic sm:text-lg">
            Each nailtech has their own specialty and pricing. Choose the artist
            whose style and expertise best suit your preferences.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {technicians.map((technician, index) => (
            <div
              key={technician.id}
              className="reveal-item h-full"
              style={{ "--stagger-index": index } as CSSProperties}
            >
              <TechnicianCard technician={technician} />
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
