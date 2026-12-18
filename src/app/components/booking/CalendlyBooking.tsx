"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Globe,
  ImagePlus,
  Loader2,
  MapPin,
  X,
} from "lucide-react";
import {
  BookingConfirmationModal,
  type ConfirmedBookingDetails,
} from "@/app/components/booking/BookingConfirmationModal";
import {
  CustomSelect,
  type SelectOption,
} from "@/app/components/ui/CustomSelect";
import { DateOfBirthPicker } from "@/app/components/ui/DateOfBirthPicker";
import { removalItems } from "@/app/content/removal";
import { services } from "@/app/content/services";
import { siteConfig } from "@/app/content/site";
import { technicians } from "@/app/content/technicians";
import {
  getManilaTodayString,
  getMaxBookingDateString,
  getTimeSlotLabel,
  getTimeSlotsForTechnician,
  isSlotInPastForToday,
} from "@/app/lib/booking-slots";
import {
  validateBookingDetails,
  validateBookingField,
  type BookingFieldErrors,
  type BookingFieldName,
} from "@/app/lib/booking-validation";
import { compressImageForUpload } from "@/app/lib/compress-image";
import { formatPeso } from "@/app/lib/format";

type AvailabilitySlot = {
  value: string;
  label: string;
  available: boolean;
};

type ConfirmedBooking = {
  referenceCode: string;
  date: string;
  time: string;
  technicianName: string;
  serviceName: string;
  removalLabel: string;
  estimatedPrice: number;
};

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;

function toDateString(year: number, monthIndex: number, day: number): string {
  const m = String(monthIndex + 1).padStart(2, "0");
  const d = String(day).padStart(2, "0");
  return `${year}-${m}-${d}`;
}

function formatReadableDate(dateStr: string): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  return new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(dt);
}

