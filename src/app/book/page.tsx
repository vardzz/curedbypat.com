import { Suspense } from "react";
import type { Metadata } from "next";
import { Loader2 } from "lucide-react";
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
            <div
              role="status"
              aria-live="polite"
              className="grid grid-cols-1 rounded-3xl border border-[#2b1b12]/12 bg-[#faf6f0] shadow-[0_24px_60px_rgba(30,27,24,0.12)] lg:grid-cols-12"
            >
              <div className="space-y-4 rounded-t-3xl border-b border-[#2b1b12]/12 bg-[#efe5d8]/65 p-6 lg:col-span-4 lg:rounded-l-3xl lg:rounded-tr-none lg:border-r lg:border-b-0">
                <div className="h-4 w-32 animate-pulse rounded-full bg-[#2b1b12]/10" />
                <div className="h-10 w-44 animate-pulse rounded-xl bg-[#2b1b12]/10" />
                <div className="space-y-2 border-y border-[#2b1b12]/10 py-3">
                  <div className="h-3 w-48 animate-pulse rounded-full bg-[#2b1b12]/10" />
                  <div className="h-3 w-40 animate-pulse rounded-full bg-[#2b1b12]/10" />
                </div>
                <div className="space-y-3">
                  <div className="h-11 w-full animate-pulse rounded-xl bg-[#2b1b12]/10" />
                  <div className="h-11 w-full animate-pulse rounded-xl bg-[#2b1b12]/10" />
                  <div className="h-11 w-full animate-pulse rounded-xl bg-[#2b1b12]/10" />
                </div>
              </div>
              <div className="flex flex-col items-center justify-center gap-3 p-12 text-center lg:col-span-8">
                <Loader2
                  className="h-6 w-6 animate-spin text-[#7a4e36]"
                  aria-hidden="true"
                />
                <p className="text-sm font-medium text-[#5c493a]">
                  Loading booking calendar…
                </p>
              </div>
            </div>
          }
        >
          <CalendlyBooking />
        </Suspense>
      </Container>
    </main>
  );
}
