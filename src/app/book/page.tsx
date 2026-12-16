import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { CalendlyBooking } from "@/app/components/booking/CalendlyBooking";
import { Container } from "@/app/components/ui/Container";

export const metadata: Metadata = {
  title: "Book an Appointment — curedbypat",
  description:
    "Schedule your nail appointment with Cured by Pat. Pick your nailtech, service, date, and time.",
};

export default function BookPage() {
  return (
    <main className="min-h-dvh bg-[#faf6f0] pt-24 pb-16 sm:pt-28 sm:pb-24">
      <Container className="space-y-6">
        <Link
          href="/"
          className="bg-surface inline-flex min-h-[40px] items-center gap-2 rounded-full border border-[#2b1b12]/15 px-4 py-1.5 text-xs font-medium text-[#2b1b12] shadow-xs transition-colors hover:bg-[#efe5d8]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to studio</span>
        </Link>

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
