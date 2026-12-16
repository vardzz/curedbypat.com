import { Suspense } from "react";
import type { Metadata } from "next";
import { CalendlyBooking } from "@/app/components/booking/CalendlyBooking";
import { Container } from "@/app/components/ui/Container";

export const metadata: Metadata = {
  title: "Book an Appointment — curedbypat",
  description:
    "Schedule your nail appointment with Cured by Pat. Pick your nailtech, service, date, and time.",
};

export default function BookPage() {
  return (
    <main className="min-h-dvh bg-[#faf6f0] py-4 sm:py-6 lg:flex lg:items-center lg:py-4">
      <Container>
        <Suspense
          fallback={
            <div className="rounded-3xl border border-[#2b1b12]/12 bg-[#faf6f0] p-10 text-center text-sm text-[#5c493a]">
              Loading booking calendar…
            </div>
          }
        >
          <CalendlyBooking />
        </Suspense>
      </Container>
    </main>
  );
}
