"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Check, CheckCircle2, Copy, Download, MapPin, X } from "lucide-react";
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
      className="m-auto max-h-[92dvh] w-[min(94vw,46rem)] overflow-hidden rounded-3xl border border-[#2b1b12]/15 bg-[#faf6f0] p-0 text-[#2b1b12] shadow-[0_28px_80px_rgba(30,27,24,0.35)] backdrop:bg-[#1e1b18]/75 backdrop:backdrop-blur-xs"
    >
      {booking ? (
        <div className="flex max-h-[92dvh] flex-col">
          {/* Top sticky modal bar */}
          <div className="bg-surface flex items-center justify-between border-b border-[#2b1b12]/10 px-5 py-3.5 sm:px-7">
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
              className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-full border border-[#2b1b12]/12 text-[#2b1b12] transition-colors hover:bg-[#efe5d8]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {/* Scrollable confirmation body */}
          <div className="space-y-6 overflow-y-auto px-5 py-6 sm:px-8 sm:py-8">
            <div className="space-y-3 text-center">
              <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#efe5d8] text-[#400000]">
                <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
              </div>

              <h2
                id="confirmation-modal-heading"
                className="font-carrd-script pt-1 text-2xl leading-relaxed text-[#400000] sm:text-3xl"
              >
                Your nail appointment is confirmed! ♡
              </h2>

              <p className="mx-auto max-w-xl text-sm leading-relaxed text-[#5c493a]">
                Thank you for booking with{" "}
                <strong className="font-semibold text-[#2b1b12]">
                  {siteConfig.name}
                </strong>
                ! We’re excited to have you. Before your appointment, please
                take a moment to read our studio reminders to ensure a smooth
                and lovely nail day.
              </p>

              {/* Reference Code */}
              <div className="bg-surface inline-flex items-center gap-2 rounded-full border border-[#400000]/20 px-4 py-1.5 text-xs">
                <span className="font-medium text-[#6b5747]">Reference:</span>
                <span className="font-mono font-semibold text-[#400000]">
                  {booking.referenceCode}
                </span>
                <button
                  type="button"
                  onClick={handleCopyRef}
                  aria-label="Copy booking reference code"
                  className="inline-flex items-center gap-1 rounded-full bg-[#efe5d8] px-2 py-0.5 text-[11px] font-medium text-[#2b1b12] transition-colors hover:bg-[#c7b599]/50"
                >
                  {copied ? (
                    <>
                      <Check className="h-3 w-3" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" aria-hidden="true" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Appointment Summary */}
            <dl className="bg-surface divide-y divide-[#2b1b12]/10 rounded-2xl border border-[#2b1b12]/12 px-5 py-1.5 text-sm">
              <div className="flex justify-between gap-4 py-2.5">
                <dt className="text-[#6b5747]">Date &amp; Time</dt>
                <dd className="text-right font-medium text-[#2b1b12]">
                  {booking.readableDate} · {booking.timeLabel}
                </dd>
              </div>
              <div className="flex justify-between gap-4 py-2.5">
                <dt className="text-[#6b5747]">Nailtech</dt>
                <dd className="font-medium text-[#2b1b12]">
                  {booking.technicianName}
                </dd>
              </div>
              <div className="flex justify-between gap-4 py-2.5">
                <dt className="text-[#6b5747]">Service</dt>
                <dd className="text-right font-medium text-[#2b1b12]">
                  {booking.serviceName}
                </dd>
              </div>
              <div className="flex justify-between gap-4 py-2.5">
                <dt className="text-[#6b5747]">Removal</dt>
                <dd className="text-right font-medium text-[#2b1b12]">
                  {booking.removalLabel}
                </dd>
              </div>
              <div className="flex justify-between gap-4 py-2.5">
                <dt className="text-[#6b5747]">Estimated starting rate</dt>
                <dd className="font-display text-lg font-bold text-[#400000]">
                  {formatPeso(booking.estimatedPrice)}
                </dd>
              </div>
            </dl>

            {/* Getting to our studio */}
            <div className="bg-surface space-y-3 rounded-2xl border border-[#2b1b12]/12 p-5 text-xs leading-relaxed text-[#4a3628]">
              <p className="font-display flex items-center gap-2 text-[11px] font-bold tracking-[0.18em] text-[#400000] uppercase">
                <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Getting to our studio</span>
              </p>

              <p>
                <strong className="text-[#2b1b12]">New Studio Address:</strong>{" "}
                {siteConfig.location}
              </p>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <div className="rounded-xl bg-[#faf6f0] p-3">
                  <p className="font-semibold text-[#2b1b12]">
                    Angkas, Google Maps &amp; Joyride
                  </p>
                  <p className="mt-0.5 text-[#5c493a]">
                    Search and use the pin <strong>“Krabby’s Place.”</strong>
                  </p>
                </div>
                <div className="rounded-xl bg-[#faf6f0] p-3">
                  <p className="font-semibold text-[#2b1b12]">Grab</p>
                  <p className="mt-0.5 text-[#5c493a]">
                    Search{" "}
                    <strong>“Blk 36 Lot 5, Jubilation Enclave North”</strong>
                  </p>
                </div>
              </div>

              <ul className="space-y-1 text-[#5c493a]">
                <li>
                  • <strong>Village Entrance:</strong> Present a valid ID,
                  inform the guard of your appointment with Cured by Pat, and
                  keep the studio address handy.
                </li>
                <li>
                  • <strong>Commute &amp; Parking:</strong> No tricycles inside
                  the subdivision (use Angkas or Grab). Parking is available —
                  kindly give us a heads-up if bringing a vehicle.
                </li>
              </ul>
            </div>

            {/* Before your nail appointment */}
            <div className="space-y-3 rounded-2xl border border-[#2b1b12]/12 bg-[#efe5d8]/60 p-5 text-xs leading-relaxed text-[#4a3628]">
              <p className="font-display text-[11px] font-bold tracking-[0.18em] text-[#400000] uppercase">
                Before your nail appointment
              </p>
              <ol className="space-y-2">
                <li>
                  <strong>1. We offer Softgel &amp; BIAB services only.</strong>{" "}
                  For existing extensions or removal, book a removal slot in
                  advance or inform us for same-day removal.
                </li>
                <li>
                  <strong>2. Late arrival policy.</strong> Please arrive 10
                  minutes early. Fees apply: <strong>10 min late — ₱350</strong>{" "}
                  · <strong>15 min late — ₱400</strong> ·{" "}
                  <strong>20 min late — Automatic cancellation</strong> (no
                  guarantee of accommodation or rescheduling).
                </li>
                <li>
                  <strong>3. Send your nail inspiration ahead of time.</strong>{" "}
                  Intricate or custom designs must be discussed beforehand.
                </li>
                <li>
                  <strong>4. Come alone, please.</strong> Our studio is an
                  intimate, appointment-only space. No companions, children, or
                  pets are allowed.
                </li>
                <li>
                  <strong>5. Come fresh and prepared.</strong> Avoid sticky
                  lotions or oils before your appointment and arrive with clean,
                  dry hands.
                </li>
                <li>
                  <strong>6. Respect the craft and the space.</strong> Let’s
                  keep our studio calm, clean, and comfortable for everyone.
                </li>
              </ol>
            </div>

            <p className="font-carrd-script text-center text-base leading-relaxed text-[#400000]">
              Thank you for choosing Cured by Pat. See you soon, babe! ♡
            </p>
          </div>

          {/* Sticky modal footer */}
          <div className="bg-surface flex flex-nowrap items-center justify-between gap-2 border-t border-[#2b1b12]/10 px-4 py-3 sm:px-7 sm:py-3.5">
            <button
              type="button"
              disabled={downloading}
              onClick={handleDownload}
              aria-label="Download booking confirmation"
              title="Download booking confirmation"
              className="inline-flex min-h-[42px] min-w-[42px] shrink-0 items-center justify-center rounded-full border border-[#400000]/25 bg-[#faf6f0] text-[#400000] transition-colors hover:bg-[#efe5d8] disabled:opacity-60"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
            </button>

            <div className="flex flex-nowrap items-center gap-2">
              <button
                type="button"
                onClick={onBookAnother}
                className="inline-flex min-h-[42px] items-center justify-center rounded-full border border-[#2b1b12]/20 bg-[#faf6f0] px-3 py-2 text-xs font-semibold whitespace-nowrap text-[#2b1b12] transition-colors hover:bg-[#efe5d8] sm:px-4"
              >
                Book another slot
              </button>
              <Link
                href="/"
                onClick={onClose}
                className="inline-flex min-h-[42px] items-center justify-center rounded-full bg-[#3a271c] px-4 py-2 text-xs font-semibold whitespace-nowrap text-[#faf7f4] transition-colors hover:bg-[#4b3426] sm:px-5"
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