export function CalendlyBooking() {
  const searchParams = useSearchParams();
  const initialTechParam = searchParams.get("tech");

  const defaultTechId = useMemo(() => {
    if (
      initialTechParam &&
      technicians.some((t) => t.id === initialTechParam)
    ) {
      return initialTechParam;
    }
    return technicians[0]?.id ?? "pat";
  }, [initialTechParam]);

  const todayStr = useMemo(() => getManilaTodayString(), []);
  const maxDateStr = useMemo(() => getMaxBookingDateString(), []);
  const [todayYear, todayMonth] = useMemo(() => {
    const [y, m] = todayStr.split("-").map(Number);
    return [y, m - 1];
  }, [todayStr]);

  const [viewYear, setViewYear] = useState(todayYear);
  const [viewMonth, setViewMonth] = useState(todayMonth);
  const [selectedDate, setSelectedDate] = useState(todayStr);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [pendingTime, setPendingTime] = useState<string | null>(null);

  const [technicianId, setTechnicianId] = useState(defaultTechId);
  const [prevTechParam, setPrevTechParam] = useState(initialTechParam);
  const [serviceId, setServiceId] = useState(services[0]?.id ?? "");

  if (initialTechParam !== prevTechParam) {
    setPrevTechParam(initialTechParam);
    if (
      initialTechParam &&
      technicians.some((t) => t.id === initialTechParam)
    ) {
      setTechnicianId(initialTechParam);
      setPendingTime(null);
      setSelectedTime(null);
    }
  }
  const [removalId, setRemovalId] = useState("none");

  const [step, setStep] = useState<"calendar" | "details" | "confirmed">(
    "calendar",
  );

  const [slots, setSlots] = useState<AvailabilitySlot[]>(() =>
    getTimeSlotsForTechnician(defaultTechId).map((s) => ({
      value: s.value,
      label: s.label,
      available: !isSlotInPastForToday(todayStr, s.value),
    })),
  );
  const [fetchedKey, setFetchedKey] = useState<string>("");
  const [closedDates, setClosedDates] = useState<string[]>([]);
  const [sheetsConfigured, setSheetsConfigured] = useState(true);

  const viewMonthKey = `${viewYear}-${String(viewMonth + 1).padStart(2, "0")}`;
  const activeQueryKey = `${selectedDate}:${technicianId}:${viewMonthKey}`;
  const loadingSlots = fetchedKey !== activeQueryKey;

  const [customerName, setCustomerName] = useState("");
  const [instagramHandle, setInstagramHandle] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [clientAddress, setClientAddress] = useState("");
  const [claimPiercingPromo, setClaimPiercingPromo] = useState(false);
  const [cancellationAgreed, setCancellationAgreed] = useState(false);
  const [liabilityAgreed, setLiabilityAgreed] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<"gcash" | "gotyme">("gcash");
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [nailInspoFiles, setNailInspoFiles] = useState<File[]>([]);
  const [downpaymentFile, setDownpaymentFile] = useState<File | null>(null);
  const [website, setWebsite] = useState("");
  const formStartedAtRef = useRef<number>(0);
  const [fieldErrors, setFieldErrors] = useState<BookingFieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [toastError, setToastError] = useState<{
    id: number;
    title: string;
    message: string;
    isSlotConflict: boolean;
  } | null>(null);
  const [confirmed, setConfirmed] = useState<ConfirmedBooking | null>(null);
  const [modalBooking, setModalBooking] =
    useState<ConfirmedBookingDetails | null>(null);

  useEffect(() => {
    let cancelled = false;

    fetch(
      `/api/availability?date=${encodeURIComponent(selectedDate)}&tech=${encodeURIComponent(technicianId)}&month=${encodeURIComponent(viewMonthKey)}`,
    )
      .then((res) => res.json())
      .then(
        (data: {
          slots?: AvailabilitySlot[];
          closedDates?: string[];
          sheetsConfigured?: boolean;
        }) => {
          if (cancelled) return;
          if (Array.isArray(data.slots)) {
            setSlots(data.slots);
          }
          if (Array.isArray(data.closedDates)) {
            setClosedDates(data.closedDates);
          }
          if (typeof data.sheetsConfigured === "boolean") {
            setSheetsConfigured(data.sheetsConfigured);
          }
        },
      )
      .catch(() => {
        if (cancelled) return;
      })
      .finally(() => {
        if (!cancelled) setFetchedKey(activeQueryKey);
      });

    return () => {
      cancelled = true;
    };
  }, [activeQueryKey, selectedDate, technicianId, viewMonthKey]);

  const closedDateSet = useMemo(() => new Set(closedDates), [closedDates]);
  const isMonthFullyClosed = useMemo(() => {
    const days = new Date(Date.UTC(viewYear, viewMonth + 1, 0)).getUTCDate();
    let hasOpenFutureDay = false;
    for (let day = 1; day <= days; day++) {
      const dateStr = toDateString(viewYear, viewMonth, day);
      if (dateStr >= todayStr && !closedDateSet.has(dateStr)) {
        hasOpenFutureDay = true;
        break;
      }
    }
    return !hasOpenFutureDay;
  }, [closedDateSet, todayStr, viewMonth, viewYear]);

  const selectedTech =
    technicians.find((t) => t.id === technicianId) ?? technicians[0];
  const selectedService =
    services.find((s) => s.id === serviceId) ?? services[0];
  const selectedRemoval =
    removalId === "none"
      ? null
      : (removalItems.find((r) => r.id === removalId) ?? null);

  const estimatedPrice =
    Math.max(
      selectedTech.startingPrice,
      selectedService.startingPrice ?? selectedTech.startingPrice,
    ) + (selectedRemoval?.price ?? 0);

  const monthLabel = new Intl.DateTimeFormat("en-US", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(viewYear, viewMonth, 1)));

  const firstWeekday = new Date(Date.UTC(viewYear, viewMonth, 1)).getUTCDay();
  const daysInMonth = new Date(
    Date.UTC(viewYear, viewMonth + 1, 0),
  ).getUTCDate();

  const canGoPrevMonth =
    viewYear > todayYear || (viewYear === todayYear && viewMonth > todayMonth);

  const handlePrevMonth = () => {
    if (!canGoPrevMonth) return;
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  useEffect(() => {
    if (step === "details") {
      formStartedAtRef.current = Date.now();
    }
  }, [step]);

  useEffect(() => {
    if (!qrModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setQrModalOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [qrModalOpen]);

  const handleConfirmSlot = (timeValue: string) => {
    setSelectedTime(timeValue);
    setToastError(null);
    setStep("details");
  };

  const handleFieldBlur = (field: BookingFieldName, value: string) => {
    const error = validateBookingField(field, value);
    setFieldErrors((prev) => {
      if (!error && !prev[field]) return prev;
      const next = { ...prev };
      if (error) {
        next[field] = error;
      } else {
        delete next[field];
      }
      return next;
    });
  };

  const handleFieldChange = (
    field: BookingFieldName,
    value: string,
    setter: (val: string) => void,
  ) => {
    setter(value);
    if (fieldErrors[field]) {
      const error = validateBookingField(field, value);
      setFieldErrors((prev) => {
        const next = { ...prev };
        if (error) {
          next[field] = error;
        } else {
          delete next[field];
        }
        return next;
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTime) return;

    const validation = validateBookingDetails({
      customerName,
      phone,
      instagramHandle,
      email,
      dateOfBirth,
      clientAddress,
      notes: "",
    });

    if (!validation.valid) {
      setFieldErrors(validation.errors);
      setToastError({
        id: Date.now(),
        title: "Check Your Details",
        message:
          validation.firstError ??
          "Please review the highlighted fields before confirming your booking.",
        isSlotConflict: false,
      });
      return;
    }

    if (!cancellationAgreed) {
      setToastError({
        id: Date.now(),
        title: "Policy Agreement Required",
        message:
          "Please agree to the cancellation and no-show policy before confirming.",
        isSlotConflict: false,
      });
      return;
    }

    if (!liabilityAgreed) {
      setToastError({
        id: Date.now(),
        title: "Waiver Agreement Required",
        message:
          "Please agree to the treatment permission and aftercare responsibility notice before confirming.",
        isSlotConflict: false,
      });
      return;
    }

    if (nailInspoFiles.length === 0) {
      setToastError({
        id: Date.now(),
        title: "Nail Inspo Required",
        message: "Please upload at least 1 nail inspiration image (up to 3).",
        isSlotConflict: false,
      });
      return;
    }

    if (!downpaymentFile) {
      setToastError({
        id: Date.now(),
        title: "Downpayment Proof Required",
        message: "Please upload your downpayment screenshot.",
        isSlotConflict: false,
      });
      return;
    }

    setFieldErrors({});
    setSubmitting(true);
    setToastError(null);

    try {
      const [compressedInspos, compressedDownpayment] = await Promise.all([
        Promise.all(nailInspoFiles.map((file) => compressImageForUpload(file))),
        compressImageForUpload(downpaymentFile),
      ]);

      const formData = new FormData();
      formData.set("date", selectedDate);
      formData.set("time", selectedTime);
      formData.set("technicianId", technicianId);
      formData.set("serviceId", serviceId);
      formData.set("removalId", removalId);
      formData.set("customerName", customerName);
      formData.set("instagramHandle", instagramHandle);
      formData.set("phone", phone);
      formData.set("email", email);
      formData.set("dateOfBirth", dateOfBirth);
      formData.set("clientAddress", clientAddress);
      formData.set("claimPiercingPromo", String(claimPiercingPromo));
      formData.set("cancellationAgreed", String(cancellationAgreed));
      formData.set("liabilityAgreed", String(liabilityAgreed));
      formData.set("notes", "");
      formData.set("website", website);
      formData.set("formStartedAt", String(formStartedAtRef.current));
      for (const inspo of compressedInspos) {
        formData.append("nailInspo", inspo);
      }
      formData.set("downpayment", compressedDownpayment);

      const res = await fetch("/api/bookings", {
        method: "POST",
        body: formData,
      });

      const data = (await res.json()) as ConfirmedBooking & { error?: string };
      if (!res.ok) {
        const isConflict = res.status === 409;
        if (isConflict) {
          setFetchedKey("");
        }
        setToastError({
          id: Date.now(),
          title: isConflict ? "Schedule Unavailable" : "Booking Failed",
          message:
            data.error ??
            (isConflict
              ? "This schedule is no longer available because someone already booked it. Please pick another time."
              : "Unable to complete your booking. Please try again."),
          isSlotConflict: isConflict,
        });
        return;
      }

      setConfirmed(data);
      setModalBooking({
        ...data,
        timeLabel: getTimeSlotLabel(data.time),
        readableDate: formatReadableDate(data.date),
      });
      setStep("confirmed");
    } catch {
      setToastError({
        id: Date.now(),
        title: "Connection Error",
        message: "Network error while saving your booking. Please try again.",
        isSlotConflict: false,
      });
    } finally {
      setSubmitting(false);
    }
  };

  const selectedTimeLabel = selectedTime
    ? getTimeSlotLabel(selectedTime)
    : selectedTime;

  const techOptions: SelectOption[] = technicians.map((tech) => ({
    value: tech.id,
    label: tech.name,
    hint: `Starts at ${formatPeso(tech.startingPrice)}`,
  }));

  const serviceOptions: SelectOption[] = services.map((service) => ({
    value: service.id,
    label: service.name,
  }));

  const removalOptions: SelectOption[] = [
    { value: "none", label: "No removal needed" },
    ...removalItems.map((item) => ({
      value: item.id,
      label: item.label,
      hint: `+${formatPeso(item.price)}`,
    })),
  ];

  return (
    <div className="grid grid-cols-1 rounded-3xl border border-[#2b1b12]/12 bg-[#faf6f0] text-[#2b1b12] shadow-[0_24px_60px_rgba(30,27,24,0.22)] lg:grid-cols-12">
      {/* Left Calendly Info & Service Sidebar */}
      <aside className="flex flex-col justify-between gap-4 rounded-t-3xl border-b border-[#2b1b12]/12 bg-[#efe5d8]/65 p-5 sm:p-6 lg:col-span-4 lg:rounded-l-3xl lg:rounded-tr-none lg:border-r lg:border-b-0 lg:p-7">
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <h1 className="sr-only">{siteConfig.name}</h1>
            <Image
              src="/official-logo.png"
              alt={siteConfig.name}
              width={512}
              height={512}
              quality={100}
              className="h-10 w-auto shrink-0 object-contain sm:h-12"
            />
            <p className="text-[11px] font-semibold tracking-[0.2em] text-[#6b5747] uppercase">
              Appointment Booking
            </p>
          </div>

          <div className="space-y-1.5 border-y border-[#2b1b12]/12 py-3 text-xs text-[#5c493a]">
            {siteConfig.location ? (
              <p className="flex items-start gap-2">
                <MapPin
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#7a4e36]"
                  aria-hidden="true"
                />
                <span>{siteConfig.location}</span>
              </p>
            ) : null}
            <p className="flex items-center gap-2">
              <Clock
                className="h-3.5 w-3.5 shrink-0 text-[#7a4e36]"
                aria-hidden="true"
              />
              <span>Duration varies by service &amp; design</span>
            </p>
            <p className="flex items-center gap-2">
              <Globe
                className="h-3.5 w-3.5 shrink-0 text-[#7a4e36]"
                aria-hidden="true"
              />
              <span>Asia/Manila (GMT+8)</span>
            </p>
          </div>

          {/* Selectors */}
          <div className="space-y-3">
            <CustomSelect
              label="Nailtech"
              value={technicianId}
              options={techOptions}
              disabled={step === "confirmed"}
              onChange={(val) => {
                setTechnicianId(val);
                setPendingTime(null);
                setSelectedTime(null);
                if (step === "details") {
                  setStep("calendar");
                }
              }}
            />

            <CustomSelect
              label="Service"
              value={serviceId}
              options={serviceOptions}
              disabled={step === "confirmed"}
              onChange={setServiceId}
            />

            <CustomSelect
              label="Removal Add-On"
              value={removalId}
              options={removalOptions}
              disabled={step === "confirmed"}
              onChange={setRemovalId}
            />
          </div>
        </div>

        {/* Live estimate */}
        <div className="rounded-2xl border border-[#2b1b12]/10 bg-[#faf6f0] p-4">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-xs font-medium text-[#5c493a]">
              Estimated starting rate
            </span>
            <span className="font-serif text-2xl font-semibold text-[#2b1b12]">
              {formatPeso(estimatedPrice)}
            </span>
          </div>
          <p className="mt-1 text-[11px] leading-snug text-[#6b5747]">
            Final price depends on nail length, design complexity, and add-ons.
          </p>
        </div>
      </aside>

      {/* Right Calendly Interactive Area */}
      <div className="p-5 sm:p-6 lg:col-span-8 lg:p-7">
        {!sheetsConfigured ? (
          <div className="mb-4 rounded-xl border border-[#7a4e36]/30 bg-[#efe5d8] px-4 py-3 text-xs text-[#4a3628]">
            Google Sheets environment variables are not connected yet. Dates and
            slots preview normally; configure{" "}
            <code className="font-mono">GOOGLE_SHEET_ID</code>,{" "}
            <code className="font-mono">GOOGLE_SERVICE_ACCOUNT_EMAIL</code>, and{" "}
            <code className="font-mono">GOOGLE_PRIVATE_KEY</code> to save
            bookings.
          </div>
        ) : null}

        {step === "calendar" ? (
          <div>
            <div className="space-y-3">
              <Link
                href="/"
                className="bg-surface inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#2b1b12]/15 px-3.5 py-1.5 text-xs font-medium text-[#5c493a] shadow-xs transition-colors hover:bg-[#efe5d8] hover:text-[#2b1b12]"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Back to studio</span>
              </Link>
              <h2 className="font-serif text-2xl font-medium text-[#2b1b12] sm:text-3xl">
                Select a Date &amp; Time
              </h2>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-8 md:grid-cols-12">
              {/* Calendar Grid */}
              <div className="md:col-span-7">
                <div className="flex items-center justify-between">
                  <p className="font-serif text-lg font-medium text-[#2b1b12]">
                    {monthLabel}
                  </p>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handlePrevMonth}
                      disabled={!canGoPrevMonth}
                      aria-label="Previous month"
                      className="bg-surface inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-full border border-[#2b1b12]/15 text-[#2b1b12] transition-colors hover:bg-[#efe5d8] disabled:opacity-35"
                    >
                      <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={handleNextMonth}
                      aria-label="Next month"
                      className="bg-surface inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-full border border-[#2b1b12]/15 text-[#2b1b12] transition-colors hover:bg-[#efe5d8]"
                    >
                      <ChevronRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-7 gap-1 text-center">
                  {WEEKDAYS.map((day) => (
                    <span
                      key={day}
                      className="py-1.5 text-[11px] font-semibold tracking-wider text-[#6b5747] uppercase"
                    >
                      {day}
                    </span>
                  ))}

                  {Array.from({ length: firstWeekday }).map((_, i) => (
                    <span key={`empty-${i}`} aria-hidden="true" />
                  ))}

                  {Array.from({ length: daysInMonth }).map((_, idx) => {
                    const dayNum = idx + 1;
                    const dateStr = toDateString(viewYear, viewMonth, dayNum);
                    const isPast = dateStr < todayStr;
                    const isBeyondWindow = dateStr > maxDateStr;
                    const isClosed = closedDateSet.has(dateStr);
                    const isDisabled = isPast || isBeyondWindow || isClosed;
                    const isSelected = dateStr === selectedDate && !isClosed;
                    const isToday = dateStr === todayStr;

                    return (
                      <button
                        key={dateStr}
                        type="button"
                        disabled={isDisabled}
                        onClick={() => {
                          setSelectedDate(dateStr);
                          setPendingTime(null);
                          setSelectedTime(null);
                        }}
                        aria-pressed={isSelected}
                        title={isClosed ? "Closed for bookings" : undefined}
                        className={`relative mx-auto flex h-10 w-10 items-center justify-center rounded-full text-sm font-medium transition-colors ${
                          isSelected
                            ? "bg-[#3a271c] font-semibold text-[#faf7f4]"
                            : isClosed
                              ? "cursor-not-allowed text-[#6b5747]/35 line-through"
                              : isPast || isBeyondWindow
                                ? "cursor-not-allowed text-[#6b5747]/35"
                                : "text-[#2b1b12] hover:bg-[#efe5d8]"
                        }`}
                      >
                        {dayNum}
                        {isToday && !isSelected ? (
                          <span
                            aria-hidden="true"
                            className="absolute bottom-1 h-1 w-1 rounded-full bg-[#7a4e36]"
                          />
                        ) : null}
                      </button>
                    );
                  })}
                </div>
                {isMonthFullyClosed ? (
                  <p className="mt-4 rounded-xl border border-[#2b1b12]/12 bg-[#f5efe6] px-3.5 py-2.5 text-xs text-[#5c493a]">
                    Bookings for {monthLabel} are currently closed. Please
                    check another month.
                  </p>
                ) : null}
              </div>

              {/* Time Slots Column */}
              <div className="md:col-span-5">
                <p className="text-sm font-semibold text-[#2b1b12]">
                  {formatReadableDate(selectedDate)}
                </p>

                <div className="mt-4 space-y-2.5">
                  {loadingSlots ? (
                    <div
                      role="status"
                      aria-live="polite"
                      className="space-y-2.5"
                    >
                      <p className="flex items-center gap-2 pb-1 text-xs font-medium text-[#6b5747]">
                        <Loader2
                          className="h-3.5 w-3.5 animate-spin text-[#7a4e36]"
                          aria-hidden="true"
                        />
                        <span>Checking available slots…</span>
                      </p>
                      {Array.from({ length: 4 }).map((_, idx) => (
                        <div
                          key={idx}
                          className="h-[44px] w-full animate-pulse rounded-xl border border-[#2b1b12]/8 bg-[#efe5d8]/75"
                        />
                      ))}
                    </div>
                  ) : closedDateSet.has(selectedDate) ? (
                    <p className="rounded-xl border border-[#2b1b12]/12 bg-[#f5efe6] px-4 py-4 text-xs leading-relaxed text-[#5c493a]">
                      Bookings are closed on this date. Please select another
                      available day from the calendar.
                    </p>
                  ) : (
                    slots.map((slot) => {
                      const isPending = pendingTime === slot.value;
                      return (
                        <div key={slot.value} className="flex gap-2">
                          <button
                            type="button"
                            disabled={!slot.available}
                            onClick={() => setPendingTime(slot.value)}
                            className={`min-h-[44px] flex-1 rounded-xl border px-4 text-sm font-semibold transition-all ${
                              !slot.available
                                ? "bg-surface/40 cursor-not-allowed border-[#2b1b12]/10 text-[#6b5747]/40 line-through"
                                : isPending
                                  ? "border-[#3a271c] bg-[#3a271c]/10 text-[#2b1b12]"
                                  : "bg-surface border-[#2b1b12]/20 text-[#2b1b12] hover:border-[#3a271c]"
                            }`}
                          >
                            {slot.label}
                          </button>

                          {isPending ? (
                            <button
                              type="button"
                              onClick={() => handleConfirmSlot(slot.value)}
                              className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#3a271c] px-4 text-sm font-semibold text-[#faf7f4] transition-colors hover:bg-[#4b3426]"
                            >
                              Next
                            </button>
                          ) : null}
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          </div>
        ) : null}

        {step === "details" ? (
          <form onSubmit={handleSubmit} noValidate className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setStep("calendar")}
                className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-medium text-[#5c493a] transition-colors hover:text-[#2b1b12]"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Change date &amp; time</span>
              </button>

              <span className="inline-flex items-center gap-2 rounded-full border border-[#2b1b12]/15 bg-[#efe5d8] px-3.5 py-1 text-xs font-medium text-[#2b1b12]">
                <CalendarDays className="h-3.5 w-3.5 text-[#7a4e36]" />
                {formatReadableDate(selectedDate)} at {selectedTimeLabel}
              </span>
            </div>

            <h2 className="font-serif text-2xl font-medium text-[#2b1b12] sm:text-3xl">
              Enter Your Details
            </h2>

            <div className="sr-only" aria-hidden="true">
              <label htmlFor="booking-website">Website</label>
              <input
                id="booking-website"
                name="website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="customer-name"
                  className="block text-xs font-semibold tracking-wide text-[#4a3628]"
                >
                  Full Name *
                </label>
                <input
                  id="customer-name"
                  type="text"
                  required
                  maxLength={80}
                  value={customerName}
                  onChange={(e) =>
                    handleFieldChange(
                      "customerName",
                      e.target.value,
                      setCustomerName,
                    )
                  }
                  onBlur={(e) =>
                    handleFieldBlur("customerName", e.target.value)
                  }
                  aria-invalid={Boolean(fieldErrors.customerName)}
                  aria-describedby={
                    fieldErrors.customerName ? "customer-name-error" : undefined
                  }
                  placeholder="Your name"
                  className={`bg-surface mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm text-[#2b1b12] placeholder:text-[#8c7a6b] ${
                    fieldErrors.customerName
                      ? "border-red-700 focus:border-red-700"
                      : "border-[#2b1b12]/15"
                  }`}
                />
                {fieldErrors.customerName ? (
                  <p
                    id="customer-name-error"
                    className="mt-1 text-xs text-red-800"
                  >
                    {fieldErrors.customerName}
                  </p>
                ) : null}
              </div>

              <div>
                <label
                  htmlFor="customer-phone"
                  className="block text-xs font-semibold tracking-wide text-[#4a3628]"
                >
                  Mobile Number *
                </label>
                <input
                  id="customer-phone"
                  type="tel"
                  required
                  maxLength={18}
                  value={phone}
                  onChange={(e) =>
                    handleFieldChange("phone", e.target.value, setPhone)
                  }
                  onBlur={(e) => handleFieldBlur("phone", e.target.value)}
                  aria-invalid={Boolean(fieldErrors.phone)}
                  aria-describedby={
                    fieldErrors.phone ? "customer-phone-error" : undefined
                  }
                  placeholder="Your mobile number"
                  className={`bg-surface mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm text-[#2b1b12] placeholder:text-[#8c7a6b] ${
                    fieldErrors.phone
                      ? "border-red-700 focus:border-red-700"
                      : "border-[#2b1b12]/15"
                  }`}
                />
                {fieldErrors.phone ? (
                  <p
                    id="customer-phone-error"
                    className="mt-1 text-xs text-red-800"
                  >
                    {fieldErrors.phone}
                  </p>
                ) : null}
              </div>

              <div>
                <label
                  htmlFor="customer-ig"
                  className="block text-xs font-semibold tracking-wide text-[#4a3628]"
                >
                  Instagram Username
                </label>
                <input
                  id="customer-ig"
                  type="text"
                  maxLength={31}
                  value={instagramHandle}
                  onChange={(e) =>
                    handleFieldChange(
                      "instagramHandle",
                      e.target.value,
                      setInstagramHandle,
                    )
                  }
                  onBlur={(e) =>
                    handleFieldBlur("instagramHandle", e.target.value)
                  }
                  aria-invalid={Boolean(fieldErrors.instagramHandle)}
                  aria-describedby={
                    fieldErrors.instagramHandle ? "customer-ig-error" : undefined
                  }
                  placeholder="Your Instagram username"
                  className={`bg-surface mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm text-[#2b1b12] placeholder:text-[#8c7a6b] ${
                    fieldErrors.instagramHandle
                      ? "border-red-700 focus:border-red-700"
                      : "border-[#2b1b12]/15"
                  }`}
                />
                {fieldErrors.instagramHandle ? (
                  <p
                    id="customer-ig-error"
                    className="mt-1 text-xs text-red-800"
                  >
                    {fieldErrors.instagramHandle}
                  </p>
                ) : null}
              </div>

              <div>
                <label
                  htmlFor="customer-email"
                  className="block text-xs font-semibold tracking-wide text-[#4a3628]"
                >
                  Email Address
                </label>
                <input
                  id="customer-email"
                  type="email"
                  maxLength={120}
                  value={email}
                  onChange={(e) =>
                    handleFieldChange("email", e.target.value, setEmail)
                  }
                  onBlur={(e) => handleFieldBlur("email", e.target.value)}
                  aria-invalid={Boolean(fieldErrors.email)}
                  aria-describedby={
                    fieldErrors.email ? "customer-email-error" : undefined
                  }
                  placeholder="Your email address"
                  className={`bg-surface mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm text-[#2b1b12] placeholder:text-[#8c7a6b] ${
                    fieldErrors.email
                      ? "border-red-700 focus:border-red-700"
                      : "border-[#2b1b12]/15"
                  }`}
                />
                {fieldErrors.email ? (
                  <p
                    id="customer-email-error"
                    className="mt-1 text-xs text-red-800"
                  >
                    {fieldErrors.email}
                  </p>
                ) : null}
              </div>

              <div>
                <label
                  htmlFor="customer-dob"
                  className="block text-xs font-semibold tracking-wide text-[#4a3628]"
                >
                  Date of Birth *
                </label>
                <DateOfBirthPicker
                  id="customer-dob"
                  value={dateOfBirth}
                  onChange={(val) =>
                    handleFieldChange("dateOfBirth", val, setDateOfBirth)
                  }
                  onBlur={() => handleFieldBlur("dateOfBirth", dateOfBirth)}
                  hasError={Boolean(fieldErrors.dateOfBirth)}
                  describedBy={
                    fieldErrors.dateOfBirth ? "customer-dob-error" : undefined
                  }
                />
                {fieldErrors.dateOfBirth ? (
                  <p
                    id="customer-dob-error"
                    className="mt-1 text-xs text-red-800"
                  >
                    {fieldErrors.dateOfBirth}
                  </p>
                ) : null}
              </div>

              <div>
                <label
                  htmlFor="customer-address"
                  className="block text-xs font-semibold tracking-wide text-[#4a3628]"
                >
                  Address *
                </label>
                <input
                  id="customer-address"
                  type="text"
                  required
                  maxLength={200}
                  value={clientAddress}
                  onChange={(e) =>
                    handleFieldChange(
                      "clientAddress",
                      e.target.value,
                      setClientAddress,
                    )
                  }
                  onBlur={(e) =>
                    handleFieldBlur("clientAddress", e.target.value)
                  }
                  aria-invalid={Boolean(fieldErrors.clientAddress)}
                  aria-describedby={
                    fieldErrors.clientAddress
                      ? "customer-address-error"
                      : undefined
                  }
                  placeholder="Your city or barangay"
                  className={`bg-surface mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm text-[#2b1b12] placeholder:text-[#8c7a6b] ${
                    fieldErrors.clientAddress
                      ? "border-red-700 focus:border-red-700"
                      : "border-[#2b1b12]/15"
                  }`}
                />
                {fieldErrors.clientAddress ? (
                  <p
                    id="customer-address-error"
                    className="mt-1 text-xs text-red-800"
                  >
                    {fieldErrors.clientAddress}
                  </p>
                ) : null}
              </div>
            </div>

            {/* Screenshot Uploads */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <span className="block text-xs font-semibold tracking-wide text-[#4a3628]">
                  Nail Inspo Screenshots * (up to 3)
                </span>
                <label
                  htmlFor="nail-inspo-upload"
                  className="bg-surface mt-1.5 flex min-h-[56px] cursor-pointer items-center justify-between gap-3 rounded-xl border border-dashed border-[#2b1b12]/25 px-3.5 py-2.5 text-xs transition-colors hover:border-[#3a271c] hover:bg-[#efe5d8]/35"
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <ImagePlus
                      className="h-4 w-4 shrink-0 text-[#7a4e36]"
                      aria-hidden="true"
                    />
                    <span className="truncate text-[#2b1b12]">
                      {nailInspoFiles.length === 0
                        ? "Upload 1–3 nail inspo photos"
                        : nailInspoFiles.length < 3
                          ? `Add more (${nailInspoFiles.length}/3 selected)`
                          : "3/3 nail inspo photos selected"}
                    </span>
                  </span>
                </label>
                <input
                  id="nail-inspo-upload"
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => {
                    const picked = Array.from(e.target.files ?? []);
                    if (picked.length === 0) return;
                    setNailInspoFiles((prev) => {
                      const combined = [...prev];
                      for (const file of picked) {
                        if (combined.length >= 3) break;
                        const exists = combined.some(
                          (f) => f.name === file.name && f.size === file.size,
                        );
                        if (!exists) {
                          combined.push(file);
                        }
                      }
                      return combined;
                    });
                    e.target.value = "";
                  }}
                  className="sr-only"
                />
                {nailInspoFiles.length > 0 ? (
                  <ul className="mt-2 space-y-1.5">
                    {nailInspoFiles.map((file, idx) => (
                      <li
                        key={`${file.name}-${file.size}-${idx}`}
                        className="bg-surface flex items-center justify-between gap-2 rounded-lg border border-[#2b1b12]/12 px-2.5 py-1.5 text-[11px] text-[#2b1b12]"
                      >
                        <span className="truncate">
                          {idx + 1}. {file.name} (
                          {Math.max(1, Math.round(file.size / 1024))} KB)
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setNailInspoFiles((prev) =>
                              prev.filter((_, i) => i !== idx),
                            )
                          }
                          aria-label={`Remove ${file.name}`}
                          className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[#6b5747] hover:bg-[#efe5d8] hover:text-[#2b1b12]"
                        >
                          <X className="h-3 w-3" aria-hidden="true" />
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>

              <div>
                <span className="block text-xs font-semibold tracking-wide text-[#4a3628]">
                  Downpayment Screenshot *
                </span>
                <label
                  htmlFor="downpayment-upload"
                  className="bg-surface mt-1.5 flex min-h-[56px] cursor-pointer items-center justify-between gap-3 rounded-xl border border-dashed border-[#2b1b12]/25 px-3.5 py-2.5 text-xs transition-colors hover:border-[#3a271c] hover:bg-[#efe5d8]/35"
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <ImagePlus
                      className="h-4 w-4 shrink-0 text-[#7a4e36]"
                      aria-hidden="true"
                    />
                    <span className="truncate text-[#2b1b12]">
                      {downpaymentFile
                        ? `${downpaymentFile.name} (${Math.max(1, Math.round(downpaymentFile.size / 1024))} KB)`
                        : "Upload downpayment receipt (JPG, PNG, WebP)"}
                    </span>
                  </span>
                  {downpaymentFile ? (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        setDownpaymentFile(null);
                      }}
                      aria-label="Remove downpayment screenshot"
                      className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[#6b5747] hover:bg-[#efe5d8] hover:text-[#2b1b12]"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  ) : null}
                </label>
                <input
                  id="downpayment-upload"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => {
                    const file = e.target.files?.[0] ?? null;
                    setDownpaymentFile(file);
                  }}
                  className="sr-only"
                />
              </div>
            </div>

            {/* Downpayment QR Codes (GCash / GoTyme toggle) */}
            <div className="rounded-2xl border border-[#2b1b12]/12 bg-[#faf6f0] p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold tracking-wide text-[#4a3628]">
                    Downpayment Payment QR
                  </p>
                  <p className="mt-0.5 text-[11px] font-medium text-[#7a4e36]">
                    Minimum ₱500 downpayment required
                  </p>
                </div>

                <div
                  role="tablist"
                  aria-label="Payment channel"
                  className="inline-flex rounded-full border border-[#2b1b12]/15 bg-[#efe5d8]/70 p-1"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={paymentMethod === "gcash"}
                    onClick={() => setPaymentMethod("gcash")}
                    className={`min-h-[32px] rounded-full px-4 text-xs font-semibold transition-colors ${
                      paymentMethod === "gcash"
                        ? "bg-[#3a271c] text-[#faf7f4] shadow-xs"
                        : "text-[#5c493a] hover:text-[#2b1b12]"
                    }`}
                  >
                    GCash
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={paymentMethod === "gotyme"}
                    onClick={() => setPaymentMethod("gotyme")}
                    className={`min-h-[32px] rounded-full px-4 text-xs font-semibold transition-colors ${
                      paymentMethod === "gotyme"
                        ? "bg-[#3a271c] text-[#faf7f4] shadow-xs"
                        : "text-[#5c493a] hover:text-[#2b1b12]"
                    }`}
                  >
                    GoTyme
                  </button>
                </div>
              </div>

              <div className="mt-4 flex flex-col items-center">
                <button
                  type="button"
                  onClick={() => setQrModalOpen(true)}
                  aria-label={`Enlarge ${paymentMethod === "gcash" ? "GCash" : "GoTyme"} QR code to screenshot`}
                  className="group flex w-full max-w-[260px] cursor-pointer items-center justify-center overflow-hidden rounded-2xl border border-[#2b1b12]/10 bg-white p-3 shadow-[0_6px_20px_rgba(43,27,18,0.05)] transition-all hover:border-[#3a271c]/35 hover:shadow-[0_10px_28px_rgba(43,27,18,0.1)]"
                >
                  {paymentMethod === "gcash" ? (
                    <Image
                      src="/brand/gcash-qr.webp"
                      alt="GCash QR code for Cured by Pat downpayment"
                      width={848}
                      height={1533}
                      quality={100}
                      className="max-h-72 w-auto object-contain transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                  ) : (
                    <Image
                      src="/brand/gotyme-qr.webp"
                      alt="GoTyme QR code for Cured by Pat downpayment"
                      width={943}
                      height={1239}
                      quality={100}
                      className="max-h-72 w-auto object-contain transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                  )}
                </button>

                <p className="mt-2.5 text-[11px] font-medium text-[#6b5747]">
                  Tap QR code to enlarge and screenshot
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-[#2b1b12]/12 bg-[#efe5d8]/45 p-4">
              <p className="text-xs leading-relaxed font-medium text-[#2b1b12]">
                Take advantage of our current promotion and enjoy 15% off
                piercing services when you book a nail session. Would you like
                to claim this offer?
              </p>
              <div className="mt-2.5 flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setClaimPiercingPromo(true)}
                  aria-pressed={claimPiercingPromo}
                  className={`inline-flex min-h-[36px] items-center rounded-full border px-4 text-xs font-semibold transition-colors ${
                    claimPiercingPromo
                      ? "border-[#3a271c] bg-[#3a271c] text-[#faf7f4]"
                      : "bg-surface border-[#2b1b12]/20 text-[#2b1b12] hover:border-[#3a271c]"
                  }`}
                >
                  Yes
                </button>
                <button
                  type="button"
                  onClick={() => setClaimPiercingPromo(false)}
                  aria-pressed={!claimPiercingPromo}
                  className={`inline-flex min-h-[36px] items-center rounded-full border px-4 text-xs font-semibold transition-colors ${
                    !claimPiercingPromo
                      ? "border-[#3a271c] bg-[#3a271c] text-[#faf7f4]"
                      : "bg-surface border-[#2b1b12]/20 text-[#2b1b12] hover:border-[#3a271c]"
                  }`}
                >
                  No
                </button>
              </div>
            </div>

            <div className="space-y-3 rounded-2xl border border-[#2b1b12]/12 bg-[#faf6f0] p-4 text-xs leading-relaxed text-[#4a3628]">
              <label className="flex cursor-pointer items-start gap-3">
                <input
                  type="checkbox"
                  checked={cancellationAgreed}
                  onChange={(e) => {
                    setCancellationAgreed(e.target.checked);
                    if (e.target.checked && toastError) {
                      setToastError(null);
                    }
                  }}
                  className="mt-0.5 h-4 w-4 shrink-0 accent-[#3a271c]"
                />
                <span>
                  A full appointment charge will apply for cancellations made
                  less than 3 days before the appointment or for no-show
                  clients.{" "}
                  <strong className="font-semibold text-[#2b1b12]">
                    Yes, I agree. *
                  </strong>
                </span>
              </label>

              <label className="flex cursor-pointer items-start gap-3 border-t border-[#2b1b12]/10 pt-3">
                <input
                  type="checkbox"
                  checked={liabilityAgreed}
                  onChange={(e) => {
                    setLiabilityAgreed(e.target.checked);
                    if (e.target.checked && toastError) {
                      setToastError(null);
                    }
                  }}
                  className="mt-0.5 h-4 w-4 shrink-0 accent-[#3a271c]"
                />
                <span>
                  I&apos;m giving my Nail Technician the permission to do the
                  treatment we have discussed, and will not hold them liable for
                  any adverse reaction to the service. I understand it is my
                  responsibility to follow the aftercare advice given to me for
                  maintenance.{" "}
                  <strong className="font-semibold text-[#2b1b12]">
                    Yes, I agree. *
                  </strong>
                </span>
              </label>
            </div>

            <button
              type="submit"
              disabled={submitting}
              aria-busy={submitting}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[#3a271c] px-7 py-3 text-sm font-semibold text-[#faf7f4] transition-colors hover:bg-[#4b3426] disabled:opacity-75"
            >
              {submitting ? (
                <>
                  <Loader2
                    className="h-4 w-4 animate-spin"
                    aria-hidden="true"
                  />
                  <span>Saving Appointment…</span>
                </>
              ) : (
                <>
                  <span>Confirm Booking</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </>
              )}
            </button>
          </form>
        ) : null}

        {step === "confirmed" && confirmed ? (
          <div className="space-y-6 py-4">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#efe5d8] text-[#7a4e36]">
              <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold tracking-[0.2em] text-[#7a4e36] uppercase">
                Reference: {confirmed.referenceCode}
              </p>
              <h2 className="font-serif text-3xl font-medium text-[#2b1b12]">
                Booking Request Received
              </h2>
              <p className="text-sm text-[#5c493a]">
                Your slot has been logged in our schedule. We will confirm your
                final quote via Instagram DM or SMS before your appointment.
              </p>
            </div>

            <dl className="bg-surface divide-y divide-[#2b1b12]/10 rounded-2xl border border-[#2b1b12]/12 px-5 py-2 text-sm">
              <div className="flex justify-between gap-4 py-3">
                <dt className="text-[#6b5747]">Date &amp; Time</dt>
                <dd className="font-medium text-[#2b1b12]">
                  {formatReadableDate(confirmed.date)} • {selectedTimeLabel}
                </dd>
              </div>
              <div className="flex justify-between gap-4 py-3">
                <dt className="text-[#6b5747]">Nailtech</dt>
                <dd className="font-medium text-[#2b1b12]">
                  {confirmed.technicianName}
                </dd>
              </div>
              <div className="flex justify-between gap-4 py-3">
                <dt className="text-[#6b5747]">Service</dt>
                <dd className="font-medium text-[#2b1b12]">
                  {confirmed.serviceName}
                </dd>
              </div>
              <div className="flex justify-between gap-4 py-3">
                <dt className="text-[#6b5747]">Removal</dt>
                <dd className="font-medium text-[#2b1b12]">
                  {confirmed.removalLabel}
                </dd>
              </div>
              <div className="flex justify-between gap-4 py-3">
                <dt className="text-[#6b5747]">Estimated starting rate</dt>
                <dd className="font-serif text-lg font-semibold text-[#2b1b12]">
                  {formatPeso(confirmed.estimatedPrice)}
                </dd>
              </div>
            </dl>

            <div className="space-y-3 rounded-2xl border border-[#2b1b12]/12 bg-[#efe5d8]/65 p-5 text-xs leading-relaxed text-[#4a3628]">
              <p className="font-semibold tracking-[0.14em] text-[#2b1b12] uppercase">
                Studio &amp; Arrival Reminders
              </p>
              <ul className="space-y-1.5">
                <li>
                  <strong>Location:</strong> {siteConfig.location} (exact
                  address &amp; map pins will be sent via @curedbypat.x on
                  Instagram)
                </li>
                <li>
                  <strong>Gate &amp; Arrival:</strong> Bring a valid ID for
                  Jubilation Enclave security and arrive 10 minutes early (10
                  min late: ₱350 · 15 min late: ₱400 · 20 min late:
                  auto-cancel).
                </li>
                <li>
                  <strong>Studio Policy:</strong> Softgel &amp; BIAB only. Come
                  alone (no companions, children, or pets) with clean, dry
                  hands.
                </li>
              </ul>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                href="/"
                className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#3a271c] px-6 py-2.5 text-sm font-semibold text-[#faf7f4] transition-colors hover:bg-[#4b3426]"
              >
                Back to home
              </Link>
              <button
                type="button"
                onClick={() => {
                  setConfirmed(null);
                  setPendingTime(null);
                  setSelectedTime(null);
                  setStep("calendar");
                }}
                className="bg-surface inline-flex min-h-[44px] items-center justify-center rounded-full border border-[#2b1b12]/20 px-6 py-2.5 text-sm font-semibold text-[#2b1b12] transition-colors hover:bg-[#efe5d8]"
              >
                Book another appointment
              </button>
            </div>
          </div>
        ) : null}
      </div>

      <BookingConfirmationModal
        booking={modalBooking}
        onClose={() => setModalBooking(null)}
        onBookAnother={() => {
          setModalBooking(null);
          setConfirmed(null);
          setPendingTime(null);
          setSelectedTime(null);
          setFetchedKey("");
          setStep("calendar");
        }}
      />

      {qrModalOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${paymentMethod === "gcash" ? "GCash" : "GoTyme"} QR code`}
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setQrModalOpen(false);
            }
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1e1b18]/75 p-4 backdrop-blur-xs"
        >
          <div className="relative w-full max-w-sm rounded-3xl border border-[#2b1b12]/15 bg-[#faf6f0] p-5 text-center text-[#2b1b12] shadow-[0_28px_80px_rgba(30,27,24,0.35)]">
            <button
              type="button"
              onClick={() => setQrModalOpen(false)}
              aria-label="Close QR code modal"
              className="bg-surface absolute top-4 right-4 inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#2b1b12]/15 text-[#2b1b12] transition-colors hover:bg-[#efe5d8]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>

            <p className="text-[11px] font-semibold tracking-[0.18em] text-[#7a4e36] uppercase">
              {paymentMethod === "gcash" ? "GCash" : "GoTyme"} Payment QR
            </p>
            <p className="mt-1 text-xs text-[#5c493a]">
              Screenshot this QR code to pay your ₱500 downpayment
            </p>

            <div className="mt-4 flex items-center justify-center overflow-hidden rounded-2xl border border-[#2b1b12]/10 bg-white p-4">
              {paymentMethod === "gcash" ? (
                <Image
                  src="/brand/gcash-qr.webp"
                  alt="GCash QR code for Cured by Pat downpayment"
                  width={848}
                  height={1533}
                  quality={100}
                  className="max-h-[65dvh] w-auto object-contain"
                />
              ) : (
                <Image
                  src="/brand/gotyme-qr.webp"
                  alt="GoTyme QR code for Cured by Pat downpayment"
                  width={943}
                  height={1239}
                  quality={100}
                  className="max-h-[65dvh] w-auto object-contain"
                />
              )}
            </div>
          </div>
        </div>
      ) : null}

      {toastError ? (
        <div
          key={toastError.id}
          role="alertdialog"
          aria-live="assertive"
          aria-labelledby="booking-error-title"
          aria-describedby="booking-error-desc"
          className="animate-booking-shake fixed right-4 bottom-4 z-50 w-[calc(100vw-2rem)] max-w-sm rounded-2xl border border-[#8b1e24]/25 bg-[#faf6f0] p-4 text-[#2b1b12] shadow-[0_20px_50px_rgba(30,27,24,0.24)] sm:right-6 sm:bottom-6"
        >
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#8b1e24]/10 text-[#8b1e24]">
              <AlertCircle className="h-4 w-4" aria-hidden="true" />
            </div>
            <div className="min-w-0 flex-1">
              <p
                id="booking-error-title"
                className="font-serif text-base font-semibold text-[#2b1b12]"
              >
                {toastError.title}
              </p>
              <p
                id="booking-error-desc"
                className="mt-1 text-xs leading-relaxed text-[#5c493a]"
              >
                {toastError.message}
              </p>
              {toastError.isSlotConflict ? (
                <button
                  type="button"
                  onClick={() => {
                    setToastError(null);
                    setPendingTime(null);
                    setSelectedTime(null);
                    setStep("calendar");
                  }}
                  className="mt-3 inline-flex min-h-[34px] items-center justify-center rounded-full bg-[#3a271c] px-4 text-xs font-semibold text-[#faf7f4] transition-colors hover:bg-[#4b3426]"
                >
                  Pick another time
                </button>
              ) : null}
            </div>
            <button
              type="button"
              onClick={() => setToastError(null)}
              aria-label="Dismiss error message"
              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[#6b5747] transition-colors hover:bg-[#efe5d8] hover:text-[#2b1b12]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
