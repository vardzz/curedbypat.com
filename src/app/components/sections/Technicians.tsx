import { Container } from "@/app/components/ui/Container";
import { SectionHeading } from "@/app/components/ui/SectionHeading";
import { TechnicianCard } from "@/app/components/ui/TechnicianCard";
import { technicians } from "@/app/content/technicians";

export function Technicians() {
  return (
    <section
      id="technicians"
      aria-labelledby="technicians-heading"
      className="py-14 md:py-20"
    >
      <Container className="space-y-8">
        <SectionHeading
          id="technicians-heading"
          eyebrow="Our Team"
          title="Meet your nailtechs"
          subtitle="Base prices are starting rates for a plain set. Choose a nailtech based on your preferred service and style."
        />
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {technicians.map((technician) => (
            <TechnicianCard key={technician.id} technician={technician} />
          ))}
        </div>
      </Container>
    </section>
  );
}
