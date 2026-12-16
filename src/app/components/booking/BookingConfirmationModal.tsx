"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  CalendarDays,
  Check,
  CheckCircle2,
  Copy,
  Download,
  MapPin,
  Sparkles,
  X,
} from "lucide-react";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/app/components/ui/card";
import { siteConfig } from "@/app/content/site";
import { downloadBookingConfirmation } from "@/app/lib/download-confirmation";
import { formatPeso } from "@/app/lib/format";

export type ConfirmedBookingDetails = {
  referenceCode: string;
  date: string;
  time: string;
  timeLabel: string;
  readableDate: string;
  technicianName: string;
  serviceName: string;
  removalLabel: string;
  estimatedPrice: number;
};

type BookingConfirmationModalProps = {
  booking: ConfirmedBookingDetails | null;
  onClose: () => void;
  onBookAnother: () => void;
};

export function BookingConfirmationModal({
  booking,
  onClose,
  onBookAnother,
}: BookingConfirmationModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const isOpen = booking !== null;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      if (!dialog.open) {
        dialog.showModal();
      }
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = prevOverflow;
      };
    } else if (dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  const handleCopyRef = async () => {
    if (!booking) return;
    try {
      await navigator.clipboard.writeText(booking.referenceCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard permission errors.
    }
  };

  const handleDownload = async () => {
    if (!booking || downloading) return;
    setDownloading(true);
    try {
      await downloadBookingConfirmation(booking);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) {
          onClose();
        }
      }}
      aria-labelledby="confirmation-modal-heading"
      className="m-auto max-h-[92dvh] w-[min(95vw,58rem)] overflow-hidden rounded-3xl border border-[#2b1b12]/15 bg-[#faf6f0] p-0 text-[#2b1b12] shadow-[0_28px_80px_rgba(30,27,24,0.35)] backdrop:bg-[#1e1b18]/75 backdrop:backdrop-blur-xs"
    >
      {booking ? (
        <div className="flex max-h-[92dvh] flex-col">
          {/* Top sticky modal bar */}
          <div className="bg-surface flex items-center justify-between border-b border-[#2b1b12]/10 px-5 py-3 sm:px-7">
            <div className="flex items-center gap-2.5">
              <Image
                src="/brand/logo-badge.webp"
                alt="Cured by Pat logo"
                width={32}
                height={32}
                className="h-8 w-8 rounded-full object-cover"
              />
              <span className="font-display text-xs font-semibold tracking-[0.22em] text-[#400000] uppercase">
                {siteConfig.name}
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close confirmation modal"
              className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-full border border-[#2b1b12]/12 text-[#2b1b12] transition-colors hover:bg-[#efe5d8]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {/* Scrollable confirmation body */}
          <div className="space-y-5 overflow-y-auto px-4 py-5 sm:px-7 sm:py-6">
            {/* Hero confirmation banner */}
            <div className="flex flex-col items-center gap-2 text-center">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#400000]/15 bg-[#efe5d8]/75 px-3 py-1 text-[11px] font-semibold tracking-[0.14em] text-[#400000] uppercase">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Booking Confirmed</span>
              </div>

              <h2
                id="confirmation-modal-heading"
                className="font-carrd-script text-2xl leading-relaxed text-[#400000] sm:text-3xl"
              >
                Your nail appointment is confirmed! ♡
              </h2>

              <p className="max-w-2xl text-xs leading-relaxed text-[#5c493a] sm:text-sm">
                Thank you for booking with{" "}
                <strong className="font-semibold text-[#2b1b12]">
                  {siteConfig.name}
                </strong>
                ! Before your appointment, please review your booking pass and
                studio reminders below for a smooth nail day.
              </p>
            </div>

            {/* Two-column editorial card grid */}
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-start">
              {/* Left: Appointment Pass Card */}
              <Card className="gap-0 overflow-hidden border-[#2b1b12]/12 py-0 shadow-[0_8px_24px_rgba(43,27,18,0.05)] lg:col-span-5">
                <CardHeader className="border-b border-[#2b1b12]/10 bg-[#f5efe6]/75 px-5 py-4 [.border-b]:pb-4">
                  <CardTitle className="font-display text-xs tracking-[0.18em] text-[#400000] uppercase">
                    Appointment Pass
                  </CardTitle>
                  <CardDescription className="text-xs text-[#6b5747]">
                    Save or screenshot for check-in
                  </CardDescription>
                  <CardAction>
                    <button
                      type="button"
                      onClick={handleCopyRef}
                      aria-label="Copy booking reference code"
                      className="bg-surface inline-flex items-center gap-1.5 rounded-full border border-[#400000]/20 px-2.5 py-1 text-[11px] font-medium text-[#400000] transition-colors hover:bg-[#efe5d8]"
                    >
                      <span className="font-mono font-semibold">
                        {booking.referenceCode}
                      </span>
                      {copied ? (
                        <Check className="h-3 w-3 text-[#400000]" aria-hidden="true" />
                      ) : (
                        <Copy className="h-3 w-3 text-[#6b5747]" aria-hidden="true" />
                      )}
                    </button>
                  </CardAction>
                </CardHeader>

                <CardContent className="space-y-4 px-5 py-4">
                  {/* Highlighted schedule pill */}
                  <div className="flex items-center gap-3 rounded-xl border border-[#2b1b12]/10 bg-[#faf6f0] px-3.5 py-2.5">
                    <div className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#3a271c] text-[#faf7f4]">
                      <CalendarDays className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[11px] font-medium text-[#6b5747]">
                        Date &amp; Time
                      </p>
                      <p className="truncate text-sm font-semibold text-[#2b1b12]">
                        {booking.readableDate} · {booking.timeLabel}
                      </p>
                    </div>
                  </div>

                  <dl className="divide-y divide-[#2b1b12]/10 text-sm">
                    <div className="flex items-center justify-between gap-4 py-2.5">
                      <dt className="text-xs text-[#6b5747]">Nailtech</dt>
                      <dd className="font-medium text-[#2b1b12]">
                        {booking.technicianName}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-4 py-2.5">
                      <dt className="text-xs text-[#6b5747]">Service</dt>
                      <dd className="text-right font-medium text-[#2b1b12]">
                        {booking.serviceName}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-4 py-2.5">
                      <dt className="text-xs text-[#6b5747]">Removal</dt>
                      <dd className="text-right font-medium text-[#2b1b12]">
                        {booking.removalLabel}
                      </dd>
                    </div>
                  </dl>
                </CardContent>

                <CardFooter className="justify-between border-t border-dashed border-[#2b1b12]/15 bg-[#faf6f0]/70 px-5 py-3.5 [.border-t]:pt-3.5">
                  <span className="text-xs font-medium text-[#6b5747]">
                    Estimated starting rate
                  </span>
                  <span className="font-display text-lg font-bold text-[#400000]">
                    {formatPeso(booking.estimatedPrice)}
                  </span>
                </CardFooter>
              </Card>

              {/* Right: Studio Directions + Reminders Cards */}
              <div className="space-y-4 lg:col-span-7">
                <Card className="gap-3 border-[#2b1b12]/12 py-4 shadow-[0_8px_24px_rgba(43,27,18,0.04)]">
                  <CardHeader className="px-5">
                    <CardTitle className="font-display flex items-center gap-2 text-[11px] font-bold tracking-[0.18em] text-[#400000] uppercase">
                      <MapPin
                        className="h-3.5 w-3.5 shrink-0"
                        aria-hidden="true"
                      />
                      <span>Getting to our studio</span>
                    </CardTitle>
                    <CardDescription className="text-xs text-[#4a3628]">
                      <strong className="text-[#2b1b12]">
                        New Studio Address:
                      </strong>{" "}
                      {siteConfig.location}
                    </CardDescription>
                  </CardHeader>

                  <CardContent className="space-y-3 px-5 text-xs leading-relaxed text-[#4a3628]">
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <div className="rounded-xl border border-[#2b1b12]/8 bg-[#faf6f0] p-3">
                        <p className="font-semibold text-[#2b1b12]">
                          Angkas, Google Maps &amp; Joyride
                        </p>
                        <p className="mt-0.5 text-[#5c493a]">
                          Search and use the pin{" "}
                          <strong>“Krabby’s Place.”</strong>
                        </p>
                      </div>
                      <div className="rounded-xl border border-[#2b1b12]/8 bg-[#faf6f0] p-3">
                        <p className="font-semibold text-[#2b1b12]">Grab</p>
                        <p className="mt-0.5 text-[#5c493a]">
                          Search{" "}
                          <strong>
                            “Blk 36 Lot 5, Jubilation Enclave North”
                          </strong>
                        </p>
                      </div>
                    </div>

                    <ul className="space-y-1 text-[#5c493a]">
                      <li>
                        • <strong>Village Entrance:</strong> Present a valid ID,
                        inform the guard of your appointment with Cured by Pat,
                        and keep the studio address handy.
                      </li>
                      <li>
                        • <strong>Commute &amp; Parking:</strong> No tricycles
                        inside the subdivision (use Angkas or Grab). Parking is
                        available — kindly give us a heads-up if bringing a
                        vehicle.
                      </li>
                    </ul>
                  </CardContent>
                </Card>

                <Card className="gap-3 border-[#2b1b12]/12 bg-[#efe5d8]/60 py-4 shadow-none">
                  <CardHeader className="px-5">
                    <CardTitle className="font-display flex items-center gap-2 text-[11px] font-bold tracking-[0.18em] text-[#400000] uppercase">
                      <Sparkles
                        className="h-3.5 w-3.5 shrink-0"
                        aria-hidden="true"
                      />
                      <span>Before your nail appointment</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="px-5 text-xs leading-relaxed text-[#4a3628]">
                    <ol className="space-y-1.5">
                      <li>
                        <strong>
                          1. We offer Softgel &amp; BIAB services only.
                        </strong>{" "}
                        For existing extensions or removal, book a removal slot
                        in advance or inform us for same-day removal.
                      </li>
                      <li>
                        <strong>2. Late arrival policy.</strong> Please arrive
                        10 minutes early. Fees apply:{" "}
                        <strong>10 min late — ₱350</strong> ·{" "}
                        <strong>15 min late — ₱400</strong> ·{" "}
                        <strong>20 min late — Automatic cancellation</strong>{" "}
                        (no guarantee of accommodation or rescheduling).
                      </li>
                      <li>
                        <strong>
                          3. Send your nail inspiration ahead of time.
                        </strong>{" "}
                        Intricate or custom designs must be discussed
                        beforehand.
                      </li>
                      <li>
                        <strong>4. Come alone, please.</strong> Our studio is
                        an intimate, appointment-only space. No companions,
                        children, or pets are allowed.
                      </li>
                      <li>
                        <strong>5. Come fresh and prepared.</strong> Avoid
                        sticky lotions or oils before your appointment and
                        arrive with clean, dry hands.
                      </li>
                      <li>
                        <strong>6. Respect the craft and the space.</strong>{" "}
                        Let’s keep our studio calm, clean, and comfortable for
                        everyone.
                      </li>
                    </ol>
                  </CardContent>
                </Card>
              </div>
            </div>

            <p className="font-carrd-script text-center text-base leading-relaxed text-[#400000]">
              Thank you for choosing Cured by Pat. See you soon, babe! ♡
            </p>
          </div>

          {/* Sticky footer actions */}
          <div className="bg-surface flex flex-nowrap items-center justify-between gap-2 border-t border-[#2b1b12]/10 px-4 py-3 sm:px-7 sm:py-3.5">
            <button
              type="button"
              onClick={handleDownload}
              disabled={downloading}
              aria-label="Download booking confirmation copy"
              title="Download booking confirmation"
              className="inline-flex min-h-[42px] min-w-[42px] shrink-0 items-center justify-center rounded-full border border-[#400000]/20 bg-[#f5eae4] text-[#400000] transition-colors hover:bg-[#ead8ce] disabled:opacity-60"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
            </button>

            <div className="flex flex-nowrap items-center gap-2">
              <button
                type="button"
                onClick={onBookAnother}
                className="inline-flex min-h-[42px] items-center justify-center rounded-full border border-[#2b1b12]/15 bg-[#faf6f0] px-3 text-xs font-medium whitespace-nowrap text-[#2b1b12] transition-colors hover:bg-[#efe5d8] sm:px-4 sm:text-sm"
              >
                Book another slot
              </button>
              <Link
                href="/"
                onClick={onClose}
                className="inline-flex min-h-[42px] items-center justify-center rounded-full bg-[#3a271c] px-4 text-xs font-semibold whitespace-nowrap text-[#faf7f4] transition-colors hover:bg-[#4b3426] sm:px-5 sm:text-sm"
              >
                Done
              </Link>
            </div>
          </div>
        </div>
      ) : null}
    </dialog>
  );
}
